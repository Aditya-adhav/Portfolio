'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Cloud,
  Layers,
  Boxes,
  Server,
  Terminal,
  Container,
  GitBranch,
  Code2,
  Sparkles,
  Zap,
  LayoutDashboard,
  Globe,
  Cpu,
  Database,
  ShieldCheck,
  HardDrive,
  ArrowUpRight,
  X,
  type LucideIcon,
} from 'lucide-react';
import {
  skillConstellation,
  stationMeta,
  personalInfo,
  type SkillNode,
  type StationId,
} from '@/data/portfolio';
import { useSoundContext } from './SoundToggle';

interface SkillTreeOverlayProps {
  visible: boolean;
  onJumpToStation: (id: StationId) => void;
  onCloseToHub: () => void;
}

const iconMap: Record<string, LucideIcon> = {
  Cloud,
  Layers,
  Boxes,
  Server,
  Terminal,
  Container,
  GitBranch,
  Code2,
  Sparkles,
  Zap,
  LayoutDashboard,
  Globe,
  Cpu,
  Database,
  ShieldCheck,
  HardDrive,
};

const CORE_X = 500;
const CORE_Y = 305;

const branchColors: Record<SkillNode['branch'], string> = {
  'cloud-iac': '#22d3ee',
  'devops-auto': '#34d399',
  'ai-backend': '#a855f7',
  'core-data': '#818cf8',
};

const branchLabels: Record<SkillNode['branch'], string> = {
  'cloud-iac': 'Cloud & Infrastructure',
  'devops-auto': 'Python & DevOps',
  'ai-backend': 'AI & Frameworks',
  'core-data': 'Core CS & Data',
};

