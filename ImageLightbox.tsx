import React from 'react';
import { X, ChevronLeft, ChevronRight, Download, Trash2, AlertCircle } from 'lucide-react';
import { PostImage } from '../types';

interface Props {
  images: PostImage[];
  currentIndex: number;
  isOpen: boolean;
  onClose: () => void;
  onSelectIndex: (index: number) => void;
  isAdmin?: boolean;
  onAdminDeleteImage?: (imageId: string) => void;
}

export const ImageLightbox: React.FC<Props> = ({
  images,
  currentIndex,
  isOpen,
  onClose,
  onSelectIndex,
  isAdmin = false,
  onAdminDeleteImage
}) => {
  if (!isOpen || !images || images.length === 0) return null;

  const currentImage = images[currentIndex] || images[0];

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelectIndex((currentIndex - 1 + images.length) % images.length);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelectIndex((currentIndex + 1) % images.length);
  };

  return (
    <div 
      id="maritime-image-lightbox"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/95 backdrop-blur-md p-4"
      onClick={onClose}
    >
      {/* Top action bar */}
      <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10">
        <div className="flex items-center gap-3 text-slate-300 text-sm">
          <span className="bg-slate-800/90 border border-slate-700 px-3 py-1 rounded-full text-xs font-mono">
            {currentIndex + 1} / {images.length}
          </span>
          {currentImage.caption && (
            <span className="hidden sm:inline text-slate-300 truncate max-w-md font-medium">
              {currentImage.caption}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2" onClick={e => e.stopPropagation()}>
          {isAdmin && onAdminDeleteImage && (
            <button
              id="admin-lightbox-delete-btn"
              onClick={() => {
                onAdminDeleteImage(currentImage.id);
                if (images.length <= 1) {
                  onClose();
                } else {
                  onSelectIndex(Math.max(0, currentIndex - 1));
                }
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-600/90 hover:bg-rose-600 text-white rounded-lg text-xs font-medium transition-colors shadow-lg shadow-rose-950/50"
              title="Admin: Purge Offensive/Conflicting Image"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Admin Delete Photo</span>
            </button>
          )}

          <a
            href={currentImage.url}
            target="_blank"
            rel="noreferrer"
            download="ship-photo.jpg"
            className="p-2 bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg transition-colors"
            title="Open original"
          >
            <Download className="w-4 h-4" />
          </a>

          <button
            id="lightbox-close-btn"
            onClick={onClose}
            className="p-2 bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg transition-colors"
            title="Close viewer (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Image Container */}
      <div 
        className="relative max-w-5xl max-h-[85vh] flex flex-col items-center justify-center"
        onClick={e => e.stopPropagation()}
      >
        <img
          src={currentImage.url}
          alt={currentImage.caption || 'Maritime problem illustration'}
          className="max-h-[75vh] max-w-full object-contain rounded-lg shadow-2xl border border-slate-800 select-none"
        />

        {currentImage.caption && (
          <div className="mt-3 text-center px-4 py-1.5 bg-slate-900/80 border border-slate-800/80 rounded-lg text-slate-300 text-sm max-w-2xl">
            {currentImage.caption}
          </div>
        )}
      </div>

      {/* Navigation Arrows */}
      {images.length > 1 && (
        <>
          <button
            id="lightbox-prev-btn"
            onClick={handlePrev}
            className="absolute left-4 p-3 bg-slate-900/80 hover:bg-slate-800 text-slate-200 rounded-full border border-slate-700 transition-all hover:scale-105"
            title="Previous image"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            id="lightbox-next-btn"
            onClick={handleNext}
            className="absolute right-4 p-3 bg-slate-900/80 hover:bg-slate-800 text-slate-200 rounded-full border border-slate-700 transition-all hover:scale-105"
            title="Next image"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </>
      )}

      {/* Thumbnails row if multiple images */}
      {images.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 p-1.5 bg-slate-900/90 border border-slate-800 rounded-xl max-w-[90vw] overflow-x-auto">
          {images.map((img, idx) => (
            <button
              key={img.id || idx}
              onClick={(e) => {
                e.stopPropagation();
                onSelectIndex(idx);
              }}
              className={`relative rounded-lg overflow-hidden border-2 transition-all w-12 h-12 flex-shrink-0 ${
                idx === currentIndex ? 'border-sky-400 scale-105' : 'border-transparent opacity-60 hover:opacity-100'
              }`}
            >
              <img src={img.url} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
