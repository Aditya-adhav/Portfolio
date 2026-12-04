'use client';

import { createContext, useContext, useState, useCallback, useRef } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

interface SoundContextType {
  soundEnabled: boolean;
  toggleSound: () => void;
  playClick: () => void;
  playHover: () => void;
  playTransition: () => void;
  playSpell: () => void;
}

const SoundContext = createContext<SoundContextType>({
  soundEnabled: false,
  toggleSound: () => {},
  playClick: () => {},
  playHover: () => {},
  playTransition: () => {},
  playSpell: () => {},
});

export function useSoundContext() {
  return useContext(SoundContext);
}

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const ctxRef = useRef<AudioContext | null>(null);

  const getCtx = useCallback(() => {
    if (typeof window === 'undefined') return null;
    if (!ctxRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      ctxRef.current = new AudioCtx();
    }
    if (ctxRef.current.state === 'suspended') {
      ctxRef.current.resume().catch(() => {});
    }
    return ctxRef.current;
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => !prev);
  }, []);

  const playTone = useCallback(
    (
      startFreq: number,
      endFreq: number,
      duration: number,
      gainPeak: number,
      type: OscillatorType = 'sine'
    ) => {
      if (!soundEnabled) return;
      try {
        const ctx = getCtx();
        if (!ctx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.connect(gain);
        gain.connect(ctx.destination);
        const now = ctx.currentTime;
        osc.frequency.setValueAtTime(startFreq, now);
        osc.frequency.exponentialRampToValueAtTime(Math.max(endFreq, 20), now + duration);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0005, now + duration);
        osc.start(now);
        osc.stop(now + duration + 0.01);
      } catch {
        // Ignore audio context autoplay blocks before first user gesture
      }
    },
    [soundEnabled, getCtx]
  );

  const playClick = useCallback(() => {
    playTone(720, 320, 0.09, 0.06, 'triangle');
  }, [playTone]);

  const playHover = useCallback(() => {
    playTone(960, 1180, 0.05, 0.025, 'sine');
  }, [playTone]);

  const playTransition = useCallback(() => {
    playTone(260, 620, 0.24, 0.05, 'sine');
  }, [playTone]);

  const playSpell = useCallback(() => {
    playTone(440, 880, 0.22, 0.055, 'triangle');
    setTimeout(() => playTone(660, 1320, 0.26, 0.04, 'sine'), 70);
  }, [playTone]);

  return (
    <SoundContext.Provider
      value={{
        soundEnabled,
        toggleSound,
        playClick,
        playHover,
        playTransition,
        playSpell,
      }}
    >
      {children}
    </SoundContext.Provider>
  );
}

export default function SoundToggle() {
  const { soundEnabled, toggleSound, playClick } = useSoundContext();

  return (
    <button
      onClick={() => {
        if (!soundEnabled) {
          toggleSound();
        } else {
          playClick();
          toggleSound();
        }
      }}
      className="p-2 rounded-lg border border-cyan-400/20 bg-slate-900/60 hover:bg-cyan-500/15 hover:border-cyan-400/50 text-cyan-200 transition-all cursor-pointer"
      aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
      title={soundEnabled ? 'Mute UI SFX' : 'Enable UI SFX'}
    >
      {soundEnabled ? (
        <Volume2 className="w-4 h-4 text-cyan-300" />
      ) : (
        <VolumeX className="w-4 h-4 text-slate-400" />
      )}
    </button>
  );
}
