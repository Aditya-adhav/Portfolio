'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import CyberArcaneScene, {
  type AttackEvent,
  type AttackTarget,
  type WizardMove,
} from './CyberArcaneScene';
import Navbar from './Navbar';
import StationDrawer from './StationDrawer';
import SkillTreeOverlay from './SkillTreeOverlay';
import BottomHud from './BottomHud';
import ContactModal from './ContactModal';
import CertificatesModal from './CertificatesModal';
import CommandPalette from './CommandPalette';
import VisitTracker from './VisitTracker';
import { useSoundContext } from './SoundToggle';
import {
  type ModalId,
  type ProjectId,
  type StationId,
  type ViewMode,
} from '@/data/portfolio';

const WIZARD_ACTIONS: { move: WizardMove; label: string }[] = [
  { move: 'spell2', label: 'ARCANE SURGE' },
  { move: 'staff', label: 'STAFF STRIKE' },
  { move: 'spell1', label: 'ARCANE NOVA' },
  { move: 'roll', label: 'EVADE ROLL' },
];

export default function PortfolioHub() {
  const [viewMode, setViewMode] = useState<ViewMode>('hub');
  const [activeStation, setActiveStation] = useState<StationId | null>(null);
  const [activeProjectId, setActiveProjectId] = useState<ProjectId>('drift-guard');
  const [hoveredStation, setHoveredStation] = useState<StationId | null>(null);
  const [wizardActionLabel, setWizardActionLabel] = useState<string | null>(null);
  const [activeModal, setActiveModal] = useState<ModalId | null>(null);
  const [zoomOffset, setZoomOffset] = useState(0);
  const [attackEvent, setAttackEvent] = useState<AttackEvent | null>(null);
  const seqRef = useRef(0);
  const wizardActionIdxRef = useRef(0);
  const wizardActionTimerRef = useRef<number | null>(null);

  const { playTransition, playSpell, playClick } = useSoundContext();

  useEffect(() => {
    return () => {
      if (wizardActionTimerRef.current !== null) {
        window.clearTimeout(wizardActionTimerRef.current);
      }
    };
  }, []);

  const triggerAttack = useCallback((target: AttackTarget, wizardMove?: WizardMove) => {
    seqRef.current += 1;
    setAttackEvent({ target, seq: seqRef.current, wizardMove });
  }, []);

  const handleCharacterAction = useCallback(() => {
    playSpell();
    setViewMode('hub');
    const action = WIZARD_ACTIONS[wizardActionIdxRef.current % WIZARD_ACTIONS.length];
    wizardActionIdxRef.current += 1;
    triggerAttack('self', action.move);
    setWizardActionLabel(action.label);
    if (wizardActionTimerRef.current !== null) {
      window.clearTimeout(wizardActionTimerRef.current);
    }
    wizardActionTimerRef.current = window.setTimeout(() => {
      setWizardActionLabel(null);
      wizardActionTimerRef.current = null;
    }, 1200);
  }, [playSpell, triggerAttack]);

  const handleSelectStation = useCallback(
    (id: StationId | null) => {
      if (id) {
        playSpell();
        setViewMode('hub');
        setActiveStation(id);
        triggerAttack(id);
      } else {
        playTransition();
        setActiveStation(null);
      }
    },
    [playSpell, playTransition, triggerAttack]
  );

  const handleSetViewMode = useCallback((mode: ViewMode) => {
    setViewMode(mode);
    if (mode === 'skill-tree') {
      setActiveStation(null);
      setZoomOffset(0);
    }
  }, []);

  const handleZoomChange = useCallback((delta: number) => {
    setZoomOffset((prev) => Math.max(-2.1, Math.min(2.8, prev + delta)));
  }, []);

  const handleResetCamera = useCallback(() => {
    playTransition();
    setActiveStation(null);
    setViewMode('hub');
    setZoomOffset(0);
  }, [playTransition]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        playClick();
        setActiveModal((prev) => (prev === 'search' ? null : 'search'));
      } else if (e.key === 'Escape') {
        if (activeModal) {
          setActiveModal(null);
        } else if (activeStation) {
          setActiveStation(null);
        } else if (viewMode === 'skill-tree') {
          setViewMode('hub');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeModal, activeStation, viewMode, playClick]);

  return (
    <main className="relative w-screen h-[100dvh] overflow-hidden bg-[#050814]">
      {/* Full-Viewport 3D Command Hub */}
      <CyberArcaneScene
        viewMode={viewMode}
        activeStation={activeStation}
        hoveredStation={hoveredStation}
        modalOpen={activeModal !== null}
        wizardActionLabel={wizardActionLabel}
        zoomOffset={zoomOffset}
        attackEvent={attackEvent}
        onSelectStation={(id) => handleSelectStation(id)}
        onHoverStation={setHoveredStation}
        onCharacterAction={handleCharacterAction}
      />

      {/* Minimal Top Nav */}
      <Navbar
        viewMode={viewMode}
        activeStation={activeStation}
        activeModal={activeModal}
        onSetViewMode={handleSetViewMode}
        onSelectStation={(id) => handleSelectStation(id)}
        onOpenModal={setActiveModal}
      />

      {/* Radial Constellation Skill Tree */}
      <SkillTreeOverlay
        visible={viewMode === 'skill-tree'}
        onJumpToStation={(id) => handleSelectStation(id)}
        onCloseToHub={() => {
          playTransition();
          setViewMode('hub');
        }}
      />

      {/* Unified Right-Side Station / Quest Inspector */}
      <StationDrawer
        activeStation={activeStation}
        activeProjectId={activeProjectId}
        onSelectProject={setActiveProjectId}
        onClose={() => handleSelectStation(null)}
        onOpenSkillTree={() => {
          playTransition();
          handleSetViewMode('skill-tree');
        }}
        onOpenContact={() => {
          setActiveStation(null);
          setActiveModal('contact');
        }}
      />

      {/* Streamlined Bottom HUD */}
      <BottomHud
        viewMode={viewMode}
        activeStation={activeStation}
        onSelectStation={(id) => handleSelectStation(id)}
        onZoomChange={handleZoomChange}
        onResetCamera={handleResetCamera}
        onCastSpell={() => (activeStation ? triggerAttack(activeStation) : handleCharacterAction())}
      />

      {/* Contact, Certificates & Quick Search Modals */}
      <VisitTracker />
      <CertificatesModal
        open={activeModal === 'certificates'}
        onClose={() => setActiveModal(null)}
      />
      <ContactModal
        open={activeModal === 'contact'}
        onClose={() => setActiveModal(null)}
      />
      <CommandPalette
        open={activeModal === 'search'}
        onClose={() => setActiveModal(null)}
        onSelectStation={(id) => handleSelectStation(id)}
        onSelectProject={setActiveProjectId}
        onSetViewMode={handleSetViewMode}
        onOpenCertificates={() => setActiveModal('certificates')}
        onOpenContact={() => setActiveModal('contact')}
      />
    </main>
  );
}
