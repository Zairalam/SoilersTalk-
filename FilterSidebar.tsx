import React from 'react';
import { 
  Filter, Layers, Ship, MapPin, AlertTriangle, 
  Image as ImageIcon, Check, RotateCcw, Compass, Anchor
} from 'lucide-react';
import { Department, ShipType, OceanRegion, PostCategory } from '../types';
import { SHIP_TYPES, OCEAN_REGIONS, POST_CATEGORIES } from '../data/maritimeData';

interface Props {
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  selectedDepartment: string;
  onSelectDepartment: (dept: string) => void;
  selectedVessel: string;
  onSelectVessel: (vessel: string) => void;
  selectedRegion: string;
  onSelectRegion: (region: string) => void;
  urgentOnly: boolean;
  onToggleUrgentOnly: () => void;
  hasImagesOnly: boolean;
  onToggleHasImagesOnly: () => void;
  onResetFilters: () => void;
  postsCount: number;
}

export const FilterSidebar: React.FC<Props> = ({
  selectedCategory,
  onSelectCategory,
  selectedDepartment,
  onSelectDepartment,
  selectedVessel,
  onSelectVessel,
  selectedRegion,
  onSelectRegion,
  urgentOnly,
  onToggleUrgentOnly,
  hasImagesOnly,
  onToggleHasImagesOnly,
  onResetFilters,
  postsCount
}) => {
  const departments: { id: string; name: string }[] = [
    { id: 'all', name: 'All Ship Departments' },
    { id: 'engine', name: 'Engine Room & Machinery' },
    { id: 'deck', name: 'Deck Operations & Cargo' },
    { id: 'bridge', name: 'Bridge & Navigation' },
    { id: 'safety_compliance', name: 'Safety, PSC & Audits' },
    { id: 'catering', name: 'Galley & Catering' },
    { id: 'general', name: 'General Seafarer Life' }
  ];

  const hasActiveFilters = 
    selectedCategory !== 'all' || 
    selectedDepartment !== 'all' || 
    selectedVessel !== 'all' || 
    selectedRegion !== 'all' || 
    urgentOnly || 
    hasImagesOnly;

  return (
    <aside className="w-full lg:w-72 bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-6 shadow-md h-fit">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2 text-white font-bold text-sm">
          <Filter className="w-4 h-4 text-sky-400" />
          <span>Fleet Filters</span>
          <span className="text-[11px] font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded-full">
            {postsCount}
          </span>
        </div>

        {hasActiveFilters && (
          <button
            onClick={onResetFilters}
            className="flex items-center gap-1 text-xs text-sky-400 hover:text-sky-300 font-medium transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Quick Status Filters */}
      <div className="space-y-2">
        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
          Quick Filters
        </label>

        <button
          onClick={onToggleUrgentOnly}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
            urgentOnly
              ? 'bg-rose-950/80 text-rose-300 border-rose-600 ring-1 ring-rose-500/30'
              : 'bg-slate-950/60 text-slate-300 border-slate-800 hover:border-slate-700'
          }`}
        >
          <span className="flex items-center gap-2">
            <AlertTriangle className={`w-3.5 h-3.5 ${urgentOnly ? 'text-rose-400 animate-pulse' : 'text-slate-400'}`} />
            <span>Urgent Technical SOS</span>
          </span>
          {urgentOnly && <Check className="w-3.5 h-3.5 text-rose-400" />}
        </button>

        <button
          onClick={onToggleHasImagesOnly}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
            hasImagesOnly
              ? 'bg-sky-950/80 text-sky-300 border-sky-600 ring-1 ring-sky-500/30'
              : 'bg-slate-950/60 text-slate-300 border-slate-800 hover:border-slate-700'
          }`}
        >
          <span className="flex items-center gap-2">
            <ImageIcon className="w-3.5 h-3.5 text-sky-400" />
            <span>With Photos & Schematics</span>
          </span>
          {hasImagesOnly && <Check className="w-3.5 h-3.5 text-sky-400" />}
        </button>
      </div>

      {/* Department Filter */}
      <div className="space-y-2">
        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-sky-400" />
          <span>Department</span>
        </label>
        <select
          value={selectedDepartment}
          onChange={(e) => onSelectDepartment(e.target.value)}
          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
        >
          {departments.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
      </div>

      {/* Topic Category */}
      <div className="space-y-2">
        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block flex items-center gap-1.5">
          <Anchor className="w-3.5 h-3.5 text-amber-400" />
          <span>Topic Category</span>
        </label>
        <select
          value={selectedCategory}
          onChange={(e) => onSelectCategory(e.target.value)}
          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
        >
          <option value="all">All Categories</option>
          {POST_CATEGORIES.map((cat) => (
            <option key={cat.category} value={cat.category}>
              {cat.category}
            </option>
          ))}
        </select>
      </div>

      {/* Vessel Type */}
      <div className="space-y-2">
        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block flex items-center gap-1.5">
          <Ship className="w-3.5 h-3.5 text-cyan-400" />
          <span>Ship Type</span>
        </label>
        <select
          value={selectedVessel}
          onChange={(e) => onSelectVessel(e.target.value)}
          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
        >
          <option value="all">All Vessel Types</option>
          {SHIP_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>

      {/* Ocean Area */}
      <div className="space-y-2">
        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block flex items-center gap-1.5">
          <Compass className="w-3.5 h-3.5 text-emerald-400" />
          <span>Sea / Ocean Region</span>
        </label>
        <select
          value={selectedRegion}
          onChange={(e) => onSelectRegion(e.target.value)}
          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
        >
          <option value="all">All Ocean Regions</option>
          {OCEAN_REGIONS.map((region) => (
            <option key={region} value={region}>
              {region}
            </option>
          ))}
        </select>
      </div>

      {/* Seafarer Community Guidelines Notice */}
      <div className="p-3 bg-slate-950/70 border border-slate-800/80 rounded-xl text-[11px] text-slate-400 space-y-1">
        <span className="font-bold text-slate-300 block">Maritime Ethics & Rules:</span>
        <p className="leading-tight text-slate-400">
          • No abusive language or harassment.<br />
          • Respect confidential ship positions.<br />
          • Help fellow seamen with verified technical tips.
        </p>
      </div>
    </aside>
  );
};
