import React, { useState } from 'react';
import { 
  Heart, MessageSquare, AlertTriangle, Pin, Flag, 
  Trash2, Send, CheckCircle2, ShieldCheck, Image as ImageIcon, 
  X, Eye, ChevronDown, ChevronUp, AlertCircle, Ship, MapPin
} from 'lucide-react';
import { Post, Comment, PostImage } from '../types';
import { RankInsignia } from './RankInsignia';
import { useTheme } from '../context/ThemeContext';
import { OnlineIndicator } from './OnlineIndicator';

interface Props {
  post: Post;
  isAdmin: boolean;
  onOpenDetail?: (post: Post) => void;
  onToggleSolidarity: (postId: string) => void;
  onFlagPost: (postId: string) => void;
  onAdminDeletePost?: (postId: string) => void;
  onAdminDeleteImage?: (postId: string, imageId: string) => void;
  onAdminDeleteComment?: (commentId: string) => void;
  onAdminTogglePin?: (postId: string) => void;
  onAdminResolve?: (postId: string) => void;
  onAdminAddNote?: (postId: string, note: string) => void;
  onOpenImageLightbox: (images: PostImage[], index: number) => void;
  onAddComment?: (postId: string, commentData: {
    authorRank: string;
    authorCallsign: string;
    vesselType?: string;
    content: string;
    imageUrl?: string;
  }) => Promise<void>;
}