export default function SkillTreeOverlay({
  visible,
  onJumpToStation,
  onCloseToHub,
}: SkillTreeOverlayProps) {
  const [selectedId, setSelectedId] = useState<string | null>('terraform');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const { playClick, playHover } = useSoundContext();

  const activeId = hoveredId ?? selectedId;

  // Build set of highlighted node IDs tracing back from activeId to core
  const activeChain = useMemo(() => {
    const chain = new Set<string>();
    let curr = activeId;
    while (curr && curr !== 'core') {
      chain.add(curr);
      const node = skillConstellation.find((n) => n.id === curr);
      curr = node ? node.parentId : '';
    }
    return chain;
  }, [activeId]);

  const selectedNode = useMemo(
    () => skillConstellation.find((n) => n.id === selectedId) ?? null,
    [selectedId]
  );

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          className="fixed inset-0 z-20 pointer-events-none pt-16 pb-4 md:pb-24"
        >
          {/* Desktop Radial Constellation Canvas (lg+) */}
          <div className="hidden lg:block relative w-full h-full">
            <div className="relative w-full h-full max-w-[1360px] mx-auto">
              {/* SVG Glowing Constellation Conduits */}
              <svg
                viewBox="0 0 1000 620"
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full pointer-events-none"
              >
                <defs>
                  <filter id="neonGlow" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="3.5" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {skillConstellation.map((node) => {
                  const parent =
                    node.parentId === 'core'
                      ? { x: CORE_X, y: CORE_Y }
                      : skillConstellation.find((n) => n.id === node.parentId) ?? {
                          x: CORE_X,
                          y: CORE_Y,
                        };
                  const isActive = activeChain.has(node.id);
                  const strokeColor = branchColors[node.branch];

                  return (
                    <g key={`edge-${node.id}`}>
                      <line
                        x1={parent.x}
                        y1={parent.y}
                        x2={node.x}
                        y2={node.y}
                        stroke={strokeColor}
                        strokeOpacity={isActive ? 0.85 : 0.25}
                        strokeWidth={isActive ? 2.4 : 1.3}
                        filter={isActive ? 'url(#neonGlow)' : undefined}
                      />
                      {isActive && (
                        <line
                          x1={parent.x}
                          y1={parent.y}
                          x2={node.x}
                          y2={node.y}
                          stroke="#e0f2fe"
                          strokeOpacity={0.95}
                          strokeWidth={1.6}
                          className="animate-energy-flow"
                        />
                      )}
                    </g>
                  );
                })}
              </svg>

              {/* Center Mage-Engineer Lv. 99 Label below the 3D model */}
              <div
                style={{ left: '50%', top: '76%' }}
                className="absolute -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none"
              >
                <div className="px-4 py-1.5 rounded-xl cyber-glass-subtle border border-cyan-400/35">
                  <div className="font-display text-xs xl:text-sm font-bold text-white tracking-wide whitespace-nowrap">
                    Cloud / Software Engineer
                  </div>
                  <div className="text-[11px] font-mono text-cyan-300">
                    Lv. {personalInfo.level} • {personalInfo.name}
                  </div>
                </div>
              </div>

              {/* Radial Skill Nodes */}
              {skillConstellation.map((node, index) => {
                const Icon = iconMap[node.icon] ?? Sparkles;
                const isSelected = selectedId === node.id;
                const isHighlighted = activeChain.has(node.id);
                const color = branchColors[node.branch];

                return (
                  <motion.button
                    key={node.id}
                    initial={{ scale: 0.7, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: index * 0.025, duration: 0.3 }}
                    onClick={() => {
                      playClick();
                      setSelectedId(node.id);
                    }}
                    onMouseEnter={() => {
                      playHover();
                      setHoveredId(node.id);
                    }}
                    onMouseLeave={() => setHoveredId(null)}
                    style={{
                      left: `${(node.x / 1000) * 100}%`,
                      top: `${(node.y / 620) * 100}%`,
                    }}
                    className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group cursor-pointer"
                  >
                    {/* Glowing Node Icon Ring */}
                    <div
                      className={`w-9 h-9 xl:w-11 xl:h-11 rounded-full flex items-center justify-center border backdrop-blur-md transition-all duration-200 ${
                        isSelected
                          ? 'bg-slate-900/95 scale-110'
                          : isHighlighted
                          ? 'bg-slate-900/90 scale-105'
                          : 'bg-slate-950/80 group-hover:scale-105'
                      }`}
                      style={{
                        borderColor: isSelected || isHighlighted ? color : 'rgba(148,163,184,0.3)',
                        boxShadow:
                          isSelected || isHighlighted
                            ? `0 0 22px ${color}66`
                            : '0 4px 14px rgba(0,0,0,0.45)',
                      }}
                    >
                      <Icon className="w-4 h-4 xl:w-5 xl:h-5" style={{ color }} />
                    </div>

                    {/* Node Label */}
                    <div className="mt-1 px-2.5 py-1.5 rounded-lg bg-[#060c1f]/92 border border-slate-700/85 backdrop-blur-md min-w-[106px] xl:min-w-[124px] text-center">
                      <div className="font-display text-[11px] xl:text-xs font-semibold text-white whitespace-nowrap">
                        {node.shortLabel ?? node.name}
                      </div>
                      <div
                        className="text-[10px] xl:text-[11px] font-mono mt-0.5 whitespace-nowrap"
                        style={{ color }}
                      >
                        {node.categoryCode} · {node.category}
                      </div>
                    </div>
                  </motion.button>
                );
              })}

              {/* Floating Skill Mastery Detail Card (Top Center in open headroom above avatar) */}
              {selectedNode && (
                <motion.div
                  key={selectedNode.id}
                  initial={{ y: -10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className="pointer-events-auto absolute left-1/2 -translate-x-1/2 top-2.5 w-[310px] xl:w-[370px] cyber-glass rounded-2xl p-3.5"
                >
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <div>
                      <span
                        className="text-[10px] font-mono uppercase tracking-wider"
                        style={{ color: branchColors[selectedNode.branch] }}
                      >
                        {selectedNode.categoryCode} {'//'} {selectedNode.category}
                      </span>
                      <h3 className="font-display text-sm font-bold text-white">
                        {selectedNode.name}
                      </h3>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-cyan-500/15 border border-cyan-400/35 text-[11px] font-mono font-semibold text-cyan-200 shrink-0">
                      {selectedNode.categoryCode}
                    </span>
                  </div>

                  <p className="text-xs text-slate-200 leading-relaxed mb-2.5">
                    {selectedNode.summary}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {selectedNode.linkedStations.map((stId) => (
                      <button
                        key={stId}
                        onClick={() => {
                          playClick();
                          onJumpToStation(stId);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/30 border border-cyan-400/35 text-[10px] font-mono text-cyan-200 cursor-pointer transition-all"
                      >
                        {stationMeta[stId].shortLabel}
                        <ArrowUpRight className="w-3 h-3" />
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Return to Hub Pill (Top Right) */}
              <button
                onClick={() => {
                  playClick();
                  onCloseToHub();
                }}
                className="pointer-events-auto absolute right-5 top-3 px-3 py-1.5 rounded-xl cyber-glass-subtle hover:border-cyan-400/50 text-xs font-display font-semibold text-cyan-200 flex items-center gap-1.5 cursor-pointer transition-all"
              >
                <X className="w-3.5 h-3.5" />
                Back to Command Hub
              </button>
            </div>
          </div>

          {/* Mobile & Tablet Constellation Grid (< lg) */}
          <div className="lg:hidden pointer-events-auto h-full overflow-y-auto cyber-scroll px-3 pt-2 pb-6">
            <div className="max-w-2xl mx-auto space-y-4">
              <div className="cyber-glass rounded-2xl p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[11px] font-mono text-cyan-300 uppercase tracking-wider">
                    Constellation Matrix
                  </div>
                  <h2 className="font-display text-base font-bold text-white">
                    Cloud / Software Engineer Skill Tree • Lv.{personalInfo.level}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    onCloseToHub();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-cyan-500/20 border border-cyan-400/45 text-xs font-display font-semibold text-cyan-100 cursor-pointer shrink-0 whitespace-nowrap"
                >
                  Hub View
                </button>
              </div>

              {(['cloud-iac', 'devops-auto', 'ai-backend', 'core-data'] as const).map(
                (branch) => {
                  const nodes = skillConstellation.filter((n) => n.branch === branch);
                  const color = branchColors[branch];
                  return (
                    <div key={branch} className="cyber-glass rounded-2xl p-3.5 space-y-2.5">
                      <div
                        className="text-xs font-display font-bold tracking-wider uppercase"
                        style={{ color }}
                      >
                        {branchLabels[branch]}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {nodes.map((node) => {
                          const Icon = iconMap[node.icon] ?? Sparkles;
                          return (
                            <div
                              key={node.id}
                              onClick={() => {
                                playClick();
                                onJumpToStation(node.linkedStations[0]);
                              }}
                              className="rounded-xl bg-slate-900/80 border border-slate-800 hover:border-cyan-400/40 p-3 cursor-pointer transition-all"
                            >
                              <div className="flex items-center justify-between gap-2 mb-1.5">
                                <div className="flex items-center gap-2 min-w-0">
                                  <Icon className="w-4 h-4 shrink-0" style={{ color }} />
                                  <span className="font-display text-xs font-semibold text-white truncate">
                                    {node.name}
                                  </span>
                                </div>
                                <span
                                  className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-950/80 border border-slate-700/80 shrink-0"
                                  style={{ color }}
                                >
                                  {node.categoryCode}
                                </span>
                              </div>
                              <p className="text-xs text-slate-200 leading-relaxed">
                                {node.summary}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
