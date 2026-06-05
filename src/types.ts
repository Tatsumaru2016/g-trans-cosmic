/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Point3D {
  x: number;
  y: number;
  z: number;
  baseX?: number;
  baseY?: number;
  baseZ?: number;
}

export interface Particle3D extends Point3D {
  vx: number;
  vy: number;
  vz: number;
  size: number;
  color: string;
  alpha: number;
  phase: number;
  speed: number;
  text?: string;
  targetX?: number;
  targetY?: number;
  targetZ?: number;
  targetAlpha?: number;
}

export interface NetworkNode extends Point3D {
  id: string;
  label: string;
  size: number;
  color: string;
  type: 'person' | 'city' | 'planet' | 'platform';
  icon?: string;
  pulsePhase: number;
}

export interface NetworkConnection {
  fromId: string;
  toId: string;
  color: string;
  speed: number;
  pulses: number[]; // progress of pulses along the line [0..1]
}

export interface HolographicPlatform {
  id: string;
  name: string;
  category: string;
  icon: string;
  x: number;
  y: number;
  z: number;
  opacity: number;
}

export interface LanguageWord {
  text: string;
  lang: string;
}

export interface DissolvingWord extends Point3D {
  text: string;
  lang: string;
  opacity: number;
  scale: number;
  vx: number;
  vy: number;
  vz: number;
  isDissolved: boolean;
  dissolveProgress: number;
}

export enum ScenicPhase {
  ORIGIN = 0,      // Earth + nodes + language paths
  PLATFORMS = 1,   // Glass screens: Discord, slack, web conferencing
  BARRIERS = 2,    // Dissolving language barrier text-walls
  HUMANITY = 3,    // Neural network of humanity
  CITIES_PLANETS = 4, // Global city grid -> interplanetary arcs
  GALAXY_INFINITE = 5, // Stellar wormhole flight & galactic nodes
  ENDING = 6,      // The Return & Ring of Infinite Communication
}

export interface TranslateMessage {
  id: string;
  originalText: string;
  translatedText: string;
  fromLang: string;
  toLang: string;
  timestamp: string;
  percentage: number;
}
