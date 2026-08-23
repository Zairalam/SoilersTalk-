import React from 'react';
import { 
  Anchor, Compass, Navigation, MapPin, BookOpen, Layers, Shield, 
  User, Gauge, Cpu, Wrench, Cog, Settings, Sparkles, Zap, Hammer, 
  Flame, Droplet, Utensils, Coffee, CupSoda, Award, GraduationCap, LifeBuoy
} from 'lucide-react';
import { MARITIME_RANKS } from '../data/maritimeData';
import { useTheme } from '../context/ThemeContext';

interface Props {
  rankName: string;
  className?: string;
  showCode?: boolean;
}

export const RankInsignia: React.FC<Props> = ({ rankName, className = '', showCode = true }) => {
  const { isDark } = useTheme();
  const rank = MARITIME_RANKS.find(r => r.name.toLowerCase() === rankName.toLowerCase()) || {
    name: rankName,
    category: 'Electro/Other',
    shortCode: 'SEAMAN',
    iconName: 'Anchor'
  };

  const getIcon = () => {
    switch (rank.iconName) {
      case 'Compass': return <Compass className="w-3.5 h-3.5" />;
      case 'Anchor': return <Anchor className="w-3.5 h-3.5" />;
      case 'Navigation': return <Navigation className="w-3.5 h-3.5" />;
      case 'MapPin': return <MapPin className="w-3.5 h-3.5" />;
      case 'BookOpen': return <BookOpen className="w-3.5 h-3.5" />;
      case 'Layers': return <Layers className="w-3.5 h-3.5" />;
      case 'Shield': return <Shield className="w-3.5 h-3.5" />;
      case 'Gauge': return <Gauge className="w-3.5 h-3.5" />;
      case 'Cpu': return <Cpu className="w-3.5 h-3.5" />;
      case 'Wrench': return <Wrench className="w-3.5 h-3.5" />;
      case 'Cog': return <Cog className="w-3.5 h-3.5" />;
      case 'Settings': return <Settings className="w-3.5 h-3.5" />;
      case 'Sparkles': return <Sparkles className="w-3.5 h-3.5" />;
      case 'Zap': return <Zap className="w-3.5 h-3.5" />;
      case 'Hammer': return <Hammer className="w-3.5 h-3.5" />;
      case 'Flame': return <Flame className="w-3.5 h-3.5" />;
      case 'Droplet': return <Droplet className="w-3.5 h-3.5" />;
      case 'Utensils': return <Utensils className="w-3.5 h-3.5" />;
      case 'Coffee': return <Coffee className="w-3.5 h-3.5" />;
      case 'CupSoda': return <CupSoda className="w-3.5 h-3.5" />;
      case 'Award': return <Award className="w-3.5 h-3.5" />;
      case 'GraduationCap': return <GraduationCap className="w-3.5 h-3.5" />;
      default: return <LifeBuoy className="w-3.5 h-3.5" />;
    }
  };

  const getCategoryStyles = () => {
    if (isDark) {
      switch (rank.category) {
        case 'Bridge':
          return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
        case 'Engine':
          return 'bg-orange-500/15 text-orange-300 border-orange-500/30';
        case 'Deck':
          return 'bg-sky-500/15 text-sky-300 border-sky-500/30';
        case 'Galley':
          return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
        default:
          return 'bg-slate-800 text-slate-300 border-slate-700';
      }
    } else {
      switch (rank.category) {
        case 'Bridge':
          return 'bg-amber-50 text-amber-800 border-amber-200';
        case 'Engine':
          return 'bg-orange-50 text-orange-800 border-orange-200';
        case 'Deck':
          return 'bg-sky-50 text-sky-800 border-sky-200';
        case 'Galley':
          return 'bg-emerald-50 text-emerald-800 border-emerald-200';
        default:
          return 'bg-slate-100 text-slate-700 border-slate-300';
      }
    }
  };

  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium border ${getCategoryStyles()} ${className}`}>
      {getIcon()}
      <span className="truncate font-semibold">{rank.name}</span>
      {showCode && rank.shortCode && (
        <span className="opacity-70 text-[10px] font-mono ml-0.5">[{rank.shortCode}]</span>
      )}
    </span>
  );
};
