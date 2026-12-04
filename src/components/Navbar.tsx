'use client';

import { useState } from 'react';
import {
  Search,
  Menu,
  X,
  Compass,
  Network,
  FolderGit2,
  Award,
  Send,
} from 'lucide-react';
import SoundToggle, { useSoundContext } from './SoundToggle';
import {
  personalInfo,
  type ModalId,
  type StationId,
  type ViewMode,
} from '@/data/portfolio';

interface NavbarProps {
  viewMode: ViewMode;
  activeStation: StationId | null;
  activeModal: ModalId | null;
  onSetViewMode: (mode: ViewMode) => void;
  onSelectStation: (id: StationId | null) => void;
  onOpenModal: (modal: ModalId | null) => void;
}

export default function Navbar({
  viewMode,
  activeStation,
  activeModal,
  onSetViewMode,
  onSelectStation,
  onOpenModal,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { playClick, playTransition } = useSoundContext();

  const handleHome = () => {
    playTransition();
    onOpenModal(null);
    onSetViewMode('hub');
    onSelectStation(null);
    setMobileMenuOpen(false);
  };

  const handleSkillTree = () => {
    playTransition();
    onOpenModal(null);
    onSelectStation(null);
    onSetViewMode('skill-tree');
    setMobileMenuOpen(false);
  };

  const handleProjects = () => {
    playTransition();
    onOpenModal(null);
    onSetViewMode('hub');
    onSelectStation('quests');
    setMobileMenuOpen(false);
  };

  const handleCertificates = () => {
    playClick();
    onOpenModal(activeModal === 'certificates' ? null : 'certificates');
    setMobileMenuOpen(false);
  };

  const handleContact = () => {
    playClick();
    onOpenModal(activeModal === 'contact' ? null : 'contact');
    setMobileMenuOpen(false);
  };

  const navItems = [
    {
      id: 'home',
      label: 'Home',
      icon: Compass,
      active: viewMode === 'hub' && !activeModal && activeStation !== 'quests',
      onClick: handleHome,
    },
    {
      id: 'skill-tree',
      label: 'SKILL TREE',
      icon: Network,
      active: viewMode === 'skill-tree' && !activeModal,
      onClick: handleSkillTree,
    },
    {
      id: 'projects',
      label: 'Projects',
      icon: FolderGit2,
      active: viewMode === 'hub' && !activeModal && activeStation === 'quests',
      onClick: handleProjects,
    },
    {
      id: 'certificates',
      label: 'Certificates',
      icon: Award,
      active: activeModal === 'certificates',
      onClick: handleCertificates,
    },
    {
      id: 'contact',
      label: 'Contact',
      icon: Send,
      active: activeModal === 'contact',
      onClick: handleContact,
    },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-40 px-3 sm:px-6 pt-3 pointer-events-none">
      <div className="max-w-6xl mx-auto cyber-glass-subtle rounded-2xl px-3.5 sm:px-5 h-14 flex items-center justify-between pointer-events-auto">
        {/* Left: Brand Emblem */}
        <button
          type="button"
          onClick={handleHome}
          className="flex items-center gap-2.5 group cursor-pointer"
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400/20 to-indigo-500/25 border border-cyan-400/45 flex items-center justify-center shadow-[0_0_15px_rgba(34,211,238,0.28)] group-hover:shadow-[0_0_22px_rgba(34,211,238,0.55)] transition-all">
            <svg
              viewBox="0 0 24 24"
              className="w-4 h-4 text-cyan-300"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.3"
            >
              <path d="M4 19V5l8 7 8-7v14" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div className="flex flex-col items-start leading-none min-w-0">
            <div className="flex items-center gap-1.5 whitespace-nowrap">
              <span className="font-display text-[13px] sm:text-sm font-bold tracking-wide text-white whitespace-nowrap">
                Cloud / Software Engineer
              </span>
              <span className="hidden lg:inline-flex px-1.5 py-0.5 rounded bg-cyan-500/20 border border-cyan-400/35 text-[10px] font-mono font-bold text-cyan-300 shrink-0">
                Lv.{personalInfo.level}
              </span>
            </div>
            <span className="text-[10px] font-mono text-slate-400 hidden sm:block whitespace-nowrap">
              {personalInfo.name}
            </span>
          </div>
        </button>

        {/* Center: Clean 5-item Navigation */}
        <nav className="hidden md:flex items-center gap-0.5 lg:gap-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className={`relative px-2.5 lg:px-3.5 py-2 text-xs font-display font-semibold tracking-wider whitespace-nowrap transition-all cursor-pointer rounded-lg ${
                item.active
                  ? 'text-white bg-cyan-500/10'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
            >
              {item.label}
              {item.active && (
                <span className="absolute left-3 right-3 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-cyan-400 to-indigo-400 shadow-[0_0_10px_#22d3ee]" />
              )}
            </button>
          ))}
        </nav>

        {/* Right: Quick Search + Sound */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              playClick();
              onOpenModal('search');
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-cyan-400/20 bg-slate-900/60 hover:bg-cyan-500/15 hover:border-cyan-400/50 text-slate-300 hover:text-white transition-all cursor-pointer shrink-0"
            title="Quick Search (Ctrl+K)"
            aria-label="Open command search"
          >
            <Search className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
            <kbd className="hidden lg:inline-block text-[10px] font-mono text-slate-300 whitespace-nowrap leading-none">
              Ctrl+K
            </kbd>
          </button>

          <SoundToggle />

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden p-2 rounded-lg border border-cyan-400/20 bg-slate-900/60 text-cyan-200 cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden mt-2 cyber-glass rounded-2xl p-2 flex flex-col gap-1 pointer-events-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                className={`flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-display font-semibold tracking-wide text-left transition-colors ${
                  item.active
                    ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/35'
                    : 'text-slate-200 hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4 text-cyan-400" />
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
}
