// Dawn at Ember Lake — main loop and input.
// Aim, charge, cast; read the nibbles; strike on the plunge;
// then hold-and-release against the fish's runs.

import { BAITS, RODS, SPOTS, VIEW } from './config.js';
import { isMuted, setMuted, sfx } from './audio.js';
import { chooseFish, makeShadow, speciesWeight, startFight, updateFight } from './fish.js';
import { initHud, renderBanner, renderCatchCard, renderHud, showTab } from './hud.js';
import { clamp } from './rng.js';
import { drawScene, rodTip } from './render-scene.js';
import { stageShot } from './shots.js';
import {
  bait, basketValue, createState, phaseOf, recordCatch, rod,
  sellBasket, showBanner, spot, startNextDay,
} from './state.js';
import { makeRng } from './rng.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 20261213;
const s = createState(makeRng(seed));
for (let i = 0; i < 7; i++) s.shadows.push(makeShadow(s));
const staged = params.get('shot') ? stageShot(s, params.get('shot')) : false;

let holding = false;
let helpReturn = 'aim';
const status = document.getElementById('status');

function say(message) {
  s.message = message;
  status.textContent = message;
}

function press() {
  if (s.paused) return;
  holding = true;
  if (s.mode === 'aim') {
    if (s.castsLeft <= 0) { endDayPrompt(); return; }
    s.mode = 'charging';
    s.charge = 0;
    s.chargeDir = 1;
  } else if (s.mode === 'bite') {
    hookFish();
  } else if (s.mode === 'waiting') {
    // Striking at a nibble scares the fish off. Reading beats mashing.
    s.fish = null;
    s.bobber = null;
    s.mode = 'aim';
    sfx.escape();
    say('Too soon — that was only a nibble. The fish is gone.');
    afterCastResolved();
  } else if (s.mode === 'caught') {
    keepCatch();
  }
}

function release() {
  const wasHolding = holding;
  holding = false;
  if (s.mode === 'charging' && wasHolding) castLine();
}

function castLine() {
  const tip = rodTip(s);
  const speed = (330 + s.charge * 430) * rod(s).cast;
  s.bobber = {
    x: tip.x, y: tip.y,
    vx: Math.cos(s.aimAngle) * speed,
    vy: Math.sin(s.aimAngle) * speed,
    landed: false,
  };
  s.castsLeft -= 1;
  s.mode = 'flying';
  sfx.cast();
  say('Away it goes…');
}

function landBobber() {
  const bob = s.bobber;
  bob.y = VIEW.waterY;
  bob.landed = true;
  sfx.plop();
  s.ripples.push({ x: bob.x, t: 0 });
  s.splashes.push({ x: bob.x, y: VIEW.waterY, t: 0, big: false });
  // Nearest spot decides what lives under the bobber: accuracy matters.
  let nearest = SPOTS[0];
  for (const sp of SPOTS) {
    if (Math.abs(sp.x - bob.x) < Math.abs(nearest.x - bob.x)) nearest = sp;
  }
  s.spotIndex = SPOTS.indexOf(nearest);
  s.fish = chooseFish(s, nearest);
  const match = speciesWeight(s, s.fish.species, nearest);
  s.waitTimer = clamp(6.5 - match * 0.09, 2.2, 6.5) * (0.75 + s.rng() * 0.6);
  s.nibblesLeft = 1 + Math.floor(s.rng() * 3);
  s.mode = 'waiting';
  say(`Landed in the ${nearest.name}. Watch the bobber…`);
}

function hookFish() {
  s.mode = 'fight';
  startFight(s);
  sfx.hook();
  s.splashes.push({ x: s.fish.x, y: VIEW.waterY, t: 0, big: true });
  showBanner(s, 'HOOKED!', `A ${s.fish.species.name} — hold to reel, release on the run`, 2.2);
  say('Hooked! Hold to reel while it rests, release when it runs.');
}

