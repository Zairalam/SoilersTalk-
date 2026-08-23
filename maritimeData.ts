import { MaritimeRankInfo, Department, ShipType, OceanRegion, PostCategory, Post } from '../types';

export const MARITIME_RANKS: MaritimeRankInfo[] = [
  // Bridge & Master
  { name: 'Captain / Master', category: 'Bridge', shortCode: 'CAPT', iconName: 'Compass' },
  { name: 'Chief Officer / Mate', category: 'Bridge', shortCode: 'C/O', iconName: 'Anchor' },
  { name: 'Second Officer', category: 'Bridge', shortCode: '2/O', iconName: 'Navigation' },
  { name: 'Third Officer', category: 'Bridge', shortCode: '3/O', iconName: 'MapPin' },
  { name: 'Deck Cadet', category: 'Bridge', shortCode: 'D/CDT', iconName: 'BookOpen' },

  // Deck Department
  { name: 'Bosun (Boatswain)', category: 'Deck', shortCode: 'BSN', iconName: 'Layers' },
  { name: 'Able Seaman (AB)', category: 'Deck', shortCode: 'AB', iconName: 'Shield' },
  { name: 'Ordinary Seaman (OS)', category: 'Deck', shortCode: 'OS', iconName: 'User' },
  { name: 'Pumpman', category: 'Deck', shortCode: 'PM', iconName: 'Gauge' },

  // Engine Department
  { name: 'Chief Engineer', category: 'Engine', shortCode: 'C/E', iconName: 'Cpu' },
  { name: 'Second Engineer (1AE)', category: 'Engine', shortCode: '2/E', iconName: 'Wrench' },
  { name: 'Third Engineer (2AE)', category: 'Engine', shortCode: '3/E', iconName: 'Cog' },
  { name: 'Fourth Engineer (3AE)', category: 'Engine', shortCode: '4/E', iconName: 'Settings' },
  { name: 'Engine Cadet / Junior Eng', category: 'Engine', shortCode: 'E/CDT', iconName: 'Sparkles' },
  { name: 'Electro-Technical Officer (ETO)', category: 'Engine', shortCode: 'ETO', iconName: 'Zap' },
  { name: 'Fitter / Machinist', category: 'Engine', shortCode: 'FTR', iconName: 'Hammer' },
  { name: 'Motorman / Oiler', category: 'Engine', shortCode: 'MM', iconName: 'Flame' },
  { name: 'Wiper', category: 'Engine', shortCode: 'WPR', iconName: 'Droplet' },

  // Galley & Catering
  { name: 'Chief Cook', category: 'Galley', shortCode: 'COOK', iconName: 'Utensils' },
  { name: 'Second Cook / Baker', category: 'Galley', shortCode: '2CK', iconName: 'Coffee' },
  { name: 'Messman / Steward', category: 'Galley', shortCode: 'MSM', iconName: 'CupSoda' },

  // Other / Shore
  { name: 'Marine Superintendent', category: 'Electro/Other', shortCode: 'SI', iconName: 'Award' },
  { name: 'Cadet / Trainee', category: 'Electro/Other', shortCode: 'TRN', iconName: 'GraduationCap' },
  { name: 'Anonymous Sailor', category: 'Electro/Other', shortCode: 'SEAMAN', iconName: 'LifeBuoy' }
];

export const SHIP_TYPES: ShipType[] = [
  'Container Ship',
  'Bulk Carrier',
  'Oil / Chem Tanker',
  'LNG / LPG Carrier',
  'General Cargo',
  'Tug / Offshore Supply',
  'Passenger / Cruise',
  'Ro-Ro / Car Carrier'
];

export const OCEAN_REGIONS: OceanRegion[] = [
  'North Atlantic',
  'South Atlantic',
  'Indian Ocean',
  'North Pacific',
  'South Pacific',
  'Mediterranean Sea',
  'Red Sea / Gulf of Aden',
  'Persian Gulf',
  'Baltic & North Sea',
  'South China Sea',
  'Panama / Suez Canal',
  'At Port / Anchorage'
];

