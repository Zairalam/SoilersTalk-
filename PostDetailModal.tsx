import React, { useState } from 'react';
import { 
  X, Heart, MessageSquare, Ship, MapPin, AlertTriangle, 
  Send, Image as ImageIcon, Trash2, CheckCircle2, ShieldCheck, 
  Flag, Pin, Share2, Upload, AlertCircle
} from 'lucide-react';
import { Post, Comment, PostImage } from '../types';
import { RankInsignia } from './RankInsignia';
import { MARITIME_RANKS, SHIP_TYPES } from '../data/maritimeData';

interface Props {
  post: Post | null;
  isOpen: boolean;
  onClose: () => void;
  isAdmin: boolean;
  onToggleSolidarity: (postId: string) => void;
  onAddComment: (postId: string, commentData: {
    authorRank: string;
    authorCallsign: string;
    vesselType?: string;
    content: string;
    imageUrl?: string;
  }) => Promise<void>;
  onFlagPost: (postId: string) => void;
  onFlagComment: (commentId: string) => void;
  onAdminDeletePost?: (postId: string) => void;
  onAdminDeleteImage?: (postId: string, imageId: string) => void;
  onAdminDeleteComment?: (commentId: string) => void;
  onAdminTogglePin?: (postId: string) => void;
  onAdminResolve?: (postId: string) => void;
  onOpenImageLightbox: (images: PostImage[], index: number) => void;
}