function resolveFight(outcome) {
  const name = s.fish.species.name;
  if (outcome === 'caught') {
    recordCatch(s, s.fish);
    s.mode = 'caught';
    s.fish.x = 332;
    s.fish.y = VIEW.waterY + 30;
    s.fish.dir = -1;
    s.fight = null;
    sfx.splash();
    sfx.catchFanfare(s.fish.species.rarity === 'Rare' || s.fish.species.rarity === 'Legendary');
    showBanner(s, `${name}!`, `${s.lastCatch.kg.toFixed(2)} kg · ${s.lastCatch.value} coins`, 3);
    say(`Landed a ${name}! Basket now worth ${basketValue(s)} coins.`);
    showTab('log');
  } else {
    sfx[outcome === 'snapped' ? 'snap' : 'escape']();
    showBanner(s, outcome === 'snapped' ? 'LINE SNAPPED!' : 'IT SLIPPED OFF',
      outcome === 'snapped' ? 'Ease off when the needle hits red' : 'Keep some tension on the line', 2.6);
    say(outcome === 'snapped'
      ? `The ${name} snapped the line. Release on its runs.`
      : `The ${name} spat the hook. Slack line loses fish.`);
    s.fish = null;
    s.bobber = null;
    s.fight = null;
    s.mode = 'aim';
    afterCastResolved();
  }
}

function keepCatch() {
  s.fish = null;
  s.bobber = null;
  s.mode = 'aim';
  say(s.castsLeft > 0 ? 'Into the basket. Cast again!' : 'That was the last cast of the day.');
  afterCastResolved();
}

function afterCastResolved() {
  if (s.castsLeft <= 0 && s.mode === 'aim') endDayPrompt();
}

function endDayPrompt() {
  s.mode = 'dayend';
  showBanner(s, 'The light is gone', `Basket worth ${basketValue(s)} coins — press E to sell & sleep`, 99);
  say('Day over. Press E to sell the basket and start tomorrow at dawn.');
  showTab('shop');
}

function endDay() {
  if (s.mode === 'fight' || s.mode === 'flying' || s.mode === 'bite') return;
  const total = sellBasket(s);
  if (total > 0) sfx.coin();
  startNextDay(s);
  showBanner(s, `Day ${s.day}`, total > 0 ? `Sold the basket for ${total} coins` : 'A fresh dawn on Ember Lake', 2.8);
  say(`Day ${s.day}. Dawn bite, ${s.castsLeft} casts, ${s.coins} coins in the purse.`);
  showTab('log');
}

function chooseRod(i) {
  const item = RODS[i];
  if (!s.ownedRods.includes(item.id)) {
    if (s.coins < item.price) { sfx.denied(); return; }
    s.coins -= item.price;
    s.ownedRods.push(item.id);
    sfx.buy();
    say(`Bought the ${item.name}. Longer casts, kinder line.`);
  }
  s.rodIndex = i;
}

function chooseBait(i) {
  const item = BAITS[i];
  if (!s.ownedBaits.includes(item.id)) {
    if (s.coins < item.price) { sfx.denied(); return; }
    s.coins -= item.price;
    s.ownedBaits.push(item.id);
    sfx.buy();
    say(`Bought ${item.name}. Check the Lake Guide for who loves it.`);
  }
  s.baitIndex = i;
}

function update(dt) {
  s.time += dt;
  for (const sh of s.shadows) {
    sh.x += sh.dir * sh.speed * dt;
    if (sh.x > 905) { sh.x = 905; sh.dir = -1; }
    if (sh.x < 275) { sh.x = 275; sh.dir = 1; }
  }
  for (const r of s.ripples) r.t += dt * 0.55;
  s.ripples = s.ripples.filter((r) => r.t < 1);
  for (const sp of s.splashes) sp.t += dt * 1.5;
  s.splashes = s.splashes.filter((sp) => sp.t < 1);

  if (s.mode === 'charging') {
    s.charge += s.chargeDir * dt * 0.85;
    if (s.charge >= 1) { s.charge = 1; s.chargeDir = -1; }
    if (s.charge <= 0) { s.charge = 0; s.chargeDir = 1; }
  } else if (s.mode === 'flying') {
    const bob = s.bobber;
    bob.vy += 620 * dt;
    bob.x += bob.vx * dt;
    bob.y += bob.vy * dt;
    if (bob.y >= VIEW.waterY) landBobber();
  } else if (s.mode === 'waiting') {
    s.waitTimer -= dt;
    if (s.nibblesLeft > 0 && s.waitTimer < s.nibblesLeft * 1.15) {
      s.nibblesLeft -= 1;
      sfx.nibble();
      s.ripples.push({ x: s.bobber.x, t: 0 });
      say('A nibble… wait for the plunge.');
    }
    if (s.waitTimer <= 0) {
      s.mode = 'bite';
      s.biteWindow = s.fish.species.rarity === 'Legendary' ? 0.75 : 1.0;
      sfx.bite();
      s.splashes.push({ x: s.bobber.x, y: VIEW.waterY, t: 0, big: false });
      say('The bobber plunges — STRIKE NOW!');
    }
  } else if (s.mode === 'bite') {
    s.biteWindow -= dt;
    if (s.biteWindow <= 0) {
      s.fish = null;
      s.bobber = null;
      s.mode = 'aim';
      sfx.escape();
      say('Too slow — it took the bait and left.');
      afterCastResolved();
    }
  } else if (s.mode === 'fight') {
    const outcome = updateFight(s, dt, holding);
    if (holding && s.fight && s.fight.reelClick <= 0) {
      sfx.reel();
      if (s.fight) s.fight.reelClick = 0.09;
    }
    if (outcome) resolveFight(outcome);
  }
}

