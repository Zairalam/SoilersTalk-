import React, { useState, useEffect } from 'react';
import { 
  X, ShieldAlert, ShieldCheck, Trash2, Pin, CheckCircle2, 
  AlertTriangle, Image as ImageIcon, MessageSquare, Search, 
  History, Key, Lock, Unlock, Filter, Eye, EyeOff, AlertCircle, 
  FileText, Mail, Users, Copy, Download, Check, Sparkles
} from 'lucide-react';
import { Post, AdminLog, PostImage, RegisteredMember } from '../types';
import { RankInsignia } from './RankInsignia';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  isAdmin: boolean;
  onAdminLogin: (email: string, pass: string) => Promise<boolean>;
  onAdminLogout: () => void;
  posts: Post[];
  adminLogs: AdminLog[];
  onDeletePost: (postId: string) => void;
  onDeleteImage: (postId: string, imageId: string) => void;
  onDeleteComment: (commentId: string) => void;
  onTogglePin: (postId: string) => void;
  onResolveFlag: (postId: string) => void;
  onAddAdminNote: (postId: string, note: string) => void;
  onOpenLightbox: (images: PostImage[], index: number) => void;
}

export const AdminPanel: React.FC<Props> = ({
  isOpen,
  onClose,
  isAdmin,
  onAdminLogin,
  onAdminLogout,
  posts,
  adminLogs,
  onDeletePost,
  onDeleteImage,
  onDeleteComment,
  onTogglePin,
  onResolveFlag,
  onAddAdminNote,
  onOpenLightbox
}) => {
  const [activeTab, setActiveTab] = useState<'conflicts' | 'all-posts' | 'images' | 'members' | 'logs'>('conflicts');
  const [adminEmail, setAdminEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchFilter, setSearchFilter] = useState('');
  const [memberSearch, setMemberSearch] = useState('');
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);
  const [editingNotePostId, setEditingNotePostId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState('');
  const [membersList, setMembersList] = useState<RegisteredMember[]>([]);
  const [isLoadingMembers, setIsLoadingMembers] = useState(false);

  useEffect(() => {
    if (isOpen && isAdmin) {
      fetchMembers();
    }
  }, [isOpen, isAdmin]);

  const fetchMembers = async () => {
    setIsLoadingMembers(true);
    try {
      const res = await fetch('/api/members');
      if (res.ok) {
        const data = await res.json();
        setMembersList(data.members || []);
      }
    } catch (err) {
      console.error('Failed to fetch members:', err);
    } finally {
      setIsLoadingMembers(false);
    }
  };

  const handleCopySingleEmail = (email: string) => {
    navigator.clipboard.writeText(email);
    setCopiedEmail(email);
    setTimeout(() => setCopiedEmail(null), 2000);
  };

  const handleCopyAllEmails = () => {
    if (membersList.length === 0) return;
    const allEmails = membersList.map(m => m.email).join(', ');
    navigator.clipboard.writeText(allEmails);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2500);
  };

  const handleExportCSV = () => {
    if (membersList.length === 0) return;
    const headers = ['Email', 'Callsign', 'Rank', 'Post Count', 'Joined Date'];
    const rows = membersList.map(m => [
      `"${m.email}"`,
      `"${m.lastCallsign || 'Shipmate'}"`,
      `"${m.lastRank || 'Mariner'}"`,
      m.postCount || 0,
      `"${new Date(m.registeredAt).toISOString()}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `maritime_members_list_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!isOpen) return null;

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setIsSubmitting(true);
    try {
      const success = await onAdminLogin(adminEmail, password);
      if (!success) {
        setAuthError('Incorrect email or password. Access is restricted to authorized fleet administrators.');
      } else {
        setPassword('');
      }
    } catch (err) {
      setAuthError('Authentication failed. Please check your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const flaggedPosts = posts.filter(p => p.isFlagged);
  const allImagesList = posts.flatMap(p => 
    (p.images || []).map(img => ({
      ...img,
      postId: p.id,
      postTitle: p.title,
      authorRank: p.authorRank,
      authorCallsign: p.authorCallsign
    }))
  );

  const filteredPosts = posts.filter(p => {
    if (!searchFilter.trim()) return true;
    const q = searchFilter.toLowerCase();
    return (
      p.title.toLowerCase().includes(q) ||
      p.content.toLowerCase().includes(q) ||
      p.authorCallsign.toLowerCase().includes(q) ||
      p.authorRank.toLowerCase().includes(q) ||
      (p.authorEmail && p.authorEmail.toLowerCase().includes(q))
    );
  });

  const filteredMembers = membersList.filter(m => {
    if (!memberSearch.trim()) return true;
    const q = memberSearch.toLowerCase();
    return (
      m.email.toLowerCase().includes(q) ||
      (m.lastCallsign && m.lastCallsign.toLowerCase().includes(q)) ||
      (m.lastRank && m.lastRank.toLowerCase().includes(q))
    );
  });

  return (
    <div 
      id="admin-panel-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-3 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-5xl bg-slate-900 border border-amber-500/40 rounded-2xl shadow-2xl overflow-hidden my-4 text-slate-200 max-h-[90vh] flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* Top Harbor Master Admin Bar */}
        <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-amber-950/50 px-6 py-4 border-b border-amber-500/30 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-400 shadow-md">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                  Harbor Master & Fleet Admin Panel
                </h2>
                {isAdmin && (
                  <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-500 text-slate-950">
                    Active Authority
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                Moderation console to delete abusive messages, remove illicit photos, and resolve seaman conflicts
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isAdmin && (
              <button
                onClick={onAdminLogout}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-750 text-slate-300 text-xs font-medium rounded-lg border border-slate-700 transition-colors"
              >
                Exit Admin
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* If NOT Authenticated, show Admin Email & Password Unlock screen */}
        {!isAdmin ? (
          <div className="p-6 sm:p-8 max-w-md mx-auto my-auto text-center space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/15 border border-amber-400/30 text-amber-400 flex items-center justify-center mx-auto shadow-inner">
              <Lock className="w-8 h-8" />
            </div>

            <div>
              <h3 className="text-lg font-bold text-white">Harbor Master Admin Sign In</h3>
              <p className="text-xs text-slate-400 mt-1">
                Enter your Admin Email ID and Password to manage community posts, delete offensive photos, and resolve seaman disputes.
              </p>
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-3 text-left">
              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">
                  Admin Email ID
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    id="admin-email-input"
                    type="email"
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    placeholder="Enter Admin Email ID"
                    required
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-4 py-2.5 text-xs sm:text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">
                  Admin Password
                </label>
                <div className="relative">
                  <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    id="admin-password-input"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter Admin Password"
                    required
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-10 py-2.5 text-xs sm:text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-amber-500 font-mono"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 p-1"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {authError && (
                <div className="text-xs text-rose-400 bg-rose-950/50 p-2.5 rounded-xl border border-rose-900 leading-relaxed">
                  {authError}
                </div>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 text-xs sm:text-sm font-bold rounded-xl shadow-lg transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{isSubmitting ? 'Authenticating...' : 'Unlock Admin Authority'}</span>
                </button>
              </div>
            </form>

            <div className="text-[11px] text-slate-500 pt-3 border-t border-slate-800 flex items-center justify-between">
              <span>Admin Authentication</span>
              <span>Protected Console</span>
            </div>
          </div>
        ) : (
          /* Logged-In Admin Management Console */
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 p-4 bg-slate-950/80 border-b border-slate-800 text-xs">
              <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-xl">
                <span className="text-slate-400 block text-[11px]">Total Fleet Posts</span>
                <span className="text-lg font-bold text-white">{posts.length}</span>
              </div>

              <div className={`p-3 rounded-xl border ${
                flaggedPosts.length > 0 ? 'bg-rose-950/40 border-rose-800/80 text-rose-300' : 'bg-slate-900/90 border-slate-800'
              }`}>
                <span className="block text-[11px] font-medium">Flagged & Conflict Queue</span>
                <span className="text-lg font-bold flex items-center gap-1.5">
                  {flaggedPosts.length}
                  {flaggedPosts.length > 0 && <span className="text-xs px-1.5 py-0.5 rounded bg-rose-600 text-white animate-pulse">Needs Action</span>}
                </span>
              </div>

              <button 
                onClick={() => {
                  setActiveTab('members');
                  fetchMembers();
                }}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  activeTab === 'members' 
                    ? 'bg-emerald-950/60 border-emerald-500 shadow-md shadow-emerald-950/50 ring-1 ring-emerald-500/50' 
                    : 'bg-slate-900/90 border-slate-800 hover:border-emerald-700/60 hover:bg-slate-900'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-emerald-400 block text-[11px] font-bold uppercase tracking-wider">Total Members</span>
                  <Users className="w-3.5 h-3.5 text-emerald-400" />
                </div>
                <div className="flex items-baseline gap-1.5 mt-0.5">
                  <span className="text-lg font-extrabold text-emerald-400">{membersList.length}</span>
                  <span className="text-[10px] text-slate-400 font-medium">real emails saved</span>
                </div>
              </button>

              <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-xl">
                <span className="text-slate-400 block text-[11px]">Active Uploaded Photos</span>
                <span className="text-lg font-bold text-sky-400">{allImagesList.length}</span>
              </div>

              <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-xl">
                <span className="text-slate-400 block text-[11px]">Moderation Actions</span>
                <span className="text-lg font-bold text-amber-400">{adminLogs.length}</span>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex items-center gap-2 px-6 pt-3 border-b border-slate-800 bg-slate-900 overflow-x-auto">
              <button
                onClick={() => setActiveTab('conflicts')}
                className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === 'conflicts'
                    ? 'border-rose-500 text-rose-400 bg-rose-950/20'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Conflicts & Reported Queue ({flaggedPosts.length})</span>
              </button>

              <button
                onClick={() => setActiveTab('all-posts')}
                className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === 'all-posts'
                    ? 'border-amber-500 text-amber-400 bg-amber-950/20'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Manage All Messages ({posts.length})</span>
              </button>

              <button
                onClick={() => {
                  setActiveTab('members');
                  fetchMembers();
                }}
                className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === 'members'
                    ? 'border-emerald-500 text-emerald-400 bg-emerald-950/20'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Registered Member Database ({membersList.length})</span>
              </button>

              <button
                onClick={() => setActiveTab('images')}
                className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === 'images'
                    ? 'border-sky-500 text-sky-400 bg-sky-950/20'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Manage Photos & Diagrams ({allImagesList.length})</span>
              </button>

              <button
                onClick={() => setActiveTab('logs')}
                className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === 'logs'
                    ? 'border-indigo-500 text-indigo-400 bg-indigo-950/20'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <History className="w-3.5 h-3.5" />
                <span>Audit Log ({adminLogs.length})</span>
              </button>
            </div>

            {/* Tab Contents Area */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
              
              {/* TAB 1: CONFLICTS & ABUSE QUEUE */}
              {activeTab === 'conflicts' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-white">Reported Conflict & Abuse Queue</h4>
                      <p className="text-xs text-slate-400">
                        Review posts flagged by seamen for hostility, inappropriate images, or company policy breaches.
                      </p>
                    </div>
                  </div>

                  {flaggedPosts.length === 0 ? (
                    <div className="text-center py-12 bg-slate-950/40 rounded-2xl border border-slate-800 p-6 space-y-2">
                      <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                      <div className="text-sm font-bold text-slate-200">No Pending Conflict Reports</div>
                      <p className="text-xs text-slate-400 max-w-sm mx-auto">
                        All fleet discussions are currently peaceful and in compliance with maritime conduct guidelines.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {flaggedPosts.map((post) => (
                        <div 
                          key={post.id} 
                          className="bg-slate-950 border border-rose-800/80 rounded-xl p-4 space-y-3 shadow-lg"
                        >
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-0.5 rounded bg-rose-600 text-white font-bold text-[10px] uppercase">
                                Flagged ({post.flagCount || 1} report)
                              </span>
                              <span className="text-xs text-rose-300 font-medium">
                                Reason: {post.flagReason || 'Reported for conflict/abuse'}
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => onResolveFlag(post.id)}
                                className="flex items-center gap-1 px-2.5 py-1 bg-emerald-600/90 hover:bg-emerald-600 text-white text-xs font-bold rounded-lg transition-colors"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Dismiss & Approve</span>
                              </button>

                              <button
                                onClick={() => onDeletePost(post.id)}
                                className="flex items-center gap-1 px-2.5 py-1 bg-rose-700 hover:bg-rose-600 text-white text-xs font-bold rounded-lg transition-colors shadow-sm"
                                title="Purge this reported conflict message"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Purge Post</span>
                              </button>
                            </div>
                          </div>

                          <div className="border-t border-slate-800 pt-2">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <RankInsignia rankName={post.authorRank} />
                              <span className="text-xs font-bold text-white">{post.authorCallsign}</span>
                              <span className="text-xs text-slate-500 font-mono">[{post.vesselType}]</span>
                              {post.authorEmail && (
                                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-950/80 text-emerald-300 border border-emerald-700/80 flex items-center gap-1">
                                  <Mail className="w-3 h-3 text-emerald-400" />
                                  <span>{post.authorEmail}</span>
                                </span>
                              )}
                            </div>
                            <h5 className="text-sm font-bold text-white">{post.title}</h5>
                            <p className="text-xs text-slate-300 mt-1 whitespace-pre-line bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                              {post.content}
                            </p>
                          </div>

                          {/* Images attached */}
                          {post.images && post.images.length > 0 && (
                            <div className="flex gap-2 overflow-x-auto pt-1">
                              {post.images.map((img, idx) => (
                                <div key={img.id} className="relative group flex-shrink-0">
                                  <img 
                                    src={img.url} 
                                    alt="" 
                                    className="w-20 h-20 object-cover rounded-lg border border-slate-700" 
                                  />
                                  <button
                                    onClick={() => onDeleteImage(post.id, img.id)}
                                    className="absolute inset-0 bg-rose-950/80 text-rose-300 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center rounded-lg text-[10px] font-bold transition-opacity"
                                  >
                                    <Trash2 className="w-4 h-4 text-rose-400 mb-0.5" />
                                    <span>Delete Photo</span>
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: ALL POSTS MANAGEMENT */}
              {activeTab === 'all-posts' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="relative flex-1 max-w-sm">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <input
                        type="text"
                        value={searchFilter}
                        onChange={(e) => setSearchFilter(e.target.value)}
                        placeholder="Search posts to moderate..."
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <span className="text-xs text-slate-400">
                      Showing {filteredPosts.length} of {posts.length} posts
                    </span>
                  </div>

                  <div className="space-y-3">
                    {filteredPosts.map((post) => (
                      <div 
                        key={post.id} 
                        className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-2 hover:border-slate-750 transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <div className="flex items-center gap-2 flex-wrap">
                            <RankInsignia rankName={post.authorRank} />
                            <span className="text-xs font-bold text-white">{post.authorCallsign}</span>
                            <span className="text-xs text-slate-500 font-mono">[{post.vesselType}]</span>
                            {post.authorEmail && (
                              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-950/80 text-emerald-300 border border-emerald-700/80 flex items-center gap-1">
                                <Mail className="w-3 h-3 text-emerald-400" />
                                <span>{post.authorEmail}</span>
                              </span>
                            )}
                            {post.isPinned && (
                              <span className="px-1.5 py-0.5 bg-amber-500 text-slate-950 font-bold text-[10px] rounded">
                                Pinned
                              </span>
                            )}
                          </div>

                          {/* Admin post actions */}
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => onTogglePin(post.id)}
                              className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors ${
                                post.isPinned 
                                  ? 'bg-amber-500 text-slate-950' 
                                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                              }`}
                            >
                              <Pin className="w-3 h-3 inline mr-1" />
                              {post.isPinned ? 'Unpin' : 'Pin Notice'}
                            </button>

                            <button
                              onClick={() => {
                                setEditingNotePostId(post.id);
                                setNoteText(post.adminNote || '');
                              }}
                              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-sky-400 rounded text-xs font-semibold transition-colors"
                            >
                              Add Note
                            </button>

                            <button
                              onClick={() => onDeletePost(post.id)}
                              className="px-2.5 py-1 bg-rose-700 hover:bg-rose-600 text-white rounded text-xs font-bold transition-colors shadow-sm"
                              title="Purge message & images"
                            >
                              <Trash2 className="w-3 h-3 inline mr-1" />
                              Delete
                            </button>
                          </div>
                        </div>

                        <div>
                          <h5 className="text-sm font-bold text-white">{post.title}</h5>
                          <p className="text-xs text-slate-400 mt-1 line-clamp-2">{post.content}</p>
                        </div>

                        {/* Inline Note Editor */}
                        {editingNotePostId === post.id && (
                          <div className="mt-2 p-2.5 bg-slate-900 border border-sky-500/50 rounded-lg space-y-2">
                            <label className="text-[11px] font-bold text-sky-400">Harbor Master Official Notice / Warning</label>
                            <input
                              type="text"
                              value={noteText}
                              onChange={(e) => setNoteText(e.target.value)}
                              placeholder="e.g. Verified technical solution by Chief Engineer Vadim"
                              className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 text-xs text-slate-200"
                            />
                            <div className="flex justify-end gap-2">
                              <button
                                onClick={() => setEditingNotePostId(null)}
                                className="px-2 py-0.5 text-xs text-slate-400 hover:text-slate-200"
                              >
                                Cancel
                              </button>
                              <button
                                onClick={() => {
                                  onAddAdminNote(post.id, noteText);
                                  setEditingNotePostId(null);
                                }}
                                className="px-2.5 py-0.5 bg-sky-600 text-white text-xs font-bold rounded"
                              >
                                Save Note
                              </button>
                            </div>
                          </div>
                        )}

                        {post.images && post.images.length > 0 && (
                          <div className="flex items-center gap-2 pt-1">
                            <span className="text-[11px] text-slate-500 font-mono">
                              {post.images.length} photo(s):
                            </span>
                            {post.images.map((img, idx) => (
                              <div key={img.id} className="relative group">
                                <img 
                                  src={img.url} 
                                  alt="" 
                                  className="w-10 h-10 object-cover rounded border border-slate-700" 
                                />
                                <button
                                  onClick={() => onDeleteImage(post.id, img.id)}
                                  className="absolute -top-1 -right-1 bg-rose-600 text-white rounded-full p-0.5 shadow hover:scale-110"
                                  title="Delete this image"
                                >
                                  <X className="w-2.5 h-2.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 3: IMAGES & DIAGRAMS MODERATION */}
              {activeTab === 'images' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-white">All Uploaded Maritime Photos & Documents</h4>
                      <p className="text-xs text-slate-400">
                        Inspect all images across posts. Delete any photos showing sensitive ship coordinates, offensive material, or unauthorized ship documents.
                      </p>
                    </div>
                    <span className="text-xs font-mono text-sky-400 bg-sky-950/60 px-2 py-1 rounded border border-sky-800">
                      {allImagesList.length} Total Photos
                    </span>
                  </div>

                  {allImagesList.length === 0 ? (
                    <div className="text-center py-12 bg-slate-950/30 rounded-xl border border-slate-800 text-slate-400 text-xs">
                      No images currently uploaded in community messages.
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                      {allImagesList.map((img, idx) => (
                        <div 
                          key={img.id}
                          className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden group relative shadow-md"
                        >
                          <div className="aspect-square relative overflow-hidden bg-slate-900">
                            <img 
                              src={img.url} 
                              alt="" 
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                            />
                            <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 p-2">
                              <button
                                onClick={() => onOpenLightbox(allImagesList, idx)}
                                className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-white rounded text-[11px] font-medium flex items-center gap-1"
                              >
                                <Eye className="w-3 h-3" />
                                <span>Inspect</span>
                              </button>

                              <button
                                onClick={() => onDeleteImage(img.postId, img.id)}
                                className="px-2.5 py-1 bg-rose-600 hover:bg-rose-500 text-white rounded text-[11px] font-bold flex items-center gap-1 shadow"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>Delete Photo</span>
                              </button>
                            </div>
                          </div>

                          <div className="p-2 text-[11px] space-y-0.5">
                            <div className="text-slate-300 font-medium truncate">
                              {img.caption || img.name || 'Ship photo'}
                            </div>
                            <div className="text-slate-500 truncate text-[10px]">
                              Post: {img.postTitle}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: REGISTERED MEMBERS DATABASE */}
              {activeTab === 'members' && (
                <div className="space-y-4">
                  {/* Header & Overview Stats */}
                  <div className="bg-slate-950 border border-emerald-500/30 rounded-2xl p-4 sm:p-5 space-y-4">
                    <div className="flex items-start justify-between flex-wrap gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                            <Users className="w-4 h-4" />
                          </span>
                          <h4 className="text-base font-bold text-white tracking-tight">
                            Forum Registered Member Database & Real Email Directory
                          </h4>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">
                          All real email addresses entered by sailors are permanently saved in the server database. You can inspect, copy, search, and export member records below.
                        </p>
                      </div>

                      {/* Quick Action Buttons */}
                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          onClick={handleCopyAllEmails}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600/90 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition-all shadow-sm active:scale-95 cursor-pointer"
                          title="Copy all member emails to clipboard"
                        >
                          {copiedAll ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-200" />
                              <span>Copied {membersList.length} Emails!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy All {membersList.length} Emails</span>
                            </>
                          )}
                        </button>

                        <button
                          onClick={handleExportCSV}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold border border-slate-700 transition-colors cursor-pointer"
                          title="Download member emails and details as CSV"
                        >
                          <Download className="w-3.5 h-3.5 text-sky-400" />
                          <span>Export CSV</span>
                        </button>

                        <button
                          onClick={fetchMembers}
                          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold border border-slate-700 transition-colors"
                        >
                          Refresh
                        </button>
                      </div>
                    </div>

                    {/* Member Stats Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 border-t border-slate-800/80 text-xs">
                      <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-xl flex items-center justify-between">
                        <div>
                          <span className="text-slate-400 block text-[11px]">Total Members Joined</span>
                          <span className="text-xl font-extrabold text-white">{membersList.length} Members</span>
                        </div>
                        <Users className="w-6 h-6 text-emerald-400 opacity-70" />
                      </div>

                      <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-xl flex items-center justify-between">
                        <div>
                          <span className="text-slate-400 block text-[11px]">Real Saved Email IDs</span>
                          <span className="text-xl font-extrabold text-emerald-400">{membersList.length} in Database</span>
                        </div>
                        <Mail className="w-6 h-6 text-emerald-400 opacity-70" />
                      </div>

                      <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-xl flex items-center justify-between">
                        <div>
                          <span className="text-slate-400 block text-[11px]">Total Posts by Members</span>
                          <span className="text-xl font-extrabold text-sky-400">
                            {membersList.reduce((acc, m) => acc + (m.postCount || 0), 0)} Published
                          </span>
                        </div>
                        <FileText className="w-6 h-6 text-sky-400 opacity-70" />
                      </div>
                    </div>
                  </div>

                  {/* Search Bar for Member Directory */}
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <div className="relative flex-1 min-w-[240px]">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <input
                        type="text"
                        value={memberSearch}
                        onChange={(e) => setMemberSearch(e.target.value)}
                        placeholder="Search by real email address, callsign, or duty rank..."
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                    <span className="text-xs text-slate-400 font-medium">
                      Showing {filteredMembers.length} of {membersList.length} registered members
                    </span>
                  </div>

                  {isLoadingMembers ? (
                    <div className="text-center py-12 text-slate-400 text-xs flex flex-col items-center justify-center gap-2">
                      <div className="w-6 h-6 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin"></div>
                      <span>Reading member database from server disk...</span>
                    </div>
                  ) : membersList.length === 0 ? (
                    <div className="text-center py-12 border border-dashed border-slate-800 rounded-2xl p-6 space-y-2 bg-slate-950/40">
                      <Mail className="w-10 h-10 text-slate-600 mx-auto" />
                      <p className="text-sm font-bold text-slate-200">No registered members yet</p>
                      <p className="text-xs text-slate-400 max-w-md mx-auto">
                        When sailors publish their first post and confirm their email address, they will be saved here in the database automatically.
                      </p>
                    </div>
                  ) : filteredMembers.length === 0 ? (
                    <div className="text-center py-10 border border-slate-800 rounded-2xl bg-slate-950/50 p-6 space-y-2">
                      <Search className="w-8 h-8 text-slate-600 mx-auto" />
                      <p className="text-sm font-bold text-slate-200">No members match "{memberSearch}"</p>
                      <button
                        onClick={() => setMemberSearch('')}
                        className="text-xs text-emerald-400 hover:underline font-semibold"
                      >
                        Clear search filter
                      </button>
                    </div>
                  ) : (
                    <div className="border border-slate-800 rounded-xl overflow-hidden bg-slate-950/90 shadow-xl">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-slate-900 text-slate-400 border-b border-slate-800 font-bold uppercase tracking-wider text-[10px]">
                            <tr>
                              <th className="p-3 w-12 text-center">#</th>
                              <th className="p-3">Real Email Address</th>
                              <th className="p-3">Radio Callsign</th>
                              <th className="p-3">Rank / Duty</th>
                              <th className="p-3 text-center">Posts Made</th>
                              <th className="p-3 text-right">Joined Date</th>
                              <th className="p-3 text-center">Action</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/60">
                            {filteredMembers.map((member, index) => {
                              const isAdminMember = member.email.toLowerCase() === 'uzair.alam16@gmail.com';
                              return (
                                <tr 
                                  key={member.email || index} 
                                  className={`hover:bg-slate-900/60 transition-colors ${
                                    isAdminMember ? 'bg-amber-950/20' : ''
                                  }`}
                                >
                                  <td className="p-3 text-center text-slate-500 font-mono text-[11px]">
                                    {index + 1}
                                  </td>
                                  <td className="p-3 font-mono font-bold text-emerald-300">
                                    <div className="flex items-center gap-2">
                                      <Mail className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                                      <span className="text-emerald-300">{member.email}</span>
                                      {isAdminMember && (
                                        <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-500 text-slate-950">
                                          Admin
                                        </span>
                                      )}
                                    </div>
                                  </td>
                                  <td className="p-3 text-slate-200 font-semibold">
                                    {member.lastCallsign || 'Shipmate'}
                                  </td>
                                  <td className="p-3 text-slate-300">
                                    <div className="flex items-center gap-1.5">
                                      <RankInsignia rankName={member.lastRank || 'Mariner'} />
                                      <span>{member.lastRank || 'Mariner'}</span>
                                    </div>
                                  </td>
                                  <td className="p-3 text-center">
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-sky-950 text-sky-300 border border-sky-800">
                                      {member.postCount || 0} {member.postCount === 1 ? 'post' : 'posts'}
                                    </span>
                                  </td>
                                  <td className="p-3 text-right text-slate-400 font-mono text-[11px]">
                                    {new Date(member.registeredAt).toLocaleDateString(undefined, {
                                      year: 'numeric',
                                      month: 'short',
                                      day: 'numeric'
                                    })}
                                  </td>
                                  <td className="p-3 text-center">
                                    <button
                                      onClick={() => handleCopySingleEmail(member.email)}
                                      className={`p-1.5 rounded-lg border text-xs transition-all cursor-pointer ${
                                        copiedEmail === member.email
                                          ? 'bg-emerald-600 text-white border-emerald-500'
                                          : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white hover:bg-slate-700'
                                      }`}
                                      title="Copy email to clipboard"
                                    >
                                      {copiedEmail === member.email ? (
                                        <Check className="w-3.5 h-3.5 text-white" />
                                      ) : (
                                        <Copy className="w-3.5 h-3.5" />
                                      )}
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: AUDIT LOGS */}
              {activeTab === 'logs' && (
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-bold text-white">Harbor Master Action & Audit Trail</h4>
                    <p className="text-xs text-slate-400">
                      Immutable record of all post deletions, image purges, dispute resolutions, and warnings.
                    </p>
                  </div>

                  <div className="space-y-2">
                    {adminLogs.map((log) => (
                      <div 
                        key={log.id} 
                        className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs flex items-start justify-between gap-3 font-mono"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              log.action.includes('deleted') 
                                ? 'bg-rose-950 text-rose-400 border border-rose-900' 
                                : log.action.includes('pinned') 
                                  ? 'bg-amber-950 text-amber-400 border border-amber-900' 
                                  : 'bg-emerald-950 text-emerald-400 border border-emerald-900'
                            }`}>
                              {log.action.replace('_', ' ')}
                            </span>
                            <span className="text-slate-300">{log.details}</span>
                          </div>
                          <div className="text-[11px] text-slate-500">
                            By: {log.adminName}
                          </div>
                        </div>

                        <span className="text-[11px] text-slate-500 whitespace-nowrap">
                          {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          </div>
        )}
      </div>
    </div>
  );
};
