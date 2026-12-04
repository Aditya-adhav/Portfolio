'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ExternalLink,
  CheckCircle2,
  Cpu,
  Layers,
  Code2,
  Copy,
  Check,
  ArrowRight,
  Sparkles,
  ChevronDown,
  MapPin,
  Shield,
  Calendar,
  GraduationCap,
  Trophy,
  Send,
} from 'lucide-react';
import {
  education,
  experience,
  personalInfo,
  projectQuests,
  stationMeta,
  type ArchitectureNode,
  type ProjectId,
  type StationId,
} from '@/data/portfolio';
import { useSoundContext } from './SoundToggle';

interface StationDrawerProps {
  activeStation: StationId | null;
  activeProjectId: ProjectId;
  onSelectProject: (id: ProjectId) => void;
  onClose: () => void;
  onOpenSkillTree: () => void;
  onOpenContact: () => void;
}

type ProjectTab = 'overview' | 'architecture' | 'stack';

const accentRingColors: Record<string, string> = {
  cyan: '#22d3ee',
  indigo: '#818cf8',
  violet: '#c084fc',
  emerald: '#34d399',
  amber: '#fbbf24',
};

const nodeAccentClasses: Record<ArchitectureNode['accent'], string> = {
  cyan: 'border-cyan-400/50 bg-cyan-500/12 text-cyan-100',
  indigo: 'border-indigo-400/50 bg-indigo-500/12 text-indigo-100',
  violet: 'border-violet-400/50 bg-violet-500/12 text-violet-100',
  emerald: 'border-emerald-400/50 bg-emerald-500/12 text-emerald-100',
  amber: 'border-amber-400/50 bg-amber-500/12 text-amber-100',
};

export default function StationDrawer({
  activeStation,
  activeProjectId,
  onSelectProject,
  onClose,
  onOpenSkillTree,
  onOpenContact,
}: StationDrawerProps) {
  return (
    <AnimatePresence>
      {activeStation && (
        <StationDrawerBody
          key={activeStation}
          stationId={activeStation}
          activeProjectId={activeProjectId}
          onSelectProject={onSelectProject}
          onClose={onClose}
          onOpenSkillTree={onOpenSkillTree}
          onOpenContact={onOpenContact}
        />
      )}
    </AnimatePresence>
  );
}

