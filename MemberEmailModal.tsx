import React, { useState } from 'react';
import { Mail, Anchor, ShieldCheck, ArrowRight, X, AlertCircle } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onConfirmEmail: (email: string, callsign?: string) => Promise<boolean>;
  initialCallsign?: string;
}

export const MemberEmailModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onConfirmEmail,
  initialCallsign = ''
}) => {
  const { isDark } = useTheme();
  const [email, setEmail] = useState('');
  const [callsign, setCallsign] = useState(initialCallsign);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError('Please enter your email address to continue.');
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      setError('Please enter a valid email address (e.g. name@example.com).');
      return;
    }

    setIsSubmitting(true);
    try {
      const success = await onConfirmEmail(cleanEmail, callsign.trim());
      if (success) {
        onClose();
      } else {
        setError('Could not register email. Please try again.');
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to submit email. Please check your connection.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div 
      id="member-email-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div 
        className={`relative w-full max-w-md rounded-2xl shadow-2xl overflow-hidden border transition-all ${
          isDark 
            ? 'bg-slate-900 border-sky-500/40 text-slate-100 shadow-sky-950/40' 
            : 'bg-white border-sky-300 text-slate-900 shadow-xl'
        }`}
        onClick={e => e.stopPropagation()}
      >
        {/* Header decoration */}
        <div className="bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-700 p-5 text-white flex items-start justify-between relative overflow-hidden">
          <div className="relative z-10 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-white/15 backdrop-blur-md border border-white/20 shadow-inner">
              <Anchor className="w-6 h-6 text-sky-200" />
            </div>
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-sky-200 block">
                One-Time Registration
              </span>
              <h3 className="text-lg font-bold tracking-tight text-white">
                Welcome Aboard, Shipmate!
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors z-10 cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
          <div className={`p-3 rounded-xl border text-xs leading-relaxed ${
            isDark 
              ? 'bg-sky-950/40 border-sky-800/60 text-sky-200' 
              : 'bg-sky-50 border-sky-200 text-sky-900'
          }`}>
            <p className="font-semibold mb-1 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-sky-500 flex-shrink-0" />
              Quick 1-Time Verification
            </p>
            <p className="opacity-90">
              Please enter your email ID once. It will be saved into the fleet database so you can <strong>post easily and freely anytime in the future</strong> without ever seeing this window again.
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label className={`block text-xs font-bold uppercase tracking-wider ${
              isDark ? 'text-slate-300' : 'text-slate-700'
            }`}>
              Your Email Address <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Mail className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${
                isDark ? 'text-slate-500' : 'text-slate-400'
              }`} />
              <input
                id="member-email-input"
                type="email"
                required
                autoFocus
                value={email}
                onChange={e => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                placeholder="e.g. sailor.john@oceanmail.com"
                className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-sm border transition-all focus:outline-none focus:ring-2 focus:ring-sky-500/40 ${
                  isDark
                    ? 'bg-slate-950 border-slate-700 text-white placeholder:text-slate-600 focus:border-sky-500'
                    : 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-sky-500'
                }`}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className={`block text-xs font-semibold ${
              isDark ? 'text-slate-400' : 'text-slate-600'
            }`}>
              Your Name / Radio Callsign <span className="text-[11px] font-normal opacity-70">(Optional)</span>
            </label>
            <input
              type="text"
              value={callsign}
              onChange={e => setCallsign(e.target.value)}
              placeholder="e.g. 3rd Eng Alex or Seaman Dave"
              className={`w-full px-4 py-2 rounded-xl text-xs sm:text-sm border transition-all focus:outline-none focus:ring-2 focus:ring-sky-500/30 ${
                isDark
                  ? 'bg-slate-950 border-slate-800 text-white placeholder:text-slate-600 focus:border-slate-600'
                  : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-slate-400'
              }`}
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                isDark
                  ? 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              Cancel
            </button>
            <button
              id="submit-member-email-btn"
              type="submit"
              disabled={isSubmitting}
              className="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white shadow-md shadow-sky-600/30 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              <span>{isSubmitting ? 'Registering...' : 'Save Email & Publish Post'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="text-[11px] text-center opacity-60 pt-1">
            Zero password required • Stored securely in database
          </div>
        </form>
      </div>
    </div>
  );
};