export const POST_CATEGORIES: { category: PostCategory; description: string; badgeColor: string }[] = [
  { 
    category: 'Machinery & Engine Troubleshooting', 
    description: 'Main engine alarms, aux generators, purifiers, boilers, refrigeration & electrical faults',
    badgeColor: 'bg-amber-950/80 text-amber-300 border-amber-800'
  },
  { 
    category: 'Deck Operations & Cargo Handling', 
    description: 'Mooring lines, hatch covers, ballasting, lashing, crane maintenance, tank cleaning',
    badgeColor: 'bg-cyan-950/80 text-cyan-300 border-cyan-800'
  },
  { 
    category: 'Galley, Provisions & Catering', 
    description: 'Galley stoves, baking ovens, meat/veg cold rooms, provisions requisition, food safety & sanitation',
    badgeColor: 'bg-emerald-950/80 text-emerald-300 border-emerald-800'
  },
  { 
    category: 'Contracts, MLC & Crew Wages', 
    description: 'Sign-off repatriation delays, ITF wage scales, seafarer welfare, manning issues',
    badgeColor: 'bg-emerald-950/80 text-emerald-300 border-emerald-800'
  },
  { 
    category: 'Port Info & Shore Leave', 
    description: 'Shore pass availability, local SIM cards, launch boat rates, safe shopping ports',
    badgeColor: 'bg-blue-950/80 text-blue-300 border-blue-800'
  },
  { 
    category: 'Safety at Sea & PSC Audits', 
    description: 'Port State Control (Paris MoU / Tokyo MoU / USCG), fire drills, SOLAS & MARPOL tips',
    badgeColor: 'bg-rose-950/80 text-rose-300 border-rose-800'
  },
  { 
    category: 'Life Aboard & Sea Stories', 
    description: 'Heavy weather experiences, sunset photos, bridge watches, galley recipes, crew recreation',
    badgeColor: 'bg-purple-950/80 text-purple-300 border-purple-800'
  },
  { 
    category: 'Certifications, STCW & Exams', 
    description: 'COC orals prep, STCW endorsements, dynamic positioning, sea time validation',
    badgeColor: 'bg-indigo-950/80 text-indigo-300 border-indigo-800'
  }
];

