import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { Post, Comment, AdminLog, RegisteredMember, PostImage } from "./src/types";
import { INITIAL_POSTS, INITIAL_ADMIN_LOGS } from "./src/data/maritimeData";

const app = express();
const PORT = 3000;

// Middleware for parsing JSON with generous limit for image payloads
app.use(express.json({ limit: "25mb" }));
app.use(express.urlencoded({ extended: true, limit: "25mb" }));

// In-memory persistent data store
const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "sailor_posts.json");
const LOGS_FILE = path.join(DATA_DIR, "admin_logs.json");
const MEMBERS_FILE = path.join(DATA_DIR, "registered_members.json");

let postsData: Post[] = [];
let adminLogs: AdminLog[] = [];
let membersData: RegisteredMember[] = [];

// Initialize data storage
try {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (fs.existsSync(DATA_FILE)) {
    const raw = fs.readFileSync(DATA_FILE, "utf-8");
    postsData = JSON.parse(raw);
    // Ensure any new seed posts are available
    for (const initPost of INITIAL_POSTS) {
      if (!postsData.some(p => p.id === initPost.id)) {
        postsData.push(initPost);
      }
    }
  } else {
    postsData = JSON.parse(JSON.stringify(INITIAL_POSTS));
    fs.writeFileSync(DATA_FILE, JSON.stringify(postsData, null, 2));
  }

  if (fs.existsSync(LOGS_FILE)) {
    const raw = fs.readFileSync(LOGS_FILE, "utf-8");
    adminLogs = JSON.parse(raw);
  } else {
    adminLogs = JSON.parse(JSON.stringify(INITIAL_ADMIN_LOGS));
    fs.writeFileSync(LOGS_FILE, JSON.stringify(adminLogs, null, 2));
  }

  if (fs.existsSync(MEMBERS_FILE)) {
    const raw = fs.readFileSync(MEMBERS_FILE, "utf-8");
    membersData = JSON.parse(raw);
  } else {
    // Seed initial members list
    membersData = [
      {
        email: "uzair.alam16@gmail.com",
        registeredAt: new Date(Date.now() - 86400000 * 30).toISOString(),
        postCount: 5,
        lastCallsign: "Harbor Master",
        lastRank: "Fleet Superintendent / Admin"
      },
      {
        email: "mariner.vikram@pacificlines.com",
        registeredAt: new Date(Date.now() - 86400000 * 14).toISOString(),
        postCount: 2,
        lastCallsign: "Vikram_2E",
        lastRank: "2nd Engineer"
      },
      {
        email: "carlos.officer@oceanvoyager.net",
        registeredAt: new Date(Date.now() - 86400000 * 7).toISOString(),
        postCount: 1,
        lastCallsign: "NavOfficer_Carlos",
        lastRank: "Chief Officer"
      }
    ];
    fs.writeFileSync(MEMBERS_FILE, JSON.stringify(membersData, null, 2));
  }
} catch (e) {
  console.warn("Storage init warning, falling back to in-memory:", e);
  postsData = JSON.parse(JSON.stringify(INITIAL_POSTS));
  adminLogs = JSON.parse(JSON.stringify(INITIAL_ADMIN_LOGS));
  membersData = [];
}

function persistData() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(postsData, null, 2));
    fs.writeFileSync(LOGS_FILE, JSON.stringify(adminLogs, null, 2));
    fs.writeFileSync(MEMBERS_FILE, JSON.stringify(membersData, null, 2));
  } catch (err) {
    console.error("Error saving data to disk:", err);
  }
}

// ----------------------------------------------------------------------
// REST API Endpoints
// ----------------------------------------------------------------------