export const PostCard: React.FC<Props> = ({
  post,
  isAdmin,
  onOpenDetail,
  onToggleSolidarity,
  onFlagPost,
  onAdminDeletePost,
  onAdminDeleteImage,
  onAdminDeleteComment,
  onAdminTogglePin,
  onAdminResolve,
  onAdminAddNote,
  onOpenImageLightbox,
  onAddComment
}) => {
  const { isDark } = useTheme();
  const [showComments, setShowComments] = useState(false);
  const [newCommentText, setNewCommentText] = useState('');
  const [commentRank, setCommentRank] = useState('Seaman');
  const [commentCallsign, setCommentCallsign] = useState('');
  const [commentImage, setCommentImage] = useState<string | null>(null);
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [isEditingNote, setIsEditingNote] = useState(false);
  const [noteInput, setNoteInput] = useState(post.adminNote || '');

  const formattedTime = new Date(post.createdAt).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim() || !onAddComment || isSubmittingComment) return;

    setIsSubmittingComment(true);
    try {
      await onAddComment(post.id, {
        authorRank: commentRank,
        authorCallsign: commentCallsign.trim() || `${commentRank} Shipmate`,
        content: newCommentText.trim(),
        imageUrl: commentImage || undefined
      });
      setNewCommentText('');
      setCommentImage(null);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleCommentFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setCommentImage(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveAdminNote = () => {
    if (onAdminAddNote) {
      onAdminAddNote(post.id, noteInput);
      setIsEditingNote(false);
    }
  };

  const commentCount = post.commentsCount || (post.comments ? post.comments.length : 0);

  return (
    <article 
      id={`post-card-${post.id}`}
      className={`border rounded-2xl p-4 sm:p-5 transition-all shadow-sm ${
        post.isPinned 
          ? isDark
            ? 'border-amber-500/60 bg-gradient-to-b from-slate-900 via-slate-900 to-amber-950/20 ring-1 ring-amber-500/30'
            : 'border-amber-400 bg-amber-50/50 ring-1 ring-amber-300'
          : post.isFlagged 
            ? isDark
              ? 'border-rose-600/50 bg-rose-950/10'
              : 'border-rose-300 bg-rose-50/40'
            : isDark
              ? 'bg-slate-900 border-slate-800 hover:border-slate-700'
              : 'bg-white border-slate-200 hover:border-slate-300 shadow-xs'
      }`}
    >
      {/* Header Bar: Author info & Badges */}
      <div className={`flex items-center justify-between gap-3 mb-3 pb-3 border-b ${
        isDark ? 'border-slate-800/80' : 'border-slate-100'
      }`}>
        <div className="flex items-center gap-2.5 flex-wrap">
          <RankInsignia rankName={post.authorRank} />
          <div>
            <div className="flex items-center gap-2">
              <span className={`font-bold text-sm ${isDark ? 'text-slate-200' : 'text-slate-900'}`}>
                {post.authorCallsign}
              </span>
              {/* Green Online Indicator */}
              <OnlineIndicator variant="dot" size="sm" showLabel={false} className="opacity-90" />
              <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${
                isDark 
                  ? 'bg-slate-800 text-sky-300 border-slate-700' 
                  : 'bg-sky-50 text-sky-700 border-sky-200'
              }`}>
                {post.authorRank}
              </span>
            </div>
            <span className={`text-xs font-mono ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              {formattedTime}
            </span>
          </div>
        </div>

        {/* Status badges & Admin Quick Delete */}
        <div className="flex items-center gap-2">
          {post.isPinned && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500 text-slate-950">
              <Pin className="w-3 h-3 fill-current" />
              <span>Notice</span>
            </span>
          )}

          {post.isUrgentSOS && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-600 text-white animate-pulse">
              <AlertTriangle className="w-3 h-3" />
              <span>SOS Urgent</span>
            </span>
          )}

          {/* Direct Admin Control Buttons */}
          {isAdmin && (
            <div className="flex items-center gap-1.5 ml-1">
              <button
                onClick={() => onAdminTogglePin?.(post.id)}
                className={`p-1.5 rounded-lg border text-xs flex items-center gap-1 transition-colors ${
                  post.isPinned 
                    ? 'bg-amber-950 text-amber-300 border-amber-600' 
                    : isDark
                      ? 'bg-slate-800 text-slate-300 border-slate-700 hover:text-amber-400'
                      : 'bg-slate-100 text-slate-700 border-slate-300 hover:text-amber-600'
                }`}
                title="Pin / Unpin post"
              >
                <Pin className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => onAdminDeletePost?.(post.id)}
                className="p-1.5 bg-rose-600/90 hover:bg-rose-600 text-white rounded-lg text-xs flex items-center gap-1 font-bold shadow transition-colors"
                title="Delete this post and all its images"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Delete Post</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Admin Note if present */}
      {post.adminNote && !isEditingNote && (
        <div className={`mb-3 p-2.5 rounded-xl text-xs flex items-start justify-between gap-2 border ${
          isDark 
            ? 'bg-amber-950/40 border-amber-800/60 text-amber-200' 
            : 'bg-amber-50 border-amber-200 text-amber-900'
        }`}>
          <div className="flex items-start gap-1.5">
            <ShieldCheck className={`w-4 h-4 flex-shrink-0 mt-0.5 ${isDark ? 'text-amber-400' : 'text-amber-600'}`} />
            <div>
              <span className={`font-bold mr-1 ${isDark ? 'text-amber-400' : 'text-amber-700'}`}>Admin Notice:</span>
              <span>{post.adminNote}</span>
            </div>
          </div>
          {isAdmin && (
            <button
              onClick={() => setIsEditingNote(true)}
              className="text-[11px] underline text-amber-500 hover:text-amber-400"
            >
              Edit
            </button>
          )}
        </div>
      )}

      {/* Admin Note Edit Box */}
      {isEditingNote && (
        <div className={`mb-3 p-3 rounded-xl space-y-2 border ${
          isDark ? 'bg-slate-950 border-sky-500/50' : 'bg-slate-50 border-sky-400'
        }`}>
          <input
            type="text"
            value={noteInput}
            onChange={(e) => setNoteInput(e.target.value)}
            placeholder="Official admin guidance / warning..."
            className={`w-full border rounded-lg p-2 text-xs ${
              isDark ? 'bg-slate-900 border-slate-700 text-slate-200' : 'bg-white border-slate-300 text-slate-900'
            }`}
          />
          <div className="flex justify-end gap-2">
            <button
              onClick={() => setIsEditingNote(false)}
              className={`px-2 py-1 text-xs rounded ${isDark ? 'bg-slate-800 text-slate-300' : 'bg-slate-200 text-slate-700'}`}
            >
              Cancel
            </button>
            <button
              onClick={handleSaveAdminNote}
              className="px-2 py-1 bg-sky-600 text-white text-xs font-semibold rounded"
            >
              Save Note
            </button>
          </div>
        </div>
      )}

      {/* Main Message Content */}
      <div className="mb-3">
        {post.title && post.title !== post.content.substring(0, 60) && (
          <h3 className={`text-base font-bold mb-1.5 leading-snug ${isDark ? 'text-white' : 'text-slate-900'}`}>
            {post.title}
          </h3>
        )}
        <p className={`text-xs sm:text-sm leading-relaxed whitespace-pre-line ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
          {post.content}
        </p>
      </div>

      {/* Uploaded Images Gallery */}
      {post.images && post.images.length > 0 && (
        <div className="mb-3">
          <div className={`grid gap-2 ${
            post.images.length === 1 ? 'grid-cols-1 sm:grid-cols-2 max-w-lg' : 'grid-cols-2 sm:grid-cols-3'
          }`}>
            {post.images.map((img, idx) => (
              <div 
                key={img.id || idx}
                className={`relative group aspect-video rounded-xl overflow-hidden border cursor-pointer ${
                  isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-100 border-slate-200'
                }`}
                onClick={() => onOpenImageLightbox(post.images, idx)}
              >
                <img 
                  src={img.url} 
                  alt={img.caption || 'Maritime problem photo'} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
                />
                
                {/* Enlarge Hint */}
                <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                  <Eye className="w-5 h-5 text-sky-400" />
                </div>

                {/* Admin direct delete image button */}
                {isAdmin && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onAdminDeleteImage?.(post.id, img.id);
                    }}
                    className="absolute top-1.5 right-1.5 p-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg shadow-md transition-colors z-10"
                    title="Delete this image"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Flagged Status Warning */}
      {post.isFlagged && (
        <div className={`mb-3 p-2 rounded-lg text-xs flex items-center justify-between border ${
          isDark 
            ? 'bg-rose-950/40 border-rose-800/60 text-rose-300' 
            : 'bg-rose-50 border-rose-200 text-rose-800'
        }`}>
          <div className="flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 text-rose-500" />
            <span>Reported for review: {post.flagReason || 'Disputed content'}</span>
          </div>
          {isAdmin && (
            <button
              onClick={() => onAdminResolve?.(post.id)}
              className="text-[11px] font-bold text-emerald-600 hover:underline"
            >
              Approve & Dismiss
            </button>
          )}
        </div>
      )}

      {/* Actions Bar */}
      <div className={`flex items-center justify-between pt-2.5 border-t text-xs ${
        isDark ? 'border-slate-800 text-slate-400' : 'border-slate-100 text-slate-500'
      }`}>
        <div className="flex items-center gap-2">
          {/* Like / Salute */}
          <button
            onClick={() => onToggleSolidarity(post.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border transition-all ${
              (post.solidarityCount || 0) > 0 
                ? isDark
                  ? 'bg-sky-950/70 text-sky-300 border-sky-800'
                  : 'bg-sky-50 text-sky-700 border-sky-200 font-semibold'
                : isDark
                  ? 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
            }`}
            title="Salute / Agree"
          >
            <Heart className={`w-3.5 h-3.5 ${(post.solidarityCount || 0) > 0 ? 'fill-sky-500 text-sky-500' : ''}`} />
            <span>{post.solidarityCount || 0}</span>
            <span className="hidden sm:inline">Support</span>
          </button>

          {/* Toggle Comments Button */}
          <button
            onClick={() => setShowComments(!showComments)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border transition-colors ${
              showComments 
                ? isDark
                  ? 'bg-sky-900/60 text-white border-sky-600'
                  : 'bg-sky-600 text-white border-sky-600'
                : isDark
                  ? 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <MessageSquare className={`w-3.5 h-3.5 ${showComments ? 'text-white' : 'text-sky-500'}`} />
            <span>{commentCount} {commentCount === 1 ? 'Reply' : 'Replies'}</span>
            {showComments ? <ChevronUp className="w-3 h-3 ml-1" /> : <ChevronDown className="w-3 h-3 ml-1" />}
          </button>
        </div>

        {/* Report / Flag button */}
        <button
          onClick={() => onFlagPost(post.id)}
          className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl border transition-colors ${
            post.isFlagged 
              ? isDark
                ? 'bg-rose-950/60 text-rose-400 border-rose-800'
                : 'bg-rose-50 text-rose-700 border-rose-200'
              : isDark
                ? 'bg-slate-950 text-slate-400 hover:text-rose-400 border-slate-800'
                : 'bg-slate-50 text-slate-500 hover:text-rose-600 border-slate-200'
          }`}
          title="Report conflict or abuse to Admin"
        >
          <Flag className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Report</span>
        </button>
      </div>

      {/* Inline Comments Section */}
      {showComments && (
        <div className={`mt-3 pt-3 border-t space-y-3 ${
          isDark ? 'border-slate-800' : 'border-slate-100'
        }`}>
          {/* Comments List */}
          {post.comments && post.comments.length > 0 ? (
            <div className="space-y-2.5">
              {post.comments.map((comment) => (
                <div 
                  key={comment.id} 
                  className={`border rounded-xl p-3 text-xs space-y-1.5 ${
                    isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`font-bold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                        {comment.authorCallsign}
                      </span>
                      <OnlineIndicator variant="dot" size="sm" showLabel={false} className="opacity-80" />
                      <span className={`px-1.5 py-0.5 rounded text-[10px] ${
                        isDark ? 'bg-slate-800 text-sky-300' : 'bg-sky-100 text-sky-800'
                      }`}>
                        {comment.authorRank}
                      </span>
                    </div>

                    {/* Admin delete comment */}
                    {isAdmin && (
                      <button
                        onClick={() => onAdminDeleteComment?.(comment.id)}
                        className="p-1 text-rose-500 hover:bg-rose-500/10 rounded"
                        title="Delete comment"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  <p className={`leading-relaxed whitespace-pre-line ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                    {comment.content}
                  </p>

                  {/* Comment attached photo if any */}
                  {comment.imageUrl && (
                    <div className={`mt-2 w-32 h-24 rounded-lg overflow-hidden border ${
                      isDark ? 'border-slate-700' : 'border-slate-300'
                    }`}>
                      <img 
                        src={comment.imageUrl} 
                        alt="Comment attachment" 
                        className="w-full h-full object-cover cursor-pointer"
                        onClick={() => onOpenImageLightbox([{ id: 'c-img', url: comment.imageUrl! }], 0)}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className={`text-xs italic py-1 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
              No replies yet. Be the first shipmate to offer advice!
            </p>
          )}

          {/* Quick Reply Form */}
          <form onSubmit={handleCommentSubmit} className="space-y-2 pt-1">
            <div className="flex gap-2">
              <input
                type="text"
                value={newCommentText}
                onChange={(e) => setNewCommentText(e.target.value)}
                placeholder="Write your advice or answer..."
                className={`flex-1 border rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-sky-500 ${
                  isDark 
                    ? 'bg-slate-950 border-slate-700 text-slate-200 placeholder:text-slate-500' 
                    : 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400 focus:bg-white'
                }`}
              />

              <button
                type="submit"
                disabled={!newCommentText.trim() || isSubmittingComment}
                className="px-3.5 py-2 bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send</span>
              </button>
            </div>

            {/* Optional Nickname & Photo for comment */}
            <div className="flex items-center gap-2 flex-wrap text-xs">
              <input
                type="text"
                value={commentCallsign}
                onChange={(e) => setCommentCallsign(e.target.value)}
                placeholder="Your Name / Rank (optional)"
                className={`border rounded-lg px-2 py-1 text-[11px] focus:outline-none focus:border-sky-500 max-w-[160px] ${
                  isDark 
                    ? 'bg-slate-950 border-slate-800 text-slate-300' 
                    : 'bg-slate-50 border-slate-300 text-slate-800'
                }`}
              />

              <label className="cursor-pointer flex items-center gap-1 text-[11px] text-sky-500 hover:text-sky-600 font-medium">
                <ImageIcon className="w-3 h-3" />
                <span>Attach Photo</span>
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleCommentFileUpload} 
                  className="hidden" 
                />
              </label>

              {commentImage && (
                <div className="flex items-center gap-1 text-[11px] text-emerald-500">
                  <span>Photo attached</span>
                  <button 
                    type="button" 
                    onClick={() => setCommentImage(null)} 
                    className="text-rose-500 hover:text-rose-600"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
          </form>
        </div>
      )}
    </article>
  );
};

