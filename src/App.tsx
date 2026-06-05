/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import CosmicCanvas from './components/CosmicCanvas';
import ScrollOverlay from './components/ScrollOverlay';

export default function App() {
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [activeScene, setActiveScene] = useState<number>(0);
  const [userSpawnTrigger, setUserSpawnTrigger] = useState<{ text: string; lang: string; timestamp: number } | null>(null);
  
  // Web Audio Synth references
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const ambientOscsRef = useRef<{ osc1: OscillatorNode; osc2: OscillatorNode; gain: GainNode } | null>(null);

  // Smooth scroll interpolation to prevent browser stutter
  const scrollTargetRef = useRef<number>(0);

  // Monitor desktop window scroll position
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const viewHeight = window.innerHeight;
      
      // Calculate float index corresponding to scene (0 to 6.5)
      const rawProgress = scrollY / Math.max(10, viewHeight);
      scrollTargetRef.current = Math.min(6.5, Math.max(0, rawProgress));
      
      // Compute active integer section
      const activeIdx = Math.min(6, Math.floor(rawProgress + 0.5));
      setActiveScene(activeIdx);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  // Frame tick loop to smoothly interpolate scrollProgress to prevent browser hopping
  useEffect(() => {
    let frameId: number;
    const animateScroll = () => {
      setScrollProgress((prev) => {
        const error = scrollTargetRef.current - prev;
        if (Math.abs(error) < 0.001) {
          return scrollTargetRef.current;
        }
        // Smooth linear interpolation hook
        return prev + error * 0.12;
      });
      frameId = requestAnimationFrame(animateScroll);
    };
    frameId = requestAnimationFrame(animateScroll);
    
    return () => cancelAnimationFrame(frameId);
  }, []);

  // Web Audio Synth controller 
  useEffect(() => {
    if (soundEnabled) {
      startAmbientSynth();
    } else {
      stopAmbientSynth();
    }
    return () => stopAmbientSynth();
  }, [soundEnabled]);

  // Audio synthisis functions
  const startAmbientSynth = () => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }

      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      // Create beautiful low-frequency warm drone chord (E minor)
      const mainGain = ctx.createGain();
      mainGain.gain.setValueAtTime(0, ctx.currentTime);
      mainGain.gain.linearRampToValueAtTime(0.24, ctx.currentTime + 1.5); // Fade in gently

      // Low pass filter to keep it celestial and warm
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(320, ctx.currentTime);

      const osc1 = ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(82.41, ctx.currentTime); // E2 bass note

      const osc2 = ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(164.81, ctx.currentTime); // E3 fifth note

      // Modulate low-pass frequency slowly (LFO movement filter sweeps)
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.08, ctx.currentTime); // very slow 12s cycle
      
      const lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(120, ctx.currentTime); // modulation depth

      // Wire them up
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      
      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(mainGain);
      mainGain.connect(ctx.destination);

      lfo.start();
      osc1.start();
      osc2.start();

      ambientOscsRef.current = { osc1, osc2, gain: mainGain };
    } catch (e) {
      console.warn('[G.trans Audio] Failed to launch space synth:', e);
    }
  };

  const stopAmbientSynth = () => {
    if (ambientOscsRef.current) {
      try {
        const { osc1, osc2, gain } = ambientOscsRef.current;
        const ctx = audioCtxRef.current;
        if (ctx) {
          gain.gain.setValueAtTime(gain.gain.value, ctx.currentTime);
          gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.4); // Fade out safely
          setTimeout(() => {
            osc1.stop();
            osc2.stop();
          }, 500);
        }
      } catch (e) {}
      ambientOscsRef.current = null;
    }
  };

  // Sparkle chime effect for interactive micro clicks
  const playSparkleChime = () => {
    if (!soundEnabled || !audioCtxRef.current) return;
    try {
      const ctx = audioCtxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      // Harmonic high frequency sweeps
      const startFreq = 800 + Math.random() * 400;
      const endFreq = 1600 + Math.random() * 200;
      
      osc.frequency.setValueAtTime(startFreq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(endFreq, ctx.currentTime + 0.7);

      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.7);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.85);
    } catch (e) {}
  };

  // Callback whenever user enters a translation in standard viewports
  const handleTranslateBeamed = (text: string, lang: string) => {
    setUserSpawnTrigger({
      text,
      lang,
      timestamp: Date.now(),
    });
    // Trigger audio tone chime 
    playSparkleChime();
  };

  return (
    <div className="relative min-h-screen w-full bg-slate-950 text-slate-100 selection:bg-cyan-500/30 selection:text-cyan-300">
      
      {/* 3D background layer */}
      <CosmicCanvas 
        scrollProgress={scrollProgress} 
        activeScene={activeScene}
        userSpawnTrigger={userSpawnTrigger}
      />

      {/* Cinematic subtle grid scanlines on viewport for vintage holographic screen feel */}
      <div className="fixed inset-0 pointer-events-none z-10 opacity-30 hologram-grid" />
      
      {/* Flow pages & overlays */}
      <ScrollOverlay 
        scrollProgress={scrollProgress}
        activeScene={activeScene}
        onTranslateBeamed={handleTranslateBeamed}
        soundEnabled={soundEnabled}
        setSoundEnabled={setSoundEnabled}
        onTriggerSound={playSparkleChime}
      />

    </div>
  );
}
