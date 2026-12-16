// palette.js — the whole festival shares one night. Every painter reads
// its colours from here so both panels, the map and the ledger all sit in
// the same indigo dusk: deep blue-violet sky, warm lantern amber, vermilion
// festival red, moonlit gold and one cool teal for water and glass.

export const NIGHT = {
  skyTop: '#131a3e',
  skyLow: '#2c2150',
  skyGlow: '#4a3066',
  moon: '#f7ead0',
  moonShade: '#e8d3a8',
  star: '#cfd8ff',
  roofFar: '#1b2247',
  roofNear: '#232c58',
  ground: '#1d2447',
  groundLine: '#39406e',
  water: '#1a2c55',
  waterShine: '#7fd4d8',
  wood: '#4a3226',
  woodDark: '#33221676',
  paper: '#f6e7c8',
  ink: '#2a2135',
};

export const LANTERN_TONES = [
  { body: '#ffb84d', band: '#e2483d', glow: 'rgba(255,166,66,0.55)' },
  { body: '#ffd977', band: '#c96a1e', glow: 'rgba(255,205,102,0.5)' },
  { body: '#ff8a5c', band: '#8e2f4f', glow: 'rgba(255,138,92,0.5)' },
  { body: '#f6e7c8', band: '#3f6d8e', glow: 'rgba(246,231,200,0.42)' },
  { body: '#9fe8e0', band: '#1f6f6a', glow: 'rgba(127,212,216,0.45)' },
  { body: '#f2a7c3', band: '#7a2d5a', glow: 'rgba(242,167,195,0.45)' },
];

export const CLOTH_TONES = ['#e2483d', '#2e6f8e', '#e9a13b', '#5d8a4a', '#7a4a8e', '#d96f32'];
export const MASK_TONES = ['#f6e7c8', '#e2483d', '#2a2135', '#e9a13b'];
export const SWEET_TONES = ['#e2483d', '#f2a7c3', '#9fe8e0', '#ffd977', '#b48ce8'];

// Each of the three visits to a locale leans the light a little further:
// early evening keeps some plum in the sky, deep night is all indigo, and
// the small hours before dawn cool everything toward teal.
export const NIGHT_PHASES = [
  { name: 'Duskfall', skyTop: '#1d1f4b', skyLow: '#472a5e', ground: '#222650' },
  { name: 'Deep Night', skyTop: '#101736', skyLow: '#2c2150', ground: '#1d2447' },
  { name: 'Small Hours', skyTop: '#0e2438', skyLow: '#1d3a55', ground: '#182a44' },
];
