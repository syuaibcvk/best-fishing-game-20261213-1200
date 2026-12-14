// The whole game state in one object, plus the day's bookkeeping.

import { BAITS, DAY_CASTS, PHASES, RODS, SPOTS } from './config.js';

export function createState(rng) {
  return {
    rng,
    mode: 'aim', // aim | charging | flying | waiting | bite | fight | caught | dayend | help
    paused: false,
    time: 0,
    day: 1,
    castsLeft: DAY_CASTS,
    coins: 40,
    spotIndex: 1,
    rodIndex: 0,
    ownedRods: ['twig'],
    baitIndex: 0,
    ownedBaits: ['worm'],
    log: [], // {name, kg, cm, value, rarity, spot, phase, day}
    bestKg: 0,
    aimAngle: -0.62,
    charge: 0,
    chargeDir: 1,
    bobber: null, // {x, y, vx, vy, landed}
    fish: null, // the fish on the line / circling the bait
    shadows: [], // ambient fish under the surface
    ripples: [],
    splashes: [],
    banner: null, // {title, sub, until}
    lastCatch: null,
    message: 'Hold to charge your cast, release to throw.',
    fight: null,
    waitTimer: 0,
    nibblesLeft: 0,
    biteWindow: 0,
    shake: 0,
  };
}

export const spot = (s) => SPOTS[s.spotIndex];
export const rod = (s) => RODS[s.rodIndex];
export const bait = (s) => BAITS[s.baitIndex];

// The phase advances as casts are spent: dawn -> morning -> midday -> dusk.
export function phaseOf(s) {
  const used = DAY_CASTS - s.castsLeft;
  const idx = Math.min(PHASES.length - 1, Math.floor((used / DAY_CASTS) * PHASES.length));
  return PHASES[idx];
}

export const basketValue = (s) => s.log.reduce((sum, e) => sum + e.value, 0);
export const dayLog = (s) => s.log.filter((e) => e.day === s.day);

export function showBanner(s, title, sub = '', seconds = 2.4) {
  s.banner = { title, sub, until: s.time + seconds };
}

export function recordCatch(s, fish) {
  const entry = {
    name: fish.species.name,
    kg: fish.kg,
    cm: fish.cm,
    value: fish.value,
    rarity: fish.species.rarity,
    spot: spot(s).name,
    phase: phaseOf(s).name,
    day: s.day,
  };
  s.log.push(entry);
  s.bestKg = Math.max(s.bestKg, fish.kg);
  s.lastCatch = { ...entry, blurb: fish.species.blurb, species: fish.species };
  return entry;
}

// Selling empties the basket into coins; a new day resets casts and light.
export function sellBasket(s) {
  const total = basketValue(s);
  s.coins += total;
  s.log = [];
  return total;
}

export function startNextDay(s) {
  s.day += 1;
  s.castsLeft = DAY_CASTS;
  s.mode = 'aim';
  s.fish = null;
  s.bobber = null;
  s.fight = null;
  s.message = `Day ${s.day}. The lake is glassy at dawn.`;
}
