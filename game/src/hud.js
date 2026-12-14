// The side panel: catch log with the day's worth, tackle shop, lake guide.
// It lives outside the water so the scene stays clean.

import { BAITS, RODS, SPECIES } from './config.js';
import { basketValue, dayLog, phaseOf } from './state.js';

const $ = (id) => document.getElementById(id);
let handlers = {};
let lastSignature = '';

export function initHud(onAction) {
  handlers = onAction;
  for (const btn of document.querySelectorAll('.tab')) {
    btn.addEventListener('click', () => showTab(btn.dataset.tab));
  }
}

export function showTab(name) {
  for (const btn of document.querySelectorAll('.tab')) {
    btn.classList.toggle('active', btn.dataset.tab === name);
  }
  for (const page of ['log', 'shop', 'guide']) {
    $(`tab-${page}`).hidden = page !== name;
  }
}

export function renderHud(s) {
  $('day-line').textContent =
    `Day ${s.day} · ${phaseOf(s).name} · ${s.castsLeft} casts left`;
  $('coins').textContent = `Coins ${s.coins}`;
  $('caught').textContent = `Caught ${s.log.length}`;
  $('basket').textContent = `Basket ${basketValue(s)}c`;
  const signature = JSON.stringify([
    s.log.length, s.coins, s.rodIndex, s.baitIndex, s.ownedRods, s.ownedBaits, s.day,
  ]);
  if (signature === lastSignature) return;
  lastSignature = signature;
  renderLog(s);
  renderShop(s);
  renderGuide(s);
}

function renderLog(s) {
  const today = dayLog(s);
  const rows = [...s.log].reverse().map((e) => `
    <div class="log-row">
      <span>${e.name} <span class="meta">${e.kg.toFixed(2)} kg · ${e.cm} cm · ${e.rarity}<br>${e.spot} · ${e.phase}</span></span>
      <span class="val">${e.value}c</span>
    </div>`).join('');
  $('tab-log').innerHTML = `
    <h3>Today's catch (${today.length})</h3>
    ${rows || '<p class="empty">No fish yet. The dawn bite is the best bite.</p>'}
    <div class="total-line"><span>Basket worth</span><span>${basketValue(s)} coins</span></div>
    <button class="big-btn" id="sell-btn" ${s.log.length ? '' : 'disabled'}>
      Sell basket &amp; end day (E)</button>
    ${s.bestKg ? `<p class="empty">Heaviest fish so far: ${s.bestKg.toFixed(2)} kg</p>` : ''}`;
  const btn = $('sell-btn');
  if (btn) btn.addEventListener('click', () => handlers.endDay && handlers.endDay());
}

function renderShop(s) {
  const rodRows = RODS.map((r, i) => {
    const owned = s.ownedRods.includes(r.id);
    const equipped = i === s.rodIndex;
    const action = equipped ? '<span class="owned">In hand</span>'
      : owned ? `<button data-rod="${i}">Equip</button>`
      : `<button data-rod="${i}" ${s.coins < r.price ? 'disabled' : ''}>Buy ${r.price}c</button>`;
    return `<div class="shop-row"><span><b>${r.name}</b><span class="desc">${r.desc}</span></span>${action}</div>`;
  }).join('');
  const baitRows = BAITS.map((b, i) => {
    const owned = s.ownedBaits.includes(b.id);
    const equipped = i === s.baitIndex;
    const action = equipped ? '<span class="owned">On hook</span>'
      : owned ? `<button data-bait="${i}">Use</button>`
      : `<button data-bait="${i}" ${s.coins < b.price ? 'disabled' : ''}>Buy ${b.price}c</button>`;
    return `<div class="shop-row"><span><b>${b.name}</b><span class="desc">${b.desc}</span></span>${action}</div>`;
  }).join('');
  $('tab-shop').innerHTML = `
    <h3>Rods — cast farther, forgive tension</h3>${rodRows}
    <h3>Bait — species have favourites</h3>${baitRows}
    <p class="empty">Coins come from selling the basket at day's end.</p>`;
  for (const btn of document.querySelectorAll('[data-rod]')) {
    btn.addEventListener('click', () => handlers.chooseRod && handlers.chooseRod(Number(btn.dataset.rod)));
  }
  for (const btn of document.querySelectorAll('[data-bait]')) {
    btn.addEventListener('click', () => handlers.chooseBait && handlers.chooseBait(Number(btn.dataset.bait)));
  }
}

function renderGuide(s) {
  const spotName = { shallows: 'Shallows', reeds: 'Reed Beds', deep: 'Deep Hole' };
  const phaseName = { dawn: 'Dawn', morning: 'Morning', noon: 'Midday', dusk: 'Dusk' };
  const baitName = Object.fromEntries(BAITS.map((b) => [b.id, b.name]));
  const rows = SPECIES.map((sp) => `
    <div class="guide-row"><b>${sp.name}</b> · ${sp.rarity} · up to ${sp.kg[1]} kg
      <span class="meta">${sp.spots.map((x) => spotName[x]).join(' / ')} ·
      ${sp.phases.map((x) => phaseName[x]).join(' / ')} ·
      loves ${sp.baits.map((x) => baitName[x]).join(' &amp; ')}</span>
      <span class="meta">${sp.blurb}</span></div>`).join('');
  $('tab-guide').innerHTML = `<h3>Where &amp; when each fish bites</h3>${rows}
    <p class="empty">Right spot + right hour + right bait = bigger fish, faster bites.</p>`;
}

let bannerSignature = '';
export function renderBanner(s) {
  const el = $('banner');
  const visible = s.banner && s.time < s.banner.until;
  const signature = visible ? `${s.banner.title}|${s.banner.sub}` : '';
  if (signature === bannerSignature) return;
  bannerSignature = signature;
  el.hidden = !visible;
  if (visible) {
    el.innerHTML = `${s.banner.title}${s.banner.sub ? `<small>${s.banner.sub}</small>` : ''}`;
  }
}

let cardSignature = '';
export function renderCatchCard(s, onKeep) {
  const el = $('catch-card');
  if (s.mode !== 'caught' || !s.lastCatch) { el.hidden = true; cardSignature = ''; return; }
  const c = s.lastCatch;
  const signature = `${c.name}|${c.kg}|${s.log.length}`;
  if (signature === cardSignature) return;
  cardSignature = signature;
  el.hidden = false;
  el.innerHTML = `
    <div class="rare">${c.rarity} catch</div>
    <h2>${c.name}</h2>
    <p><b>${c.kg.toFixed(2)} kg</b> · ${c.cm} cm · worth <b>${c.value} coins</b></p>
    <p>${c.blurb}</p>
    <button id="keep-btn">Keep it — cast again</button>`;
  $('keep-btn').addEventListener('click', onKeep);
}
