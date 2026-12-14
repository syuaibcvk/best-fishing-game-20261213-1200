// Painting Ember Lake: dawn sky, cross-section water so the fish read
// under the surface, the pier and angler, line, bobber and meters.

import { SPOTS, VIEW } from './config.js';
import { clamp } from './rng.js';
import { bait, phaseOf, rod, spot } from './state.js';
import { drawFish } from './fish-art.js';

export function rodTip(s) {
  const bend = s.mode === 'fight' && s.fight ? s.fight.tension * 46
    : s.mode === 'charging' ? s.charge * 26 : 6;
  const lift = s.mode === 'aim' || s.mode === 'charging' ? Math.sin(s.aimAngle) * -34 : 0;
  return { x: 304 - bend * 0.6, y: 182 + bend + lift };
}

export function drawScene(ctx, s) {
  const phase = phaseOf(s);
  drawSky(ctx, s, phase);
  drawFarShore(ctx, s, phase);
  drawWater(ctx, s, phase);
  drawSpotMarkers(ctx, s);
  drawShadows(ctx, s);
  drawLineAndBobber(ctx, s);
  if (s.fish && (s.mode === 'fight' || s.mode === 'caught')) drawHookedFish(ctx, s);
  else if (s.fish && s.mode !== 'aim') drawCirclingFish(ctx, s);
  drawPierAndAngler(ctx, s);
  drawRipplesAndSplashes(ctx, s);
  drawHud(ctx, s, phase);
  if (s.mode === 'bite') drawBiteMark(ctx, s);
  if (s.mode === 'help') drawHelp(ctx);
  if (s.paused) drawPaused(ctx);
}

function drawSky(ctx, s, phase) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.waterY);
  grad.addColorStop(0, phase.sky[0]);
  grad.addColorStop(0.62, phase.sky[1]);
  grad.addColorStop(1, phase.sky[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.w, VIEW.waterY);
  // sun low over the water, glitter path below it
  const sunX = 180 + phase.sun * 620;
  const sunY = VIEW.waterY - 118 + phase.sun * 66;
  const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 130);
  glow.addColorStop(0, 'rgba(255,236,180,0.95)');
  glow.addColorStop(0.25, 'rgba(255,205,120,0.55)');
  glow.addColorStop(1, 'rgba(255,205,120,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 140, sunY - 140, 280, 280);
  ctx.fillStyle = '#fff3cf';
  ctx.beginPath(); ctx.arc(sunX, sunY, 27, 0, Math.PI * 2); ctx.fill();
  // clouds drifting
  ctx.fillStyle = 'rgba(255,244,230,0.75)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 211 + s.time * (4 + i)) % 980) - 60;
    const cy = 44 + i * 34;
    cloud(ctx, cx, cy, 34 + i * 7);
  }
  // birds
  ctx.strokeStyle = 'rgba(40,50,70,0.75)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const bx = 520 + i * 74 + Math.sin(s.time * 0.6 + i) * 9;
    const by = 82 + i * 17 + Math.cos(s.time * 1.7 + i * 2) * 4;
    const flap = Math.sin(s.time * 6 + i * 1.7) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 11, by + flap); ctx.quadraticCurveTo(bx - 3, by - 4, bx, by);
    ctx.quadraticCurveTo(bx + 3, by - 4, bx + 11, by + flap);
    ctx.stroke();
  }
}

function cloud(ctx, x, y, r) {
  ctx.beginPath();
  ctx.ellipse(x, y, r * 1.45, r * 0.4, 0, 0, Math.PI * 2);
  ctx.arc(x - r * 0.55, y - r * 0.12, r * 0.42, 0, Math.PI * 2);
  ctx.arc(x + r * 0.05, y - r * 0.3, r * 0.55, 0, Math.PI * 2);
  ctx.arc(x + r * 0.62, y - r * 0.1, r * 0.44, 0, Math.PI * 2);
  ctx.fill();
}

