'use client';

import { Minus, Plus, RotateCcw, Sparkles } from 'lucide-react';
import { stationMeta, type StationId, type ViewMode } from '@/data/portfolio';
import { useSoundContext } from './SoundToggle';

interface BottomHudProps {
  viewMode: ViewMode;
  activeStation: StationId | null;
  onSelectStation: (id: StationId) => void;
  onZoomChange: (delta: number) => void;
  onResetCamera: () => void;
  onCastSpell: () => void;
}

const PILLARS: { id: StationId; label: string; mobileLabel?: string; dot: string }[] = [
  { id: 'lore', label: 'Info (Lore)', dot: 'bg-emerald-400' },
  { id: 'guild', label: 'Work Exp (Guild)', dot: 'bg-cyan-400' },
  { id: 'quests', label: 'Projects (Quests)', dot: 'bg-violet-400' },
  { id: 'training', label: 'Education (Training)', mobileLabel: 'Education', dot: 'bg-amber-400' },
];

export default function BottomHud({
  viewMode,
  activeStation,
  onSelectStation,
  onZoomChange,
  onResetCamera,
  onCastSpell,
}: BottomHudProps) {
  const { playClick, playSpell } = useSoundContext();
  const hideOnMobile = activeStation !== null || viewMode === 'skill-tree';

  return (
    <div
      className={`fixed bottom-3 left-1/2 -translate-x-1/2 z-30 w-[95%] max-w-5xl pointer-events-none ${
        hideOnMobile ? 'hidden md:block' : ''
      }`}
    >
      <div className="cyber-glass rounded-2xl px-3.5 sm:px-5 py-3 sm:py-2.5 pointer-events-auto flex flex-col md:flex-row items-center justify-between gap-2.5 md:gap-4">
        {/* Left: 4 Core Pillar Pills */}
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-center md:justify-start gap-2 sm:gap-1.5 w-full md:w-auto">
          {PILLARS.map((item) => {
            const isSelected = activeStation === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  playClick();
                  onSelectStation(item.id);
                }}
                title={stationMeta[item.id].subtitle}
                className={`px-3 sm:px-2.5 py-2 sm:py-1.5 rounded-xl sm:rounded-lg border text-[13px] sm:text-xs font-display font-semibold tracking-wide transition-all cursor-pointer flex items-center justify-center sm:justify-start gap-2 sm:gap-1.5 whitespace-nowrap ${
                  isSelected
                    ? 'border-cyan-300/85 bg-cyan-500/25 text-white shadow-[0_0_14px_rgba(34,211,238,0.28)]'
                    : 'border-slate-600/80 sm:border-slate-700/80 bg-[#09122c] sm:bg-slate-900/80 text-white sm:text-slate-200 hover:text-white hover:border-cyan-400/50'
                }`}
              >
                <span className={`w-2 h-2 sm:w-1.5 sm:h-1.5 rounded-full shrink-0 ${item.dot}`} />
                {item.mobileLabel ? (
                  <>
                    <span className="sm:hidden">{item.mobileLabel}</span>
                    <span className="hidden sm:inline">{item.label}</span>
                  </>
                ) : (
                  <span className="truncate">{item.label}</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Right: Compact RPG Status + Camera Controls */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden lg:flex items-center gap-2 text-[11px] font-mono">
            <span className="text-slate-200 font-semibold">Lv.99</span>
            <div className="w-20 h-1.5 rounded-full bg-slate-800 overflow-hidden">
              <div className="h-full w-[94%] rounded-full bg-gradient-to-r from-cyan-400 to-indigo-400" />
            </div>
            <span className="text-cyan-200">MCA 9.4</span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-1">
            <button
              type="button"
              onClick={() => {
                playSpell();
                onCastSpell();
              }}
              className="p-2 sm:p-1.5 rounded-lg border border-cyan-400/45 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-100 transition-colors cursor-pointer"
              title="Trigger Arcane Cast"
              aria-label="Cast avatar animation"
            >
              <Sparkles className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                playClick();
                onZoomChange(-0.7);
              }}
              className="p-2 sm:p-1.5 rounded-lg border border-slate-600 sm:border-slate-700 bg-[#09122c] sm:bg-slate-900/85 hover:border-cyan-400/45 text-white sm:text-slate-200 hover:text-white transition-colors cursor-pointer"
              title="Zoom In"
              aria-label="Zoom in camera"
            >
              <Plus className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                playClick();
                onZoomChange(0.7);
              }}
              className="p-2 sm:p-1.5 rounded-lg border border-slate-600 sm:border-slate-700 bg-[#09122c] sm:bg-slate-900/85 hover:border-cyan-400/45 text-white sm:text-slate-200 hover:text-white transition-colors cursor-pointer"
              title="Zoom Out"
              aria-label="Zoom out camera"
            >
              <Minus className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
            </button>
            {(activeStation !== null || viewMode === 'skill-tree') && (
              <button
                type="button"
                onClick={() => {
                  playClick();
                  onResetCamera();
                }}
                className="p-1.5 rounded-lg border border-cyan-400/35 bg-slate-900/85 hover:bg-cyan-500/20 text-cyan-200 transition-colors cursor-pointer"
                title="Reset Hub View"
                aria-label="Reset hub camera"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
