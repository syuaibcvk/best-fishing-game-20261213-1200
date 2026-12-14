// Screenshot staging: ?shot=cover|bite|catch|shop puts the real game into
// a state a player reaches, so screenshots are honest renders of play.

import { SPECIES, VIEW } from './config.js';
import { showTab } from './hud.js';
import { recordCatch, showBanner } from './state.js';

const species = (id) => SPECIES.find((sp) => sp.id === id);

function addCatch(s, id, kg, cm, value, spotName, phaseName) {
  s.log.push({
    name: species(id).name, kg, cm, value,
    rarity: species(id).rarity, spot: spotName, phase: phaseName, day: s.day,
  });
  s.bestKg = Math.max(s.bestKg, kg);
}

function hookedFish(s, id, kg, x, y) {
  const sp = species(id);
  s.fish = {
    species: sp, kg, cm: Math.round(18 + Math.cbrt(kg) * 26),
    value: Math.round(sp.value * 1.2), x, y, dir: 1, phase: 1.4, circling: false,
  };
  s.bobber = { x, y: VIEW.waterY, vx: 0, vy: 0, landed: true };
}

export function stageShot(s, name) {
  s.time = 12.3;
  if (name === 'cover') {
    // Mid-fight: line tight, fish on the end, log showing the day's worth.
    s.coins = 86;
    s.castsLeft = 9;
    s.spotIndex = 1;
    addCatch(s, 'perch', 0.62, 31, 8, 'Sunny Shallows', 'Dawn');
    addCatch(s, 'trout', 1.48, 48, 31, 'Sunny Shallows', 'Dawn');
    addCatch(s, 'carp', 2.35, 55, 19, 'Reed Beds', 'Morning');
    addCatch(s, 'bass', 2.1, 52, 34, 'Reed Beds', 'Morning');
    hookedFish(s, 'trout', 1.9, 572, VIEW.waterY + 34);
    s.mode = 'fight';
    s.fight = {
      distance: 320, tension: 0.68, stamina: 27, maxStamina: 52,
      strength: 0.9, dash: 0.75, runTimer: 1.2, running: -1,
      danger: 0, slack: 0, reelClick: 0,
    };
    s.message = 'Hold to reel while it rests — release when it runs!';
    s.splashes.push({ x: 572, y: VIEW.waterY, t: 0.35, big: true });
    s.ripples.push({ x: 572, t: 0.3 }, { x: 540, t: 0.6 });
    showTab('log');
  } else if (name === 'bite') {
    s.coins = 58;
    s.castsLeft = 11;
    s.spotIndex = 1;
    addCatch(s, 'perch', 0.55, 30, 7, 'Sunny Shallows', 'Dawn');
    addCatch(s, 'carp', 1.8, 50, 16, 'Reed Beds', 'Dawn');
    hookedFish(s, 'pike', 3.4, 628, VIEW.waterY + 66);
    s.fish.dir = -1;
    s.bobber = { x: 612, y: VIEW.waterY, vx: 0, vy: 0, landed: true };
    s.mode = 'bite';
    s.biteWindow = 0.9;
    s.message = 'The bobber plunges — STRIKE NOW!';
    s.ripples.push({ x: 612, t: 0.18 }, { x: 612, t: 0.48 }, { x: 612, t: 0.78 });
    showBanner(s, 'BITE!', 'Press Space to set the hook', 99);
    showTab('log');
  } else if (name === 'catch') {
    s.coins = 64;
    s.castsLeft = 13;
    s.spotIndex = 0;
    addCatch(s, 'perch', 0.7, 32, 9, 'Sunny Shallows', 'Dawn');
    hookedFish(s, 'koi', 2.4, 330, VIEW.waterY + 30);
    s.fish.dir = -1;
    recordCatch(s, s.fish);
    s.mode = 'caught';
    s.message = 'A Golden Koi at dawn! Into the basket it goes.';
    s.splashes.push({ x: 330, y: VIEW.waterY, t: 0.3, big: true });
    s.ripples.push({ x: 330, t: 0.35 }, { x: 330, t: 0.7 });
    showBanner(s, 'LEGENDARY CATCH!', 'Golden Koi · 2.40 kg', 99);
    showTab('log');
  } else if (name === 'shop') {
    s.coins = 268;
    s.castsLeft = 1;
    s.spotIndex = 2;
    s.ownedRods = ['twig', 'ash'];
    s.rodIndex = 1;
    s.ownedBaits = ['worm', 'corn'];
    s.baitIndex = 1;
    addCatch(s, 'trout', 1.7, 50, 34, 'The Deep Hole', 'Dawn');
    addCatch(s, 'bass', 3.1, 61, 41, 'Reed Beds', 'Morning');
    addCatch(s, 'catfish', 5.2, 78, 58, 'The Deep Hole', 'Dusk');
    addCatch(s, 'eel', 0.9, 44, 52, 'The Deep Hole', 'Dusk');
    s.mode = 'aim';
    s.aimAngle = -0.66;
    s.message = 'Dusk. Sell the basket, upgrade the rod, fish tomorrow.';
    showTab('shop');
  }
  return ['cover', 'bite', 'catch', 'shop'].includes(name);
}