export const INITIAL_POSTS: Post[] = [
  {
    id: 'post-1',
    title: 'Alfa Laval HFO Purifier bowl failing to close / high operating water pressure alarm',
    content: 'Brothers in engine room, currently rolling heavily in Indian Ocean on a 180k DWT Capesize Bulker. Our No.1 Heavy Fuel Oil separator is having bowl opening/closing malfunction. Operating slide seal ring was changed 200 hours ago during overhaul. We checked solenoid valves and water discharge nozzle. Still dumping oil to sludge tank upon starting discharge cycle. Any 2/E or Chief with similar Alfa Laval S-type purifier experience have quick checks before our HFO service tank gets critical?',
    authorRank: 'Second Engineer (1AE)',
    authorCallsign: 'BulkerSpanner_Alex',
    vesselType: 'Bulk Carrier',
    department: 'engine',
    category: 'Machinery & Engine Troubleshooting',
    oceanRegion: 'Indian Ocean',
    images: [
      {
        id: 'img-1',
        url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1000&q=80',
        caption: 'Alfa Laval purifier unit bowl inspection & operating water block'
      },
      {
        id: 'img-2',
        url: 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=1000&q=80',
        caption: 'Operating water pressure gauges and distribution disc seal ring'
      }
    ],
    isUrgentSOS: true,
    status: 'open',
    solidarityCount: 34,
    saluteList: ['user-a', 'user-b'],
    isPinned: true,
    isFlagged: false,
    adminNote: 'Urgent Technical SOS: Active mariners assisting Alex in comments',
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
    commentsCount: 3,
    comments: [
      {
        id: 'c-1',
        postId: 'post-1',
        authorRank: 'Chief Engineer',
        authorCallsign: 'OldChief_Vadim',
        vesselType: 'Container Ship',
        content: 'Check the pairing disc and the nylon draining valve plugs underneath the operating slide. Often during overhauls, the tiny spring inside the discharge valve gets jammed with hard carbon scale or lime from dirty operating fresh water.',
        isHelpfulAccepted: true,
        createdAt: new Date(Date.now() - 3600000 * 3).toISOString()
      },
      {
        id: 'c-2',
        postId: 'post-1',
        authorRank: 'Electro-Technical Officer (ETO)',
        authorCallsign: 'Sparky_Dan',
        vesselType: 'Oil / Chem Tanker',
        content: 'Also verify the solenoid valve pulse timing in EPC-60 controller. If closing pulse duration is under 2.5 seconds or operating pressure dropped below 2.8 bar from booster pump filter clogging, bowl will fail to hold seal.',
        isHelpfulAccepted: false,
        createdAt: new Date(Date.now() - 3600000 * 2).toISOString()
      }
    ]
  },
  {
    id: 'post-2',
    title: 'Rough seas transit crossing North Pacific - 9m swell off Aleutian Islands',
    content: 'Greetings from the bridge! We took heavy pitch & roll for 48 hours straight. All container lashings inspected twice per watch. Kudos to our Bosun and ABs who double-checked turnbuckles before departure from Yokohama. Sharing some raw photos from the port bridge wing. Stay safe all brothers out at sea, check your weather routing and secure all loose gear in cabins & galley!',
    authorRank: 'Chief Officer / Mate',
    authorCallsign: 'Mate_Siddharth',
    vesselType: 'Container Ship',
    department: 'bridge',
    category: 'Life Aboard & Sea Stories',
    oceanRegion: 'North Pacific',
    images: [
      {
        id: 'img-3',
        url: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1000&q=80',
        caption: 'Huge ocean swell hitting the forecastle in North Pacific'
      },
      {
        id: 'img-4',
        url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1000&q=80',
        caption: 'Bridge navigation radar screen in heavy sea conditions'
      }
    ],
    isUrgentSOS: false,
    status: 'open',
    solidarityCount: 89,
    saluteList: [],
    isPinned: false,
    isFlagged: false,
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
    commentsCount: 2,
    comments: [
      {
        id: 'c-3',
        postId: 'post-2',
        authorRank: 'Able Seaman (AB)',
        authorCallsign: 'Deckhand_Mario',
        vesselType: 'Bulk Carrier',
        content: 'Magnificent power of Neptune! Hope the galley pots stayed on the fiddle rails! Fair winds Chief Mate.',
        createdAt: new Date(Date.now() - 3600000 * 10).toISOString()
      }
    ]
  },
  {
    id: 'post-3',
    title: 'Port State Control (PSC) concentrated campaign in Rotterdam: What inspectors checked',
    content: 'Just cleared PSC inspection in Port of Rotterdam with ZERO deficiencies! Sharing the main checklist points the inspectors focused on so other vessels calling European ports can prepare:\n1. Emergency fire pump quick start & pressure test at bridge wing hydrant\n2. Quick closing valves pneumatic test and emergency stop trips\n3. Lifeboat engine cold start under 2 minutes + release hook indicator flags\n4. ECDIS backup power switchover & updated permits for Dover Strait\n5. MLC crew rest hours records & garbage record book entries\n\nMake sure your 3/O tests the bridge pyrotechnics expiry dates too!',
    authorRank: 'Captain / Master',
    authorCallsign: 'Master_Lars',
    vesselType: 'Oil / Chem Tanker',
    department: 'safety_compliance',
    category: 'Safety at Sea & PSC Audits',
    oceanRegion: 'Baltic & North Sea',
    images: [
      {
        id: 'img-5',
        url: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1000&q=80',
        caption: 'Tanker deck manifold and safety inspection setup in Rotterdam'
      }
    ],
    isUrgentSOS: false,
    status: 'resolved',
    solidarityCount: 112,
    saluteList: [],
    isPinned: false,
    isFlagged: false,
    createdAt: new Date(Date.now() - 3600000 * 26).toISOString(),
    commentsCount: 4,
    comments: []
  },
  {
    id: 'post-4',
    title: 'Sign-off repatriation delay in Santos, Brazil - MLC 2006 compliance advice needed',
    content: 'My 9-month contract expired 3 weeks ago. Company claims local visa issues in Brazil for crew change, but other shipping lines are successfully exchanging crew in Santos. Can anyone confirm if Santos airport transit visa or shore pass is currently being granted by Policia Federal for Indian and Filipino seafarers? Want to know whether to involve ITF inspector before ship sails for Durban.',
    authorRank: 'Fitter / Machinist',
    authorCallsign: 'Seaman_Ramesh',
    vesselType: 'General Cargo',
    department: 'deck',
    category: 'Contracts, MLC & Crew Wages',
    oceanRegion: 'South Atlantic',
    images: [],
    isUrgentSOS: true,
    status: 'open',
    solidarityCount: 47,
    saluteList: [],
    isPinned: false,
    isFlagged: false,
    createdAt: new Date(Date.now() - 3600000 * 30).toISOString(),
    commentsCount: 5,
    comments: []
  },
  {
    id: 'post-5',
    title: 'Sunday BBQ and Lechon on the Poop Deck after 18 days at sea',
    content: 'Celebrated crossing the Equator today with the entire crew! Our Chief Cook made roasted pork, freshly baked focaccia, and grilled calamari. High crew morale makes all the difference when you are 3,000 miles away from family. Respect to all shipboard cooks working in hot galleys!',
    authorRank: 'Chief Cook',
    authorCallsign: 'Chef_Rolando',
    vesselType: 'Ro-Ro / Car Carrier',
    department: 'catering',
    category: 'Life Aboard & Sea Stories',
    oceanRegion: 'Indian Ocean',
    images: [
      {
        id: 'img-6',
        url: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1000&q=80',
        caption: 'Poop deck barbecue setup with the crew under clear tropical skies'
      }
    ],
    isUrgentSOS: false,
    status: 'open',
    solidarityCount: 76,
    saluteList: [],
    isPinned: false,
    isFlagged: false,
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
    commentsCount: 3,
    comments: []
  },
  {
    id: 'post-6',
    title: 'Galley Combi-Steamer oven heating element trip & Meat Cold Room temp rising (-8°C)',
    content: 'Calling all Chief Cooks, 2nd Engineers, and ETOs! Our Rational marine combi-steamer in the main galley is constantly tripping the 440V distribution breaker after 15 minutes of steam mode. Also our walk-in meat freeze room temperature has crept up from -18°C to -8°C while transiting Arabian Sea in 38°C ambient air. 2/E checked the R404A expansion valve and evaporator defrost heaters. Any tips on securing provisions and troubleshooting the steamer element insulation resistance (megger test)?',
    authorRank: 'Chief Cook',
    authorCallsign: 'Cook_Antonio',
    vesselType: 'Container Ship',
    department: 'catering',
    category: 'Galley, Provisions & Catering',
    oceanRegion: 'Red Sea / Gulf of Aden',
    images: [
      {
        id: 'img-7',
        url: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1000&q=80',
        caption: 'Commercial galley setup and marine baking equipment inspection'
      }
    ],
    isUrgentSOS: true,
    status: 'open',
    solidarityCount: 42,
    saluteList: [],
    isPinned: false,
    isFlagged: false,
    createdAt: new Date(Date.now() - 3600000 * 18).toISOString(),
    commentsCount: 2,
    comments: [
      {
        id: 'c-6-1',
        postId: 'post-6',
        authorRank: 'Electro-Technical Officer (ETO)',
        authorCallsign: 'Sparky_Dan',
        vesselType: 'Oil / Chem Tanker',
        content: 'For the combi-steamer, moisture often enters the mineral insulation of the tubular heating elements during high-humidity sea transits. Megger each phase to earth at 500V. If under 1 Megohm, disconnect the degraded element temporarily so you can still use dry convection mode!',
        isHelpfulAccepted: true,
        createdAt: new Date(Date.now() - 3600000 * 14).toISOString()
      }
    ]
  }
];

export const INITIAL_ADMIN_LOGS = [
  {
    id: 'log-1',
    action: 'pinned_notice' as const,
    targetId: 'post-1',
    details: 'Pinned urgent SOS technical problem for community assistance',
    timestamp: new Date(Date.now() - 3600000 * 4).toISOString(),
    adminName: 'Chief Mod / Harbor Master'
  },
  {
    id: 'log-2',
    action: 'deleted_comment' as const,
    targetId: 'com-spam-9',
    details: 'Removed advertising spam link for unauthorized visa agent',
    timestamp: new Date(Date.now() - 3600000 * 20).toISOString(),
    adminName: 'Safety Officer Admin'
  }
];