function fitCanvas() {
  const stage = document.getElementById('stage');
  const scale = Math.min(stage.clientWidth / VIEW.w, stage.clientHeight / VIEW.h);
  canvas.width = Math.round(VIEW.w * scale * devicePixelRatio);
  canvas.height = Math.round(VIEW.h * scale * devicePixelRatio);
  canvas.style.width = `${Math.round(VIEW.w * scale)}px`;
  canvas.style.height = `${Math.round(VIEW.h * scale)}px`;
  canvas.style.margin = `${Math.max(0, (stage.clientHeight - VIEW.h * scale) / 2)}px auto`;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!s.paused && !staged) update(dt);
  const scale = canvas.width / VIEW.w;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  if (s.shake > 0) {
    ctx.translate((Math.random() - 0.5) * s.shake, (Math.random() - 0.5) * s.shake);
    s.shake *= 0.88;
  }
  drawScene(ctx, s);
  renderHud(s);
  renderBanner(s);
  renderCatchCard(s, keepCatch);
  requestAnimationFrame(frame);
}

// --- input ---------------------------------------------------------------
canvas.addEventListener('pointermove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const mx = ((e.clientX - rect.left) / rect.width) * VIEW.w;
  const my = ((e.clientY - rect.top) / rect.height) * VIEW.h;
  const tip = rodTip(s);
  s.aimAngle = clamp(Math.atan2(my - tip.y, Math.max(60, mx - tip.x)), -1.18, -0.14);
});
canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); press(); });
window.addEventListener('pointerup', release);
window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const key = e.key.toLowerCase();
  if (key === ' ' || key === 'enter') { e.preventDefault(); press(); }
  else if (key === '1' || key === '2' || key === '3') {
    if (s.mode === 'aim') {
      s.spotIndex = Number(key) - 1;
      say(`${spot(s).name} — ${spot(s).blurb}. ${phaseOf(s).name} light.`);
    }
  } else if (key === 'b') {
    const owned = BAITS.map((b, i) => i).filter((i) => s.ownedBaits.includes(BAITS[i].id));
    const next = owned[(owned.indexOf(s.baitIndex) + 1) % owned.length];
    s.baitIndex = next;
    say(`Bait: ${bait(s).name}. ${bait(s).desc}`);
  } else if (key === 'e') endDay();
  else if (key === 'h') {
    if (s.mode === 'help') s.mode = helpReturn;
    else { helpReturn = s.mode; s.mode = 'help'; }
  } else if (key === 'p' || key === 'escape') s.paused = !s.paused;
  else if (key === 'm') { setMuted(!isMuted()); say(isMuted() ? 'Sound off.' : 'Sound on.'); }
  else if (key === 'r') {
    const fresh = createState(makeRng(seed));
    Object.assign(s, fresh);
    for (let i = 0; i < 7; i++) s.shadows.push(makeShadow(s));
    say('A new season on Ember Lake. Hold to charge your cast.');
  }
});
window.addEventListener('keyup', (e) => {
  if (e.key === ' ' || e.key === 'Enter') release();
});
window.addEventListener('resize', fitCanvas);

initHud({ endDay, chooseRod, chooseBait });
fitCanvas();
say(s.message);
requestAnimationFrame(frame);
