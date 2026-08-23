import React, { createContext, useContext, useState, useEffect } from 'react';

export type UserStatus = 'online' | 'watch' | 'port' | 'resting';

interface PresenceContextType {
  status: UserStatus;
  setStatus: (status: UserStatus) => void;
  statusLabel: string;
  statusColor: string;
  onlineCount: number;
  isOnline: boolean;
}

const PresenceContext = createContext<PresenceContextType | undefined>(undefined);

export const PresenceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [status, setStatusState] = useState<UserStatus>(() => {
    const saved = localStorage.getItem('sailor_presence_status');
    return (saved as UserStatus) || 'online';
  });

  const [onlineCount, setOnlineCount] = useState(148);

  useEffect(() => {
    localStorage.setItem('sailor_presence_status', status);
  }, [status]);

  // Subtle realistic fluctuation for active shipmate count
  useEffect(() => {
    const interval = setInterval(() => {
      setOnlineCount(prev => {
        const delta = Math.floor(Math.random() * 5) - 2; // -2 to +2
        const next = prev + delta;
        return next < 120 ? 125 : next > 180 ? 175 : next;
      });
    }, 12000);
    return () => clearInterval(interval);
  }, []);

  const setStatus = (newStatus: UserStatus) => {
    setStatusState(newStatus);
  };

  const getStatusDetails = () => {
    switch (status) {
      case 'online':
        return { label: 'Online / On Watch', color: 'emerald' };
      case 'watch':
        return { label: 'Standby / Maneuvering', color: 'amber' };
      case 'port':
        return { label: 'In Port / Shore Leave', color: 'sky' };
      case 'resting':
        return { label: 'Off Watch / Resting', color: 'slate' };
      default:
        return { label: 'Online', color: 'emerald' };
    }
  };

  const { label: statusLabel, color: statusColor } = getStatusDetails();

  return (
    <PresenceContext.Provider
      value={{
        status,
        setStatus,
        statusLabel,
        statusColor,
        onlineCount,
        isOnline: status === 'online' || status === 'watch'
      }}
    >
      {children}
    </PresenceContext.Provider>
  );
};

export const usePresence = () => {
  const context = useContext(PresenceContext);
  if (!context) {
    throw new Error('usePresence must be used within a PresenceProvider');
  }
  return context;
};
