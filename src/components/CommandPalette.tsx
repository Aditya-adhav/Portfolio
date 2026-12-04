'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ArrowRight, Network, Send, Cpu, FolderGit2, Award } from 'lucide-react';
import {
  certificates,
  projectQuests,
  skillConstellation,
  stationMeta,
  type ProjectId,
  type StationId,
  type ViewMode,
} from '@/data/portfolio';
import { useSoundContext } from './SoundToggle';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onSelectStation: (id: StationId) => void;
  onSelectProject: (id: ProjectId) => void;
  onSetViewMode: (mode: ViewMode) => void;
  onOpenCertificates: () => void;
  onOpenContact: () => void;
}

interface PaletteEntry {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  run: () => void;
}

export default function CommandPalette({
  open,
  onClose,
  onSelectStation,
  onSelectProject,
  onSetViewMode,
  onOpenCertificates,
  onOpenContact,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const { playClick } = useSoundContext();

  const handleClose = () => {
    setQuery('');
    onClose();
  };

  const entries: PaletteEntry[] = useMemo(() => {
    const stationItems: PaletteEntry[] = (Object.keys(stationMeta) as StationId[]).map(
      (id) => ({
        id: `st-${id}`,
        title: stationMeta[id].shortLabel,
        subtitle: stationMeta[id].subtitle,
        tag: 'Station',
        run: () => {
          onSetViewMode('hub');
          onSelectStation(id);
        },
      })
    );

    const questItems: PaletteEntry[] = projectQuests.map((q) => ({
      id: `q-${q.id}`,
      title: q.name,
      subtitle: q.subtitle,
      tag: q.rank === 'PENDING' ? 'Quest #2' : `Rank ${q.rank}`,
      run: () => {
        onSetViewMode('hub');
        onSelectProject(q.id);
        onSelectStation('quests');
      },
    }));

    const certItems: PaletteEntry[] = certificates.map((cert) => ({
      id: `cert-${cert.id}`,
      title: cert.title,
      subtitle: `${cert.issuer} • Credential ${cert.credentialId}`,
      tag: 'Cert',
      run: () => onOpenCertificates(),
    }));

    const viewItems: PaletteEntry[] = [
      {
        id: 'view-skill-tree',
        title: 'Skill Tree Constellation',
        subtitle: 'Interactive 3D radial skill graph around Cloud / Software Engineer',
        tag: 'View',
        run: () => onSetViewMode('skill-tree'),
      },
      {
        id: 'modal-certificates',
        title: 'Certificates & Credentials',
        subtitle: 'Verified certifications, previews & online credential links',
        tag: 'Vault',
        run: () => onOpenCertificates(),
      },
      {
        id: 'modal-contact',
        title: 'Contact Comms Relay',
        subtitle: 'Email, Phone, GitHub, LinkedIn & Party Invite Form',
        tag: 'Comms',
        run: () => onOpenContact(),
      },
    ];

    const skillItems: PaletteEntry[] = skillConstellation.map((sk) => ({
      id: `sk-${sk.id}`,
      title: sk.name,
      subtitle: `${sk.category} • ${sk.summary}`,
      tag: sk.categoryCode,
      run: () => onSetViewMode('skill-tree'),
    }));

    return [...stationItems, ...questItems, ...certItems, ...viewItems, ...skillItems];
  }, [onOpenCertificates, onOpenContact, onSelectProject, onSelectStation, onSetViewMode]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries.slice(0, 10);
    return entries
      .filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.subtitle.toLowerCase().includes(q) ||
          e.tag.toLowerCase().includes(q)
      )
      .slice(0, 10);
  }, [entries, query]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-3 bg-slate-950/70 backdrop-blur-md"
          onClick={handleClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Quick Command Search"
            initial={{ y: -12, scale: 0.97, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: -12, scale: 0.97, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg cyber-glass rounded-2xl overflow-hidden"
          >
            <div className="flex items-center gap-2.5 px-4 py-3 border-b border-slate-700/60">
              <Search className="w-4 h-4 text-cyan-400 shrink-0" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to Lore, LTM Guild, Drift-Guard, Azure Cert, MCA..."
                className="flex-1 bg-transparent text-sm text-white placeholder:text-slate-400 outline-none"
              />
              <span className="text-[10px] font-mono text-slate-400 px-1.5 py-0.5 rounded bg-slate-800">
                ESC
              </span>
            </div>

            <div className="max-h-80 overflow-y-auto cyber-scroll p-2 space-y-1">
              {filtered.length === 0 ? (
                <div className="py-8 text-center text-xs font-mono text-slate-400">
                  No matching nodes in command registry.
                </div>
              ) : (
                filtered.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      playClick();
                      handleClose();
                      item.run();
                    }}
                    className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-cyan-500/15 border border-transparent hover:border-cyan-400/30 flex items-center justify-between gap-3 transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {item.id.startsWith('view-') ? (
                        <Network className="w-4 h-4 text-indigo-400 shrink-0" />
                      ) : item.id.startsWith('q-') ? (
                        <FolderGit2 className="w-4 h-4 text-violet-400 shrink-0" />
                      ) : item.id.startsWith('cert-') || item.id === 'modal-certificates' ? (
                        <Award className="w-4 h-4 text-amber-400 shrink-0" />
                      ) : item.id === 'modal-contact' ? (
                        <Send className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <Cpu className="w-4 h-4 text-cyan-400 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <div className="font-display text-sm font-semibold text-white truncate">
                          {item.title}
                        </div>
                        <div className="text-xs text-slate-300 truncate">
                          {item.subtitle}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[10px] font-mono text-cyan-300">
                        {item.tag}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-300 transition-colors" />
                    </div>
                  </button>
                ))
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
