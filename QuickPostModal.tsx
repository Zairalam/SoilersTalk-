import React, { useState, useRef } from 'react';
import { 
  X, Image as ImageIcon, Upload, AlertTriangle, Ship, 
  MapPin, CheckCircle2, ShieldCheck, Sparkles, Anchor, Trash2, Plus
} from 'lucide-react';
import { Department, ShipType, OceanRegion, PostCategory, PostImage } from '../types';
import { MARITIME_RANKS, SHIP_TYPES, OCEAN_REGIONS, POST_CATEGORIES } from '../data/maritimeData';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (postData: {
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

export const QuickPostModal: React.FC<Props> = ({ isOpen, onClose, onSubmit }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [authorRank, setAuthorRank] = useState('Second Officer');
  const [authorCallsign, setAuthorCallsign] = useState('');
  const [department, setDepartment] = useState<Department>('bridge');
  const [vesselType, setVesselType] = useState<ShipType>('Container Ship');
  const [category, setCategory] = useState<PostCategory>('Machinery & Engine Troubleshooting');
  const [oceanRegion, setOceanRegion] = useState<OceanRegion>('Indian Ocean');
  const [isUrgentSOS, setIsUrgentSOS] = useState(false);
  const [images, setImages] = useState<PostImage[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  // Handle department auto-sync when rank changes
  const handleRankChange = (newRank: string) => {
    setAuthorRank(newRank);
    const r = MARITIME_RANKS.find(item => item.name === newRank);
    if (r) {
      if (r.category === 'Engine') setDepartment('engine');
      else if (r.category === 'Bridge') setDepartment('bridge');
      else if (r.category === 'Deck') setDepartment('deck');
      else if (r.category === 'Galley') setDepartment('catering');
      else setDepartment('general');
    }
  };

  // Convert File to base64 Data URL with strict 500 KB cap and max 2 photos
  const handleFileUpload = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setErrorMsg('');

    const MAX_IMAGE_SIZE_BYTES = 500 * 1024; // 500 KB (512,000 bytes)
    const MAX_IMAGES_COUNT = 2;

    if (images.length >= MAX_IMAGES_COUNT) {
      setErrorMsg('Maximum 2 images allowed per post. Please remove an existing photo to upload another.');
      return;
    }

    const availableSlots = MAX_IMAGES_COUNT - images.length;
    const fileArray = Array.from(files);
    const filesToProcess = fileArray.slice(0, availableSlots);
    const rejectedFiles: string[] = [];

    if (fileArray.length > availableSlots) {
      rejectedFiles.push(`${fileArray.length - availableSlots} extra file(s) ignored (max 2 images allowed)`);
    }

    filesToProcess.forEach((file) => {
      if (!file.type.startsWith('image/')) {
        rejectedFiles.push(`${file.name} (not an image)`);
        return;
      }

      if (file.size > MAX_IMAGE_SIZE_BYTES) {
        const sizeKb = Math.round(file.size / 1024);
        rejectedFiles.push(`"${file.name}" (${sizeKb} KB - exceeds 500 KB cap)`);
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const url = e.target?.result as string;
        if (url) {
          setImages(prev => {
            if (prev.length >= MAX_IMAGES_COUNT) return prev;
            return [
              ...prev,
              {
                id: `img-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
                url,
                name: file.name,
                caption: '',
                sizeKb: Math.round(file.size / 1024)
              }
            ];
          });
        }
      };
      reader.readAsDataURL(file);
    });

    if (rejectedFiles.length > 0) {
      setErrorMsg(
        `Upload notice: ${rejectedFiles.join(', ')}. Maximum 2 images (≤500 KB each) accepted per post.`
      );
    }
  };

  const handleAddImageUrl = () => {
    if (!imageUrlInput.trim()) return;
    setErrorMsg('');

    if (images.length >= 2) {
      setErrorMsg('Maximum 2 images allowed per post. Please remove an existing image first.');
      return;
    }

    if (imageUrlInput.startsWith('data:image/')) {
      const approxBytes = Math.round((imageUrlInput.length * 3) / 4);
      if (approxBytes > 500 * 1024) {
        setErrorMsg(`Pasted image is ${Math.round(approxBytes / 1024)} KB. Only images 500 KB or below are accepted.`);
        return;
      }
    }

    setImages(prev => {
      if (prev.length >= 2) return prev;
      return [
        ...prev,
        {
          id: `img-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          url: imageUrlInput.trim(),
          name: 'Web Image',
          caption: ''
        }
      ];
    });
    setImageUrlInput('');
  };

  const handleRemoveImage = (id: string) => {
    setImages(prev => prev.filter(img => img.id !== id));
  };

  const handleUpdateCaption = (id: string, caption: string) => {
    setImages(prev => prev.map(img => img.id === id ? { ...img, caption } : img));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!title.trim()) {
      setErrorMsg('Please provide a descriptive title for your maritime problem / topic.');
      return;
    }
    if (!content.trim()) {
      setErrorMsg('Please describe your question or situation with details.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        content: content.trim(),
        authorRank,
        authorCallsign: authorCallsign.trim() || `Seaman_${Math.floor(100 + Math.random() * 900)}`,
        vesselType,
        department,
        category,
        oceanRegion,
        images,
        isUrgentSOS
      });
      // Reset
      setTitle('');
      setContent('');
      setImages([]);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to submit post. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div 
      id="quick-post-modal" 
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden my-6 text-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-850 to-sky-950 px-6 py-4 border-b border-slate-700/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-sky-500/20 border border-sky-400/30 text-sky-400">
              <Anchor className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                Broadcast Sailor Post
                <span className="text-[11px] bg-emerald-950/80 text-emerald-400 border border-emerald-800 px-2 py-0.5 rounded-full font-medium">
                  Instant • No Sign-Up
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Share problems, ask technical questions, upload machinery photos, or request port advice
              </p>
            </div>
          </div>
          <button 
            id="close-post-modal-btn"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {errorMsg && (
            <div className="p-3 bg-rose-950/60 border border-rose-800 text-rose-300 rounded-xl text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 text-rose-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Quick Identity Section */}
          <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-3">
            <div className="text-xs font-semibold text-sky-400 uppercase tracking-wider flex items-center gap-1.5">
              <Ship className="w-3.5 h-3.5" />
              <span>Mariner Profile (Zero Registration Required)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Your Shipboard Rank / Role *
                </label>
                <select
                  id="author-rank-select"
                  value={authorRank}
                  onChange={(e) => handleRankChange(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
                >
                  {MARITIME_RANKS.map((r) => (
                    <option key={r.name} value={r.name}>
                      {r.name} [{r.category}]
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Mariner Callsign / Nickname (Optional)
                </label>
                <input
                  id="author-callsign-input"
                  type="text"
                  value={authorCallsign}
                  onChange={(e) => setAuthorCallsign(e.target.value)}
                  placeholder="e.g. DeckMate_Pacific or Alex_Bulker"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Vessel Type
                </label>
                <select
                  id="vessel-type-select"
                  value={vesselType}
                  onChange={(e) => setVesselType(e.target.value as ShipType)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
                >
                  {SHIP_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Current Ocean Area / Sea Region
                </label>
                <select
                  id="ocean-region-select"
                  value={oceanRegion}
                  onChange={(e) => setOceanRegion(e.target.value as OceanRegion)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
                >
                  {OCEAN_REGIONS.map((region) => (
                    <option key={region} value={region}>
                      {region}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Topic Category & Urgent SOS */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Category / Department Focus *
              </label>
              <select
                id="post-category-select"
                value={category}
                onChange={(e) => setCategory(e.target.value as PostCategory)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
              >
                {POST_CATEGORIES.map((cat) => (
                  <option key={cat.category} value={cat.category}>
                    {cat.category}
                  </option>
                ))}
              </select>
            </div>

            <div className="pt-2 sm:pt-4">
              <label 
                className={`flex items-center gap-2 p-2.5 rounded-xl border cursor-pointer select-none transition-all ${
                  isUrgentSOS 
                    ? 'bg-rose-950/80 border-rose-600 text-rose-300 ring-2 ring-rose-500/20' 
                    : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:border-slate-600'
                }`}
              >
                <input
                  type="checkbox"
                  checked={isUrgentSOS}
                  onChange={(e) => setIsUrgentSOS(e.target.checked)}
                  className="rounded border-slate-700 text-rose-600 focus:ring-rose-500 w-4 h-4 bg-slate-900"
                />
                <div className="text-xs">
                  <span className="font-bold flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                    Urgent SOS
                  </span>
                  <span className="text-[10px] block opacity-80">Critical advice needed</span>
                </div>
              </label>
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Discussion Topic / Problem Title *
            </label>
            <input
              id="post-title-input"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. MAN B&W Exhaust Valve Actuator pressure dropping alarm, or Singapore port shore pass rules..."
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500 font-medium"
            />
          </div>

          {/* Content Description */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Detailed Description & Questions *
            </label>
            <textarea
              id="post-content-textarea"
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Explain the problem, current ship parameters, symptoms, what tests you already carried out, or questions on MLC contract / port conditions..."
              className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3.5 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500 leading-relaxed"
            />
          </div>

          {/* Image & Photo Attachment Suite */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4 text-sky-400" />
                <span>Upload Photos / Machinery Diagrams (Max 2 Photos)</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  ≤500 KB Each
                </span>
              </label>
              <span className="text-[11px] text-slate-400 font-mono">
                {images.length}/2 attached
              </span>
            </div>

            {/* Drop Zone & File Selector */}
            <div 
              onClick={() => {
                if (images.length < 2) {
                  fileInputRef.current?.click();
                } else {
                  setErrorMsg('Maximum 2 photos limit reached for this post.');
                }
              }}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFileUpload(e.dataTransfer.files);
              }}
              className={`border-2 border-dashed rounded-xl p-4 text-center transition-colors ${
                images.length >= 2
                  ? 'border-slate-800 bg-slate-950/20 opacity-60 cursor-not-allowed'
                  : 'border-slate-700 hover:border-sky-500/70 bg-slate-950/40 hover:bg-slate-950/70 cursor-pointer'
              }`}
            >
              <Upload className="w-6 h-6 text-sky-400 mx-auto mb-1.5" />
              <p className="text-xs text-slate-300 font-medium">
                {images.length >= 2 ? 'Maximum 2 photos added' : 'Click to browse or drag & drop ship photos here (Max 2)'}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Accepted: JPG, PNG, WEBP — strictly ≤500 KB per photo, max 2 photos per post
              </p>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*"
                onChange={(e) => handleFileUpload(e.target.files)}
                className="hidden"
              />
            </div>

            {/* URL Paste Option */}
            <div className="flex items-center gap-2">
              <input
                type="url"
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                disabled={images.length >= 2}
                placeholder={images.length >= 2 ? "Maximum 2 images limit reached" : "Or paste an image web link (https://...)"}
                className="flex-1 bg-slate-800 border border-slate-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg px-3 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
              />
              <button
                type="button"
                onClick={handleAddImageUrl}
                disabled={!imageUrlInput.trim() || images.length >= 2}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 text-xs rounded-lg border border-slate-600 transition-colors flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add URL</span>
              </button>
            </div>

            {/* Uploaded Images Preview Grid */}
            {images.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {images.map((img, idx) => (
                  <div key={img.id} className="bg-slate-950/80 border border-slate-800 rounded-xl p-2.5 flex gap-3 relative group">
                    <img 
                      src={img.url} 
                      alt="" 
                      className="w-16 h-16 object-cover rounded-lg border border-slate-700 flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1 text-xs text-slate-300 font-mono truncate mb-1">
                        <span className="truncate">{img.name || `Photo #${idx + 1}`}</span>
                        {img.sizeKb && (
                          <span className="text-[10px] text-emerald-400 font-bold flex-shrink-0">
                            {img.sizeKb} KB
                          </span>
                        )}
                      </div>
                      <input
                        type="text"
                        value={img.caption || ''}
                        onChange={(e) => handleUpdateCaption(img.id, e.target.value)}
                        placeholder="Add caption (e.g. No.2 Aux Engine cylinder head)"
                        className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[11px] text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-sky-500"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(img.id)}
                      className="p-1 text-slate-400 hover:text-rose-400 rounded transition-colors self-start"
                      title="Remove image"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-slate-800 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs sm:text-sm font-medium rounded-xl transition-colors"
            >
              Cancel
            </button>

            <button
              id="submit-post-btn"
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 disabled:opacity-50 text-white text-xs sm:text-sm font-bold rounded-xl shadow-lg shadow-sky-950/60 transition-all"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Transmitting...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Broadcast to Fleet</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