function drawFarShore(ctx, s, phase) {
  // layered hills and a pine shore
  ctx.fillStyle = 'rgba(70,95,120,0.55)';
  ctx.beginPath();
  ctx.moveTo(0, VIEW.waterY);
  ctx.lineTo(0, 252); ctx.quadraticCurveTo(190, 168, 380, 238);
  ctx.quadraticCurveTo(560, 292, 720, 226); ctx.quadraticCurveTo(820, 188, 880, 232);
  ctx.lineTo(880, VIEW.waterY); ctx.closePath(); ctx.fill();
  ctx.fillStyle = phase.id === 'dawn' || phase.id === 'dusk' ? '#33503f' : '#3d6b4a';
  ctx.beginPath();
  ctx.moveTo(0, VIEW.waterY);
  ctx.lineTo(0, 292); ctx.quadraticCurveTo(260, 252, 520, 292);
  ctx.quadraticCurveTo(720, 318, 880, 288);
  ctx.lineTo(880, VIEW.waterY); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#274434';
  for (let i = 0; i < 26; i++) {
    const x = 18 + i * 34 + ((i * 53) % 13);
    const hgt = 30 + ((i * 37) % 30);
    pine(ctx, x, VIEW.waterY - 4, hgt);
  }
}

function pine(ctx, x, baseY, h) {
  ctx.fillRect(x - 2, baseY - h * 0.22, 4, h * 0.22);
  for (let i = 0; i < 3; i++) {
    const w = h * (0.52 - i * 0.13);
    const y = baseY - h * 0.16 - i * h * 0.27;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y); ctx.lineTo(x, y - h * 0.36); ctx.lineTo(x + w / 2, y);
    ctx.closePath(); ctx.fill();
  }
}

function drawWater(ctx, s, phase) {
  const grad = ctx.createLinearGradient(0, VIEW.waterY, 0, VIEW.h);
  grad.addColorStop(0, phase.id === 'dusk' ? '#2e6b7d' : '#3d93ad');
  grad.addColorStop(0.35, '#22708c');
  grad.addColorStop(1, '#0d3550');
  ctx.fillStyle = grad;
  ctx.fillRect(0, VIEW.waterY, VIEW.w, VIEW.h - VIEW.waterY);
  // sun glitter + surface waves
  const sunX = 180 + phase.sun * 620;
  ctx.fillStyle = 'rgba(255,225,160,0.5)';
  for (let i = 0; i < 34; i++) {
    const y = VIEW.waterY + 5 + i * 4.2;
    const w = 14 + ((i * 29) % 46) + i * 1.1;
    const x = sunX + Math.sin(s.time * 2 + i * 2.39) * (16 + i * 1.15) + ((i * 67) % 41) - 20 - w / 2;
    ctx.globalAlpha = Math.max(0.04, 0.34 - i * 0.009);
    ctx.fillRect(x, y, w, 2.4);
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(230,248,255,0.65)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= VIEW.w; x += 14) {
    const y = VIEW.waterY + Math.sin(x * 0.045 + s.time * 2.2) * 2.4;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  // light rays under the surface
  ctx.fillStyle = 'rgba(190,235,245,0.07)';
  for (let i = 0; i < 6; i++) {
    const x = 330 + i * 95 + Math.sin(s.time * 0.4 + i) * 12;
    ctx.beginPath();
    ctx.moveTo(x, VIEW.waterY); ctx.lineTo(x + 42, VIEW.waterY);
    ctx.lineTo(x + 105, VIEW.h); ctx.lineTo(x + 30, VIEW.h);
    ctx.closePath(); ctx.fill();
  }
  drawLakeBed(ctx, s);
}

function drawLakeBed(ctx, s) {
  ctx.fillStyle = '#173d3a';
  ctx.beginPath();
  ctx.moveTo(0, VIEW.h);
  ctx.lineTo(0, 668);
  ctx.quadraticCurveTo(300, 640, 520, 672);
  ctx.quadraticCurveTo(740, 700, 880, 660);
  ctx.lineTo(880, VIEW.h); ctx.closePath(); ctx.fill();
  // rocks
  ctx.fillStyle = '#2c4a4c';
  for (let i = 0; i < 9; i++) {
    const x = 290 + i * 68 + ((i * 41) % 23);
    ctx.beginPath(); ctx.ellipse(x, 682 - ((i * 31) % 18), 26 + ((i * 17) % 16), 13, 0, 0, Math.PI * 2); ctx.fill();
  }
  // weed beds swaying
  ctx.strokeStyle = 'rgba(64,160,110,0.8)';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 30; i++) {
    const x = 285 + i * 20 + ((i * 47) % 11);
    const hgt = 44 + ((i * 59) % 66);
    const sway = Math.sin(s.time * 1.3 + i * 0.9) * 9;
    ctx.beginPath();
    ctx.moveTo(x, 694);
    ctx.quadraticCurveTo(x + sway * 0.4, 694 - hgt * 0.6, x + sway, 694 - hgt);
    ctx.stroke();
  }
  // bubbles
  ctx.fillStyle = 'rgba(220,245,255,0.55)';
  for (let i = 0; i < 16; i++) {
    const x = 320 + ((i * 97) % 520);
    const y = VIEW.h - ((s.time * (14 + i * 2) + i * 67) % 330);
    ctx.beginPath(); ctx.arc(x + Math.sin(s.time * 2 + i) * 4, y, 1.8 + (i % 3), 0, Math.PI * 2); ctx.fill();
  }
}

