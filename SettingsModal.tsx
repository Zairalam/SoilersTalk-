import React, { useState } from 'react';
import { 
  X, Settings, ShieldAlert, ShieldCheck, Moon, Sun, 
  Wifi, Radio, Bell, RefreshCw, Trash2, Key, Mail, 
  Lock, Eye, EyeOff, Check, ExternalLink, HelpCircle, User
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { usePresence, UserStatus } from '../context/PresenceContext';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  isAdmin: boolean;
  onOpenAdminPanel: () => void;
  onAdminLogin: (email: string, pass: string) => Promise<boolean>;
  onAdminLogout: () => void;
  adminEmail?: string;
  onRefreshFeed: () => void;
  postsCount: number;
}

export const SettingsModal: React.FC<Props> = ({
  isOpen,
  onClose,
  isAdmin,
  onOpenAdminPanel,
  onAdminLogin,
  onAdminLogout,
  adminEmail,
  onRefreshFeed,
  postsCount
}) => {
  const { isDark, toggleTheme } = useTheme();
  const { status, setStatus, onlineCount } = usePresence();

  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginSuccess, setLoginSuccess] = useState('');
  const [sosAlertSound, setSosAlertSound] = useState(true);

  if (!isOpen) return null;

  const handleInlineLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginSuccess('');
    setIsSubmitting(true);

    try {
      const success = await onAdminLogin(emailInput.trim(), passwordInput);
      if (success) {
        setLoginSuccess('Authentication successful! Launching Admin Panel...');
        setPasswordInput('');
        setEmailInput('');
        setTimeout(() => {
          onClose();
          onOpenAdminPanel();
        }, 400);
      } else {
        setLoginError('Invalid email ID or password. Please verify credentials.');
      }
    } catch (err) {
      setLoginError('Authentication error. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div 
      id="settings-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div 
        className={`relative w-full max-w-xl rounded-2xl border shadow-2xl overflow-hidden my-6 transition-all max-h-[90vh] flex flex-col ${
          isDark 
            ? 'bg-slate-900 border-slate-700/80 text-slate-100' 
            : 'bg-white border-slate-200 text-slate-900'
        }`}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`px-6 py-4 border-b flex items-center justify-between flex-shrink-0 ${
          isDark 
            ? 'bg-slate-950/80 border-slate-800' 
            : 'bg-slate-50 border-slate-200'
        }`}>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-sky-500/15 border border-sky-400/30 text-sky-500">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold tracking-tight flex items-center gap-2">
                Settings & Admin Controls
              </h2>
              <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Platform preferences, presence mode, and Harbor Master administration
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className={`p-1.5 rounded-lg transition-colors ${
              isDark ? 'text-slate-400 hover:text-white hover:bg-slate-800' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1">
          
          {/* 1. ADMIN PANEL SECTION (Highlight Box) */}
          <div className={`p-4 sm:p-5 rounded-2xl border transition-all ${
            isAdmin 
              ? isDark 
                ? 'bg-gradient-to-br from-amber-950/40 to-slate-900 border-amber-500/50 shadow-md shadow-amber-950/20' 
                : 'bg-gradient-to-br from-amber-50 to-orange-50/40 border-amber-300 shadow-xs'
              : isDark 
                ? 'bg-slate-950/60 border-slate-800' 
                : 'bg-slate-50 border-slate-200'
          }`}>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className={`p-2 rounded-xl ${
                  isAdmin 
                    ? 'bg-amber-500 text-slate-950' 
                    : isDark ? 'bg-slate-800 text-slate-400' : 'bg-slate-200 text-slate-600'
                }`}>
                  {isAdmin ? <ShieldCheck className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
                </div>
                <div>
                  <h3 className="text-sm font-bold flex items-center gap-2">
                    Admin Panel & Moderation
                    {isAdmin && (
                      <span className="text-[10px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded-full bg-amber-500 text-slate-950">
                        Authenticated
                      </span>
                    )}
                  </h3>
                  <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    {isAdmin 
                      ? 'Harbor Master privileges active — Full moderation console unlocked' 
                      : 'Sign in with your admin credentials to access moderation tools'}
                  </p>
                </div>
              </div>
            </div>

            {/* Authenticated State */}
            {isAdmin ? (
              <div className="space-y-3 pt-2">
                <div className={`p-3 rounded-xl text-xs flex items-center justify-between border ${
                  isDark ? 'bg-amber-950/30 border-amber-800/40 text-amber-200' : 'bg-amber-100/60 border-amber-200 text-amber-900'
                }`}>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                    <div>
                      <span className="font-semibold block">Logged in as Administrator</span>
                      <span className="text-[11px] opacity-80">Full permissions to delete posts, remove photos & resolve conflicts</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    id="settings-open-admin-btn"
                    onClick={() => {
                      onClose();
                      onOpenAdminPanel();
                    }}
                    className="flex-1 py-2.5 px-4 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md transition-all cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Open Admin Panel</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-70 ml-0.5" />
                  </button>

                  <button
                    type="button"
                    onClick={onAdminLogout}
                    className={`py-2.5 px-4 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                      isDark 
                        ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700' 
                        : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300 shadow-xs'
                    }`}
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            ) : (
              /* Unauthenticated Login Form inside Settings */
              <form onSubmit={handleInlineLogin} className="space-y-3 pt-2">
                <div className="space-y-2">
                  <div className="relative">
                    <Mail className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
                    <input
                      id="settings-admin-email"
                      type="email"
                      value={emailInput}
                      onChange={e => setEmailInput(e.target.value)}
                      placeholder="Enter Admin Email ID"
                      required
                      className={`w-full pl-9 pr-3 py-2 text-xs rounded-xl border transition-colors focus:outline-none focus:ring-2 focus:ring-amber-500/30 ${
                        isDark 
                          ? 'bg-slate-900 border-slate-700 text-slate-200 focus:border-amber-500' 
                          : 'bg-white border-slate-300 text-slate-900 focus:border-amber-500'
                      }`}
                    />
                  </div>

                  <div className="relative">
                    <Lock className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
                    <input
                      id="settings-admin-password"
                      type={showPassword ? 'text' : 'password'}
                      value={passwordInput}
                      onChange={e => setPasswordInput(e.target.value)}
                      placeholder="Enter Admin Password"
                      required
                      className={`w-full pl-9 pr-9 py-2 text-xs rounded-xl border transition-colors focus:outline-none focus:ring-2 focus:ring-amber-500/30 font-mono ${
                        isDark 
                          ? 'bg-slate-900 border-slate-700 text-slate-200 focus:border-amber-500' 
                          : 'bg-white border-slate-300 text-slate-900 focus:border-amber-500'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className={`absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded ${
                        isDark ? 'text-slate-500 hover:text-slate-300' : 'text-slate-400 hover:text-slate-600'
                      }`}
                      title={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {loginError && (
                  <div className="text-[11px] text-rose-400 bg-rose-950/50 p-2 rounded-lg border border-rose-900">
                    {loginError}
                  </div>
                )}

                {loginSuccess && (
                  <div className="text-[11px] text-emerald-400 bg-emerald-950/50 p-2 rounded-lg border border-emerald-900">
                    {loginSuccess}
                  </div>
                )}

                <div className="pt-1">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-2.5 px-4 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer disabled:opacity-50"
                  >
                    <Key className="w-3.5 h-3.5" />
                    <span>{isSubmitting ? 'Authenticating...' : 'Sign In & Open Admin Panel'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* 2. FLEET PRESENCE & WATCH STATUS */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Fleet Watch & Online Status
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {([
                { key: 'online', label: 'Online / On Watch', desc: 'Active at sea', color: 'bg-emerald-500' },
                { key: 'watch', label: 'Standby / Maneuver', desc: 'Bridge/Engine Standby', color: 'bg-amber-500' },
                { key: 'port', label: 'In Port / Shore Leave', desc: 'Connected at Berth', color: 'bg-sky-500' },
                { key: 'resting', label: 'Off Watch / Resting', desc: 'Off duty in cabin', color: 'bg-slate-400' },
              ] as const).map(item => {
                const isSelected = status === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setStatus(item.key)}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? isDark 
                          ? 'bg-emerald-950/60 border-emerald-700 text-emerald-300' 
                          : 'bg-emerald-50 border-emerald-300 text-emerald-800'
                        : isDark
                          ? 'bg-slate-950/60 border-slate-800 text-slate-300 hover:bg-slate-800'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${item.color}`} />
                      <span className="text-xs font-bold truncate">{item.label}</span>
                    </div>
                    <span className="text-[10px] opacity-70 block mt-0.5 truncate">{item.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. THEME & APPEARANCE */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Display & Atmosphere Mode
            </h3>
            <div className="flex items-center justify-between p-3 rounded-xl border border-slate-700/60">
              <div className="flex items-center gap-2.5">
                {isDark ? <Moon className="w-4 h-4 text-amber-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
                <div>
                  <div className="text-xs font-bold">
                    {isDark ? 'Night Bridge Theme (Dark)' : 'Daylight Watch Theme (Light)'}
                  </div>
                  <div className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    Optimized for high-contrast maritime readability
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={toggleTheme}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                  isDark 
                    ? 'bg-slate-800 hover:bg-slate-700 text-amber-300 border-slate-700' 
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300'
                }`}
              >
                Switch to {isDark ? 'Light' : 'Dark'}
              </button>
            </div>
          </div>

          {/* 4. FEED & CACHE SYNC */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Fleet Cache & Synchronization
            </h3>
            <div className={`p-3 rounded-xl border flex items-center justify-between ${
              isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'
            }`}>
              <div>
                <div className="text-xs font-bold flex items-center gap-1.5">
                  <Wifi className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Fleet Stream Active</span>
                </div>
                <div className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  {postsCount} discussions cached • {onlineCount} seamen live
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onRefreshFeed();
                  onClose();
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1 transition-colors cursor-pointer ${
                  isDark 
                    ? 'bg-slate-900 hover:bg-slate-800 text-sky-300 border-slate-700' 
                    : 'bg-white hover:bg-slate-100 text-sky-700 border-slate-300 shadow-xs'
                }`}
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Sync Now</span>
              </button>
            </div>
          </div>

          {/* 5. ABOUT PLATFORM */}
          <div className={`p-3.5 rounded-xl border text-[11px] leading-relaxed ${
            isDark ? 'bg-slate-950/40 border-slate-800/80 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-500'
          }`}>
            <div className="font-bold text-slate-300 mb-0.5">SailorsTalk v2.4</div>
            Zero-sign-up worldwide maritime discussion forum and technical advice portal.
            Engineered for low-bandwidth satellite links (Starlink, Inmarsat, Iridium).
          </div>

        </div>

        {/* Footer */}
        <div className={`px-6 py-3 border-t flex items-center justify-between ${
          isDark ? 'bg-slate-950/80 border-slate-800' : 'bg-slate-50 border-slate-200'
        }`}>
          <div className="text-[11px] text-slate-500">
            SailorsTalk • Maritime Security & Moderation
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
              isDark ? 'bg-slate-800 hover:bg-slate-700 text-slate-200' : 'bg-slate-200 hover:bg-slate-300 text-slate-800'
            }`}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
