import React, { useState, useRef } from 'react';
import { 
  Send, Image as ImageIcon, X, AlertTriangle, 
  Anchor, Sparkles, Plus, CheckCircle2, Shield, AlertCircle, HardDrive
} from 'lucide-react';
import { PostImage, Department, PostCategory } from '../types';
import { MARITIME_RANKS } from '../data/maritimeData';
import { useTheme } from '../context/ThemeContext';
import { OnlineIndicator } from './OnlineIndicator';

const MAX_IMAGE_SIZE_BYTES = 500 * 1024; // 500 KB limit (512,000 bytes)
const MAX_IMAGE_SIZE_KB = 500;
const MAX_IMAGES_COUNT = 2; // Maximum 2 images per post

interface Props {
  onPostSubmit: (postData: {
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
  }) => Promise<void>;
}

export const SimplePostBox: React.FC<Props> = ({ onPostSubmit }) => {
  const { isDark } = useTheme();
  const [content, setContent] = useState('');
  const [authorName, setAuthorName] = useState(() => {
    try {
      return localStorage.getItem('sailor_member_callsign') || '';
    } catch {
      return '';
    }
  });
  const [rank, setRank] = useState('3rd Engineer');
  const [department, setDepartment] = useState<Department>('engine');
  const [category, setCategory] = useState<PostCategory>('Machinery & Engine Troubleshooting');
  const [isUrgent, setIsUrgent] = useState(false);
  const [images, setImages] = useState<PostImage[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [showImageInput, setShowImageInput] = useState(false);
  const [isPosting, setIsPosting] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const registeredEmail = typeof window !== 'undefined' ? localStorage.getItem('sailor_member_email') : null;

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadError(null);

    if (images.length >= MAX_IMAGES_COUNT) {
      setUploadError(`Maximum 2 photos allowed per post. Please remove an existing photo first.`);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    const availableSlots = MAX_IMAGES_COUNT - images.length;
    const fileArray = Array.from(files);
    const filesToProcess = fileArray.slice(0, availableSlots);
    const rejectedFiles: string[] = [];

    if (fileArray.length > availableSlots) {
      rejectedFiles.push(`${fileArray.length - availableSlots} extra file(s) ignored (max 2 photos per post)`);
    }

    filesToProcess.forEach((file: File) => {
      if (!file.type.startsWith('image/')) {
        rejectedFiles.push(`${file.name} (not an image)`);
        return;
      }

      // Check strict 500 KB limit
      if (file.size > MAX_IMAGE_SIZE_BYTES) {
        const fileSizeKb = Math.round(file.size / 1024);
        rejectedFiles.push(`"${file.name}" (${fileSizeKb} KB - exceeds 500 KB limit)`);
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const base64Url = event.target?.result as string;
        if (base64Url) {
          setImages(prev => {
            if (prev.length >= MAX_IMAGES_COUNT) return prev;
            return [
              ...prev,
              {
                id: `img-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
                url: base64Url,
                name: file.name,
                caption: file.name.replace(/\.[^/.]+$/, ""),
                sizeKb: Math.round(file.size / 1024)
              }
            ];
          });
        }
      };
      reader.readAsDataURL(file);
    });

    if (rejectedFiles.length > 0) {
      setUploadError(
        `Upload notice: ${rejectedFiles.join(', ')}. Maximum 2 images (≤500 KB each) accepted.`
      );
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleAddImageUrl = () => {
    if (!imageUrlInput.trim()) return;
    setUploadError(null);

    if (images.length >= MAX_IMAGES_COUNT) {
      setUploadError(`Maximum 2 photos allowed per post. Please remove an existing photo first.`);
      return;
    }

    // If it's a data url, check size
    if (imageUrlInput.startsWith('data:image/')) {
      const approxBytes = Math.round((imageUrlInput.length * 3) / 4);
      if (approxBytes > MAX_IMAGE_SIZE_BYTES) {
        setUploadError(`Pasted image is ${Math.round(approxBytes / 1024)} KB. Only images 500 KB or below are accepted.`);
        return;
      }
    }

    setImages(prev => {
      if (prev.length >= MAX_IMAGES_COUNT) return prev;
      return [
        ...prev,
        {
          id: `img-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
          url: imageUrlInput.trim(),
          caption: 'Shipboard Photo',
          sizeKb: undefined
        }
      ];
    });
    setImageUrlInput('');
    setShowImageInput(false);
  };

  const handleRemoveImage = (indexToRemove: number) => {
    setImages(prev => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || isPosting) return;

    setIsPosting(true);
    try {
      // Auto-determine category and department based on quick presets if needed
      await onPostSubmit({
        title: content.trim().substring(0, 60),
        content: content.trim(),
        authorRank: rank,
        authorCallsign: authorName.trim() || `${rank} Sailor`,
        vesselType: 'Merchant Vessel',
        department: department,
        category: category,
        oceanRegion: 'Active Sea Route',
        images: images,
        isUrgentSOS: isUrgent
      });

      // Reset form
      setContent('');
      setImages([]);
      setIsUrgent(false);
      setIsExpanded(false);
      setUploadError(null);
    } catch (err) {
      console.error(err);
    } finally {
      setIsPosting(false);
    }
  };

  return (
    <div 
      id="simple-post-box" 
      className={`border rounded-2xl p-4 sm:p-5 shadow-lg space-y-3 transition-colors ${
        isDark 
          ? 'bg-slate-900 border-slate-800 text-slate-100' 
          : 'bg-white border-slate-200 text-slate-800 shadow-md'
      }`}
    >
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold ${
            isDark 
              ? 'bg-sky-600/20 text-sky-400 border border-sky-500/30' 
              : 'bg-sky-50 text-sky-600 border border-sky-200'
          }`}>
            <Anchor className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className={`text-sm sm:text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Post a Problem or Question
              </h3>
              <OnlineIndicator variant="dot" size="sm" showLabel={true} />
            </div>
            <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'} flex items-center gap-1.5`}>
              {registeredEmail ? (
                <>
                  <span className="text-emerald-500 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Member Verified
                  </span>
                  <span>• Instant 1-click posting active</span>
                </>
              ) : (
                <span>Direct broadcast to seamen worldwide. Quick 1-time email on first post.</span>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isUrgent && (
            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 animate-pulse border ${
              isDark 
                ? 'bg-rose-950 text-rose-300 border-rose-700' 
                : 'bg-rose-50 text-rose-700 border-rose-200'
            }`}>
              <AlertTriangle className="w-3 h-3 text-rose-500" />
              SOS Urgent
            </span>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        {/* Main Textarea */}
        <div className="relative">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onFocus={() => setIsExpanded(true)}
            placeholder="Describe your machinery problem, deck issue, port experience, or question..."
            rows={isExpanded || images.length > 0 ? 3 : 2}
            className={`w-full border rounded-xl p-3.5 text-sm transition-all resize-none focus:outline-none focus:ring-2 focus:ring-sky-500/30 ${
              isDark 
                ? 'bg-slate-950 border-slate-700/80 text-slate-100 placeholder:text-slate-500 focus:border-sky-500' 
                : 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-sky-500'
            }`}
          />
        </div>

        {/* Upload Error / 500 KB Limit Alert Banner */}
        {uploadError && (
          <div className={`p-3 rounded-xl border flex items-start justify-between gap-2 text-xs animate-shake ${
            isDark 
              ? 'bg-rose-950/80 border-rose-600/80 text-rose-200' 
              : 'bg-rose-50 border-rose-300 text-rose-800'
          }`}>
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
              <div>
                <strong className="font-bold block text-rose-400">Image Size Exceeded (Max 500 KB)</strong>
                <p className="mt-0.5 text-xs leading-relaxed">{uploadError}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setUploadError(null)}
              className="p-1 hover:bg-rose-800/40 rounded transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Uploaded Images Preview Strip */}
        {images.length > 0 && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className={`font-semibold flex items-center gap-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                <ImageIcon className="w-3 h-3 text-sky-400" />
                Attached Photos ({images.length})
              </span>
              <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                All photos ≤ 500 KB Cap
              </span>
            </div>
            <div className="flex items-center gap-2.5 overflow-x-auto py-1">
              {images.map((img, idx) => (
                <div key={img.id || idx} className={`relative group flex-shrink-0 w-24 h-24 rounded-xl overflow-hidden border ${
                  isDark ? 'border-slate-700 bg-slate-950' : 'border-slate-300 bg-slate-100'
                }`}>
                  <img 
                    src={img.url} 
                    alt="Upload preview" 
                    className="w-full h-full object-cover" 
                  />
                  {img.sizeKb && (
                    <div className="absolute bottom-0 inset-x-0 bg-slate-950/80 backdrop-blur-xs px-1 py-0.5 text-[9px] font-mono text-center text-emerald-300">
                      {img.sizeKb} KB
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(idx)}
                    className="absolute top-1 right-1 p-1 bg-rose-600 hover:bg-rose-500 text-white rounded-full transition-colors shadow-md"
                    title="Remove image"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Image Link Input if toggled */}
        {showImageInput && (
          <div className={`flex items-center gap-2 p-2 border rounded-xl ${
            isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-300'
          }`}>
            <input
              type="url"
              value={imageUrlInput}
              onChange={(e) => setImageUrlInput(e.target.value)}
              placeholder="Paste photo web URL (e.g. https://...)"
              className={`flex-1 bg-transparent text-xs focus:outline-none px-2 ${
                isDark ? 'text-slate-200 placeholder:text-slate-500' : 'text-slate-800 placeholder:text-slate-400'
              }`}
            />
            <button
              type="button"
              onClick={handleAddImageUrl}
              className="px-3 py-1 bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold rounded-lg"
            >
              Add
            </button>
            <button
              type="button"
              onClick={() => setShowImageInput(false)}
              className={`p-1 ${isDark ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-800'}`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Quick details (Visible when user focuses or expands) */}
        {isExpanded && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
            {/* Rank / Role */}
            <div>
              <label className={`text-[11px] font-semibold block mb-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                Your Rank / Title
              </label>
              <select
                value={rank}
                onChange={(e) => {
                  setRank(e.target.value);
                  // Auto set department
                  if (e.target.value.includes('Engineer') || e.target.value.includes('Fitter') || e.target.value.includes('Motorman') || e.target.value.includes('ETO')) {
                    setDepartment('engine');
                    setCategory('Machinery & Engine Troubleshooting');
                  } else if (e.target.value.includes('Captain') || e.target.value.includes('Officer') || e.target.value.includes('Mate') || e.target.value.includes('Bosun') || e.target.value.includes('AB') || e.target.value.includes('Ordinary Seaman')) {
                    setDepartment('deck');
                    setCategory('Deck Operations & Cargo Handling');
                  } else if (e.target.value.includes('Cook') || e.target.value.includes('Baker') || e.target.value.includes('Messman') || e.target.value.includes('Steward')) {
                    setDepartment('catering');
                    setCategory('Galley, Provisions & Catering');
                  }
                }}
                className={`w-full border rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-sky-500 ${
                  isDark 
                    ? 'bg-slate-950 border-slate-800 text-slate-200' 
                    : 'bg-slate-50 border-slate-300 text-slate-800'
                }`}
              >
                {MARITIME_RANKS.map((r) => (
                  <option key={r.name} value={r.name}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Optional Nickname / Callsign */}
            <div>
              <label className={`text-[11px] font-semibold block mb-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                Display Name (Optional)
              </label>
              <input
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="e.g. Sailor Dan"
                className={`w-full border rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-sky-500 ${
                  isDark 
                    ? 'bg-slate-950 border-slate-800 text-slate-200 placeholder:text-slate-500' 
                    : 'bg-slate-50 border-slate-300 text-slate-800 placeholder:text-slate-400'
                }`}
              />
            </div>

            {/* Topic Category */}
            <div>
              <label className={`text-[11px] font-semibold block mb-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                Topic Area
              </label>
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value as PostCategory);
                  if (e.target.value.includes('Engine') || e.target.value.includes('Machinery')) {
                    setDepartment('engine');
                  } else if (e.target.value.includes('Deck') || e.target.value.includes('Cargo')) {
                    setDepartment('deck');
                  } else if (e.target.value.includes('Galley') || e.target.value.includes('Catering') || e.target.value.includes('Provisions')) {
                    setDepartment('catering');
                  } else if (e.target.value.includes('Safety') || e.target.value.includes('Audit')) {
                    setDepartment('safety_compliance');
                  } else {
                    setDepartment('general');
                  }
                }}
                className={`w-full border rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-sky-500 ${
                  isDark 
                    ? 'bg-slate-950 border-slate-800 text-slate-200' 
                    : 'bg-slate-50 border-slate-300 text-slate-800'
                }`}
              >
                <option value="Machinery & Engine Troubleshooting">Engine & Machinery</option>
                <option value="Deck Operations & Cargo Handling">Deck & Cargo</option>
                <option value="Galley, Provisions & Catering">Galley & Catering</option>
                <option value="Safety Drills, SOLAS & PSC Audits">Safety & Audits</option>
                <option value="Port Guides & Shore Leave">Ports & Shore Leave</option>
                <option value="MLC 2006, Contracts & Crew Rights">Crew Rights & Contracts</option>
                <option value="Life Aboard & Sea Stories">General Sea Life</option>
              </select>
            </div>
          </div>
        )}

        {/* Bottom Actions Bar */}
        <div className={`flex flex-wrap items-center justify-between gap-2 pt-2 border-t ${
          isDark ? 'border-slate-800/80' : 'border-slate-200'
        }`}>
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {/* File Upload Hidden Input */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept="image/*"
              multiple
              className="hidden"
            />

            {/* Add Photo Button with Max 2 and 500 KB Cap badges */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={images.length >= MAX_IMAGES_COUNT}
              className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors flex-shrink-0 cursor-pointer ${
                images.length >= MAX_IMAGES_COUNT
                  ? 'opacity-60 cursor-not-allowed bg-slate-900 text-slate-500 border-slate-800'
                  : isDark 
                    ? 'bg-slate-800 hover:bg-slate-700 text-sky-400 hover:text-sky-300 border-slate-700' 
                    : 'bg-slate-100 hover:bg-slate-200 text-sky-700 hover:text-sky-800 border-slate-300'
              }`}
              title="Attach photos (Maximum 2 photos per post, up to 500 KB each)"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>{images.length >= MAX_IMAGES_COUNT ? 'Max 2 Photos' : `Add Photos (${images.length}/2)`}</span>
              <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded font-bold ${
                isDark ? 'bg-slate-900 text-amber-300 border border-amber-500/30' : 'bg-white text-amber-700 border border-amber-300'
              }`}>
                ≤500 KB
              </span>
            </button>

            {/* Web URL Photo Button */}
            <button
              type="button"
              onClick={() => setShowImageInput(!showImageInput)}
              className={`hidden sm:inline-flex text-xs px-2 py-1 ${
                isDark ? 'text-slate-400 hover:text-slate-300' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              URL
            </button>

            {/* Urgent SOS Toggle */}
            <button
              type="button"
              onClick={() => setIsUrgent(!isUrgent)}
              className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-all flex-shrink-0 cursor-pointer ${
                isUrgent
                  ? isDark 
                    ? 'bg-rose-950 text-rose-300 border-rose-600' 
                    : 'bg-rose-100 text-rose-800 border-rose-300'
                  : isDark 
                    ? 'bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700' 
                    : 'bg-slate-100 text-slate-600 border-slate-300 hover:border-slate-400'
              }`}
            >
              <AlertTriangle className={`w-3.5 h-3.5 ${isUrgent ? 'text-rose-500 fill-rose-500/20' : 'text-slate-400'}`} />
              <span>SOS Urgent Help</span>
            </button>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={!content.trim() || isPosting}
            className="flex items-center gap-1.5 px-3.5 sm:px-4 py-1.5 sm:py-2 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-bold rounded-xl shadow-md shadow-sky-500/20 transition-all active:scale-95 cursor-pointer ml-auto"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{isPosting ? 'Posting...' : 'Post Message'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

