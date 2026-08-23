import React from 'react';
import { 
  Anchor, Search, ShieldCheck, ShieldAlert, 
  Sparkles, Lock, Unlock, AlertTriangle, Image as ImageIcon,
  Sun, Moon, Settings, X
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { OnlineIndicator } from './OnlineIndicator';

interface Props {
  isAdmin: boolean;
  onToggleAdmin: () => void;
  onOpenSettings: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  activeFilter: string;
  onSelectFilter: (filter: string) => void;
  flaggedCount: number;
  onOpenAIAssistant: () => void;
}

export const Header: React.FC<Props> = ({
  isAdmin,
  onToggleAdmin,
  onOpenSettings,
  searchQuery,
  onSearchChange,
  activeFilter,
  onSelectFilter,
  flaggedCount,
  onOpenAIAssistant
}) => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <header className={`sticky top-0 z-40 backdrop-blur border-b transition-colors ${
      isDark 
        ? 'bg-slate-900/95 border-slate-800 shadow-md text-slate-100' 
        : 'bg-white/95 border-slate-200 shadow-sm text-slate-800'
    }`}>
      {/* Main Top Navigation Container */}
      <div className="max-w-6xl mx-auto px-3 sm:px-4 py-2.5 sm:py-3">
        <div className="flex items-center justify-between gap-2 sm:gap-4">
          
          {/* 1. Left: Branding Logo & Title */}
          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-sky-500 to-blue-700 flex items-center justify-center text-white shadow-md shadow-sky-500/20 flex-shrink-0">
              <Anchor className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-base sm:text-lg font-black tracking-tight leading-none">
                  <span className={`font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    Sailors<span className="text-sky-500 font-black">Talk</span>
                  </span>
                </h1>
                <span className={`text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 rounded-md border leading-none ${
                  isDark 
                    ? 'bg-sky-950 text-sky-400 border-sky-800' 
                    : 'bg-sky-50 text-sky-700 border-sky-200'
                }`}>
                  Forum
                </span>
              </div>
              <p className={`text-[11px] hidden lg:block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Zero sign-up marine problem discussion & photos
              </p>
            </div>
          </div>

          {/* 2. Center: Search Bar (Visible on desktop/tablet md+) */}
          <div className="hidden md:flex flex-1 max-w-sm lg:max-w-md mx-2">
            <div className="relative w-full">
              <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${isDark ? 'text-slate-400' : 'text-slate-400'}`} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search engines, deck, visa, catering..."
                className={`w-full border rounded-xl pl-9 pr-8 py-1.5 text-xs transition-colors focus:outline-none focus:ring-2 focus:ring-sky-500/30 ${
                  isDark 
                    ? 'bg-slate-950 border-slate-800 text-slate-100 placeholder:text-slate-500 focus:border-sky-500' 
                    : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-sky-500'
                }`}
              />
              {searchQuery && (
                <button 
                  onClick={() => onSearchChange('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full hover:bg-slate-700/50 text-slate-400"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          {/* 3. Right: Action Buttons Group (Online Status, Theme Toggle, AI Assistant, Settings) */}
          <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
            {/* Green Online Indicator */}
            <div className="flex-shrink-0">
              <OnlineIndicator variant="button" interactive={true} />
            </div>

            {/* Dark / Light Mode Toggle */}
            <button
              onClick={toggleTheme}
              id="theme-toggle-btn"
              className={`p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl border flex items-center gap-1 text-xs font-semibold transition-all flex-shrink-0 cursor-pointer ${
                isDark
                  ? 'bg-slate-800 hover:bg-slate-700 text-amber-300 border-slate-700 hover:border-slate-600 shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300 hover:border-slate-400 shadow-xs'
              }`}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle Dark Light Mode"
            >
              {isDark ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400" />
                  <span className="hidden xl:inline text-[11px] font-bold text-amber-300">Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-slate-700" />
                  <span className="hidden xl:inline text-[11px] font-bold text-slate-800">Dark</span>
                </>
              )}
            </button>

            {/* AI Assistant Button */}
            <button
              onClick={onOpenAIAssistant}
              id="header-ai-btn"
              className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-colors border flex-shrink-0 cursor-pointer ${
                isDark
                  ? 'bg-indigo-950/70 hover:bg-indigo-900/80 text-indigo-300 border-indigo-800/80'
                  : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-indigo-200'
              }`}
              title="Marine Technical & Regulations AI Assistant"
              aria-label="Open AI Assistant"
            >
              <Sparkles className={`w-3.5 h-3.5 ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`} />
              <span className="hidden sm:inline">AI Mate</span>
            </button>

            {/* Settings Button */}
            <button
              onClick={onOpenSettings}
              id="header-settings-btn"
              className={`px-2 sm:px-3 py-1.5 rounded-xl border flex items-center gap-1 sm:gap-1.5 text-xs font-semibold transition-all flex-shrink-0 cursor-pointer ${
                isAdmin
                  ? 'bg-amber-500/15 border-amber-400/50 text-amber-300 hover:bg-amber-500/25 shadow-xs'
                  : isDark
                    ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700 hover:border-slate-600 shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 border-slate-300 hover:border-slate-400 shadow-xs'
              }`}
              title="Settings & Admin Access"
              aria-label="Open Settings"
            >
              <Settings className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isAdmin ? 'text-amber-400' : 'text-sky-500'}`} />
              <span className="hidden sm:inline font-bold">Settings</span>
              {flaggedCount > 0 && isAdmin && (
                <span className="px-1.5 py-0.2 bg-rose-600 text-white rounded-full text-[10px] ml-0.5 font-bold">
                  {flaggedCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Search Bar on Mobile (< md) */}
        <div className="mt-2 md:hidden">
          <div className="relative w-full">
            <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${isDark ? 'text-slate-400' : 'text-slate-400'}`} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search problems, engines, deck, galley, visa..."
              className={`w-full border rounded-xl pl-9 pr-8 py-1.5 text-xs transition-colors focus:outline-none focus:ring-2 focus:ring-sky-500/30 ${
                isDark 
                  ? 'bg-slate-950 border-slate-800 text-slate-100 placeholder:text-slate-500 focus:border-sky-500' 
                  : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-sky-500'
              }`}
            />
            {searchQuery && (
              <button 
                onClick={() => onSearchChange('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full hover:bg-slate-700/50 text-slate-400"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Quick Category & SOS Urgent Filter Bar */}
      <div className={`border-t px-3 sm:px-4 py-1.5 sm:py-2 transition-colors ${
        isDark 
          ? 'bg-slate-950/90 border-slate-800/80' 
          : 'bg-slate-50/90 border-slate-200'
      }`}>
        <div className="max-w-6xl mx-auto flex items-center gap-1.5 sm:gap-2 overflow-x-auto text-xs scrollbar-none py-0.5">
          <span className={`text-[11px] font-bold uppercase tracking-wider mr-0.5 hidden sm:inline flex-shrink-0 ${
            isDark ? 'text-slate-400' : 'text-slate-500'
          }`}>
            Feed:
          </span>

          {/* All Messages */}
          <button
            onClick={() => onSelectFilter('all')}
            className={`px-2.5 sm:px-3 py-1 rounded-full whitespace-nowrap font-medium transition-all flex-shrink-0 cursor-pointer ${
              activeFilter === 'all'
                ? 'bg-sky-600 text-white shadow-xs font-bold'
                : isDark 
                  ? 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                  : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200 shadow-xs'
            }`}
          >
            All Messages
          </button>

          {/* SOS Urgent - Positioned prominently upfront */}
          <button
            onClick={() => onSelectFilter('urgent')}
            id="filter-sos-urgent"
            className={`px-2.5 sm:px-3 py-1 rounded-full whitespace-nowrap font-bold flex items-center gap-1 transition-all flex-shrink-0 cursor-pointer ${
              activeFilter === 'urgent'
                ? 'bg-rose-600 text-white shadow-sm ring-2 ring-rose-400/40'
                : isDark 
                  ? 'bg-rose-950/60 text-rose-300 hover:text-rose-200 border border-rose-800/80 hover:bg-rose-900/60'
                  : 'bg-rose-50 text-rose-700 hover:text-rose-900 border border-rose-300 hover:bg-rose-100'
            }`}
          >
            <AlertTriangle className="w-3 h-3 text-rose-500 fill-rose-500/20" />
            <span>SOS Urgent</span>
          </button>

          {/* Engine & Machinery */}
          <button
            onClick={() => onSelectFilter('engine')}
            className={`px-2.5 sm:px-3 py-1 rounded-full whitespace-nowrap font-medium transition-all flex-shrink-0 cursor-pointer ${
              activeFilter === 'engine'
                ? 'bg-sky-600 text-white shadow-xs font-bold'
                : isDark 
                  ? 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                  : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200 shadow-xs'
            }`}
          >
            ⚙️ Engine
          </button>

          {/* Deck & Cargo */}
          <button
            onClick={() => onSelectFilter('deck')}
            className={`px-2.5 sm:px-3 py-1 rounded-full whitespace-nowrap font-medium transition-all flex-shrink-0 cursor-pointer ${
              activeFilter === 'deck'
                ? 'bg-sky-600 text-white shadow-xs font-bold'
                : isDark 
                  ? 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                  : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200 shadow-xs'
            }`}
          >
            ⚓ Deck
          </button>

          {/* Galley & Catering */}
          <button
            onClick={() => onSelectFilter('galley')}
            className={`px-2.5 sm:px-3 py-1 rounded-full whitespace-nowrap font-medium transition-all flex-shrink-0 cursor-pointer ${
              activeFilter === 'galley'
                ? 'bg-emerald-600 text-white shadow-xs font-bold'
                : isDark 
                  ? 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                  : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200 shadow-xs'
            }`}
          >
            🍳 Galley
          </button>

          {/* With Photos */}
          <button
            onClick={() => onSelectFilter('images')}
            className={`px-2.5 sm:px-3 py-1 rounded-full whitespace-nowrap font-medium flex items-center gap-1 transition-all flex-shrink-0 cursor-pointer ${
              activeFilter === 'images'
                ? 'bg-sky-600 text-white shadow-xs font-bold'
                : isDark 
                  ? 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                  : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200 shadow-xs'
            }`}
          >
            <ImageIcon className="w-3 h-3 text-sky-400" />
            <span>Photos</span>
          </button>
        </div>
      </div>
    </header>
  );
};