function StationDrawerBody({
  stationId,
  activeProjectId,
  onSelectProject,
  onClose,
  onOpenSkillTree,
  onOpenContact,
}: {
  stationId: StationId;
  activeProjectId: ProjectId;
  onSelectProject: (id: ProjectId) => void;
  onClose: () => void;
  onOpenSkillTree: () => void;
  onOpenContact: () => void;
}) {
  const [projectTab, setProjectTab] = useState<ProjectTab>('overview');
  const [selectedArchNode, setSelectedArchNode] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const { playClick } = useSoundContext();

  const meta = stationMeta[stationId];
  const currentProject =
    projectQuests.find((p) => p.id === activeProjectId) ?? projectQuests[0];

  const handleCopyCode = (lines: string[]) => {
    playClick();
    navigator.clipboard?.writeText(lines.join('\n')).catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  const handleSwitchProject = (id: ProjectId) => {
    playClick();
    onSelectProject(id);
    setProjectTab('overview');
    setSelectedArchNode(null);
    setCopiedCode(false);
  };

  return (
    <motion.aside
      initial={{ x: 64, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 64, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 310, damping: 30 }}
      aria-label={meta.shortLabel}
      className="fixed top-[74px] right-2 sm:right-5 bottom-3 md:bottom-24 z-30 w-[calc(100%-1rem)] sm:w-[460px] lg:w-[500px] cyber-glass rounded-2xl flex flex-col overflow-hidden"
    >
      <div className="h-0.5 w-full bg-gradient-to-r from-cyan-400 via-indigo-400 to-violet-400" />

      {/* Header */}
      <div className="px-5 pt-4 pb-3 border-b border-slate-700/70">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="text-[11px] font-mono tracking-[0.14em] text-cyan-300 uppercase font-semibold">
            {meta.code}
          </span>

          <div className="flex items-center gap-1.5">
            {stationId === 'quests' && currentProject.github && (
              <a
                href={currentProject.github}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playClick()}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-display text-xs font-bold tracking-wide shadow-[0_0_14px_rgba(34,211,238,0.3)] transition-all"
              >
                <span>GitHub</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
            <button
              type="button"
              onClick={() => {
                playClick();
                onClose();
              }}
              className="p-1.5 rounded-lg bg-slate-900/80 border border-slate-700 hover:border-cyan-400/60 text-slate-200 hover:text-white transition-colors cursor-pointer"
              aria-label="Close Inspector"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <h2 className="font-display text-xl font-bold text-white tracking-tight">
          {stationId === 'quests' ? currentProject.name : meta.shortLabel}
        </h2>
        <p className="text-xs sm:text-[13px] text-slate-300 mt-0.5 leading-snug">
          {stationId === 'quests' ? currentProject.subtitle : meta.subtitle}
        </p>

        {/* Ordered 4-Project Selector Strip (2x2 clean grid — zero truncation on any screen) */}
        {stationId === 'quests' && (
          <>
            <div className="grid grid-cols-2 gap-1.5 mt-3">
              {projectQuests.map((quest, idx) => {
                const isSelected = quest.id === currentProject.id;
                return (
                  <button
                    key={quest.id}
                    type="button"
                    onClick={() => handleSwitchProject(quest.id)}
                    className={`px-2.5 py-1.5 rounded-lg border text-xs font-display font-semibold transition-all cursor-pointer text-left flex items-center justify-between gap-1.5 ${
                      isSelected
                        ? 'bg-violet-500/25 border-violet-400/70 text-white shadow-[0_0_12px_rgba(168,85,247,0.3)]'
                        : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:text-white hover:border-slate-600'
                    }`}
                  >
                    <span className="whitespace-nowrap">
                      {idx + 1}. {quest.shortLabel}
                    </span>
                    <span className="text-[10px] font-mono text-cyan-300/90 shrink-0">
                      {quest.rank === 'PENDING' ? 'NEW' : quest.rank}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Project Sub-Tabs */}
            <div className="flex items-center gap-1 mt-2.5 bg-slate-950/70 p-1 rounded-xl border border-slate-800">
              {(
                [
                  { id: 'overview', label: 'Overview', icon: Cpu },
                  { id: 'architecture', label: 'Architecture', icon: Layers },
                  { id: 'stack', label: 'Tech Stack', icon: Code2 },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const active = projectTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      playClick();
                      setProjectTab(item.id);
                    }}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-display font-semibold transition-all cursor-pointer ${
                      active
                        ? 'bg-cyan-500/20 text-cyan-100 border border-cyan-400/45'
                        : 'text-slate-300 hover:text-white border border-transparent'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {item.label}
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto cyber-scroll p-5 space-y-4">
        {/* === 1. INFO (LORE) === */}
        {stationId === 'lore' && (
          <>
            <div className="rounded-xl bg-slate-900/85 border border-emerald-400/25 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="font-display text-lg font-bold text-white">
                    {personalInfo.name}
                  </div>
                  <div className="text-xs font-mono text-emerald-300">
                    {personalInfo.title} • {personalInfo.class}
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-400/40 text-xs font-mono font-bold text-emerald-200">
                  Lv.{personalInfo.level}
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-xs font-mono text-slate-300">
                <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                {personalInfo.location}
              </div>

              <p className="text-xs font-medium text-cyan-200 bg-cyan-500/10 border border-cyan-400/20 rounded-lg px-3 py-2">
                {personalInfo.tagline}
              </p>

              <p className="text-sm leading-relaxed text-slate-200">{personalInfo.bio}</p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3.5">
                <div className="text-[11px] font-mono text-slate-400 uppercase">Primary Craft</div>
                <div className="font-display text-sm font-bold text-white mt-0.5">
                  Python &amp; FastAPI
                </div>
                <div className="text-xs font-mono text-cyan-300 mt-0.5">APIs, OOP &amp; AI</div>
              </div>
              <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3.5">
                <div className="text-[11px] font-mono text-slate-400 uppercase">Cloud &amp; IaC</div>
                <div className="font-display text-sm font-bold text-white mt-0.5">
                  Azure &amp; Terraform
                </div>
                <div className="text-xs font-mono text-indigo-300 mt-0.5">Docker &amp; CI/CD</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <a
                href={personalInfo.github}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playClick()}
                className="py-2.5 px-3 rounded-xl bg-slate-900/85 border border-cyan-400/35 hover:border-cyan-300/70 text-xs font-display font-semibold text-cyan-100 flex items-center justify-center gap-1.5 transition-all"
              >
                GitHub <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href={personalInfo.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playClick()}
                className="py-2.5 px-3 rounded-xl bg-slate-900/85 border border-indigo-400/35 hover:border-indigo-300/70 text-xs font-display font-semibold text-indigo-100 flex items-center justify-center gap-1.5 transition-all"
              >
                LinkedIn <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  playClick();
                  onOpenSkillTree();
                }}
                className="py-2.5 px-3 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/45 text-xs font-display font-semibold text-indigo-100 flex items-center justify-center gap-1.5 cursor-pointer transition-all"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Skill Tree
              </button>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  onOpenContact();
                }}
                className="py-2.5 px-3 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/45 text-xs font-display font-semibold text-cyan-100 flex items-center justify-center gap-1.5 cursor-pointer transition-all"
              >
                <Send className="w-3.5 h-3.5" />
                Contact Me
              </button>
            </div>
          </>
        )}

        {/* === 2. WORK EXP (GUILD) === */}
        {stationId === 'guild' && (
          <>
            {experience.map((exp) => (
              <div key={exp.guild} className="space-y-4">
                <div className="rounded-xl bg-slate-900/85 border border-cyan-400/25 p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <Shield className="w-4 h-4 text-cyan-400" />
                        <h3 className="font-display text-lg font-bold text-white">
                          {exp.guild}
                        </h3>
                        {exp.current && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-[11px] font-mono text-emerald-200">
                            ACTIVE GUILD
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-medium text-cyan-300 mt-1">{exp.role}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-slate-300">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                      {exp.period}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                      {exp.location}
                    </span>
                  </div>

                  <ul className="space-y-2.5 pt-1">
                    {exp.contributions.map((c) => (
                      <li
                        key={c}
                        className="flex items-start gap-2.5 text-[13px] sm:text-sm text-slate-200 leading-relaxed"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-4">
                  <div className="text-xs font-display font-semibold text-white mb-2.5">
                    Operational Stack
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {exp.stack.map((item) => (
                      <span
                        key={item}
                        className="px-2.5 py-1 rounded-md bg-cyan-500/15 border border-cyan-400/35 text-xs font-mono text-cyan-100"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl bg-[#040812] border border-cyan-400/25 overflow-hidden">
                  <div className="flex items-center justify-between px-3.5 py-2 bg-slate-900/85 border-b border-slate-800">
                    <span className="text-xs font-mono text-cyan-200">
                      {exp.pipelineSnippet.filename}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyCode(exp.pipelineSnippet.lines)}
                      className="p-1 rounded text-slate-300 hover:text-cyan-300 cursor-pointer"
                      title="Copy pipeline snippet"
                      aria-label="Copy pipeline snippet"
                    >
                      {copiedCode ? (
                        <Check className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  <pre className="p-3.5 text-xs font-mono leading-6 text-cyan-100 whitespace-pre-wrap break-words">
                    <code>{exp.pipelineSnippet.lines.join('\n')}</code>
                  </pre>
                </div>
              </div>
            ))}
          </>
        )}

        {/* === 3. PROJECTS (QUESTS — 4 ORDERED PROJECTS) === */}
        {stationId === 'quests' && (
          <>
            {projectTab === 'overview' && (
              <>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded text-xs font-mono font-bold ${
                      currentProject.rank === 'S'
                        ? 'bg-amber-400/20 text-amber-200 border border-amber-400/45'
                        : currentProject.rank === 'A'
                        ? 'bg-indigo-400/20 text-indigo-100 border border-indigo-400/45'
                        : currentProject.rank === 'B'
                        ? 'bg-cyan-400/20 text-cyan-100 border border-cyan-400/45'
                        : 'bg-slate-700/60 text-slate-200 border border-slate-600'
                    }`}
                  >
                    {currentProject.rank === 'PENDING'
                      ? 'PROJECT #02 • SLOT READY'
                      : `RANK ${currentProject.rank}`}
                  </span>
                </div>

                <p className="text-sm leading-relaxed text-slate-200">
                  {currentProject.description}
                </p>

                <div className="grid grid-cols-2 gap-2.5">
                  {currentProject.kpis.map((kpi) => (
                    <div
                      key={kpi.label}
                      className="rounded-xl bg-slate-900/85 border border-cyan-400/20 p-3.5"
                    >
                      <div className="text-[11px] font-mono uppercase tracking-wider text-slate-300">
                        {kpi.label}
                      </div>
                      <div className="font-display text-lg font-bold text-white mt-0.5">
                        {kpi.value}
                      </div>
                      <div className="text-xs font-mono text-cyan-200 mt-1 truncate">
                        {kpi.sub}
                      </div>
                      <div className="h-1.5 mt-2 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-indigo-400"
                          style={{ width: `${kpi.percent}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl bg-slate-900/75 border border-slate-800 p-4 space-y-2.5">
                  <div className="text-xs font-display font-semibold tracking-wider text-white uppercase">
                    Quest Objectives
                  </div>
                  <ul className="space-y-2.5">
                    {currentProject.objectives.map((obj) => (
                      <li
                        key={obj}
                        className="flex items-start gap-2.5 text-[13px] sm:text-sm text-slate-200 leading-relaxed"
                      >
                        <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    setProjectTab('architecture');
                  }}
                  className="w-full py-2.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/45 text-xs sm:text-sm font-display font-semibold text-cyan-100 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  View Architecture Blueprint
                  <ArrowRight className="w-4 h-4" />
                </button>
              </>
            )}

            {projectTab === 'architecture' && (
              <div className="rounded-xl bg-slate-950/80 border border-cyan-400/25 p-4 holo-scanlines">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-mono uppercase tracking-wider text-cyan-300 font-semibold">
                    Pipeline Blueprint
                  </span>
                  <span className="text-[11px] font-mono text-slate-300">
                    Click stage to expand
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2.5">
                  {currentProject.architecture.map((node, index) => {
                    const isSelected = selectedArchNode === node.id;
                    return (
                      <div key={node.id}>
                        <button
                          type="button"
                          onClick={() => {
                            playClick();
                            setSelectedArchNode(isSelected ? null : node.id);
                          }}
                          className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                            nodeAccentClasses[node.accent]
                          } ${isSelected ? 'ring-1 ring-white/55' : 'hover:border-cyan-300/60'}`}
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <div
                                className="w-8 h-8 rounded-lg bg-slate-950/80 border border-current/30 flex items-center justify-center shrink-0 font-mono text-xs font-bold"
                                style={{ color: accentRingColors[node.accent] }}
                              >
                                0{index + 1}
                              </div>
                              <div className="min-w-0">
                                <div className="font-display text-sm font-bold text-white truncate">
                                  {node.title}
                                </div>
                                <div className="text-xs text-slate-200/90 truncate">
                                  {node.subtitle}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className="px-2 py-0.5 rounded bg-slate-950/75 border border-current/30 text-[11px] font-mono font-bold">
                                {node.badge}
                              </span>
                              <ChevronDown
                                className={`w-4 h-4 transition-transform ${
                                  isSelected ? 'rotate-180' : ''
                                }`}
                              />
                            </div>
                          </div>

                          {isSelected && (
                            <p className="mt-2.5 pt-2.5 border-t border-white/15 text-[13px] text-slate-100 leading-relaxed">
                              {node.detail}
                            </p>
                          )}
                        </button>

                        {index < currentProject.architecture.length - 1 && (
                          <div className="flex justify-center py-0.5">
                            <div className="w-0.5 h-3 bg-gradient-to-b from-cyan-400 to-indigo-400 opacity-75" />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {projectTab === 'stack' && (
              <div className="space-y-4">
                <div className="space-y-2.5">
                  {currentProject.techStack.map((tech) => (
                    <div
                      key={tech.name}
                      className="rounded-xl bg-slate-900/85 border border-cyan-400/20 p-3.5"
                    >
                      <div className="flex items-center gap-2 text-sm mb-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0" />
                        <span className="font-display font-semibold text-white">
                          {tech.name}
                        </span>
                      </div>
                      <div className="text-xs text-slate-300 leading-relaxed pl-3.5">
                        {tech.role}
                      </div>
                    </div>
                  ))}
                </div>

                {currentProject.codePreview && (
                  <div className="rounded-xl bg-[#040812] border border-cyan-400/25 overflow-hidden">
                    <div className="flex items-center justify-between px-3.5 py-2 bg-slate-900/85 border-b border-slate-800">
                      <span className="text-xs font-mono text-cyan-200">
                        {currentProject.codePreview.filename}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyCode(currentProject.codePreview?.lines ?? [])
                        }
                        className="p-1 rounded text-slate-300 hover:text-cyan-300 cursor-pointer"
                        title="Copy snippet"
                        aria-label="Copy snippet"
                      >
                        {copiedCode ? (
                          <Check className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    <pre className="p-3.5 text-xs font-mono leading-6 text-cyan-100 whitespace-pre-wrap break-words">
                      <code>{currentProject.codePreview.lines.join('\n')}</code>
                    </pre>
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {/* === 4. EDUCATION (TRAINING) === */}
        {stationId === 'training' && (
          <div className="space-y-4">
            {education.map((edu) => (
              <div
                key={edu.academy}
                className="rounded-xl bg-slate-900/85 border border-amber-400/25 p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center shrink-0">
                      <GraduationCap className="w-5 h-5 text-amber-300" />
                    </div>
                    <div>
                      <h3 className="font-display text-base font-bold text-white">
                        {edu.academy}
                      </h3>
                      <p className="text-sm text-cyan-200 mt-0.5">{edu.degree}</p>
                    </div>
                  </div>
                  {edu.current && (
                    <span className="px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-[11px] font-mono text-cyan-200 shrink-0">
                      CURRENT
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between text-xs font-mono text-slate-300">
                  <span>
                    {edu.period} • {edu.location}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-amber-300 font-bold">
                    <Trophy className="w-3.5 h-3.5" />
                    {edu.achievement}
                  </span>
                </div>

                <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-400 to-cyan-400"
                    style={{ width: `${edu.percent}%` }}
                  />
                </div>

                <ul className="space-y-2 pt-1">
                  {edu.focus.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-[13px] sm:text-sm text-slate-200 leading-relaxed">
                      <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.aside>
  );
}
