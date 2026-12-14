// Ember Lake's data: species, spots, times of day and tackle.
// Spots and phases matter: every species favours a place and an hour,
// and the Lake Guide tells the player exactly that.

export const VIEW = { w: 880, h: 720, waterY: 330, pierX: 238 };

export const PHASES = [
  { id: 'dawn', name: 'Dawn', sky: ['#2c3e63', '#e8836b', '#f7c873'], sun: 0.16, light: 0.75 },
  { id: 'morning', name: 'Morning', sky: ['#5aa7d6', '#a8d4ec', '#e8f4f8'], sun: 0.42, light: 1 },
  { id: 'noon', name: 'Midday', sky: ['#3f97d4', '#8fcbe8', '#dff2f2'], sun: 0.72, light: 1.05 },
  { id: 'dusk', name: 'Dusk', sky: ['#3a2f5e', '#c85a6e', '#f2a65e'], sun: 0.94, light: 0.7 },
];

export const SPOTS = [
  { id: 'shallows', name: 'Sunny Shallows', key: '1', x: 430, depth: 120, blurb: 'Warm, bright, full of perch' },
  { id: 'reeds', name: 'Reed Beds', key: '2', x: 610, depth: 190, blurb: 'Pike and carp hide here' },
  { id: 'deep', name: 'The Deep Hole', key: '3', x: 790, depth: 285, blurb: 'Dark water, old fish' },
];

// shape drives the fish-art painter; fight drives the reel battle.
export const SPECIES = [
  { id: 'perch', name: 'Sun Perch', rarity: 'Common', kg: [0.2, 0.9], value: 9, shape: 'perch',
    body: '#f2a541', belly: '#ffe3ae', fin: '#c96a1e', spots: ['shallows'], phases: ['dawn', 'morning', 'noon'],
    baits: ['worm', 'corn'], fight: { strength: 0.35, stamina: 26, dash: 0.3 }, blurb: 'A bright little pan fish.' },
  { id: 'carp', name: 'Moss Carp', rarity: 'Common', kg: [0.8, 3.4], value: 14, shape: 'carp',
    body: '#8a9a4b', belly: '#d8ddae', fin: '#5d6d33', spots: ['reeds', 'shallows'], phases: ['morning', 'noon', 'dusk'],
    baits: ['corn', 'dough'], fight: { strength: 0.55, stamina: 46, dash: 0.35 }, blurb: 'Slow, heavy, stubborn.' },
  { id: 'trout', name: 'Ember Trout', rarity: 'Uncommon', kg: [0.5, 2.2], value: 26, shape: 'trout',
    body: '#d96c4f', belly: '#f7d9b0', fin: '#a03d2a', spots: ['shallows', 'deep'], phases: ['dawn', 'dusk'],
    baits: ['worm', 'lure'], fight: { strength: 0.7, stamina: 44, dash: 0.75 }, blurb: 'Leaps like a struck match.' },
  { id: 'bass', name: 'Storm Bass', rarity: 'Uncommon', kg: [0.9, 3.8], value: 32, shape: 'bass',
    body: '#4f7d6b', belly: '#cfe0c8', fin: '#2e5245', spots: ['reeds', 'deep'], phases: ['morning', 'dusk'],
    baits: ['lure', 'worm'], fight: { strength: 0.85, stamina: 58, dash: 0.8 }, blurb: 'Hits the lure like thunder.' },
  { id: 'pike', name: 'Reed Pike', rarity: 'Rare', kg: [1.6, 5.5], value: 48, shape: 'pike',
    body: '#5d7a3a', belly: '#e3e6bc', fin: '#3c5224', spots: ['reeds'], phases: ['dawn', 'morning'],
    baits: ['lure'], fight: { strength: 1.0, stamina: 66, dash: 0.95 }, blurb: 'A green arrow with teeth.' },
  { id: 'catfish', name: 'Moon Catfish', rarity: 'Rare', kg: [2.2, 7.5], value: 55, shape: 'catfish',
    body: '#5a5f7d', belly: '#b9bdd4', fin: '#383c55', spots: ['deep'], phases: ['dusk', 'dawn'],
    baits: ['dough', 'worm'], fight: { strength: 1.05, stamina: 84, dash: 0.45 }, blurb: 'Whiskers, weight, patience.' },
  { id: 'eel', name: 'Glass Eel', rarity: 'Rare', kg: [0.4, 1.4], value: 62, shape: 'eel',
    body: '#9fd8d2', belly: '#e2f6f2', fin: '#5fa8a2', spots: ['deep', 'reeds'], phases: ['dusk'],
    baits: ['worm'], fight: { strength: 0.8, stamina: 52, dash: 1.0 }, blurb: 'You can almost see through it.' },
  { id: 'koi', name: 'Golden Koi', rarity: 'Legendary', kg: [1.2, 3.0], value: 180, shape: 'koi',
    body: '#f5b921', belly: '#fff0c0', fin: '#e08a10', spots: ['shallows', 'reeds', 'deep'], phases: ['dawn'],
    baits: ['corn', 'dough'], fight: { strength: 1.15, stamina: 78, dash: 0.9 }, blurb: 'One glimpse at dawn, if you are lucky.' },
];

export const RODS = [
  { id: 'twig', name: 'Willow Twig Rod', price: 0, cast: 0.82, tension: 1.0, desc: 'Bent, beloved, basic.' },
  { id: 'ash', name: 'Ashwood Rod', price: 90, cast: 1.0, tension: 1.25, desc: 'Longer casts, kinder line.' },
  { id: 'ember', name: 'Emberglass Rod', price: 240, cast: 1.18, tension: 1.55, desc: 'Casts to the far shore. Forgiving.' },
];

export const BAITS = [
  { id: 'worm', name: 'Worms', price: 0, desc: 'Perch, trout, eel love them.' },
  { id: 'corn', name: 'Sweet Corn', price: 35, desc: 'Carp and koi cannot resist.' },
  { id: 'dough', name: 'Moon Dough', price: 70, desc: 'Catfish and carp bait.' },
  { id: 'lure', name: 'Copper Lure', price: 120, desc: 'Bass and pike strike it hard.' },
];

export const DAY_CASTS = 14; // casts per day before the light goes