export const PostDetailModal: React.FC<Props> = ({
  post,
  isOpen,
  onClose,
  isAdmin,
  onToggleSolidarity,
  onAddComment,
  onFlagPost,
  onFlagComment,
  onAdminDeletePost,
  onAdminDeleteImage,
  onAdminDeleteComment,
  onAdminTogglePin,
  onAdminResolve,
  onOpenImageLightbox
}) => {
  const [commentText, setCommentText] = useState('');
  const [authorRank, setAuthorRank] = useState('Third Officer');
  const [authorCallsign, setAuthorCallsign] = useState('');
  const [commentImage, setCommentImage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  if (!isOpen || !post) return null;

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    setIsSubmitting(true);
    try {
      await onAddComment(post.id, {
        authorRank,
        authorCallsign: authorCallsign.trim() || `Mariner_${Math.floor(100 + Math.random() * 900)}`,
        vesselType: post.vesselType,
        content: commentText.trim(),
        imageUrl: commentImage.trim() || undefined
      });
      setCommentText('');
      setCommentImage('');
    } catch (err) {
      console.error('Failed to post comment', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(`${window.location.origin}#${post.id}`);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div 
      id="post-detail-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-3xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden my-6 text-slate-200 max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Header */}
        <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2 flex-wrap">
            {post.isPinned && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500 text-slate-950">
                <Pin className="w-3 h-3 fill-current" />
                <span>Pinned Fleet Notice</span>
              </span>
            )}
            {post.isUrgentSOS && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-600 text-white animate-pulse">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Urgent SOS</span>
              </span>
            )}
            <span className="text-xs font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
              {post.category}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {isAdmin && (
              <div className="flex items-center gap-1 bg-amber-950/60 border border-amber-800/80 px-2.5 py-1 rounded-lg text-xs text-amber-300">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                <span className="font-semibold">Harbor Master</span>
                
                <button
                  onClick={() => onAdminTogglePin?.(post.id)}
                  className="ml-2 px-2 py-0.5 bg-slate-800 hover:bg-slate-700 rounded text-[11px] text-slate-200"
                >
                  {post.isPinned ? 'Unpin' : 'Pin'}
                </button>

                <button
                  onClick={() => {
                    if (confirm('Admin Action: Delete this entire discussion post?')) {
                      onAdminDeletePost?.(post.id);
                      onClose();
                    }
                  }}
                  className="px-2 py-0.5 bg-rose-700 hover:bg-rose-600 text-white rounded text-[11px] font-bold"
                >
                  Delete Post
                </button>
              </div>
            )}

            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Post Author & Ship Meta */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <RankInsignia rankName={post.authorRank} />
              <div>
                <div className="font-bold text-white text-sm">
                  {post.authorCallsign}
                </div>
                <div className="text-xs text-slate-400 flex items-center gap-2">
                  <span className="flex items-center gap-1">
                    <Ship className="w-3 h-3 text-sky-400" />
                    {post.vesselType}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1 font-mono">
                    <MapPin className="w-3 h-3 text-amber-400" />
                    {post.oceanRegion}
                  </span>
                </div>
              </div>
            </div>

            <div className="text-xs text-slate-400 font-mono">
              {new Date(post.createdAt).toUTCString()}
            </div>
          </div>

          {/* Admin Note Banner */}
          {post.adminNote && (
            <div className="p-3.5 bg-amber-950/40 border border-amber-800/80 rounded-xl text-xs text-amber-200 flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-amber-400 block mb-0.5">Admin Advisory:</span>
                <p>{post.adminNote}</p>
              </div>
            </div>
          )}

          {/* Post Title & Text */}
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-white mb-3 leading-snug">
              {post.title}
            </h1>
            <div className="text-slate-200 text-sm leading-relaxed whitespace-pre-line space-y-2">
              {post.content}
            </div>
          </div>

          {/* Attached Images */}
          {post.images && post.images.length > 0 && (
            <div className="space-y-3 pt-2">
              <h4 className="text-xs font-semibold text-sky-400 uppercase tracking-wider flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Attached Ship Photos & Machinery Schematics ({post.images.length})</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {post.images.map((img, idx) => (
                  <div 
                    key={img.id || idx}
                    className="relative group bg-slate-950 rounded-xl overflow-hidden border border-slate-800 cursor-pointer shadow-md"
                    onClick={() => onOpenImageLightbox(post.images, idx)}
                  >
                    <img 
                      src={img.url} 
                      alt="" 
                      className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {img.caption && (
                      <div className="p-2.5 bg-slate-950/90 border-t border-slate-800 text-xs text-slate-300">
                        {img.caption}
                      </div>
                    )}
                    
                    {isAdmin && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm('Admin Action: Delete this image from post?')) {
                            onAdminDeleteImage?.(post.id, img.id);
                          }
                        }}
                        className="absolute top-2 right-2 p-1.5 bg-rose-600 text-white rounded-lg text-xs font-bold shadow-lg"
                        title="Admin Delete Photo"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Post Action Footer */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-800 text-xs text-slate-400">
            <div className="flex items-center gap-3">
              <button
                onClick={() => onToggleSolidarity(post.id)}
                className="flex items-center gap-1.5 px-3.5 py-1.5 bg-sky-950/60 hover:bg-sky-900/60 text-sky-300 border border-sky-800/60 rounded-xl font-bold transition-colors"
              >
                <Heart className="w-4 h-4 fill-sky-400 text-sky-400" />
                <span>{post.solidarityCount || 0} Fair Winds Salutes</span>
              </button>

              <button
                onClick={handleShare}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-xl transition-colors"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>{copiedLink ? 'Copied!' : 'Share'}</span>
              </button>
            </div>

            <button
              onClick={() => onFlagPost(post.id)}
              className="flex items-center gap-1 text-slate-400 hover:text-rose-400"
              title="Report conflict or maritime safety violation"
            >
              <Flag className="w-3.5 h-3.5" />
              <span>Report Conflict</span>
            </button>
          </div>

          {/* Discussion & Solutions Thread */}
          <div className="pt-4 border-t border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-sky-400" />
                <span>Shipboard Advice & Discussions ({post.comments?.length || 0})</span>
              </h3>
              <span className="text-xs text-slate-400">
                Zero sign-up • Instant answers from global mariners
              </span>
            </div>

            {/* List of comments */}
            <div className="space-y-3">
              {post.comments && post.comments.length > 0 ? (
                post.comments.map((comment) => (
                  <div 
                    key={comment.id}
                    className={`p-4 rounded-xl border text-xs sm:text-sm transition-all ${
                      comment.isHelpfulAccepted 
                        ? 'bg-emerald-950/30 border-emerald-800/80 ring-1 ring-emerald-500/30' 
                        : 'bg-slate-950/60 border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <RankInsignia rankName={comment.authorRank} />
                        <span className="font-semibold text-slate-200">
                          {comment.authorCallsign}
                        </span>
                        {comment.vesselType && (
                          <span className="text-[11px] text-slate-400 font-mono">
                            [{comment.vesselType}]
                          </span>
                        )}
                        <span className="text-slate-600">•</span>
                        <span className="text-[11px] text-slate-500 font-mono">
                          {new Date(comment.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {comment.isHelpfulAccepted && (
                          <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Accepted Solution</span>
                          </span>
                        )}

                        {isAdmin && (
                          <button
                            onClick={() => {
                              if (confirm('Admin Action: Delete this comment for abuse/conflict?')) {
                                onAdminDeleteComment?.(comment.id);
                              }
                            }}
                            className="p-1 text-slate-400 hover:text-rose-400 rounded transition-colors"
                            title="Admin Delete Comment"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}

                        <button
                          onClick={() => onFlagComment(comment.id)}
                          className="p-1 text-slate-500 hover:text-rose-400 transition-colors"
                          title="Flag comment"
                        >
                          <Flag className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    <p className="text-slate-300 leading-relaxed whitespace-pre-line">
                      {comment.content}
                    </p>

                    {comment.imageUrl && (
                      <div className="mt-2.5">
                        <img 
                          src={comment.imageUrl} 
                          alt="Comment attachment" 
                          className="max-h-48 rounded-lg border border-slate-800 object-cover cursor-pointer"
                          onClick={() => onOpenImageLightbox([{ id: 'c-img', url: comment.imageUrl! }], 0)}
                        />
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="text-center py-6 bg-slate-950/30 rounded-xl border border-slate-800/60 text-slate-400 text-xs">
                  No replies yet from the fleet. Be the first shipmate to offer practical guidance!
                </div>
              )}
            </div>

            {/* Zero Sign-Up Reply Box */}
            <form onSubmit={handleSubmitComment} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-sky-400 flex items-center gap-1.5">
                  <Send className="w-3.5 h-3.5" />
                  <span>Transmit Advice / Reply to Shipmate</span>
                </span>
                <span className="text-[11px] text-emerald-400 font-medium">
                  Instant post • No login
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Your Maritime Rank</label>
                  <select
                    value={authorRank}
                    onChange={(e) => setAuthorRank(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-1.5 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
                  >
                    {MARITIME_RANKS.map((r) => (
                      <option key={r.name} value={r.name}>{r.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Your Callsign / Name</label>
                  <input
                    type="text"
                    value={authorCallsign}
                    onChange={(e) => setAuthorCallsign(e.target.value)}
                    placeholder="e.g. ChiefEng_Tom or DeckCadet"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-1.5 text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              <div>
                <textarea
                  rows={3}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Provide technical advice, checklist tips, port contact info, or solution..."
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-xs sm:text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <input
                  type="url"
                  value={commentImage}
                  onChange={(e) => setCommentImage(e.target.value)}
                  placeholder="Optional image URL (diagram, part photo)"
                  className="flex-1 max-w-sm bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-sky-500"
                />

                <button
                  type="submit"
                  disabled={isSubmitting || !commentText.trim()}
                  className="flex items-center gap-1.5 px-4 py-2 bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition-colors shadow-md shadow-sky-950/50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Advice</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
