import React, { useState, useRef, useEffect } from 'react';
import { Radio, Wifi, ChevronDown, Check, Shield, Anchor, Moon } from 'lucide-react';
import { usePresence, UserStatus } from '../context/PresenceContext';
import { useTheme } from '../context/ThemeContext';

interface Props {
  variant?: 'button' | 'dot' | 'badge' | 'counter';
  showLabel?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
}

export const OnlineIndicator: React.FC<Props> = ({
  variant = 'dot',
  showLabel = true,
  className = '',
  size = 'md',
  interactive = false
}) => {
  const { status, setStatus, statusLabel, onlineCount, isOnline } = usePresence();
  const { isDark } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const dotSizes = {
    sm: 'h-2 w-2',
    md: 'h-2.5 w-2.5',
    lg: 'h-3 w-3'
  };

  const getStatusDot = (targetStatus: UserStatus = status) => {
    switch (targetStatus) {
      case 'online':
        return {
          bg: 'bg-emerald-500',
          ping: 'bg-emerald-400',
          textColor: isDark ? 'text-emerald-400' : 'text-emerald-700',
          borderColor: isDark ? 'border-emerald-700/60' : 'border-emerald-200',
          badgeBg: isDark ? 'bg-emerald-950/60' : 'bg-emerald-50'
        };
      case 'watch':
        return {
          bg: 'bg-amber-500',
          ping: 'bg-amber-400',
          textColor: isDark ? 'text-amber-400' : 'text-amber-700',
          borderColor: isDark ? 'border-amber-700/60' : 'border-amber-200',
          badgeBg: isDark ? 'bg-amber-950/60' : 'bg-amber-50'
        };
      case 'port':
        return {
          bg: 'bg-sky-500',
          ping: 'bg-sky-400',
          textColor: isDark ? 'text-sky-400' : 'text-sky-700',
          borderColor: isDark ? 'border-sky-700/60' : 'border-sky-200',
          badgeBg: isDark ? 'bg-sky-950/60' : 'bg-sky-50'
        };
      case 'resting':
        return {
          bg: 'bg-slate-400',
          ping: '',
          textColor: isDark ? 'text-slate-400' : 'text-slate-600',
          borderColor: isDark ? 'border-slate-700' : 'border-slate-200',
          badgeBg: isDark ? 'bg-slate-900' : 'bg-slate-100'
        };
    }
  };

  const currentStyles = getStatusDot(status);

  // Variant: Simple Dot with Ping Beacon
  if (variant === 'dot') {
    return (
      <span className={`inline-flex items-center gap-1.5 ${className}`} title={statusLabel}>
        <span className={`relative flex ${dotSizes[size]}`}>
          {status === 'online' && (
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${currentStyles.ping} opacity-75`} />
          )}
          <span className={`relative inline-flex rounded-full ${dotSizes[size]} ${currentStyles.bg}`} />
        </span>
        {showLabel && (
          <span className={`text-[11px] font-semibold tracking-tight ${currentStyles.textColor}`}>
            Online
          </span>
        )}
      </span>
    );
  }

  // Variant: Live Fleet Online Counter (for stream header)
  if (variant === 'counter') {
    return (
      <div 
        className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-full border text-xs font-semibold shadow-xs ${
          isDark 
            ? 'bg-slate-900/90 border-emerald-800/60 text-emerald-300' 
            : 'bg-emerald-50/90 border-emerald-200 text-emerald-800'
        } ${className}`}
      >
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
        </span>
        <span className="font-bold text-[11px]">
          {onlineCount} <span className="font-medium opacity-90">Sailors Online</span>
        </span>
      </div>
    );
  }

  // Variant: Interactive Online Button with Dropdown (for Header / Postbox)
  return (
    <div className={`relative inline-block ${className}`} ref={dropdownRef}>
      <button
        type="button"
        id="online-indicator-btn"
        onClick={() => interactive && setIsOpen(!isOpen)}
        className={`flex items-center gap-2 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl text-xs font-bold border transition-all ${
          isDark 
            ? 'bg-slate-900 hover:bg-slate-850 border-slate-700/80 hover:border-emerald-600/60 shadow-sm text-slate-200' 
            : 'bg-white hover:bg-slate-50 border-slate-200 hover:border-emerald-500/50 shadow-xs text-slate-800'
        } ${interactive ? 'cursor-pointer active:scale-98' : 'cursor-default'}`}
        title="Your Live SeaNet Watch & Online Status. Click to switch."
        aria-expanded={isOpen}
      >
        {/* Animated Green Beacon Dot */}
        <span className="relative flex h-2.5 w-2.5">
          {status === 'online' && (
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          )}
          <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${currentStyles.bg}`} />
        </span>

        <span className="font-bold flex items-center gap-1">
          <span className={status === 'online' ? (isDark ? 'text-emerald-400' : 'text-emerald-600') : ''}>
            {status === 'online' ? 'Online' : statusLabel}
          </span>
          {interactive && (
            <ChevronDown className={`w-3 h-3 transition-transform opacity-70 ${isOpen ? 'rotate-180' : ''}`} />
          )}
        </span>
      </button>

      {/* Status Picker Popover */}
      {interactive && isOpen && (
        <div 
          className={`absolute right-0 mt-1.5 w-56 rounded-2xl border p-2 shadow-xl z-50 animate-in fade-in zoom-in-95 duration-100 ${
            isDark 
              ? 'bg-slate-900 border-slate-700 text-slate-200' 
              : 'bg-white border-slate-200 text-slate-800'
          }`}
        >
          <div className="px-2 py-1.5 mb-1 border-b border-slate-700/50 text-[10px] uppercase font-bold tracking-wider opacity-60">
            Set Your Watch / Presence
          </div>

          <div className="space-y-1">
            {([
              { key: 'online', label: 'Online / On Watch', desc: 'Active at sea (Green Beacon)', color: 'bg-emerald-500' },
              { key: 'watch', label: 'Standby / Maneuver', desc: 'Bridge / Engine Standby', color: 'bg-amber-500' },
              { key: 'port', label: 'In Port / Shore Leave', desc: 'Connected at Berth / Port', color: 'bg-sky-500' },
              { key: 'resting', label: 'Off Watch / Resting', desc: 'Cabin / Off-duty', color: 'bg-slate-400' },
            ] as const).map(item => {
              const isSelected = status === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setStatus(item.key);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between p-2 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                    isSelected
                      ? isDark 
                        ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-800/60' 
                        : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : isDark
                        ? 'hover:bg-slate-800 text-slate-300'
                        : 'hover:bg-slate-100 text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${item.color} flex-shrink-0`} />
                    <div>
                      <div className="font-semibold text-xs leading-tight">{item.label}</div>
                      <div className="text-[10px] opacity-70 leading-tight">{item.desc}</div>
                    </div>
                  </div>
                  {isSelected && <Check className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />}
                </button>
              );
            })}
          </div>

          <div className={`mt-2 pt-2 border-t text-[11px] px-2 flex items-center justify-between ${
            isDark ? 'border-slate-800 text-slate-400' : 'border-slate-100 text-slate-500'
          }`}>
            <span className="flex items-center gap-1 font-mono">
              <Wifi className="w-3 h-3 text-emerald-500" />
              <span>SeaNet Live</span>
            </span>
            <span className="font-bold text-emerald-500">{onlineCount} seamen live</span>
          </div>
        </div>
      )}
    </div>
  );
};