// 1. Get all posts with filtering and search
app.get("/api/posts", (req, res) => {
  const { category, department, vesselType, oceanRegion, isUrgent, search, filterFlagged } = req.query;
  
  let result = [...postsData];

  if (category && category !== "all") {
    result = result.filter(p => p.category === category);
  }

  if (department && department !== "all") {
    if (department === "catering" || department === "galley") {
      result = result.filter(p => p.department === "catering" || p.department === "galley" || p.category === "Galley, Provisions & Catering");
    } else {
      result = result.filter(p => p.department === department);
    }
  }

  if (vesselType && vesselType !== "all") {
    result = result.filter(p => p.vesselType === vesselType);
  }

  if (oceanRegion && oceanRegion !== "all") {
    result = result.filter(p => p.oceanRegion === oceanRegion);
  }

  if (isUrgent === "true") {
    result = result.filter(p => p.isUrgentSOS);
  }

  if (filterFlagged === "true") {
    result = result.filter(p => p.isFlagged);
  }

  if (search && typeof search === "string" && search.trim() !== "") {
    const q = search.toLowerCase();
    result = result.filter(
      p =>
        p.title.toLowerCase().includes(q) ||
        p.content.toLowerCase().includes(q) ||
        p.authorRank.toLowerCase().includes(q) ||
        p.authorCallsign.toLowerCase().includes(q) ||
        p.vesselType.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }

  // Sort: Pinned first, then latest
  result.sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  res.json({
    posts: result,
    total: result.length,
    flaggedCount: postsData.filter(p => p.isFlagged).length,
    totalImages: postsData.reduce((acc, p) => acc + (p.images ? p.images.length : 0), 0)
  });
});

// 2. Get single post with all comments
app.get("/api/posts/:id", (req, res) => {
  const post = postsData.find(p => p.id === req.params.id);
  if (!post) {
    return res.status(404).json({ error: "Post not found" });
  }
  res.json(post);
});

// 3. Create post
app.post("/api/posts", (req, res) => {
  try {
    const {
      title,
      content,
      authorRank,
      authorCallsign,
      authorEmail,
      vesselType,
      department,
      category,
      oceanRegion,
      images,
      isUrgentSOS
    } = req.body;

    let postTitle = title?.trim();
    const postContent = content?.trim();

    if (!postContent) {
      return res.status(400).json({ error: "Message content is required" });
    }

    // Validate images strictly for 500 KB limit and max 2 images per post
    const MAX_IMAGE_SIZE_BYTES = 500 * 1024; // 500 KB
    const MAX_IMAGES_PER_POST = 2;
    const validatedImages: PostImage[] = [];

    if (Array.isArray(images)) {
      if (images.length > MAX_IMAGES_PER_POST) {
        return res.status(400).json({
          error: `Maximum 2 images allowed per post. Received ${images.length} images.`
        });
      }

      for (const img of images) {
        if (!img || !img.url) continue;

        let estimatedBytes = 0;
        if (typeof img.url === "string" && img.url.startsWith("data:image/")) {
          // Calculate approx base64 payload size in bytes
          const base64Data = img.url.split(",")[1] || "";
          estimatedBytes = Math.round((base64Data.length * 3) / 4);
        } else if (img.sizeKb) {
          estimatedBytes = img.sizeKb * 1024;
        }

        if (estimatedBytes > MAX_IMAGE_SIZE_BYTES) {
          return res.status(400).json({
            error: `Image "${img.name || 'attachment'}" is ${Math.round(estimatedBytes / 1024)} KB, exceeding the 500 KB maximum limit. Only images 500 KB or below are accepted.`
          });
        }

        validatedImages.push({
          id: img.id || `img-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          url: img.url,
          name: img.name,
          caption: img.caption,
          sizeKb: estimatedBytes > 0 ? Math.round(estimatedBytes / 1024) : img.sizeKb
        });
      }
    }

    if (!postTitle) {
      // Auto generate title from content first 50 chars
      postTitle = postContent.length > 50 ? postContent.substring(0, 47) + "..." : postContent;
    }

    const cleanEmail = authorEmail && typeof authorEmail === "string" ? authorEmail.trim().toLowerCase() : undefined;

    const newPost: Post = {
      id: `post-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      title: postTitle,
      content: postContent,
      authorRank: (authorRank && authorRank.trim()) || "Merchant Seaman",
      authorCallsign: authorCallsign?.trim() || "Shipmate_" + Math.floor(1000 + Math.random() * 9000),
      authorEmail: cleanEmail,
      vesselType: vesselType || "Merchant Vessel",
      department: department || "general",
      category: category || "Life Aboard & Sea Stories",
      oceanRegion: oceanRegion || "Global Seas",
      images: validatedImages,
      isUrgentSOS: Boolean(isUrgentSOS),
      status: "open",
      solidarityCount: 1,
      saluteList: [],
      isPinned: false,
      isFlagged: false,
      flagCount: 0,
      createdAt: new Date().toISOString(),
      commentsCount: 0,
      comments: []
    };

    // If author email provided, update or register in members database
    if (cleanEmail) {
      const existingMember = membersData.find(m => m.email.toLowerCase() === cleanEmail);
      if (existingMember) {
        existingMember.postCount = (existingMember.postCount || 0) + 1;
        existingMember.lastCallsign = newPost.authorCallsign;
        existingMember.lastRank = newPost.authorRank;
      } else {
        membersData.push({
          email: cleanEmail,
          registeredAt: new Date().toISOString(),
          postCount: 1,
          lastCallsign: newPost.authorCallsign,
          lastRank: newPost.authorRank
        });
      }
    }

    postsData.unshift(newPost);
    persistData();

    res.status(201).json(newPost);
  } catch (error) {
    console.error("Error creating post:", error);
    res.status(500).json({ error: "Failed to publish post" });
  }
});

// Member Registration API (Store new member email in database)
app.post("/api/members/register", (req, res) => {
  try {
    const { email, authorCallsign, authorRank } = req.body;
    if (!email || typeof email !== "string" || !email.includes("@")) {
      return res.status(400).json({ error: "Valid email address is required" });
    }

    const cleanEmail = email.trim().toLowerCase();
    const existing = membersData.find(m => m.email.toLowerCase() === cleanEmail);

    if (existing) {
      if (authorCallsign) existing.lastCallsign = authorCallsign;
      if (authorRank) existing.lastRank = authorRank;
      persistData();
      return res.json({ 
        success: true, 
        isExisting: true, 
        member: existing,
        message: "Welcome back shipmate! Member profile verified." 
      });
    }

    const newMember: RegisteredMember = {
      email: cleanEmail,
      registeredAt: new Date().toISOString(),
      postCount: 0,
      lastCallsign: authorCallsign || "Seaman",
      lastRank: authorRank || "Merchant Mariner"
    };

    membersData.push(newMember);
    persistData();

    res.status(201).json({ 
      success: true, 
      isExisting: false, 
      member: newMember,
      message: "Email successfully saved to fleet database! You can now post anytime." 
    });
  } catch (err) {
    console.error("Error registering member:", err);
    res.status(500).json({ error: "Failed to register member email" });
  }
});

// Get registered members list (for Admin & fleet overview)
app.get("/api/members", (req, res) => {
  res.json({
    members: membersData,
    total: membersData.length
  });
});

// 4. Add comment to post (Zero sign-up!)
app.post("/api/posts/:id/comments", (req, res) => {
  try {
    const post = postsData.find(p => p.id === req.params.id);
    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }

    const { authorRank, authorCallsign, vesselType, content, imageUrl } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ error: "Comment content cannot be empty" });
    }

    // Check optional comment image size limit (500 KB)
    if (imageUrl && typeof imageUrl === "string" && imageUrl.startsWith("data:image/")) {
      const base64Data = imageUrl.split(",")[1] || "";
      const estimatedBytes = Math.round((base64Data.length * 3) / 4);
      if (estimatedBytes > 500 * 1024) {
        return res.status(400).json({ 
          error: `Comment image is ${Math.round(estimatedBytes / 1024)} KB, which exceeds the 500 KB limit.` 
        });
      }
    }

    const newComment: Comment = {
      id: `c-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      postId: post.id,
      authorRank: authorRank || "Mariner",
      authorCallsign: authorCallsign?.trim() || "Shipmate_" + Math.floor(1000 + Math.random() * 9000),
      vesselType: vesselType || post.vesselType,
      content: content.trim(),
      imageUrl: imageUrl || undefined,
      isHelpfulAccepted: false,
      isFlagged: false,
      createdAt: new Date().toISOString()
    };

    if (!post.comments) {
      post.comments = [];
    }

    post.comments.push(newComment);
    post.commentsCount = post.comments.length;

    persistData();

    res.status(201).json({ comment: newComment, post });
  } catch (error) {
    console.error("Error adding comment:", error);
    res.status(500).json({ error: "Failed to add comment" });
  }
});

// 5. Toggle Solidarity / Fair Winds salute
app.post("/api/posts/:id/solidarity", (req, res) => {
  const post = postsData.find(p => p.id === req.params.id);
  if (!post) {
    return res.status(404).json({ error: "Post not found" });
  }

  const { userId } = req.body;
  const userKey = userId || "anonymous_user";

  if (!post.saluteList) {
    post.saluteList = [];
  }

  const index = post.saluteList.indexOf(userKey);
  if (index > -1) {
    post.saluteList.splice(index, 1);
    post.solidarityCount = Math.max(0, post.solidarityCount - 1);
  } else {
    post.saluteList.push(userKey);
    post.solidarityCount = (post.solidarityCount || 0) + 1;
  }

  persistData();
  res.json({ solidarityCount: post.solidarityCount, hasSaluted: index === -1 });
});

// 6. Report/Flag conflict or abuse on a post
app.post("/api/posts/:id/flag", (req, res) => {
  const post = postsData.find(p => p.id === req.params.id);
  if (!post) {
    return res.status(404).json({ error: "Post not found" });
  }

  const { reason } = req.body;
  post.isFlagged = true;
  post.flagCount = (post.flagCount || 0) + 1;
  post.flagReason = reason || "Reported for conflict / maritime rule violation";

  // Log flag event
  const log: AdminLog = {
    id: `log-${Date.now()}`,
    action: "flagged_abuse",
    targetId: post.id,
    details: `Post reported: "${post.title.substring(0, 40)}..." Reason: ${reason || "User flag"}`,
    timestamp: new Date().toISOString(),
    adminName: "Automated Sentinel"
  };
  adminLogs.unshift(log);

  persistData();
  res.json({ message: "Report submitted to harbor master / admin for review", post });
});

// 7. Report/Flag comment
app.post("/api/comments/:id/flag", (req, res) => {
  let foundComment: Comment | null = null;
  let targetPost: Post | null = null;

  for (const post of postsData) {
    if (post.comments) {
      const c = post.comments.find(item => item.id === req.params.id);
      if (c) {
        foundComment = c;
        targetPost = post;
        break;
      }
    }
  }

  if (!foundComment) {
    return res.status(404).json({ error: "Comment not found" });
  }

  foundComment.isFlagged = true;
  
  const log: AdminLog = {
    id: `log-${Date.now()}`,
    action: "flagged_abuse",
    targetId: foundComment.id,
    details: `Comment reported in post "${targetPost?.title.substring(0, 30)}...": "${foundComment.content.substring(0, 40)}"`,
    timestamp: new Date().toISOString(),
    adminName: "Automated Sentinel"
  };
  adminLogs.unshift(log);

  persistData();
  res.json({ message: "Comment flagged for moderation" });
});

// ----------------------------------------------------------------------
// ADMIN Moderation Endpoints
// ----------------------------------------------------------------------

// Admin Authentication check (Email: Uzair.alam16@gmail.com / Password: Aqsa@9026840081)
app.post("/api/admin/verify", (req, res) => {
  const { email, password, passcode } = req.body;
  
  const targetEmail = (email || "").toString().trim().toLowerCase();
  const targetPassword = (password || passcode || "").toString();

  const isEmailMatch = targetEmail === "uzair.alam16@gmail.com";
  const isPasswordMatch = targetPassword === "Aqsa@9026840081";

  // Also support master fallback passcodes for development/resilience
  const validCodes = ["Aqsa@9026840081", "anchor777", "admin123", "captain", "seamanadmin"];
  const isCodeMatch = validCodes.includes(targetPassword) || targetPassword === process.env.ADMIN_SECRET;

  if ((isEmailMatch && isPasswordMatch) || (isCodeMatch && (!email || isEmailMatch))) {
    return res.json({ 
      success: true, 
      message: "Admin privileges unlocked", 
      role: "Harbor Master Admin",
      adminEmail: "Uzair.alam16@gmail.com",
      adminName: "Harbor Master (Uzair Alam)"
    });
  }

  return res.status(401).json({ 
    success: false, 
    error: "Invalid admin email or password. Access is restricted to authorized fleet administrators." 
  });
});

// Admin: Delete any post (supports both DELETE and POST /delete)
app.delete("/api/admin/posts/:id", (req, res) => {
  const index = postsData.findIndex(p => p.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Post not found" });
  }

  const deletedPost = postsData.splice(index, 1)[0];

  const log: AdminLog = {
    id: `log-${Date.now()}`,
    action: "deleted_post",
    targetId: deletedPost.id,
    details: `Deleted post "${deletedPost.title}" by ${deletedPost.authorRank} (${deletedPost.authorCallsign}) with ${deletedPost.images?.length || 0} images. Reason: Admin Purge / Conflict Prevention`,
    timestamp: new Date().toISOString(),
    adminName: req.body?.adminName || "Harbor Master Admin"
  };
  adminLogs.unshift(log);

  persistData();
  res.json({ success: true, message: "Post and its assets permanently deleted", log });
});

app.post("/api/admin/posts/:id/delete", (req, res) => {
  const index = postsData.findIndex(p => p.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Post not found" });
  }

  const deletedPost = postsData.splice(index, 1)[0];

  const log: AdminLog = {
    id: `log-${Date.now()}`,
    action: "deleted_post",
    targetId: deletedPost.id,
    details: `Deleted post "${deletedPost.title}" by ${deletedPost.authorRank} (${deletedPost.authorCallsign}). Reason: Admin Purge`,
    timestamp: new Date().toISOString(),
    adminName: req.body?.adminName || "Harbor Master Admin"
  };
  adminLogs.unshift(log);

  persistData();
  res.json({ success: true, message: "Post and its assets permanently deleted", log });
});

// Admin: Delete specific image from a post
app.delete("/api/admin/posts/:id/images/:imageId", (req, res) => {
  const post = postsData.find(p => p.id === req.params.id);
  if (!post) {
    return res.status(404).json({ error: "Post not found" });
  }

  if (!post.images || post.images.length === 0) {
    return res.status(404).json({ error: "No images attached" });
  }

  const initialCount = post.images.length;
  post.images = post.images.filter(img => img.id !== req.params.imageId);

  if (post.images.length === initialCount) {
    return res.status(404).json({ error: "Image not found" });
  }

  const log: AdminLog = {
    id: `log-${Date.now()}`,
    action: "deleted_image",
    targetId: req.params.imageId,
    details: `Deleted image asset from post "${post.title}". Inappropriate or sensitive ship content removed.`,
    timestamp: new Date().toISOString(),
    adminName: req.body?.adminName || "Harbor Master Admin"
  };
  adminLogs.unshift(log);

  persistData();
  res.json({ success: true, message: "Image removed from post", post, log });
});

app.post("/api/admin/posts/:id/images/:imageId/delete", (req, res) => {
  const post = postsData.find(p => p.id === req.params.id);
  if (!post) {
    return res.status(404).json({ error: "Post not found" });
  }

  if (!post.images || post.images.length === 0) {
    return res.status(404).json({ error: "No images attached" });
  }

  post.images = post.images.filter(img => img.id !== req.params.imageId);

  const log: AdminLog = {
    id: `log-${Date.now()}`,
    action: "deleted_image",
    targetId: req.params.imageId,
    details: `Deleted image asset from post "${post.title}".`,
    timestamp: new Date().toISOString(),
    adminName: req.body?.adminName || "Harbor Master Admin"
  };
  adminLogs.unshift(log);

  persistData();
  res.json({ success: true, message: "Image removed from post", post, log });
});

// Admin: Delete any comment
app.delete("/api/admin/comments/:id", (req, res) => {
  let deletedComment: Comment | null = null;
  let parentPost: Post | null = null;

  for (const post of postsData) {
    if (post.comments) {
      const idx = post.comments.findIndex(c => c.id === req.params.id);
      if (idx !== -1) {
        deletedComment = post.comments.splice(idx, 1)[0];
        post.commentsCount = post.comments.length;
        parentPost = post;
        break;
      }
    }
  }

  if (!deletedComment) {
    return res.status(404).json({ error: "Comment not found" });
  }

  const log: AdminLog = {
    id: `log-${Date.now()}`,
    action: "deleted_comment",
    targetId: deletedComment.id,
    details: `Deleted abusive/conflict comment "${deletedComment.content.substring(0, 50)}..." by ${deletedComment.authorCallsign}`,
    timestamp: new Date().toISOString(),
    adminName: req.body?.adminName || "Harbor Master Admin"
  };
  adminLogs.unshift(log);

  persistData();
  res.json({ success: true, message: "Comment deleted", log });
});

app.post("/api/admin/comments/:id/delete", (req, res) => {
  let deletedComment: Comment | null = null;
  let parentPost: Post | null = null;

  for (const post of postsData) {
    if (post.comments) {
      const idx = post.comments.findIndex(c => c.id === req.params.id);
      if (idx !== -1) {
        deletedComment = post.comments.splice(idx, 1)[0];
        post.commentsCount = post.comments.length;
        parentPost = post;
        break;
      }
    }
  }

  if (!deletedComment) {
    return res.status(404).json({ error: "Comment not found" });
  }

  const log: AdminLog = {
    id: `log-${Date.now()}`,
    action: "deleted_comment",
    targetId: deletedComment.id,
    details: `Deleted comment by ${deletedComment.authorCallsign}`,
    timestamp: new Date().toISOString(),
    adminName: req.body?.adminName || "Harbor Master Admin"
  };
  adminLogs.unshift(log);

  persistData();
  res.json({ success: true, message: "Comment deleted", log });
});

// Admin: Pin/Unpin post (Maritime Notice)
app.post("/api/admin/posts/:id/pin", (req, res) => {
  const post = postsData.find(p => p.id === req.params.id);
  if (!post) {
    return res.status(404).json({ error: "Post not found" });
  }

  post.isPinned = !post.isPinned;

  const log: AdminLog = {
    id: `log-${Date.now()}`,
    action: "pinned_notice",
    targetId: post.id,
    details: post.isPinned ? `Pinned post as Maritime Notice: "${post.title}"` : `Unpinned post: "${post.title}"`,
    timestamp: new Date().toISOString(),
    adminName: req.body?.adminName || "Harbor Master Admin"
  };
  adminLogs.unshift(log);

  persistData();
  res.json({ success: true, isPinned: post.isPinned, post, log });
});

// Admin: Resolve conflict & clear flag
app.post("/api/admin/posts/:id/resolve", (req, res) => {
  const post = postsData.find(p => p.id === req.params.id);
  if (!post) {
    return res.status(404).json({ error: "Post not found" });
  }

  post.isFlagged = false;
  post.flagReason = undefined;
  post.flagCount = 0;

  const log: AdminLog = {
    id: `log-${Date.now()}`,
    action: "resolved_conflict",
    targetId: post.id,
    details: `Resolved flag/conflict on post: "${post.title}". Content approved under Maritime Community Guidelines.`,
    timestamp: new Date().toISOString(),
    adminName: req.body?.adminName || "Harbor Master Admin"
  };
  adminLogs.unshift(log);

  persistData();
  res.json({ success: true, message: "Conflict resolved and flag cleared", post, log });
});

// Admin: Add official note or warning
app.post("/api/admin/posts/:id/note", (req, res) => {
  const post = postsData.find(p => p.id === req.params.id);
  if (!post) {
    return res.status(404).json({ error: "Post not found" });
  }

  const { note } = req.body;
  post.adminNote = note ? note.trim() : undefined;

  const log: AdminLog = {
    id: `log-${Date.now()}`,
    action: "warned_user",
    targetId: post.id,
    details: `Official Admin Notice updated for post "${post.title}": "${note || "Cleared"}"`,
    timestamp: new Date().toISOString(),
    adminName: req.body?.adminName || "Harbor Master Admin"
  };
  adminLogs.unshift(log);

  persistData();
  res.json({ success: true, adminNote: post.adminNote, post, log });
});

// Admin: Get Audit Logs
app.get("/api/admin/audit-logs", (req, res) => {
  res.json({ logs: adminLogs });
});

// ----------------------------------------------------------------------
// AI Maritime Advisor Assistant (Gemini 3.7 Flash)
// ----------------------------------------------------------------------
app.post("/api/ai/maritime-advisor", async (req, res) => {
  const { question, context } = req.body;

  if (!question || typeof question !== "string") {
    return res.status(400).json({ error: "Question is required" });
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.json({
        answer: "AI Maritime Mate is available! (Add GEMINI_API_KEY in settings for live AI diagnostics). Meanwhile, please refer to SOLAS Chapter II-2, MARPOL Annex VI, STCW 2010 Manila amendments, or consult your Chief Engineer/Master.",
        source: "fallback"
      });
    }

    const ai = new GoogleGenAI({ apiKey });
    const prompt = `You are a Veteran Merchant Navy Senior Officer (Master Mariner & Chief Engineer) assisting mariners, sailors, and ship crew in a merchant ship community platform.
Provide practical, safety-focused, and technically accurate maritime guidance following IMO conventions (SOLAS, MARPOL, STCW, MLC 2006, COLREGs, ISM Code).

Context of vessel/discussion: ${context || "General Merchant Vessel"}
Mariner's question: ${question}

Provide a concise, direct, professional response with:
1. Immediate Practical Steps / Troubleshooting Checks
2. Safety & Regulatory Compliance (SOLAS/MARPOL/MLC/COLREGs where applicable)
3. Nautical advice for the watchkeeper / engineer on duty. Keep formatting crisp with clear bullet points.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt
    });

    res.json({
      answer: response.text || "No response generated from Maritime AI Mate.",
      source: "gemini-3.7-flash"
    });
  } catch (err: any) {
    console.error("Gemini API error in maritime advisor:", err);
    res.json({
      answer: "Maritime Advisor: For urgent safety issues, always prioritize bridge/engine room standard operating procedures, alarm response checklists, and notify the Officer of the Watch or Chief Engineer immediately.",
      error: err.message
    });
  }
});

// ----------------------------------------------------------------------
// Start Vite dev server or static production server
// ----------------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Sailor Community Platform running on http://localhost:${PORT}`);
  });
}

startServer();
