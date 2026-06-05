/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { 
  Point3D, 
  Particle3D, 
  NetworkNode, 
  NetworkConnection, 
  HolographicPlatform, 
  DissolvingWord,
  ScenicPhase 
} from '../types';

interface CosmicCanvasProps {
  scrollProgress: number; // Mapped from 0 to 6.5
  activeScene: number;
  userSpawnTrigger?: { text: string; lang: string; timestamp: number } | null;
}

export default function CosmicCanvas({ scrollProgress, activeScene, userSpawnTrigger }: CosmicCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Store interactive mouse offset for 3D parallax
  const mouseRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });

  // Use refs to store persistent particle states to avoid heavy React state updates every frame
  const particlesRef = useRef<Particle3D[]>([]);
  const backgroundStarsRef = useRef<Point3D[]>([]);
  const networkNodesRef = useRef<NetworkNode[]>([]);
  const connectionsRef = useRef<NetworkConnection[]>([]);
  const platformsRef = useRef<HolographicPlatform[]>([]);
  const barrierWordsRef = useRef<DissolvingWord[]>([]);
  const galaxyStarsRef = useRef<Point3D[]>([]);
  const userParticlesRef = useRef<Particle3D[]>([]);

  // Internal time step for continuous float motion
  const tickRef = useRef<number>(0);

  // Screen size store
  const dimensionsRef = useRef({ width: window.innerWidth, height: window.innerHeight });

  // Translation words pool
  const sampleWords = [
    { text: 'Hello', lang: 'English' },
    { text: 'こんにちは', lang: 'Japanese' },
    { text: 'Bonjour', lang: 'French' },
    { text: 'Hola', lang: 'Spanish' },
    { text: '안녕하세요', lang: 'Korean' },
    { text: '你好', lang: 'Chinese' },
    { text: 'Hallo', lang: 'German' },
    { text: 'Ciao', lang: 'Italian' },
    { text: 'Olá', lang: 'Portuguese' },
    { text: 'Здравствуйте', lang: 'Russian' },
    { text: 'مرحبا', lang: 'Arabic' }
  ];

  // Initialize all 3D scene elements once
  const initScene = () => {
    tickRef.current = 0;
    
    // 1. Initialize permanent space dust (Background Stars)
    const stars: Point3D[] = [];
    for (let i = 0; i < 2000; i++) {
      stars.push({
        x: (Math.random() - 0.5) * 5000,
        y: (Math.random() - 0.5) * 5000,
        z: Math.random() * 8000 - 1500 // Extended deep space coordinates
      });
    }
    backgroundStarsRef.current = stars;

    // 2. Initialize Core nodes around Earth (Scene 1)
    const earthNodes: NetworkNode[] = [];
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const r = 240 + Math.random() * 80;
      earthNodes.push({
        id: `earth-node-${i}`,
        label: sampleWords[i % sampleWords.length].text,
        x: Math.cos(angle) * r,
        y: Math.sin(angle) * r,
        z: (Math.random() - 0.5) * 100,
        size: 3 + Math.random() * 4,
        color: i % 2 === 0 ? '#0ea5e9' : '#06b6d4',
        type: 'person',
        pulsePhase: Math.random() * Math.PI
      });
    }

    // 3. Platforms floating nodes (Scene 2)
    const platformNodes: HolographicPlatform[] = [
      { id: '1', name: 'Discord Communities', category: 'Chat', icon: '📞', x: -350, y: -200, z: 800, opacity: 1 },
      { id: '2', name: 'Slack Integrations', category: 'Workplace', icon: '💼', x: 400, y: -150, z: 1000, opacity: 1 },
      { id: '3', name: 'Video Conferencing', category: 'Meeting', icon: '🎥', x: -450, y: 200, z: 1100, opacity: 1 },
      { id: '4', name: 'Live Streams & Chat', category: 'Streaming', icon: '🎙️', x: 380, y: 300, z: 1300, opacity: 1 },
      { id: '5', name: 'Global Documents', category: 'Docs', icon: '📄', x: -200, y: -380, z: 1400, opacity: 1 },
      { id: '6', name: 'Websites & Media', category: 'Publishing', icon: '🌐', x: 250, y: -350, z: 1550, opacity: 1 },
      { id: '7', name: 'Gaming Networks', category: 'Esports', icon: '🎮', x: 50, y: 400, z: 1700, opacity: 1 }
    ];
    platformsRef.current = platformNodes;

    // 4. Words for Language Barrier Wall (Scene 3)
    const barrierWords: DissolvingWord[] = [];
    const barrierCols = 15;
    const barrierRows = 12;
    for (let c = 0; c < barrierCols; c++) {
      for (let r = 0; r < barrierRows; r++) {
        const item = sampleWords[(c + r) % sampleWords.length];
        barrierWords.push({
          x: (c - barrierCols / 2) * 120 + (Math.random() - 0.5) * 30,
          y: (r - barrierRows / 2) * 70 + (Math.random() - 0.5) * 20,
          z: 2200 + (Math.random() - 0.5) * 200, // Positioned at Scene 3 trigger
          text: item.text,
          lang: item.lang,
          opacity: 0.85,
          scale: 0.9 + Math.random() * 0.4,
          vx: (Math.random() - 0.5) * 5,
          vy: (Math.random() - 0.5) * 5,
          vz: (Math.random() - 0.5) * 8,
          isDissolved: false,
          dissolveProgress: 0
        });
      }
    }
    barrierWordsRef.current = barrierWords;

    // 5. Humanity Network Graph (Scene 4)
    const humanityNodes: NetworkNode[] = [];
    const humanityConns: NetworkConnection[] = [];
    
    // Create ~45 human nodes spread outward
    for (let i = 0; i < 45; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 250 + Math.random() * 600;
      humanityNodes.push({
        id: `human-${i}`,
        label: `User_${i + 100}`,
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
        z: 3200 + (Math.random() - 0.5) * 800, // Neural net plane depth
        size: 2 + Math.random() * 5,
        color: i % 3 === 0 ? '#0ea5e9' : i % 3 === 1 ? '#06b6d4' : '#a855f7',
        type: 'person',
        pulsePhase: Math.random() * Math.PI
      });
    }
    
    // Interconnect human nodes randomly with paths
    for (let i = 0; i < humanityNodes.length; i++) {
      const nearestCount = 3;
      const targets = [...humanityNodes]
        .filter(n => n.id !== humanityNodes[i].id)
        .sort((a, b) => {
          const distA = Math.pow(a.x - humanityNodes[i].x, 2) + Math.pow(a.z - humanityNodes[i].z, 2);
          const distB = Math.pow(b.x - humanityNodes[i].x, 2) + Math.pow(b.z - humanityNodes[i].z, 2);
          return distA - distB;
        });

      for (let j = 0; j < Math.min(nearestCount, targets.length); j++) {
        // Only connect sometimes to avoid overly complex lines
        if (Math.random() > 0.45) {
          humanityConns.push({
            fromId: humanityNodes[i].id,
            toId: targets[j].id,
            color: Math.random() > 0.5 ? '#06b6d4' : '#0ea5e9',
            speed: 0.01 + Math.random() * 0.015,
            pulses: [Math.random(), Math.random()]
          });
        }
      }
    }

    networkNodesRef.current = [...earthNodes, ...humanityNodes];
    connectionsRef.current = humanityConns;

    // 6. Planetary Systems (Scene 5)
    // Setup solar network/nodes at depth ~4800 to 5800
    const planetWords = ['Earth', 'Mars Orbit', 'Venus Grid', 'Jupiter Uplink', 'Saturn Node', 'Alpha Centauri'];
    const planetColors = ['#0ea5e9', '#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6'];
    const planets: NetworkNode[] = [];
    for (let i = 0; i < planetWords.length; i++) {
      const angle = (i / planetWords.length) * Math.PI * 2;
      const r = 800;
      planets.push({
        id: `planet-${i}`,
        label: planetWords[i],
        x: Math.cos(angle) * r,
        y: Math.sin(angle) * r,
        z: 4600 + i * 350,
        size: 25 + Math.random() * 30, // Large planet radii
        color: planetColors[i],
        type: 'planet',
        pulsePhase: Math.random() * Math.PI
      });
    }
    networkNodesRef.current = [...networkNodesRef.current, ...planets];

    // Interconnect planets back to Earth coordinates or between each other
    for (let i = 1; i < planets.length; i++) {
      connectionsRef.current.push({
        fromId: `planet-0`, // Earth
        toId: planets[i].id,
        color: '#22d3ee',
        speed: 0.005,
        pulses: [0.1, 0.5, 0.8]
      });
    }

    // 7. Dynamic Galaxy (Scene 6)
    // Create points that spiral spectacularly
    const galaxyStars: Point3D[] = [];
    const arms = 3;
    const starsPerArm = 800;
    for (let a = 0; a < arms; a++) {
      for (let i = 0; i < starsPerArm; i++) {
        const factor = i / starsPerArm;
        const radius = factor * 2200;
        const angle = factor * Math.PI * 5 + (a * Math.PI * 2) / arms;
        
        galaxyStars.push({
          x: Math.cos(angle) * radius + (Math.random() - 0.5) * (180 * (1 - factor * 0.5)),
          y: Math.sin(angle) * radius + (Math.random() - 0.5) * (180 * (1 - factor * 0.5)),
          z: 6000 + factor * 2200 + (Math.random() - 0.5) * 200,
          baseX: angle, // Use baseX to store initial rotation offset
          baseY: radius // Use baseY to store radius
        });
      }
    }
    galaxyStarsRef.current = galaxyStars;

    // 8. Sparking translation particles traversing in all scenes
    const languageParticles: Particle3D[] = [];
    for (let i = 0; i < 240; i++) {
      const startDepth = Math.random() * 8000;
      const angle = Math.random() * Math.PI * 2;
      const R = 200 + Math.random() * 400;
      languageParticles.push({
        x: Math.cos(angle) * R,
        y: Math.sin(angle) * R,
        z: startDepth,
        vx: 0,
        vy: 0,
        vz: -2 - Math.random() * 5, // Racing towards the background camera axis
        size: 1 + Math.random() * 3,
        color: Math.random() > 0.5 ? '#0ea5e9' : '#06b6d4',
        alpha: 0.3 + Math.random() * 0.6,
        phase: Math.random() * Math.PI,
        speed: 1,
        text: sampleWords[Math.floor(Math.random() * sampleWords.length)].text
      });
    }
    particlesRef.current = languageParticles;
  };

  // Resize canvas handler
  const handleResize = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w;
    canvas.height = h;
    dimensionsRef.current = { width: w, height: h };
  };

  // Watch for custom user translation submissions to create flying glowing elements!
  useEffect(() => {
    if (userSpawnTrigger) {
      const userParts: Particle3D[] = [];
      const count = 12;
      // Spawn flying word particles popping from bottom screen and shooting towards Earth (origin)
      for (let i = 0; i < count; i++) {
        const phi = (i / count) * Math.PI * 2;
        const r = 200 + Math.random() * 100;
        
        userParts.push({
          x: Math.cos(phi) * r,
          y: Math.sin(phi) * r,
          z: -50, // Right next to camera
          vx: -(Math.cos(phi) * 4), 
          vy: -(Math.sin(phi) * 4),
          vz: 80 + Math.random() * 40, // Shoot forward fast
          size: 3 + Math.random() * 5,
          color: '#22d3ee',
          alpha: 1,
          phase: Math.random() * Math.PI * 2,
          speed: 1.5,
          text: userSpawnTrigger.text,
          targetX: 0,
          targetY: 0,
          targetZ: 100 // Travel directly to Earth Core
        });
      }
      userParticlesRef.current = [...userParticlesRef.current, ...userParts];
    }
  }, [userSpawnTrigger]);

  useEffect(() => {
    initScene();
    handleResize();

    window.addEventListener('resize', handleResize);
    
    const mouseMoveHandler = (e: MouseMoveEvent) => {
      // Scale mouse position to screen coordinates
      const x = (e.clientX / window.innerWidth) - 0.5;
      const y = (e.clientY / window.innerHeight) - 0.5;
      mouseRef.current.targetX = x * 150; // Max 150px camera offset
      mouseRef.current.targetY = y * 150;
    };
    
    window.addEventListener('mousemove', mouseMoveHandler);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', mouseMoveHandler);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, []);

  // Main high-performance render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      tickRef.current += 1.2;
      const t = tickRef.current * 0.015;
      const { width, height } = dimensionsRef.current;
      const centerX = width / 2;
      const centerY = height / 2;

      // 1. Smoothly interpolate mouse parallax offsets
      mouseRef.current.x += (mouseRef.current.targetX - mouseRef.current.x) * 0.08;
      mouseRef.current.y += (mouseRef.current.targetY - mouseRef.current.y) * 0.08;

      // Clear dark cosmic background with a faint gradient glow for depth
      ctx.fillStyle = '#02040a';
      ctx.fillRect(0, 0, width, height);

      // Faint background radial gradient representing cosmic glow
      const radialGradient = ctx.createRadialGradient(
        centerX, centerY, 10,
        centerX, centerY, Math.max(width, height) * 0.7
      );
      radialGradient.addColorStop(0, 'rgba(8, 18, 33, 0.8)');
      radialGradient.addColorStop(0.5, 'rgba(2, 4, 10, 0.55)');
      radialGradient.addColorStop(1, '#02040a');
      ctx.fillStyle = radialGradient;
      ctx.fillRect(0, 0, width, height);

      // Set up camera coordinates based on continuous scrollProgress
      // A full interactive pathway from z = 0 (Earth) up to z = 8500 (Endless universe)
      // We map the 0..6 scroll progress to camera depth.
      const maxDepth = 8000;
      const camZTarget = scrollProgress * 1150; // Continuous zoom Z axis rail
      const camZ = camZTarget; 
      const camX = mouseRef.current.x; // Mouse shift
      const camY = mouseRef.current.y;

      const focalLength = 380;

      // Perspective Projection helper
      const project = (pt: Point3D): { x: number; y: number; size: number; visible: boolean; scale: number } => {
        const offsetZ = pt.z - camZ;
        if (offsetZ <= -focalLength) return { x: 0, y: 0, size: 0, visible: false, scale: 0 };
        // Perspective multiplier
        const scale = focalLength / (focalLength + offsetZ);
        return {
          x: centerX + (pt.x - camX) * scale,
          y: centerY + (pt.y - camY) * scale,
          size: scale,
          visible: offsetZ > -250 && offsetZ < 4500, // Clipping planes
          scale: scale
        };
      };

      // Draw faint space grid in Scene 1 & 2 for technological wireframe aesthetic
      if (scrollProgress < 2.5) {
        ctx.strokeStyle = 'rgba(14, 165, 233, 0.03)';
        ctx.lineWidth = 1;
        
        const gridZStart = 0;
        const gridZEnd = 2400;
        const stepZ = 150;
        for (let gz = gridZStart; gz <= gridZEnd; gz += stepZ) {
          const depthOffset = gz - camZ;
          if (depthOffset > 0 && depthOffset < 2000) {
            const scale = focalLength / (focalLength + depthOffset);
            const r = 500 * scale;
            ctx.beginPath();
            ctx.arc(centerX - camX * scale, centerY - camY * scale, r, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
      }

      // 2. Render Background Starfield
      ctx.fillStyle = '#ffffff';
      backgroundStarsRef.current.forEach(star => {
        // Warp flight streak lines during high scroll progress speed 
        const offsetZ = star.z - camZ;
        
        // Wrap stars endlessly
        if (offsetZ < -100) {
          star.z += maxDepth;
        } else if (offsetZ > maxDepth) {
          star.z -= maxDepth;
        }

        const screen = project(star);
        if (screen.visible) {
          const brightness = Math.min(1, (offsetZ + 100) / 400); // fade in close to camera
          ctx.fillStyle = `rgba(255, 255, 255, ${0.45 * screen.scale * brightness})`;
          
          // Speed warp visual: draw streaking lines instead of circles when scrolling fast in scene 6
          const speedWarp = activeScene === 5;
          if (speedWarp) {
            ctx.strokeStyle = `rgba(139, 92, 246, ${0.65 * brightness * screen.scale})`;
            ctx.lineWidth = 1 + screen.scale * 1.5;
            ctx.beginPath();
            ctx.moveTo(screen.x, screen.y);
            ctx.lineTo(screen.x + (screen.x - centerX) * 0.12, screen.y + (screen.y - centerY) * 0.12);
            ctx.stroke();
          } else {
            ctx.fillRect(screen.x, screen.y, 1.2 * screen.scale + 0.5, 1.2 * screen.scale + 0.5);
          }
        }
      });

      // 3. Render Earth / Cyber Core structure (Active prominently in Scene 1, moves deeper & fades in 2, 5, 6)
      const earthZPosition = 250; // Core origin-depth
      const earthOffsetZ = earthZPosition - camZ;
      const coreScale = focalLength / (focalLength + earthOffsetZ);

      if (earthOffsetZ > -400 && scrollProgress < 6.5) {
        const earthX = centerX - camX * coreScale;
        const earthY = centerY - camY * coreScale;
        const earthRadius = 145 * coreScale;

        if (earthRadius > 1.5) {
          // Draw atmospheric volumetric aura behind Earth
          const glowRad = earthRadius * 1.35;
          const earthGlow = ctx.createRadialGradient(
            earthX, earthY, earthRadius * 0.8,
            earthX, earthY, glowRad
          );
          
          let auraAlpha = 0.28;
          if (scrollProgress > 0.8) {
            auraAlpha = Math.max(0, 0.28 - (scrollProgress - 0.8) * 0.1);
          }
          
          earthGlow.addColorStop(0, 'rgba(14, 165, 233, 0.45)');
          earthGlow.addColorStop(0.4, 'rgba(6, 182, 212, 0.18)');
          earthGlow.addColorStop(1, 'rgba(2, 2, 8, 0)');
          
          ctx.beginPath();
          ctx.arc(earthX, earthY, glowRad, 0, Math.PI * 2);
          ctx.fillStyle = earthGlow;
          ctx.globalAlpha = auraAlpha;
          ctx.fill();
          ctx.globalAlpha = 1.0;

          // Draw neon glowing Earth core spheres
          ctx.strokeStyle = 'rgba(6, 182, 212, 0.28)';
          ctx.lineWidth = 1.2;

          // Longitudinal lines spinning procedurally
          const rotationAngle = t * 0.22;
          for (let i = 0; i < 6; i++) {
            const rot = rotationAngle + (i / 6) * Math.PI;
            ctx.beginPath();
            ctx.ellipse(
              earthX, earthY, 
              earthRadius, 
              Math.abs(Math.sin(rot) * earthRadius), 
              rot, 
              0, Math.PI * 2
            );
            ctx.stroke();
          }

          // Latitudinal parallel wireframes
          const parallels = 5;
          for (let i = 1; i < parallels; i++) {
            const ratio = i / parallels;
            const latY = earthY + (ratio - 0.5) * 1.8 * earthRadius;
            const latWidth = Math.sqrt(1 - Math.pow((ratio - 0.5) * 1.8, 2)) * earthRadius;
            
            ctx.beginPath();
            ctx.ellipse(
              earthX, latY,
              latWidth,
              latWidth * 0.28,
              0,
              0, Math.PI * 2
            );
            ctx.stroke();
          }

          // Central circular shields
          ctx.beginPath();
          ctx.arc(earthX, earthY, earthRadius, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(14, 165, 233, 0.45)';
          ctx.lineWidth = 2.2;
          ctx.stroke();

          // Brand Logo Symbol "G.trans" embedded inside Earth's core (glowing hex / circular symbol)
          ctx.strokeStyle = '#22d3ee';
          ctx.lineWidth = 3;
          ctx.beginPath();
          // Draw standard hexagonal network nodes inside Earth
          const corners = 6;
          for (let i = 0; i < corners; i++) {
            const ang = (i / corners) * Math.PI * 2 + t * 0.4;
            const outerR = earthRadius * 0.42;
            const px = earthX + Math.cos(ang) * outerR;
            const py = earthY + Math.sin(ang) * outerR;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.stroke();

          // Core Pulsing icon "G" in display typography inside
          const innerSize = Math.max(8, 21 * coreScale);
          ctx.font = `600 ${innerSize}px var(--font-display)`;
          ctx.fillStyle = '#ffffff';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('G', earthX, earthY);

          // Subtle text label "CORE_01" underneath
          ctx.font = `500 ${Math.max(6, 9 * coreScale)}px var(--font-mono)`;
          ctx.fillStyle = '#06b6d4';
          ctx.fillText('SYSTEM.ACTIVE', earthX, earthY + earthRadius * 0.65);
        }
      }

      // 4. Draw Floating Platforms in Scene 2 (z = 800 to 1800)
      if (scrollProgress >= 0.5 && scrollProgress < 3.2) {
        platformsRef.current.forEach(plat => {
          const offsetZ = plat.z - camZ;
          if (offsetZ > -300 && offsetZ < 1500) {
            const screen = project(plat);
            if (screen.visible) {
              const panelScale = screen.scale;
              const w = 260 * panelScale;
              const h = 120 * panelScale;

              // Compute opacity based on camera proximity (fade out if too close or too far)
              let opacity = 1.0;
              if (offsetZ < 100) {
                opacity = Math.max(0, offsetZ / 100); // fade out as camera approaches/passes
              } else if (offsetZ > 1100) {
                opacity = Math.max(0, 1 - (offsetZ - 1100) / 400); // fade in from distance
              }

              // Save state for drawing glowing glassmorphism cards on raw canvas
              ctx.save();
              ctx.globalAlpha = opacity;
              
              // Shadow glow backplate
              const glowGrad = ctx.createRadialGradient(
                screen.x, screen.y, 0,
                screen.x, screen.y, w * 0.9
              );
              glowGrad.addColorStop(0, 'rgba(6, 182, 212, 0.15)');
              glowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
              ctx.fillStyle = glowGrad;
              ctx.beginPath();
              ctx.arc(screen.x, screen.y, w * 0.8, 0, Math.PI * 2);
              ctx.fill();

              // Card Background
              ctx.fillStyle = 'rgba(10, 15, 32, 0.8)';
              ctx.strokeStyle = 'rgba(14, 165, 233, 0.35)';
              ctx.lineWidth = 1.5;
              
              // Rounded rect path
              const rx = screen.x - w / 2;
              const ry = screen.y - h / 2;
              const radius = 10 * panelScale;
              
              ctx.beginPath();
              ctx.moveTo(rx + radius, ry);
              ctx.lineTo(rx + w - radius, ry);
              ctx.quadraticCurveTo(rx + w, ry, rx + w, ry + radius);
              ctx.lineTo(rx + w, ry + h - radius);
              ctx.quadraticCurveTo(rx + w, ry + h, rx + w - radius, ry + h);
              ctx.lineTo(rx + radius, ry + h);
              ctx.quadraticCurveTo(rx, ry + h, rx, ry + h - radius);
              ctx.lineTo(rx, ry + radius);
              ctx.quadraticCurveTo(rx, ry, rx + radius, ry);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();

              // Glowing left-edge bar decorator
              ctx.fillStyle = '#06b6d4';
              ctx.fillRect(rx + 2, ry + 12 * panelScale, 4 * panelScale, h - 24 * panelScale);

              // Inside Content
              // Giant Icon
              ctx.font = `${28 * panelScale}px sans-serif`;
              ctx.textAlign = 'left';
              ctx.textBaseline = 'middle';
              ctx.fillText(plat.icon, rx + 18 * panelScale, ry + h / 2);

              // Platform Title
              ctx.font = `600 ${15 * panelScale}px var(--font-display)`;
              ctx.fillStyle = '#ffffff';
              ctx.fillText(plat.name, rx + 62 * panelScale, ry + h * 0.38);

              // Category / Status
              ctx.font = `500 ${10 * panelScale}px var(--font-mono)`;
              ctx.fillStyle = '#0ea5e9';
              ctx.fillText(`${plat.category.toUpperCase()} • REALTIME_OK`, rx + 62 * panelScale, ry + h * 0.65);

              // Faint animated laser swipe across cards to raise high tech fidelity
              const pulseX = ((t * 80) % (w * 2)) - w;
              if (pulseX > 0 && pulseX < w) {
                const swipeGrad = ctx.createLinearGradient(rx + pulseX, ry, rx + pulseX + 25 * panelScale, ry);
                swipeGrad.addColorStop(0, 'rgba(6, 182, 212, 0)');
                swipeGrad.addColorStop(0.5, 'rgba(6, 182, 212, 0.2)');
                swipeGrad.addColorStop(1, 'rgba(6, 182, 212, 0)');
                ctx.fillStyle = swipeGrad;
                ctx.fillRect(rx + 5, ry + 2, w - 10, h - 4);
              }

              ctx.restore();
            }
          }
        });
      }

      // 5. Draw Dissolving Language Barrier (Scene 3, z = 1800 to 2800)
      if (scrollProgress >= 1.5 && scrollProgress < 4.2) {
        // Compute whether the barrier wall is currently dissolving
        // The collapse triggers as scroll approaches Scene 3 (progress ~2.0 - 2.8)
        const dissolveTrigger = scrollProgress > 2.2;
        const dissolveSpeed = (scrollProgress - 2.2) * 5; // how far into dissolution

        barrierWordsRef.current.forEach(word => {
          const offsetZ = word.z - camZ;
          if (offsetZ > -400 && offsetZ < 1500) {
            
            // If dissolving, apply velocity explosion physics relative to scroll progress
            if (dissolveTrigger && !word.isDissolved) {
              word.isDissolved = true;
            }

            if (word.isDissolved) {
              const factor = Math.min(1.5, dissolveSpeed);
              // Disperse outwards violently based on custom random seeds
              word.x += word.vx * factor * 0.22;
              word.y += word.vy * factor * 0.22;
              word.z += word.vz * factor * 0.22;
              word.opacity = Math.max(0, 0.85 - (scrollProgress - 2.2) * 0.85);
            }

            const screen = project(word);
            if (screen.visible && word.opacity > 0.01) {
              ctx.save();
              ctx.globalAlpha = word.opacity;
              
              // Fade from white into cosmic purple/blue as they disintegrate
              const colorScalar = word.isDissolved ? '#a855f7' : '#e2e8f0';
              ctx.fillStyle = colorScalar;
              
              // Render 3D font text
              const fontSize = Math.max(6, 14 * screen.scale * word.scale);
              ctx.font = `600 ${fontSize}px var(--font-display)`;
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              
              // Draw text and a faint glowing particle background if it is dissolving
              ctx.fillText(word.text, screen.x, screen.y);
              
              if (word.isDissolved) {
                // Sparks trails
                ctx.fillStyle = 'rgba(6, 182, 212, 0.6)';
                ctx.fillRect(screen.x + (Math.random() - 0.5) * 30, screen.y + (Math.random() - 0.5) * 30, 2, 2);
              }
              ctx.restore();
            }
          }
        });

        // Compute and render a beautiful glow Bridge connecting across the shattered barriers
        if (dissolveTrigger) {
          const bridgeLength = Math.min(1, (scrollProgress - 2.3) * 1.5);
          if (bridgeLength > 0.02) {
            ctx.save();
            ctx.shadowBlur = 15;
            ctx.shadowColor = '#06b6d4';
            
            // Draw stunning horizontal bezier energy paths bridging left & right sides
            ctx.strokeStyle = `rgba(6, 182, 212, ${0.45 * Math.min(1, 1 - scrollProgress + 3.5)})`;
            ctx.lineWidth = 3;
            
            // Central gateway bridge lines at z = 2400
            const bridgeZ = 2400;
            const pStart = project({ x: -400, y: 0, z: bridgeZ });
            const pEnd = project({ x: 400, y: 0, z: bridgeZ });
            
            if (pStart.visible && pEnd.visible) {
              ctx.beginPath();
              ctx.moveTo(pStart.x, pStart.y);
              ctx.bezierCurveTo(
                centerX, centerY - 120 * pStart.scale,
                centerX, centerY + 120 * pStart.scale,
                pEnd.x, pEnd.y
              );
              ctx.stroke();

              // Draw flowing light arrows along the emerging bridge
              const pulseIndex = (t * 2) % 1.0;
              const bridgePulsePt = {
                x: -400 + 800 * pulseIndex,
                y: Math.sin(pulseIndex * Math.PI) * -80,
                z: bridgeZ
              };
              const pulseScreen = project(bridgePulsePt);
              if (pulseScreen.visible) {
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.arc(pulseScreen.x, pulseScreen.y, 5 * pulseScreen.scale, 0, Math.PI * 2);
                ctx.fill();
              }
            }
            ctx.restore();
          }
        }
      }

      // 6. Draw Humanity Neural Graph Connections (Scene 4, z = 2800 to 4200)
      if (scrollProgress >= 2.2 && scrollProgress < 5.2) {
        // Draw network connection lines first
        ctx.save();
        connectionsRef.current.forEach(conn => {
          const fromNode = networkNodesRef.current.find(n => n.id === conn.fromId);
          const toNode = networkNodesRef.current.find(n => n.id === conn.toId);
          
          if (fromNode && toNode) {
            // Clip line if completely out of field
            const offsetFromZ = fromNode.z - camZ;
            const offsetToZ = toNode.z - camZ;

            if (offsetFromZ > -200 && offsetFromZ < 1600 && offsetToZ > -200 && offsetToZ < 1600) {
              const p1 = project(fromNode);
              const p2 = project(ptToCoords(toNode));
              
              if (p1.visible && p2.visible) {
                // Fade depth
                const minZ = Math.min(offsetFromZ, offsetToZ);
                let lineAlpha = 0.35;
                if (minZ < 100) {
                  lineAlpha = Math.max(0, 0.35 * (minZ / 100)); // fade out close
                } else if (minZ > 1200) {
                  lineAlpha = Math.max(0, 0.35 * (1 - (minZ - 1200) / 400)); // fade out far
                }

                ctx.strokeStyle = conn.color;
                ctx.globalAlpha = lineAlpha;
                ctx.lineWidth = 0.8 * p1.scale;
                
                ctx.beginPath();
                ctx.moveTo(p1.x, p1.y);
                ctx.lineTo(p2.x, p2.y);
                ctx.stroke();

                // Render glowing language signal packets traveling on these cables
                conn.pulses.forEach((pVal, idx) => {
                  let newVal = pVal + conn.speed;
                  if (newVal > 1) {
                    newVal = 0;
                  }
                  conn.pulses[idx] = newVal;

                  // LERP Coordinate
                  const signalPt = {
                    x: fromNode.x + (toNode.x - fromNode.x) * newVal,
                    y: fromNode.y + (toNode.y - fromNode.y) * newVal,
                    z: fromNode.z + (toNode.z - fromNode.z) * newVal
                  };

                  const signalScreen = project(signalPt);
                  if (signalScreen.visible) {
                    ctx.fillStyle = '#ffffff';
                    ctx.globalAlpha = lineAlpha * 2.0;
                    ctx.beginPath();
                    ctx.arc(signalScreen.x, signalScreen.y, 2 * signalScreen.scale + 0.5, 0, Math.PI * 2);
                    ctx.fill();
                  }
                });
              }
            }
          }
        });
        ctx.restore();

        // Helper function for typing safe coordinates
        function ptToCoords(node: NetworkNode): Point3D {
          return { x: node.x, y: node.y, z: node.z };
        }
      }

      // Draw Network Nodes (Both Scene 1 Earth, Scene 3 Humanity nodes, and Scene 4 Interplanetary cities)
      if (scrollProgress < 5.8) {
        networkNodesRef.current.forEach(node => {
          const offsetZ = node.z - camZ;
          if (offsetZ > -250 && offsetZ < 1500) {
            const screen = project({ x: node.x, y: node.y, z: node.z });
            if (screen.visible) {
              const nodeRadius = node.size * screen.scale;
              if (nodeRadius < 0.2) return;

              let alphaMultiplier = 1.0;
              if (offsetZ < 100) {
                alphaMultiplier = Math.max(0, offsetZ / 100);
              } else if (offsetZ > 1200) {
                alphaMultiplier = Math.max(0, 1 - (offsetZ - 1200) / 300);
              }

              ctx.save();
              ctx.globalAlpha = alphaMultiplier;

              // Adjust rendering style based on node category
              if (node.type === 'planet') {
                // Large planetary body
                const glowG = ctx.createRadialGradient(
                  screen.x, screen.y, nodeRadius * 0.1,
                  screen.x, screen.y, nodeRadius * 1.5
                );
                glowG.addColorStop(0, '#ffffff');
                glowG.addColorStop(0.3, node.color);
                glowG.addColorStop(0.6, 'rgba(10, 15, 30, 0.4)');
                glowG.addColorStop(1, 'rgba(0,0,0,0)');
                
                ctx.fillStyle = glowG;
                ctx.beginPath();
                ctx.arc(screen.x, screen.y, nodeRadius * 1.5, 0, Math.PI * 2);
                ctx.fill();

                // Faint procedural atmosphere rings around interplanetary cyber planets
                ctx.strokeStyle = 'rgba(6, 182, 212, 0.25)';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.ellipse(screen.x, screen.y, nodeRadius * 2.2, nodeRadius * 0.6, Math.PI / 12, 0, Math.PI * 2);
                ctx.stroke();

                // Write Large Planet Name Labels
                ctx.fillStyle = '#ffffff';
                ctx.font = `500 ${Math.max(8, 13 * screen.scale)}px var(--font-display)`;
                ctx.textAlign = 'center';
                ctx.fillText(node.label, screen.x, screen.y + nodeRadius * 1.9);
                
                ctx.fillStyle = '#06b6d4';
                ctx.font = `600 ${Math.max(6, 8 * screen.scale)}px var(--font-mono)`;
                ctx.fillText('IP_NODE_LINK', screen.x, screen.y - nodeRadius * 1.7);

              } else {
                // Standard human/word neural node
                const pulseOffset = Math.sin(tickRef.current * 0.08 + node.pulsePhase) * nodeRadius * 0.35;
                ctx.fillStyle = node.color;
                
                // Outer glow shadow
                ctx.shadowBlur = 8;
                ctx.shadowColor = node.color;
                
                ctx.beginPath();
                ctx.arc(screen.x, screen.y, nodeRadius + pulseOffset, 0, Math.PI * 2);
                ctx.fill();
                
                ctx.shadowBlur = 0; // Reset shadow

                // Faint hover rings surrounding nodes representing connection lines
                ctx.strokeStyle = `rgba(14, 165, 233, 0.28)`;
                ctx.lineWidth = 0.5;
                ctx.beginPath();
                ctx.arc(screen.x, screen.y, nodeRadius * 2.5, 0, Math.PI * 2);
                ctx.stroke();

                // Subtle tiny mono tag identifier hovering above
                if (screen.scale > 0.85 && offsetZ < 600) {
                  ctx.fillStyle = 'rgba(255,255,255,0.7)';
                  ctx.font = `500 ${Math.round(8 * screen.scale)}px var(--font-sans)`;
                  ctx.textAlign = 'center';
                  ctx.fillText(node.label, screen.x, screen.y - nodeRadius - 6);
                }
              }

              ctx.restore();
            }
          }
        });
      }

      // 7. Render Planetary Arcs & Highways in Scene 5 (z = 4400 to 5800)
      if (scrollProgress >= 3.6 && scrollProgress < 5.8) {
        // Render large spline connection curves shooting from planets to space arcs
        ctx.save();
        ctx.strokeStyle = 'rgba(6, 182, 212, 0.15)';
        ctx.lineWidth = 1.5;
        
        // Draw orbital concentric satellite rings centered on viewport
        const orbitalRadius = 1100;
        const orbitalZ = 5200;
        const orbOffset = orbitalZ - camZ;
        if (orbOffset > 0 && orbOffset < 1800) {
          const oscScale = focalLength / (focalLength + orbOffset);
          ctx.beginPath();
          ctx.arc(centerX - camX * oscScale, centerY - camY * oscScale, orbitalRadius * oscScale, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(14, 165, 233, ${0.1 * oscScale})`;
          ctx.stroke();
        }
        ctx.restore();
      }

      // 8. Render Deep Galactic Swarm (Scene 6, Depth z = 5800 to 7600)
      const galaxyOffsetZ = 6400 - camZ;
      if (galaxyOffsetZ > -800) {
        ctx.save();
        
        // As we reach galaxy scene (scrollProgress ~4.8 - 6.0), rotate the entire arm system
        const galaxyRot = t * 0.08;

        galaxyStarsRef.current.forEach(star => {
          // Compute orbital rotation
          const initialAngle = star.baseX || 0;
          const radius = star.baseY || 100;
          const currentAngle = initialAngle + galaxyRot;
          
          // Compute rotated position
          const rotatedX = Math.cos(currentAngle) * radius;
          const rotatedY = Math.sin(currentAngle) * radius;
          
          const screen = project({ x: rotatedX, y: rotatedY, z: star.z });
          if (screen.visible) {
            let armAlpha = 0.85;
            const distZ = star.z - camZ;
            
            // Proximity fades
            if (distZ < 100) {
              armAlpha = Math.max(0, distZ / 100);
            } else if (distZ > 1400) {
              armAlpha = Math.max(0, 1 - (distZ - 1400) / 400); 
            }

            // Starchips: mix of cosmic purple, magenta, and deep sky cyan colors
            const randColor = star.z % 4 === 0 
              ? `rgba(6, 182, 212, ${0.8 * armAlpha})` 
              : star.z % 4 === 1 
              ? `rgba(139, 92, 246, ${0.9 * armAlpha})` 
              : `rgba(236, 72, 153, ${0.7 * armAlpha})`;

            ctx.fillStyle = randColor;
            
            // Speed warp visual: draw streaking lines instead of circles when scrolling fast in scene 6
            const speedWarp = activeScene === 5;
            if (speedWarp) {
              ctx.strokeStyle = randColor;
              ctx.lineWidth = 1 + screen.scale;
              ctx.beginPath();
              ctx.moveTo(screen.x, screen.y);
              ctx.lineTo(screen.x + (screen.x - centerX) * 0.2, screen.y + (screen.y - centerY) * 0.2);
              ctx.stroke();
            } else {
              ctx.fillRect(screen.x, screen.y, 2 * screen.scale + 0.5, 2 * screen.scale + 0.5);
            }
          }
        });
        ctx.restore();
      }

      // 9. Render Luminous Ring of Infinite communication (Ending, z = 7400 to Ending)
      // Emerges at scrollProgress > 5.5
      if (scrollProgress >= 5.0) {
        const ringZ = 7200;
        const ringOffsetZ = ringZ - camZ;
        const ringScale = focalLength / (focalLength + ringOffsetZ);
        
        if (ringOffsetZ > -400) {
          const rx = centerX - camX * ringScale;
          const ry = centerY - camY * ringScale;
          const ringRad = 210 * ringScale;

          if (ringRad > 2) {
            ctx.save();
            const ringAlpha = Math.min(1, (scrollProgress - 5.0) * 1.4); // Stiff progressive reveal

            // Draw large glowing back-plate ring aura
            ctx.strokeStyle = `rgba(6, 182, 212, ${0.35 * ringAlpha})`;
            ctx.lineWidth = 14 * ringScale;
            ctx.beginPath();
            ctx.arc(rx, ry, ringRad, 0, Math.PI * 2);
            ctx.stroke();

            // Core neon line
            ctx.strokeStyle = `rgba(255, 255, 255, ${0.9 * ringAlpha})`;
            ctx.lineWidth = 2 * ringScale;
            ctx.beginPath();
            ctx.arc(rx, ry, ringRad, 0, Math.PI * 2);
            ctx.stroke();

            // Language streams swirling around the ring bounds!
            const count = 16;
            ctx.font = `600 ${Math.max(6, 10 * ringScale)}px var(--font-display)`;
            ctx.fillStyle = `rgba(34, 211, 238, ${ringAlpha})`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';

            for (let i = 0; i < count; i++) {
              const ringAngle = (i / count) * Math.PI * 2 + t * 0.25;
              const wx = rx + Math.cos(ringAngle) * ringRad;
              const wy = ry + Math.sin(ringAngle) * ringRad;
              
              const item = sampleWords[i % sampleWords.length];
              ctx.fillText(item.text, wx, wy);
            }
            
            // Faint secondary rotating gold boundary torus ring
            ctx.strokeStyle = `rgba(245, 158, 11, ${0.15 * ringAlpha})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(rx, ry, ringRad * 1.15, 0, Math.PI * 2);
            ctx.stroke();

            ctx.restore();
          }
        }
      }

      // 10. Update and render active sparkling language particles (across all scenes)
      particlesRef.current.forEach(pt => {
        pt.z += pt.vz;
        
        // Wrap particle depth loop
        if (pt.z < camZ - 100) {
          pt.z += 5000; // recycle back to distance
          const angle = Math.random() * Math.PI * 2;
          const r = 200 + Math.random() * 500;
          pt.x = Math.cos(angle) * r;
          pt.y = Math.sin(angle) * r;
        }

        const screen = project(pt);
        if (screen.visible) {
          ctx.save();
          const brightness = Math.min(1, (pt.z - camZ + 150) / 400);
          ctx.globalAlpha = pt.alpha * brightness;
          
          // Draw a glowing floating word
          if (screen.scale > 0.9 && pt.text && pt.z - camZ < 800) {
            ctx.fillStyle = pt.color === '#06b6d4' ? '#22d3ee' : '#38bdf8';
            ctx.font = `500 ${Math.round(8 * screen.scale + 2)}px var(--font-mono)`;
            ctx.textAlign = 'center';
            ctx.fillText(pt.text, screen.x, screen.y);
          } else {
            // Tiny particle dot
            ctx.fillStyle = pt.color;
            ctx.fillRect(screen.x, screen.y, pt.size * screen.scale, pt.size * screen.scale);
          }
          ctx.restore();
        }
      });

      // 11. Custom User-Spawned Particles (Translations flying out)
      userParticlesRef.current.forEach((pt, index) => {
        // Move towards target coordinate
        const dx = (pt.targetX || 0) - pt.x;
        const dy = (pt.targetY || 0) - pt.y;
        const dz = (pt.targetZ || 100) - pt.z;
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

        if (dist > 15) {
          pt.x += (dx / dist) * pt.vz * 0.15;
          pt.y += (dy / dist) * pt.vz * 0.15;
          pt.z += (dz / dist) * pt.vz * 0.15;
        } else {
          // Reached Earth core system, dissolve particle
          userParticlesRef.current.splice(index, 1);
          return;
        }

        const screen = project(pt);
        if (screen.visible) {
          ctx.save();
          // Extremely bright cyan sparkles for interactive responsiveness
          ctx.shadowBlur = 12;
          ctx.shadowColor = '#06b6d4';
          ctx.fillStyle = '#ffffff';
          
          const size = Math.max(8, 14 * screen.scale);
          ctx.font = `bold ${size}px var(--font-display)`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(pt.text || '', screen.x, screen.y);

          // Draw a shooting tail spark line
          ctx.strokeStyle = 'rgba(6, 182, 212, 0.5)';
          ctx.lineWidth = 2 * screen.scale;
          ctx.beginPath();
          ctx.moveTo(screen.x, screen.y);
          ctx.lineTo(screen.x - dx * 0.08, screen.y - dy * 0.08);
          ctx.stroke();

          ctx.restore();
        }
      });

      // Request next frame safely
      animationFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [scrollProgress, activeScene]);

  // Interfaces representing keyboard keys or mouse pointer
  interface MouseMoveEvent {
    clientX: number;
    clientY: number;
  }

  return (
    <canvas 
      ref={canvasRef} 
      id="cosmic-stage"
      className="fixed inset-0 w-full h-full pointer-events-none z-0" 
    />
  );
}
