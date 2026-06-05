/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { 
  Compass, 
  Layers, 
  Cpu, 
  Users, 
  Globe2, 
  Terminal, 
  ChevronDown, 
  ArrowRight,
  Shield, 
  Zap, 
  Wifi, 
  Sparkles,
  Download,
  Volume2,
  VolumeX
} from 'lucide-react';
import { ScenicPhase } from '../types';
import TranslationPlayground from './TranslationPlayground';

interface ScrollOverlayProps {
  scrollProgress: number;
  activeScene: number;
  onTranslateBeamed: (text: string, lang: string) => void;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  onTriggerSound: () => void;
}

export default function ScrollOverlay({ 
  scrollProgress, 
  activeScene, 
  onTranslateBeamed,
  soundEnabled,
  setSoundEnabled,
  onTriggerSound
}: ScrollOverlayProps) {

  // Floating indicator bar helper
  const sceneLabels = [
    { num: 0, label: 'ORIGIN' },
    { num: 1, label: 'PLATFORMS' },
    { num: 2, label: 'BARRIERS' },
    { num: 3, label: 'NEURAL NET' },
    { num: 4, label: 'PLANETARY' },
    { num: 5, label: 'METAGALAXY' },
    { num: 6, label: 'INFINITE' },
  ];

  return (
    <div className="relative w-full z-10 select-none">
      
      {/* 1. Header Toolbar */}
      <header className="fixed top-0 left-0 w-full p-6 lg:p-8 flex items-center justify-between z-50 backdrop-blur-md bg-slate-950/20 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-cyan-500 shadow-[0_0_15px_rgba(0,180,216,0.6)] flex items-center justify-center font-display font-medium text-slate-950 text-sm">
            G
          </div>
          <span className="text-2xl font-light tracking-[0.3em] uppercase text-white">
            G.trans
          </span>
        </div>

        {/* Global Nav Indicator */}
        <div className="hidden md:flex gap-8 text-[11px] uppercase tracking-widest opacity-60 text-slate-300">
          <span>Connect</span>
          <span>Technology</span>
          <span>Universe</span>
        </div>

        {/* Sound toggler and Quick Action buttons */}
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="p-2 border border-white/10 rounded-full bg-slate-950/40 text-slate-400 hover:text-white transition-all cursor-pointer hover:border-cyan-500/30"
            title="Toggle cosmic ambient tone"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-cyan-400" /> : <VolumeX className="w-4 h-4" />}
          </button>
          
          <a
            href="#translator-playground-section"
            className="text-[11px] font-sans uppercase tracking-widest font-semibold py-2.5 px-6 rounded-full bg-white/5 border border-white/10 hover:border-cyan-400/30 hover:bg-cyan-500/10 text-slate-200 transition-all"
          >
            BEAM STATION
          </a>
        </div>
      </header>

      {/* 2. Floating vertical timeline tracker */}
      <div className="fixed right-6 lg:right-10 top-1/2 -translate-y-1/2 flex flex-col gap-6 items-center z-50">
        <span className="text-[9px] font-mono font-semibold text-slate-500 tracking-widest vertical-text rotate-180 uppercase">
          METAGALAXY TRANSIT
        </span>
        <div className="w-[1px] h-32 bg-white/10 relative">
          <div 
            className="w-[3px] -left-[1px] bg-cyan-400 absolute transition-all duration-100 rounded"
            style={{ 
              height: `${(scrollProgress / 6.5) * 100}%`,
              top: 0 
            }}
          />
        </div>
        <div className="flex flex-col gap-3">
          {sceneLabels.map((lbl) => {
            const isActive = activeScene === lbl.num;
            return (
              <div 
                key={lbl.num} 
                className="group flex items-center justify-end gap-3 cursor-pointer"
                onClick={() => {
                  window.scrollTo({
                    top: lbl.num * window.innerHeight,
                    behavior: 'smooth'
                  });
                  onTriggerSound();
                }}
              >
                <span className={`text-[9px] font-mono font-medium tracking-widest opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap ${isActive ? 'text-cyan-400 opacity-100' : 'text-slate-500'}`}>
                  {lbl.label}
                </span>
                <div 
                  className={`w-2 h-2 rounded-full border transition-all ${
                    isActive 
                      ? 'bg-cyan-400 border-cyan-400 scale-125 shadow-md shadow-cyan-400/50' 
                      : 'border-white/20 hover:border-cyan-400 bg-slate-900'
                  }`} 
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Floating scroll progress bottom bar */}
      <div className="fixed bottom-0 left-0 w-full p-4 flex justify-between items-center z-50 text-[10px] font-mono text-slate-500 border-t border-white/5 tracking-wider backdrop-blur-sm bg-slate-950/10">
        <div className="flex items-center gap-1.5 pl-4">
          <Wifi className="w-3.5 h-3.5 text-cyan-400" />
          <span>STATION PROTOCOL:</span>
          <span className="text-white">QUANTUM_DECRYPT_SECURE</span>
        </div>
        <div className="pr-4 hidden md:block">
          <span>COSMIC INDEX: </span>
          <span className="text-cyan-300 font-semibold">{Math.min(100, Math.round((scrollProgress / 6.5) * 100))}%</span>
        </div>
      </div>

      {/* ==================================================
          STORY SCENES (Each takes exactly 100vh to map to continuous scrolling)
          ================================================== */}

      {/* SCENE 01: THE ORIGIN OF G.TRANS */}
      <section className="h-screen w-full flex items-center justify-center px-6 relative overflow-hidden">
        {/* Left Side: Editorial Typography Headline & Action CTA */}
        <div className="absolute left-6 lg:left-16 bottom-20 lg:bottom-28 z-20 max-w-lg text-left space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
          >
            <h2 className="text-[10px] uppercase tracking-[0.4em] text-cyan-400 mb-2 font-mono">Scene 01 / The Origin</h2>
            <h1 className="text-5xl md:text-6xl lg:text-7.5xl font-extralight leading-none mb-6 italic text-white tracking-tight">
              Every translation creates a connection.
            </h1>
            <p className="text-sm opacity-60 font-light leading-relaxed mb-8 tracking-wide text-slate-300">
              Where communication begins. The Earth acts as a universal translation core, turning silence into understanding across the entire human neural network.
            </p>
          </motion.div>

          <div className="flex gap-4">
            <button 
              onClick={() => {
                window.scrollTo({
                  top: window.innerHeight,
                  behavior: 'smooth'
                });
                onTriggerSound();
              }}
              className="px-8 py-3 bg-white text-black text-[11px] uppercase font-bold tracking-widest rounded-full cursor-pointer hover:bg-slate-200 transition-all font-sans"
            >
              Start Journey
            </button>
            <a 
              href="#translator-playground-section"
              onClick={() => onTriggerSound()}
              className="px-8 py-3 border border-white/20 text-white text-[11px] uppercase font-bold tracking-widest rounded-full hover:bg-white/10 transition-all inline-block text-center font-sans"
            >
              Explore Specs
            </a>
          </div>
        </div>

        {/* Right Side: Glass HUD Telemetry widgets */}
        <div className="absolute right-6 lg:right-16 bottom-20 lg:bottom-28 z-20 flex flex-col gap-4 text-right">
          <div className="glass-panel w-56 p-5 rounded-xl">
            <div className="text-[9px] uppercase tracking-widest opacity-40 mb-1 text-slate-400 font-mono">Active Nodes</div>
            <div className="text-2xl font-light text-white font-sans">8.12 Billion</div>
            <div className="w-full h-[1px] bg-white/10 my-3" />
            <div className="text-[9px] uppercase tracking-widest opacity-40 mb-1 text-slate-400 font-mono">Live Streams</div>
            <div className="text-2xl font-light text-white font-sans">14.2M <span className="text-xs text-cyan-400 font-bold">+12%</span></div>
          </div>
          <div className="text-[10px] uppercase tracking-[0.2em] opacity-30 text-slate-300 font-mono">
            Powered by Quantum-Neural Engine v4.0
          </div>
        </div>

        {/* Top-Right Side: Latitude labels */}
        <div className="absolute top-1/2 right-12 -translate-y-1/2 flex flex-col gap-8 z-20 hidden lg:flex">
          <div className="text-right">
            <span className="block text-[10px] opacity-40 uppercase mb-1 tracking-widest text-slate-300">Current Latitude</span>
            <span className="font-mono text-sm text-white">35.6895° N</span>
          </div>
          <div className="text-right">
            <span className="block text-[10px] opacity-40 uppercase mb-1 tracking-widest text-slate-300">Communication Scale</span>
            <span className="font-mono text-sm text-white">Global (Level 1)</span>
          </div>
        </div>
      </section>

      {/* SCENE 02: TRANSLATION ACROSS EVERY PLATFORM */}
      <section className="h-screen w-full flex items-center justify-center px-6 relative">
        <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center z-20">
          <div className="space-y-6 text-left">
            <span className="text-xs font-mono tracking-widest text-cyan-400 flex items-center gap-1.5 font-bold uppercase">
              <Layers className="w-4 h-4 text-cyan-400" /> Layer 01 • Application Fusion
            </span>
            <h2 className="text-4.5xl md:text-5xl font-display font-bold tracking-tight text-white leading-tight">
              Translate Beyond Applications
            </h2>
            <p className="text-cyan-300 font-display text-lg tracking-wide font-medium">
              Every Platform. Every Community.
            </p>
            <p className="text-sm font-sans text-slate-300 leading-relaxed max-w-lg">
              Discord servers, gaming chats, workplace documentation pipelines, and active live streams merge seamlessly. G.trans converts messages instantly, preserving community context, slang, and cultural accents.
            </p>

            {/* List badges */}
            <div className="grid grid-cols-2 gap-2 text-xs font-mono text-slate-400 pt-3">
              <div className="flex items-center gap-2 p-2 bg-white/5 rounded border border-white/5">
                <span className="text-cyan-400 font-bold">✔</span> Discord Communities
              </div>
              <div className="flex items-center gap-2 p-2 bg-white/5 rounded border border-white/5">
                <span className="text-cyan-400 font-bold">✔</span> Slack Integrations
              </div>
              <div className="flex items-center gap-2 p-2 bg-white/5 rounded border border-white/5">
                <span className="text-cyan-400 font-bold">✔</span> Live Forums & Blogs
              </div>
              <div className="flex items-center gap-2 p-2 bg-white/5 rounded border border-white/5">
                <span className="text-cyan-400 font-bold">✔</span> Gaming Audio streams
              </div>
            </div>
          </div>

          <div className="hidden lg:block relative">
            <div className="glass-panel rounded-xl p-5 border-cyan-500/20 max-w-sm ml-auto space-y-4">
              <span className="text-[10px] text-cyan-400 font-mono flex items-center gap-1"><Terminal className="w-3.5 h-3.5" /> APP_HOOKS.CONFIG</span>
              <div className="space-y-2 text-xs font-mono text-slate-400 bg-slate-950/80 p-3 rounded">
                <div>CONST PLATFORM = "DISCORD_CHIPPED"</div>
                <div>STATUS: <span className="text-cyan-400 font-bold">TUNNED_OK</span></div>
                <div>SPEED: <span className="text-emerald-400 font-bold">120_MBPS</span></div>
                <div>RECEPTOR: MULTILINGUAL_WAVE</div>
              </div>
              <div className="text-xs text-slate-300 italic">
                "Instant, non-blocking integrations ready to download with our single-line SDK connector."
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SCENE 03: BREAKING LANGUAGE BARRIERS */}
      <section className="h-screen w-full flex items-center justify-center px-6 relative">
        <div className="max-w-4xl text-center z-20 space-y-6">
          <span className="text-xs font-mono tracking-widest text-cyan-400 flex items-center justify-center gap-1.5 font-bold uppercase">
            <Zap className="w-4 h-4 text-cyan-400 animate-bounce" /> Layer 02 • Wall Dissolution
          </span>
          <h2 className="text-4.5xl md:text-5xl font-display font-extrabold tracking-tight text-white leading-tight">
            Language Becomes Understanding
          </h2>
          <p className="text-cyan-300 font-display text-lg tracking-wide font-medium">
            Understanding Creates Connection.
          </p>
          <p className="text-sm font-sans text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Floating walls of isolated texts blockade communication paths. Witness G.trans dissolving text blockades into a shining bridge of glowing particles as connections fuse in space. Difference ceases to divide.
          </p>

          <div className="pt-4 max-w-md mx-auto grid grid-cols-2 gap-3.5 text-left text-xs font-mono text-slate-400">
            <div className="p-3 bg-cyan-950/20 rounded-lg border border-cyan-500/10">
              <span className="block text-cyan-300 font-semibold mb-1">DISSOLVE SPEED</span>
              <span>100Gb/sec Quantum burst</span>
            </div>
            <div className="p-3 bg-cyan-950/20 rounded-lg border border-cyan-500/10">
              <span className="block text-cyan-300 font-semibold mb-1">CONVERGENCE</span>
              <span>100% loss-less accuracy</span>
            </div>
          </div>
        </div>
      </section>

      {/* SCENE 04: HUMANITY CONNECTED */}
      <section className="h-screen w-full flex items-center justify-center px-6 relative">
        <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center z-20">
          <div className="hidden lg:block relative">
            <div className="border border-white/5 bg-slate-900/60 rounded-xl p-5 space-y-4 shadow-lg">
              <div className="flex items-center justify-between pb-2 border-b border-white/5">
                <span className="text-xs font-mono font-medium text-slate-400 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-cyan-400" /> HUMAN_MAP_INDEX
                </span>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
              </div>
              <ul className="space-y-2 text-xs font-mono text-slate-400">
                <li className="flex justify-between"><span>Active nodes (Global):</span> <span className="text-cyan-400">12.4M</span></li>
                <li className="flex justify-between"><span>Channels synchronized:</span> <span className="text-cyan-400">894K</span></li>
                <li className="flex justify-between"><span>Interlinking packets:</span> <span className="text-cyan-400">98.4B</span></li>
                <li className="flex justify-between"><span>Core status:</span> <span className="text-emerald-400 font-bold">BALANCED</span></li>
              </ul>
            </div>
          </div>

          <div className="space-y-6 text-left">
            <span className="text-xs font-mono tracking-widest text-cyan-400 flex items-center gap-1.5 font-bold uppercase">
              <Users className="w-4 h-4 text-cyan-400" /> Layer 03 • Neural Graph
            </span>
            <h2 className="text-4.5xl md:text-5xl font-display font-bold tracking-tight text-white leading-tight">
              Humanity Without Language Barriers
            </h2>
            <p className="text-cyan-300 font-display text-lg tracking-wide font-medium">
              One Conversation. Infinite Possibilities.
            </p>
            <p className="text-sm font-sans text-slate-300 leading-relaxed">
              Experience G.trans as a colossal, living neural network. Light waves pass through connected human avatars as standard lines pulse continuously with real-time greetings, building a globally united consciousness.
            </p>
            
            <div className="flex items-center gap-4 text-xs font-mono">
              <div className="flex items-center gap-1.5 text-slate-400">
                <span className="w-2 h-2 rounded-full bg-cyan-400" /> Neural synapse
              </div>
              <div className="flex items-center gap-1.5 text-slate-400">
                <span className="w-2 h-2 rounded-full bg-purple-500" /> Active stream
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SCENE 05: FROM CITIES TO PLANETS */}
      <section className="h-screen w-full flex items-center justify-center px-6 relative">
        <div className="max-w-4xl text-center z-20 space-y-6">
          <span className="text-xs font-mono tracking-widest text-cyan-400 flex items-center justify-center gap-1.5 font-bold uppercase">
            <Globe2 className="w-4 h-4 text-cyan-400" /> Layer 04 • Interplanetary Arcs
          </span>
          <h2 className="text-4.5xl md:text-5xl font-display font-bold tracking-tight text-white leading-tight">
            Every City. Every Planet.
          </h2>
          <p className="text-cyan-300 font-display text-lg tracking-wide font-medium">
            Connected By Understanding.
          </p>
          <p className="text-sm font-sans text-slate-300 max-w-2xl mx-auto leading-relaxed">
            The translation network reaches orbit. Continents and global capitals—Tokyo, New York, London, Paris, Singapore—are linked by neon spline arcs. Beyond orbit, planetary uplink grids emerge to pass messages across stars. At this level, division dissolves entirely.
          </p>

          <div className="pt-2 text-[10px] font-mono text-slate-500 flex flex-wrap justify-center gap-4 uppercase">
            <span>Tokyo HUB</span>
            <span>•</span>
            <span>New York GRID</span>
            <span>•</span>
            <span>London LINK</span>
            <span>•</span>
            <span>Dubai SEC</span>
            <span>•</span>
            <span>Mars Satellite</span>
            <span>•</span>
            <span>Jupiter uplink</span>
          </div>
        </div>
      </section>

      {/* SCENE 06: THE INFINITE COMMUNICATION UNIVERSE */}
      <section className="h-screen w-full flex items-center justify-center px-6 relative">
        <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center z-20">
          <div className="space-y-6 text-left">
            <span className="text-xs font-mono tracking-widest text-cyan-400 flex items-center gap-1.5 font-bold uppercase">
              <Compass className="w-4 h-4 text-cyan-400" /> Layer 05 • Metagalaxy Flight
            </span>
            <h2 className="text-4.5xl md:text-5xl font-display font-bold tracking-tight text-white leading-tight">
              Beyond Worlds
            </h2>
            <p className="text-cyan-300 font-display text-lg tracking-wide font-medium">
              The Network Never Ends.
            </p>
            <p className="text-sm font-sans text-slate-300 leading-relaxed">
              Solar systems become coordinates. Galaxies become communication hubs. High-speed warp travels carry language streams along massive metagalactic pathways that stretch infinitely toward undiscovered futures.
            </p>
            
            <div className="p-4 bg-slate-900/40 rounded-xl border border-white/5 space-y-1 text-xs">
              <span className="text-cyan-400 font-mono font-semibold block">COSMIC SEEDS ACTIVE</span>
              <p className="text-slate-400">Deep Space Network connects planets through hyper-space routing protocol version 4.0</p>
            </div>
          </div>

          <div className="hidden lg:block relative">
            {/* Visual HUD telemetry */}
            <div className="hologram-telemetry p-4 rounded-xl border border-cyan-500/10 bg-slate-950/80 font-mono text-[10px] text-slate-400 space-y-2">
              <div className="text-cyan-400 font-bold">WARP_STAGE_3_ACCELERATION</div>
              <div className="grid grid-cols-2 gap-2">
                <div>VELOCITY: c-98.2</div>
                <div>STELLAR_GRID: SYNCED</div>
                <div>G_TRANS_LINK: 100%</div>
                <div>DECRYPT_STATION: ARCS</div>
              </div>
              <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div className="bg-cyan-500 h-full w-[95%]" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================================================
          INTERACTIVE DEMO STATION SECTION
          ================================================== */}
      <section className="min-h-screen w-full flex flex-col items-center justify-center p-6 bg-slate-950/75 border-y border-white/5 relative">
        <div className="absolute inset-0 bg-radial-at-t from-cyan-950/10 via-transparent to-transparent pointer-events-none" />
        
        <div className="max-w-4xl w-full text-center z-20 mb-8 space-y-3">
          <span className="text-xs font-mono tracking-widest text-cyan-400 uppercase font-semibold">
            TRANSLATE DEMO CENTER
          </span>
          <h2 className="text-3xl md:text-5xl font-display font-extrabold tracking-tight text-white">
            Experience G.trans In Action
          </h2>
          <p className="text-sm font-sans text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Send translations dynamically. Watch custom typed phrases transform into brilliant physical nodes inside the cosmic canvas simulation.
          </p>
        </div>

        {/* Dynamic Holographic Playground Element */}
        <div className="w-full max-w-4xl z-20">
          <TranslationPlayground onTranslateBeamed={onTranslateBeamed} />
        </div>
      </section>

      {/* ==================================================
          SCENE 07: ENDING (RECONNECTING TO THE RING OF INFINITE UNDERSTANDING)
          ================================================== */}
      <section className="min-h-screen w-full flex items-center justify-center px-6 py-20 relative bg-slate-950">
        <div className="max-w-4xl text-center z-20 space-y-8">
          <div className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-[10px] font-mono tracking-widest text-amber-400 uppercase">
            <Shield className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
            INFINITE RECONNECTION SYNCED
          </div>

          <div className="space-y-4">
            <h2 className="text-4xl md:text-6xl lg:text-7xl font-display font-extrabold tracking-tight text-white leading-tight">
              One Tool.<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-400 to-indigo-500 text-glow-cyan">
                Infinite Communication.
              </span>
            </h2>
            
            <p className="text-sm md:text-base font-sans text-slate-400 max-w-xl mx-auto leading-relaxed">
              G.trans connects every language, every person, every city, every planet, and every future. By translating, we create bridges. By bridging, we expand the universe.
            </p>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4 max-w-md mx-auto">
            {/* Primary Action */}
            <button 
              onClick={() => {
                onTriggerSound();
                alert("✨ G.trans Alpha is preparing for download in your environment. Setting up system connections...");
              }}
              className="w-full sm:w-auto py-4 px-8 rounded-xl font-display font-bold text-sm bg-cyan-400 hover:bg-cyan-300 text-slate-950 transition-all flex items-center justify-center gap-2 shadow-lg shadow-cyan-400/20 cursor-pointer"
            >
              <Download className="w-4 h-4 text-slate-950" />
              Download G.trans
            </button>
            
            {/* Secondary Action */}
            <a 
              href="#translator-playground-section"
              className="w-full sm:w-auto py-4 px-7 rounded-xl font-display font-semibold text-sm bg-transparent hover:bg-white/5 text-cyan-300 border border-cyan-400/25 hover:border-cyan-400/50 transition-all flex items-center justify-center gap-1.5"
            >
              Start Communicating Free
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          <p className="text-[10px] font-mono text-slate-500 pt-6">
            COMPATIBLE WITH EXTENSIONS • MOBILE • UNIX • QUANTUM LINUX V3
          </p>
        </div>
      </section>
    </div>
  );
}
