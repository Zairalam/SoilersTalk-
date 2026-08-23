/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { 
  Anchor, Radio, Ship, AlertTriangle, ShieldCheck, 
  CheckCircle2, RefreshCw, Lock, Unlock, Eye, Sparkles, MessageSquare
} from 'lucide-react';
import { Post, PostImage, AdminLog, Department, PostCategory } from './types';
import { Header } from './components/Header';
import { SimplePostBox } from './components/SimplePostBox';
import { PostCard } from './components/PostCard';
import { AdminPanel } from './components/AdminPanel';
import { SettingsModal } from './components/SettingsModal';
import { ImageLightbox } from './components/ImageLightbox';
import { MaritimeAIAssistant } from './components/MaritimeAIAssistant';
import { MemberEmailModal } from './components/MemberEmailModal';
import { OnlineIndicator } from './components/OnlineIndicator';
import { useTheme } from './context/ThemeContext';

export default function App() {
  const { isDark } = useTheme();
  const [posts, setPosts] = useState<Post[]>([]);
  const [adminLogs, setAdminLogs] = useState<AdminLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(() => {
    try {
      return localStorage.getItem('sailor_admin_active') === 'true';
    } catch {
      return false;
    }
  });
  const [adminEmail, setAdminEmail] = useState('Uzair.alam16@gmail.com');
  const [flaggedCount, setFlaggedCount] = useState(0);

  // Member email state (stored in localStorage after first post)
  const [memberEmail, setMemberEmail] = useState<string>(() => {
    try {
      return localStorage.getItem('sailor_member_email') || '';
    } catch {
      return '';
    }
  });
  const [isMemberEmailModalOpen, setIsMemberEmailModalOpen] = useState(false);
  const [pendingPostData, setPendingPostData] = useState<{
    title: string;
    content: string;
    authorRank: string;
    authorCallsign: string;
    vesselType: string;
    department: Department;
    category: PostCategory;
    oceanRegion: string;
    images: PostImage[];
    isUrgentSOS: boolean;
  } | null>(null);

  // Simple Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');

  // Modals state
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAIAssistantOpen, setIsAIAssistantOpen] = useState(false);

  // Lightbox
  const [lightboxImages, setLightboxImages] = useState<PostImage[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefreshedAt, setLastRefreshedAt] = useState<Date>(new Date());
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'info' | 'alert' } | null>(null);

  const showToast = (text: string, type: 'success' | 'info' | 'alert' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Fetch posts from backend API
  const fetchPosts = useCallback(async (isManualRefresh = false) => {
    try {
      const params = new URLSearchParams();
      if (activeFilter === 'engine') params.append('department', 'engine');
      if (activeFilter === 'deck') params.append('department', 'deck');
      if (activeFilter === 'galley') params.append('department', 'catering');
      if (activeFilter === 'urgent') params.append('isUrgent', 'true');
      if (searchQuery.trim()) params.append('search', searchQuery.trim());

      const res = await fetch(`/api/posts?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        let list: Post[] = data.posts || [];
        if (activeFilter === 'images') {
          list = list.filter(p => p.images && p.images.length > 0);
        }
        setPosts(list);
        setFlaggedCount(data.flaggedCount || 0);
        setLastRefreshedAt(new Date());
      }
    } catch (err) {
      console.error('Failed to fetch posts:', err);
      if (isManualRefresh) {
        showToast('Network error: Unable to fetch latest discussions', 'alert');
      }
    } finally {
      setIsLoading(false);
    }
  }, [activeFilter, searchQuery]);

  // Manual refresh with visual feedback & animation
  const handleManualRefresh = async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    try {
      await Promise.all([
        fetchPosts(true),
        fetchAdminLogs(),
        new Promise(resolve => setTimeout(resolve, 500)) // smooth visual feedback delay
      ]);
      showToast('Discussions stream refreshed — latest posts loaded', 'success');
    } catch (err) {
      showToast('Could not refresh feed. Check your connection.', 'alert');
    } finally {
      setIsRefreshing(false);
    }
  };

  // Fetch admin logs
  const fetchAdminLogs = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/audit-logs');
      if (res.ok) {
        const data = await res.json();
        setAdminLogs(data.logs || []);
      }
    } catch (err) {
      console.error('Failed to fetch logs:', err);
    }
  }, []);

  useEffect(() => {
    fetchPosts();
    fetchAdminLogs();
  }, [fetchPosts, fetchAdminLogs]);

  // Base Create Post API call
  const handleCreatePost = async (postData: {
    title: string;
    content: string;
    authorRank: string;
    authorCallsign: string;
    authorEmail?: string;
    vesselType: string;
    department: Department;
    category: PostCategory;
    oceanRegion: string;
    images: PostImage[];
    isUrgentSOS: boolean;
  }) => {
    try {
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(postData)
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to publish');
      }

      const newPost = await res.json();
      showToast('Message and photos posted successfully to all seamen!', 'success');
      await fetchPosts();
    } catch (error: any) {
      showToast(error.message || 'Could not post message', 'alert');
      throw error;
    }
  };

  // Flow: Check if user is a registered member. If first time, show email modal. If returning, post immediately!
  const handlePostSubmitRequest = async (postData: {
    title: string;
    content: string;
    authorRank: string;
    authorCallsign: string;
    vesselType: string;
    department: Department;
    category: PostCategory;
    oceanRegion: string;
    images: PostImage[];
    isUrgentSOS: boolean;
  }) => {
    const savedEmail = memberEmail || (typeof window !== 'undefined' ? localStorage.getItem('sailor_member_email') : null);

    if (savedEmail && savedEmail.trim()) {
      // Returning registered user: post immediately with zero prompts!
      await handleCreatePost({
        ...postData,
        authorEmail: savedEmail.trim()
      });
    } else {
      // First-time poster: prompt email modal to save in database
      setPendingPostData(postData);
      setIsMemberEmailModalOpen(true);
    }
  };

  // Handle email submission from MemberEmailModal
  const handleConfirmMemberEmail = async (email: string, callsign?: string): Promise<boolean> => {
    try {
      const cleanEmail = email.trim().toLowerCase();
      const cleanCallsign = callsign?.trim() || pendingPostData?.authorCallsign;

      // 1. Save to backend member database
      const res = await fetch('/api/members/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: cleanEmail,
          authorCallsign: cleanCallsign,
          authorRank: pendingPostData?.authorRank
        })
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to register email');
      }

      // 2. Save in browser storage so they NEVER have to type it again
      try {
        localStorage.setItem('sailor_member_email', cleanEmail);
        if (cleanCallsign) {
          localStorage.setItem('sailor_member_callsign', cleanCallsign);
        }
      } catch (storageErr) {
        console.warn('LocalStorage error:', storageErr);
      }
      setMemberEmail(cleanEmail);

      // 3. Immediately publish the pending post
      if (pendingPostData) {
        await handleCreatePost({
          ...pendingPostData,
          authorEmail: cleanEmail,
          authorCallsign: cleanCallsign || pendingPostData.authorCallsign
        });
        setPendingPostData(null);
      }

      showToast('Welcome aboard! Email saved to database. You can now post anytime.', 'success');
      return true;
    } catch (err: any) {
      showToast(err.message || 'Could not save email', 'alert');
      throw err;
    }
  };

  // Add inline comment to post
  const handleAddComment = async (postId: string, commentData: {
    authorRank: string;
    authorCallsign: string;
    vesselType?: string;
    content: string;
    imageUrl?: string;
  }) => {
    try {
      const res = await fetch(`/api/posts/${postId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(commentData)
      });

      if (res.ok) {
        showToast('Your reply has been posted!', 'success');
        await fetchPosts();
      }
    } catch (err) {
      console.error(err);
      showToast('Could not post reply', 'alert');
    }
  };

  // Toggle Solidarity / Like
  const handleToggleSolidarity = async (postId: string) => {
    try {
      const res = await fetch(`/api/posts/${postId}/solidarity`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: 'current_mariner' })
      });

      if (res.ok) {
        await fetchPosts();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Flag / Report post for conflict or abuse
  const handleFlagPost = async (postId: string, customReason?: string) => {
    const reason = customReason || 'Reported by shipmate for maritime rule / conflict review';

    // Optimistically mark as flagged in UI
    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        return { ...p, isFlagged: true, flagReason: reason, flagCount: (p.flagCount || 0) + 1 };
      }
      return p;
    }));
    setFlaggedCount(prev => prev + 1);
    showToast('Report sent to Harbor Master Admin for review.', 'info');

    try {
      const res = await fetch(`/api/posts/${postId}/flag`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason })
      });

      if (res.ok) {
        await fetchPosts();
        await fetchAdminLogs();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Admin login toggle
  const handleToggleAdminMode = () => {
    if (!isAdmin) {
      // Open admin panel for login
      setIsAdminPanelOpen(true);
    } else {
      setIsAdmin(false);
      try {
        localStorage.removeItem('sailor_admin_active');
      } catch {}
      showToast('Admin Mode Turned OFF', 'info');
    }
  };

  const handleAdminLogin = async (emailOrPass: string, pass?: string) => {
    try {
      const email = pass ? emailOrPass : undefined;
      const password = pass ? pass : emailOrPass;

      const res = await fetch('/api/admin/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email: email || adminEmail, 
          password: password,
          passcode: password 
        })
      });

      const data = await res.json();
      if (data.success) {
        setIsAdmin(true);
        if (data.adminEmail) {
          setAdminEmail(data.adminEmail);
        }
        try {
          localStorage.setItem('sailor_admin_active', 'true');
        } catch {}
        showToast('Admin Privileges Unlocked — Welcome, Harbor Master!', 'success');
        return true;
      }
      return false;
    } catch (err) {
      return false;
    }
  };

  const handleAdminLogout = () => {
    setIsAdmin(false);
    try {
      localStorage.removeItem('sailor_admin_active');
    } catch {}
    showToast('Admin Logged Out', 'info');
  };

  // Admin: Delete Post (Instant & Permanent)
  const handleAdminDeletePost = async (postId: string) => {
    // 1. Optimistic removal - instant deletion in UI
    const targetPost = posts.find(p => p.id === postId);
    setPosts(prev => prev.filter(p => p.id !== postId));
    if (targetPost?.isFlagged) {
      setFlaggedCount(prev => Math.max(0, prev - 1));
    }
    showToast('Conflict message deleted permanently', 'alert');

    try {
      const res = await fetch(`/api/admin/posts/${postId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminName: 'Harbor Master Admin' })
      });

      if (res.ok) {
        await fetchPosts();
        await fetchAdminLogs();
      } else {
        // Fallback retry with POST alias
        await fetch(`/api/admin/posts/${postId}/delete`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ adminName: 'Harbor Master Admin' })
        });
        await fetchPosts();
        await fetchAdminLogs();
      }
    } catch (err) {
      console.error('Delete post error:', err);
      await fetchPosts();
    }
  };

  // Admin: Delete Image (Instant & Permanent)
  const handleAdminDeleteImage = async (postId: string, imageId: string) => {
    // Optimistic removal
    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        return {
          ...p,
          images: (p.images || []).filter(img => img.id !== imageId)
        };
      }
      return p;
    }));
    showToast('Photo asset deleted permanently', 'alert');

    try {
      const res = await fetch(`/api/admin/posts/${postId}/images/${imageId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminName: 'Harbor Master Admin' })
      });

      if (res.ok) {
        await fetchPosts();
        await fetchAdminLogs();
      }
    } catch (err) {
      console.error('Delete image error:', err);
      await fetchPosts();
    }
  };

  // Admin: Delete Comment
  const handleAdminDeleteComment = async (commentId: string) => {
    // Optimistic removal
    setPosts(prev => prev.map(p => ({
      ...p,
      comments: (p.comments || []).filter(c => c.id !== commentId),
      commentsCount: Math.max(0, (p.commentsCount || p.comments?.length || 1) - 1)
    })));
    showToast('Comment deleted by admin', 'alert');

    try {
      const res = await fetch(`/api/admin/comments/${commentId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminName: 'Harbor Master Admin' })
      });

      if (res.ok) {
        await fetchPosts();
        await fetchAdminLogs();
      }
    } catch (err) {
      console.error('Delete comment error:', err);
      await fetchPosts();
    }
  };

  // Admin: Toggle Pin
  const handleAdminTogglePin = async (postId: string) => {
    try {
      const res = await fetch(`/api/admin/posts/${postId}/pin`, {
        method: 'POST'
      });

      if (res.ok) {
        showToast('Notice pin status updated', 'info');
        await fetchPosts();
        await fetchAdminLogs();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Admin: Resolve Conflict
  const handleAdminResolve = async (postId: string) => {
    try {
      const res = await fetch(`/api/admin/posts/${postId}/resolve`, {
        method: 'POST'
      });

      if (res.ok) {
        showToast('Conflict resolved & flag cleared', 'success');
        await fetchPosts();
        await fetchAdminLogs();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Admin: Add Note
  const handleAdminAddNote = async (postId: string, note: string) => {
    try {
      const res = await fetch(`/api/admin/posts/${postId}/note`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ note })
      });

      if (res.ok) {
        showToast('Admin note saved', 'info');
        await fetchPosts();
        await fetchAdminLogs();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Lightbox opener
  const handleOpenImageLightbox = (images: PostImage[], index: number) => {
    setLightboxImages(images);
    setLightboxIndex(index);
    setIsLightboxOpen(true);
  };

  return (
    <div className={`min-h-screen w-full overflow-x-hidden flex flex-col font-sans transition-colors duration-200 ${
      isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-100 text-slate-900'
    }`}>
      {/* Clean Top Header */}
      <Header
        isAdmin={isAdmin}
        onToggleAdmin={handleToggleAdminMode}
        onOpenSettings={() => setIsSettingsOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        activeFilter={activeFilter}
        onSelectFilter={setActiveFilter}
        flaggedCount={flaggedCount}
        onOpenAIAssistant={() => setIsAIAssistantOpen(true)}
      />

      {/* Admin Mode Quick Banner if Admin is ON */}
      {isAdmin && (
        <div className="bg-amber-500 text-slate-950 px-4 py-2 text-xs font-bold flex items-center justify-between shadow-md">
          <div className="max-w-4xl mx-auto w-full flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" />
              <span>Admin Moderation Mode Active: You can delete any post, photo, or comment with one click.</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsAdminPanelOpen(true)}
                className="underline hover:text-slate-800"
              >
                Open Admin Dashboard ({flaggedCount} flagged)
              </button>
              <button
                onClick={() => setIsAdmin(false)}
                className="bg-slate-900 text-white px-2 py-0.5 rounded text-[11px]"
              >
                Exit Admin
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Single-Column Feed */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-5 space-y-4">
        {/* 1. Post Box (Zero Sign-up with 1-time email database verification) */}
        <SimplePostBox onPostSubmit={handlePostSubmitRequest} />

        {/* 2. Feed Header & Refresh */}
        <div className="flex items-center justify-between flex-wrap gap-2 pt-2">
          <div className="flex items-center gap-2.5">
            <div className={`text-xs font-semibold flex items-center gap-1.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              <span>Discussions Stream</span>
              <span className={`px-2 py-0.5 rounded-full border text-xs font-medium ${
                isDark 
                  ? 'bg-slate-900 border-slate-800 text-slate-300' 
                  : 'bg-white border-slate-300 text-slate-700 shadow-xs'
              }`}>
                {posts.length} {posts.length === 1 ? 'post' : 'posts'}
              </span>
            </div>

            {/* Live Online Sailors Counter Badge */}
            <OnlineIndicator variant="counter" />
          </div>

          <div className="flex items-center gap-2">
            <button
              id="feed-refresh-btn"
              type="button"
              onClick={handleManualRefresh}
              disabled={isRefreshing}
              className={`flex items-center gap-1.5 text-xs px-2.5 py-1.5 border rounded-xl transition-all cursor-pointer select-none active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed ${
                isDark 
                  ? 'text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-800 border-slate-700/80 hover:border-sky-500/60 shadow-xs' 
                  : 'text-slate-700 hover:text-slate-900 bg-white border-slate-300 hover:border-sky-500/60 hover:bg-sky-50/50 shadow-xs'
              }`}
              title={`Last refreshed at ${lastRefreshedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}. Click to sync latest messages.`}
            >
              <RefreshCw className={`w-3.5 h-3.5 transition-transform ${isRefreshing ? 'animate-spin text-sky-500' : 'text-sky-500'}`} />
              <span className="font-semibold">{isRefreshing ? 'Syncing...' : 'Refresh'}</span>
            </button>
          </div>
        </div>

        {/* 3. Feed List */}
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className={`border rounded-2xl p-5 animate-pulse space-y-3 ${
                isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
              }`}>
                <div className={`h-4 rounded w-1/3 ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}></div>
                <div className={`h-6 rounded w-3/4 ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}></div>
                <div className={`h-12 rounded w-full ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}></div>
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className={`text-center py-12 border rounded-2xl p-6 space-y-2 ${
            isDark 
              ? 'bg-slate-900/60 border-slate-800' 
              : 'bg-white border-slate-200 shadow-sm'
          }`}>
            <Ship className={`w-10 h-10 mx-auto ${isDark ? 'text-slate-600' : 'text-slate-400'}`} />
            <h3 className={`text-sm font-bold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>No Messages Found</h3>
            <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Try choosing another topic filter or post your problem above!
            </p>
            <button
              onClick={() => {
                setActiveFilter('all');
                setSearchQuery('');
              }}
              className="mt-2 px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold rounded-xl"
            >
              Show All Messages
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                isAdmin={isAdmin}
                onToggleSolidarity={handleToggleSolidarity}
                onFlagPost={handleFlagPost}
                onAdminDeletePost={handleAdminDeletePost}
                onAdminDeleteImage={handleAdminDeleteImage}
                onAdminDeleteComment={handleAdminDeleteComment}
                onAdminTogglePin={handleAdminTogglePin}
                onAdminResolve={handleAdminResolve}
                onAdminAddNote={handleAdminAddNote}
                onOpenImageLightbox={handleOpenImageLightbox}
                onAddComment={handleAddComment}
              />
            ))}
          </div>
        )}
      </main>

      {/* Platform & Fleet Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        isAdmin={isAdmin}
        onOpenAdminPanel={() => {
          setIsSettingsOpen(false);
          setIsAdminPanelOpen(true);
        }}
        onAdminLogin={handleAdminLogin}
        onAdminLogout={handleAdminLogout}
        adminEmail={adminEmail}
        onRefreshFeed={handleManualRefresh}
        postsCount={posts.length}
      />

      {/* First-Time Member Email Verification Modal */}
      <MemberEmailModal
        isOpen={isMemberEmailModalOpen}
        onClose={() => {
          setIsMemberEmailModalOpen(false);
          setPendingPostData(null);
        }}
        onConfirmEmail={handleConfirmMemberEmail}
        initialCallsign={pendingPostData?.authorCallsign}
      />

      {/* Admin Panel Modal */}
      <AdminPanel
        isOpen={isAdminPanelOpen}
        onClose={() => setIsAdminPanelOpen(false)}
        isAdmin={isAdmin}
        onAdminLogin={handleAdminLogin}
        onAdminLogout={handleAdminLogout}
        posts={posts}
        adminLogs={adminLogs}
        onDeletePost={handleAdminDeletePost}
        onDeleteImage={handleAdminDeleteImage}
        onDeleteComment={handleAdminDeleteComment}
        onTogglePin={handleAdminTogglePin}
        onResolveFlag={handleAdminResolve}
        onAddAdminNote={handleAdminAddNote}
        onOpenLightbox={handleOpenImageLightbox}
      />

      {/* Marine AI Mate Modal */}
      <MaritimeAIAssistant
        isOpen={isAIAssistantOpen}
        onClose={() => setIsAIAssistantOpen(false)}
      />

      {/* Image Lightbox Modal */}
      <ImageLightbox
        images={lightboxImages}
        currentIndex={lightboxIndex}
        isOpen={isLightboxOpen}
        onClose={() => setIsLightboxOpen(false)}
        onSelectIndex={setLightboxIndex}
        isAdmin={isAdmin}
        onAdminDeleteImage={(imgId) => {
          // Find post that contains this image
          const parentPost = posts.find(p => p.images?.some(img => img.id === imgId));
          if (parentPost) {
            handleAdminDeleteImage(parentPost.id, imgId);
          }
        }}
      />

      {/* Toast Notification Container */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50">
          <div className={`px-4 py-2.5 rounded-xl shadow-2xl border text-xs font-semibold flex items-center gap-2 text-white ${
            toastMessage.type === 'alert'
              ? 'bg-rose-900 border-rose-700'
              : toastMessage.type === 'info'
                ? 'bg-amber-900 border-amber-700'
                : 'bg-sky-900 border-sky-700'
          }`}>
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>{toastMessage.text}</span>
          </div>
        </div>
      )}

      {/* Clean Footer */}
      <footer className={`mt-8 border-t py-4 px-4 text-center text-xs transition-colors ${
        isDark 
          ? 'border-slate-900 bg-slate-950 text-slate-500' 
          : 'border-slate-200 bg-white text-slate-500 shadow-xs'
      }`}>
        <div className="max-w-3xl mx-auto flex items-center justify-between text-[11px]">
          <div className={`flex items-center gap-1.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            <Anchor className="w-3.5 h-3.5 text-sky-500" />
            <span className={`font-bold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
              Sailors<span className="text-sky-500 font-extrabold">Talk</span>
            </span>
            <span>• Merchant Ship Sailors Community</span>
          </div>
          <span>Zero Sign-Up Required</span>
        </div>
      </footer>
    </div>
  );
}