function drawSpotMarkers(ctx, s) {
  for (let i = 0; i < SPOTS.length; i++) {
    const sp = SPOTS[i];
    const active = i === s.spotIndex;
    ctx.save();
    ctx.globalAlpha = active ? 0.9 : 0.4;
    ctx.strokeStyle = active ? '#ffd98a' : '#bfe0ea';
    ctx.setLineDash([7, 7]);
    ctx.lineWidth = active ? 2.6 : 1.6;
    ctx.beginPath();
    ctx.ellipse(sp.x, VIEW.waterY + sp.depth, 86, 30, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = active ? '#ffe9b8' : '#d6ecf4';
    ctx.font = `bold ${active ? 16 : 14}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillText(`${sp.key} ${sp.name}`, sp.x, VIEW.waterY + sp.depth + 52);
    ctx.restore();
  }
  // reeds at the reed beds, lily pads in the shallows, buoy at the deep hole
  ctx.strokeStyle = '#3f7d4e';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 11; i++) {
    const x = 548 + i * 13;
    const sway = Math.sin(s.time * 1.6 + i) * 4;
    ctx.beginPath(); ctx.moveTo(x, VIEW.waterY + 14);
    ctx.quadraticCurveTo(x + sway, VIEW.waterY - 34, x + sway * 1.6, VIEW.waterY - 62 - (i % 4) * 9);
    ctx.stroke();
    if (i % 3 === 0) { ctx.fillStyle = '#7a5230'; ctx.fillRect(x + sway * 1.6 - 3, VIEW.waterY - 78 - (i % 4) * 9, 6, 17); }
  }
  ctx.fillStyle = '#4c9455';
  for (const [x, r] of [[372, 21], [424, 16], [474, 19]]) {
    ctx.beginPath(); ctx.ellipse(x, VIEW.waterY + 4 + Math.sin(s.time * 2 + x) * 1.6, r, r * 0.3, 0, 0.4, Math.PI * 2 - 0.4); ctx.fill();
  }
  ctx.fillStyle = '#e8e2d2';
  ctx.beginPath(); ctx.arc(798, VIEW.waterY - 4 + Math.sin(s.time * 2.4) * 2, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c8433c';
  ctx.beginPath(); ctx.arc(798, VIEW.waterY - 8 + Math.sin(s.time * 2.4) * 2, 11, Math.PI, Math.PI * 2); ctx.fill();
}

function drawShadows(ctx, s) {
  for (const sh of s.shadows) {
    drawFish(ctx, sh.species, sh.x, sh.y + Math.sin(s.time * 1.4 + sh.phase) * 5,
      74 * sh.scale, sh.dir, s.time, { shadow: true, phase: sh.phase });
  }
}

function drawCirclingFish(ctx, s) {
  const f = s.fish;
  const bob = s.bobber;
  const tx = bob ? bob.x + Math.sin(s.time * 0.9 + f.phase) * 74 : f.x;
  const ty = bob ? VIEW.waterY + 74 + Math.cos(s.time * 0.9 + f.phase) * 26 : f.y;
  f.x += (tx - f.x) * 0.03;
  f.y += (ty - f.y) * 0.03;
  f.dir = Math.cos(s.time * 0.9 + f.phase) >= 0 ? 1 : -1;
  const len = 62 + Math.cbrt(f.kg) * 42;
  drawFish(ctx, f.species, f.x, f.y, len, f.dir, s.time, { phase: f.phase, alpha: 0.92 });
}

function drawHookedFish(ctx, s) {
  const f = s.fish;
  const len = 74 + Math.cbrt(f.kg) * 52;
  const nearSurface = f.y < VIEW.waterY + 44;
  drawFish(ctx, f.species, f.x, f.y, len, f.dir, s.time,
    { phase: f.phase, thrash: true, tilt: Math.sin(s.time * 7) * 0.16 });
  if (nearSurface && Math.sin(s.time * 9) > 0.55) {
    s.splashes.push({ x: f.x + (Math.random() - 0.5) * 40, y: VIEW.waterY, t: 0, big: false });
  }
}

function drawLineAndBobber(ctx, s) {
  const tip = rodTip(s);
  const bob = s.bobber;
  if (s.mode === 'aim' || s.mode === 'charging') {
    // dotted aim arc: where this power would land
    const power = s.mode === 'charging' ? s.charge : 0.45;
    const vx = Math.cos(s.aimAngle) * (330 + power * 430) * rod(s).cast;
    const vy = Math.sin(s.aimAngle) * (330 + power * 430);
    ctx.fillStyle = 'rgba(255,217,138,0.95)';
    let x = tip.x, y = tip.y, px = vx, py = vy;
    for (let i = 0; i < 26; i++) {
      const dt = 0.055;
      py += 620 * dt; x += px * dt; y += py * dt;
      if (y > VIEW.waterY) break;
      if (i % 2 === 0) { ctx.beginPath(); ctx.arc(x, y, 3.4, 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.lineTo(tip.x + 14, tip.y + 26); ctx.stroke();
    return;
  }
  if (!bob && !s.fish) return;
  const target = s.mode === 'fight' || s.mode === 'caught'
    ? { x: s.fish.x + s.fish.dir * 30, y: s.fish.y - 4 }
    : bob;
  if (!target) return;
  const tension = s.fight ? s.fight.tension : 0.25;
  const sag = clamp(46 - tension * 44, 2, 46);
  ctx.strokeStyle = tension > 0.92 ? '#ff7a5c' : 'rgba(245,250,255,0.92)';
  ctx.lineWidth = tension > 0.92 ? 2.4 : 1.7;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + target.x) / 2, Math.max(tip.y, target.y) + sag, target.x, target.y);
  ctx.stroke();
  if (bob && s.mode !== 'fight' && s.mode !== 'caught') {
    const dip = s.mode === 'bite' ? 13 : Math.sin(s.time * 2.6) * 2.2;
    ctx.fillStyle = '#f4f0e4';
    ctx.beginPath(); ctx.arc(bob.x, bob.y + dip, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c8433c';
    ctx.beginPath(); ctx.arc(bob.x, bob.y + dip, 8, Math.PI, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7a4a22';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(bob.x, bob.y + dip - 8); ctx.lineTo(bob.x, bob.y + dip - 17); ctx.stroke();
    // the bait dangling below
    ctx.strokeStyle = 'rgba(245,250,255,0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(bob.x, bob.y + dip + 6); ctx.lineTo(bob.x + 3, bob.y + 42); ctx.stroke();
    ctx.fillStyle = '#e8b4c8';
    ctx.beginPath(); ctx.ellipse(bob.x + 3, bob.y + 46, 4, 7, 0.5, 0, Math.PI * 2); ctx.fill();
  }
}

function drawPierAndAngler(ctx, s) {
  // pier deck and posts
  ctx.fillStyle = '#8a613c';
  ctx.fillRect(0, 316, VIEW.pierX + 26, 15);
  ctx.fillStyle = '#75502f';
  for (let x = 6; x < VIEW.pierX + 20; x += 34) ctx.fillRect(x, 316, 3, 15);
  ctx.fillStyle = '#5f4126';
  for (const x of [26, 108, 196, 248]) ctx.fillRect(x, 331, 13, 118);
  ctx.fillStyle = 'rgba(20,50,66,0.35)';
  for (const x of [26, 108, 196, 248]) ctx.fillRect(x, 404, 13, 45);
  // tackle box + bucket
  ctx.fillStyle = '#b5452f';
  ctx.fillRect(52, 288, 52, 28);
  ctx.fillStyle = '#93351f';
  ctx.fillRect(52, 288, 52, 8);
  ctx.strokeStyle = '#5f4126'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(78, 288, 15, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = '#7d8b96';
  ctx.beginPath(); ctx.moveTo(122, 290); ctx.lineTo(152, 290); ctx.lineTo(148, 316); ctx.lineTo(126, 316); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#bfe0ea';
  ctx.beginPath(); ctx.ellipse(137, 291, 15, 3.6, 0, 0, Math.PI * 2); ctx.fill();

  const tip = rodTip(s);
  const lean = s.mode === 'fight' && s.fight ? s.fight.tension * 9 : s.mode === 'charging' ? -s.charge * 7 : 0;
  const hx = 196 + lean; // hip
  // legs + boots
  ctx.strokeStyle = '#3d4a63';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(hx, 262); ctx.lineTo(hx - 12, 306); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hx, 262); ctx.lineTo(hx + 17, 304); ctx.stroke();
  ctx.fillStyle = '#2e2a24';
  ctx.fillRect(hx - 24, 304, 24, 10);
  ctx.fillRect(hx + 8, 302, 25, 10);
  // coat
  ctx.fillStyle = '#2e7d5b';
  ctx.beginPath();
  ctx.moveTo(hx - 17, 268);
  ctx.quadraticCurveTo(hx - 21, 208, hx - 6, 192);
  ctx.quadraticCurveTo(hx + 14, 184, hx + 19, 204);
  ctx.quadraticCurveTo(hx + 22, 240, hx + 16, 268);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2b04e';
  ctx.fillRect(hx - 17, 240, 35, 7);
  // head + hat
  ctx.fillStyle = '#e8b08a';
  ctx.beginPath(); ctx.arc(hx + 3, 172, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#17222e';
  ctx.beginPath(); ctx.arc(hx + 10, 170, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#a86a44'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(hx + 9, 178, 5, 0.2, 1.5); ctx.stroke();
  ctx.fillStyle = '#c98f3d';
  ctx.beginPath(); ctx.ellipse(hx + 2, 160, 27, 6.5, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(hx + 1, 159, 15, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#8a5a1e';
  ctx.fillRect(hx - 14, 153, 30, 6);
  // arms to the rod grip
  const grip = { x: hx + 34, y: 222 };
  ctx.strokeStyle = '#2e7d5b';
  ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(hx + 12, 206); ctx.quadraticCurveTo(hx + 30, 214, grip.x, grip.y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hx + 8, 214); ctx.quadraticCurveTo(hx + 24, 232, grip.x - 7, grip.y + 9); ctx.stroke();
  ctx.fillStyle = '#e8b08a';
  ctx.beginPath(); ctx.arc(grip.x, grip.y, 6.5, 0, Math.PI * 2); ctx.fill();
  // rod, bending with tension
  ctx.strokeStyle = '#6b4423';
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(grip.x - 16, grip.y + 13);
  ctx.quadraticCurveTo((grip.x + tip.x) / 2 + 12, (grip.y + tip.y) / 2 - 16, tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = '#3d2c17';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(grip.x - 16, grip.y + 13); ctx.lineTo(grip.x + 4, grip.y - 3); ctx.stroke();
  // reel
  ctx.fillStyle = '#c8ccd2';
  ctx.beginPath(); ctx.arc(grip.x - 2, grip.y + 13, 8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#6b7280'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(grip.x - 2, grip.y + 13, 8, 0, Math.PI * 2); ctx.stroke();
}

function drawRipplesAndSplashes(ctx, s) {
  for (const r of s.ripples) {
    ctx.strokeStyle = `rgba(235,250,255,${0.75 * (1 - r.t)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(r.x, VIEW.waterY + 3, 8 + r.t * 52, 2.5 + r.t * 11, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(240,252,255,0.92)';
  for (const sp of s.splashes) {
    const n = sp.big ? 15 : 8;
    for (let i = 0; i < n; i++) {
      const spread = ((i * 53) % 100) / 100 - 0.5;
      const rise = 0.35 + ((i * 37) % 100) / 130;
      const x = sp.x + spread * sp.t * (sp.big ? 110 : 64);
      const y = sp.y - Math.sin(Math.min(1, sp.t) * Math.PI) * (sp.big ? 44 : 28) * rise + sp.t * 10;
      ctx.beginPath(); ctx.arc(x, y, sp.big ? 3 : 2.2, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawHud(ctx, s, phase) {
  ctx.fillStyle = 'rgba(13,26,42,0.78)';
  roundRect(ctx, 14, 14, 372, 46, 11); ctx.fill();
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${spot(s).name} · ${phase.name}`, 28, 36);
  ctx.fillStyle = '#cfe3f5';
  ctx.font = '15px Georgia, serif';
  ctx.fillText(`${rod(s).name} · ${bait(s).name} · casts left ${s.castsLeft}`, 28, 55);
  // message bar
  ctx.fillStyle = 'rgba(13,26,42,0.82)';
  roundRect(ctx, 150, VIEW.h - 52, 580, 38, 11); ctx.fill();
  ctx.fillStyle = '#f3e9d2';
  ctx.font = 'bold 17.5px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(s.message, 440, VIEW.h - 27);
  if (s.mode === 'charging') meter(ctx, 300, VIEW.h - 104, 280, s.charge, '#f2b04e', 'CAST POWER');
  if (s.mode === 'fight' && s.fight) drawFightMeters(ctx, s);
}

function drawFightMeters(ctx, s) {
  const f = s.fight;
  const x = 240, y = VIEW.h - 122, w = 400;
  ctx.fillStyle = 'rgba(13,26,42,0.85)';
  roundRect(ctx, x - 16, y - 30, w + 32, 84, 13); ctx.fill();
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  const mood = f.running === 1 ? 'IT RUNS — let it go!' : 'It rests — reel now!';
  ctx.fillText(`${s.fish.species.name} · ${mood}`, x + w / 2, y - 9);
  // tension bar with slack / sweet / danger zones
  ctx.fillStyle = '#5b7d99'; ctx.fillRect(x, y, w * 0.12, 17);
  ctx.fillStyle = '#3fae6a'; ctx.fillRect(x + w * 0.12, y, w * 0.62, 17);
  ctx.fillStyle = '#e0a63c'; ctx.fillRect(x + w * 0.74, y, w * 0.18, 17);
  ctx.fillStyle = '#d64541'; ctx.fillRect(x + w * 0.92, y, w * 0.08, 17);
  const tx = x + clamp(f.tension, 0, 1) * w;
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.moveTo(tx, y - 5); ctx.lineTo(tx - 7, y - 15); ctx.lineTo(tx + 7, y - 15);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(tx - 2, y - 4, 4, 25);
  ctx.fillStyle = '#cfe3f5';
  ctx.font = '13.5px Georgia, serif';
  ctx.textAlign = 'left'; ctx.fillText('slack', x + 2, y + 34);
  ctx.textAlign = 'center'; ctx.fillText('LINE TENSION — hold to reel, release on the run', x + w / 2, y + 34);
  ctx.textAlign = 'right'; ctx.fillText('snap!', x + w - 2, y + 34);
  // stamina
  ctx.fillStyle = '#243a57'; ctx.fillRect(x, y + 40, w, 8);
  ctx.fillStyle = '#7fd0a8';
  ctx.fillRect(x, y + 40, w * clamp(f.stamina / f.maxStamina, 0, 1), 8);
}

function meter(ctx, x, y, w, value, color, label) {
  ctx.fillStyle = 'rgba(13,26,42,0.85)';
  roundRect(ctx, x - 14, y - 28, w + 28, 62, 12); ctx.fill();
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y - 9);
  ctx.fillStyle = '#243a57'; ctx.fillRect(x, y, w, 16);
  ctx.fillStyle = color; ctx.fillRect(x, y, w * clamp(value, 0, 1), 16);
}

function drawBiteMark(ctx, s) {
  const bob = s.bobber;
  if (!bob) return;
  const bounce = Math.abs(Math.sin(s.time * 10)) * 10;
  ctx.fillStyle = '#ffd23c';
  ctx.strokeStyle = '#7a4a00';
  ctx.lineWidth = 2;
  ctx.font = 'bold 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.strokeText('!', bob.x, bob.y - 44 - bounce);
  ctx.fillText('!', bob.x, bob.y - 44 - bounce);
}

function drawHelp(ctx) {
  ctx.fillStyle = 'rgba(10,20,35,0.88)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('How to fish Ember Lake', VIEW.w / 2, 96);
  ctx.fillStyle = '#eef4fa';
  ctx.font = '19px Georgia, serif';
  const lines = [
    'Aim with the mouse. Hold Space or the mouse to charge,',
    'release to cast into a spot (keys 1, 2, 3).',
    '',
    'Watch the bobber. Little dips are nibbles — lies.',
    'When it plunges and the ! flashes, strike at once!',
    '',
    'Fighting: HOLD to reel while the fish rests,',
    'RELEASE while it runs. Keep the needle in the green.',
    'Red snaps the line. Slack lets it spit the hook.',
    '',
    'Species favour a spot, an hour and a bait —',
    'check the Lake Guide, earn coins, upgrade your tackle.',
    'Fourteen casts a day. Press E to sell and sleep.',
    '',
    'Press H to return to the pier.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, VIEW.w / 2, 150 + i * 30));
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(10,20,35,0.55)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Paused — the fish wait', VIEW.w / 2, VIEW.h / 2);
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
