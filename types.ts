export type Department = 
  | 'deck' 
  | 'engine' 
  | 'bridge' 
  | 'catering' 
  | 'galley'
  | 'safety_compliance' 
  | 'general';

export type ShipType = 
  | 'Container Ship' 
  | 'Bulk Carrier' 
  | 'Oil / Chem Tanker' 
  | 'LNG / LPG Carrier' 
  | 'General Cargo' 
  | 'Tug / Offshore Supply' 
  | 'Passenger / Cruise' 
  | 'Ro-Ro / Car Carrier';

export type OceanRegion = 
  | 'North Atlantic' 
  | 'South Atlantic' 
  | 'Indian Ocean' 
  | 'North Pacific' 
  | 'South Pacific' 
  | 'Mediterranean Sea' 
  | 'Red Sea / Gulf of Aden' 
  | 'Persian Gulf' 
  | 'Baltic & North Sea' 
  | 'South China Sea' 
  | 'Panama / Suez Canal' 
  | 'At Port / Anchorage';

export type PostCategory = 
  | 'Machinery & Engine Troubleshooting'
  | 'Deck Operations & Cargo Handling'
  | 'Galley, Provisions & Catering'
  | 'Contracts, MLC & Crew Wages'
  | 'Port Info & Shore Leave'
  | 'Safety at Sea & PSC Audits'
  | 'Life Aboard & Sea Stories'
  | 'Certifications, STCW & Exams';

export interface PostImage {
  id: string;
  url: string;
  name?: string;
  caption?: string;
  sizeKb?: number;
}

export interface Comment {
  id: string;
  postId: string;
  authorRank: string;
  authorCallsign: string;
  vesselType?: string;
  content: string;
  imageUrl?: string;
  isHelpfulAccepted?: boolean;
  isFlagged?: boolean;
  createdAt: string;
}

export interface Post {
  id: string;
  title: string;
  content: string;
  authorRank: string;
  authorCallsign: string;
  authorEmail?: string;
  vesselType: string;
  department: Department;
  category: PostCategory;
  oceanRegion: string;
  images: PostImage[];
  isUrgentSOS: boolean;
  status: 'open' | 'resolved' | 'flagged' | 'closed';
  solidarityCount: number;
  saluteList?: string[];
  isPinned: boolean;
  isFlagged: boolean;
  flagReason?: string;
  flagCount?: number;
  adminNote?: string;
  createdAt: string;
  commentsCount: number;
  comments?: Comment[];
}

export interface RegisteredMember {
  email: string;
  registeredAt: string;
  postCount: number;
  lastCallsign?: string;
  lastRank?: string;
}

export interface AdminLog {
  id: string;
  action: 'deleted_post' | 'deleted_image' | 'deleted_comment' | 'flagged_abuse' | 'resolved_conflict' | 'pinned_notice' | 'edited_post' | 'warned_user';
  targetId: string;
  details: string;
  timestamp: string;
  adminName: string;
}

export interface MaritimeRankInfo {
  name: string;
  category: 'Deck' | 'Engine' | 'Bridge' | 'Galley' | 'Electro/Other';
  shortCode: string;
  iconName: string;
}
