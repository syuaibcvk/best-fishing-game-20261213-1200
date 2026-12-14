// Which fish bites, and how it fights once hooked.
// Reading the water beats mashing: species favour spot + phase + bait,
// nibbles are lies, and the fight punishes both greed and slack.

import { SPECIES, VIEW } from './config.js';
import { clamp, pick, range } from './rng.js';
import { bait, phaseOf, rod, spot } from './state.js';

export function speciesWeight(s, species, landingSpot) {
  let w = 1;
  if (species.spots.includes(landingSpot.id)) w *= 4; else w *= 0.25;
  if (species.phases.includes(phaseOf(s).id)) w *= 3.2; else w *= 0.3;
  if (species.baits.includes(bait(s).id)) w *= 3; else w *= 0.45;
  if (species.rarity === 'Legendary') w *= 0.06;
  if (species.rarity === 'Rare') w *= 0.45;
  return w;
}

export function chooseFish(s, landingSpot) {
  const weights = SPECIES.map((sp) => speciesWeight(s, sp, landingSpot));
  let roll = s.rng() * weights.reduce((a, b) => a + b, 0);
  let species = SPECIES[0];
  for (let i = 0; i < SPECIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) { species = SPECIES[i]; break; }
  }
  // Size skews small; a perfect spot/phase/bait match grows the fish.
  const match = speciesWeight(s, species, landingSpot);
  const sizeRoll = Math.pow(s.rng(), 1.6 - clamp(match / 40, 0, 0.7));
  const kg = range(s.rng, species.kg[0], species.kg[1]) * (0.55 + 0.45 * sizeRoll) + species.kg[0] * 0.45;
  const cm = Math.round(18 + Math.cbrt(kg) * 26 + s.rng() * 4);
  const value = Math.max(3, Math.round(species.value * (0.5 + kg / species.kg[1])));
  return {
    species, kg: Math.round(kg * 100) / 100, cm, value,
    x: landingSpot.x + range(s.rng, -70, 70),
    y: VIEW.waterY + landingSpot.depth * range(s.rng, 0.55, 0.95),
    dir: s.rng() < 0.5 ? -1 : 1,
    phase: s.rng() * Math.PI * 2,
    circling: true,
  };
}

export function makeShadow(s) {
  const species = pick(s.rng, SPECIES.slice(0, 6));
  return {
    species,
    x: range(s.rng, 300, 850),
    y: VIEW.waterY + range(s.rng, 60, 320),
    dir: s.rng() < 0.5 ? -1 : 1,
    speed: range(s.rng, 9, 26),
    scale: range(s.rng, 0.45, 0.95),
    phase: s.rng() * Math.PI * 2,
  };
}

export function startFight(s) {
  const f = s.fish;
  const sizeFactor = 0.7 + (f.kg / f.species.kg[1]) * 0.7;
  s.fight = {
    distance: clamp(Math.abs(f.x - 250), 130, 470), // line out, px
    tension: 0.35,
    stamina: f.species.fight.stamina * sizeFactor,
    maxStamina: f.species.fight.stamina * sizeFactor,
    strength: f.species.fight.strength * sizeFactor,
    dash: f.species.fight.dash,
    runTimer: range(s.rng, 0.8, 1.8),
    running: 0, // -1 resting, 1 dashing away
    danger: 0, // seconds spent in the red
    slack: 0, // seconds spent slack
    reelClick: 0,
  };
  f.circling = false;
}

// Returns 'caught' | 'snapped' | 'escaped' | null.
export function updateFight(s, dt, reeling) {
  const fight = s.fight;
  const f = s.fish;
  fight.runTimer -= dt;
  if (fight.runTimer <= 0) {
    fight.running = fight.running === 1 ? -1 : (s.rng() < 0.35 + fight.dash * 0.45 ? 1 : -1);
    fight.runTimer = fight.running === 1 ? range(s.rng, 0.7, 1.6) : range(s.rng, 1.0, 2.4);
    if (fight.running === 1) s.splashes.push({ x: f.x, y: VIEW.waterY, t: 0, big: fight.strength > 0.9 });
  }
  const tired = 1 - fight.stamina / fight.maxStamina; // 0 fresh, 1 spent
  const pull = fight.strength * (fight.running === 1 ? 1.25 : 0.45) * (1 - tired * 0.55);
  if (reeling) {
    fight.tension += dt * (0.55 + pull * 0.75) / rod(s).tension;
    fight.distance -= dt * (138 - pull * 52);
    fight.stamina -= dt * (fight.running === 1 ? 3.4 : 8.4); // reel on the rest, not the run
    fight.reelClick -= dt;
  } else {
    fight.tension -= dt * (0.85 - pull * 0.3);
    fight.distance += dt * pull * 62;
    fight.stamina -= dt * 0.7;
  }
  fight.tension = clamp(fight.tension, 0, 1.25);
  fight.distance = clamp(fight.distance, 0, 640);
  fight.danger = fight.tension > 0.92 ? fight.danger + dt : Math.max(0, fight.danger - dt * 2);
  fight.slack = fight.tension < 0.1 ? fight.slack + dt : Math.max(0, fight.slack - dt * 2);
  if (fight.danger > 0.85) return 'snapped';
  if (fight.slack > 1.6) return 'escaped';
  if (fight.distance <= 26) return 'caught';
  if (fight.stamina <= 0 && fight.distance < 190) return 'caught';
  // The fish hangs on the line between pier and its run.
  const targetX = 252 + fight.distance;
  f.x += (targetX - f.x) * Math.min(1, dt * 3.2);
  f.y = VIEW.waterY + 26 + Math.sin(s.time * 2.4 + f.phase) * 20 + fight.tension * 26;
  f.dir = fight.running === 1 ? 1 : -1;
  return null;
}

export { spot };
