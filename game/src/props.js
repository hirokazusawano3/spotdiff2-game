// props.js — every festival thing is painted here, once, in one hand.
// A painter takes (ctx, kind, x, y, s, tone, lit, flip): x/y is the prop's
// anchor in scene space, s its scale, tone an index into the palette lists,
// lit a 0..1 glow strength (lanterns breathe through it) and flip mirrors
// the drawing. Painters draw flat shapes with a few ink lines and let the
// lantern glow do the lighting; nothing here knows about panels or diffs.

import { NIGHT, LANTERN_TONES, CLOTH_TONES, MASK_TONES, SWEET_TONES } from './palette.js';

function glowOrb(ctx, x, y, r, colour, strength) {
  if (strength <= 0.01) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = strength;
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

function inkLine(ctx, x1, y1, x2, y2, w) {
  ctx.strokeStyle = 'rgba(30,22,40,0.55)';
  ctx.lineWidth = w;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

// A hanging paper lantern: cord, cap, ribbed oval body, band stripes and a
// tassel. The body colour comes from LANTERN_TONES; lit drives its halo.
function paintLantern(ctx, x, y, s, tone, lit) {
  const t = LANTERN_TONES[tone % LANTERN_TONES.length];
  glowOrb(ctx, x, y, 46 * s, t.glow, 0.25 + 0.75 * lit);
  ctx.strokeStyle = 'rgba(20,16,30,0.8)';
  ctx.lineWidth = 1.6 * s;
  ctx.beginPath();
  ctx.moveTo(x, y - 44 * s);
  ctx.lineTo(x, y - 26 * s);
  ctx.stroke();
  ctx.fillStyle = '#2a2135';
  ctx.fillRect(x - 7 * s, y - 27 * s, 14 * s, 6 * s);
  ctx.fillRect(x - 7 * s, y + 21 * s, 14 * s, 6 * s);
  const grad = ctx.createLinearGradient(x - 20 * s, y, x + 20 * s, y);
  grad.addColorStop(0, t.body);
  grad.addColorStop(0.5, '#fff3d6');
  grad.addColorStop(1, t.body);
  ctx.fillStyle = grad;
  ctx.globalAlpha = 0.55 + 0.45 * lit;
  ctx.beginPath();
  ctx.ellipse(x, y, 20 * s, 24 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = t.band;
  ctx.lineWidth = 2 * s;
  for (const f of [-0.55, 0, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x, y, 20 * s * Math.cos(f * 1.1), 24 * s, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = t.band;
  ctx.beginPath();
  ctx.moveTo(x, y + 27 * s);
  ctx.lineTo(x, y + 38 * s);
  ctx.stroke();
}

// A round globe lantern on a wooden stand, the kind that lines a path.
function paintGlobe(ctx, x, y, s, tone, lit) {
  const t = LANTERN_TONES[(tone + 2) % LANTERN_TONES.length];
  ctx.fillStyle = NIGHT.wood;
  ctx.fillRect(x - 2.5 * s, y - 6 * s, 5 * s, 30 * s);
  ctx.fillRect(x - 12 * s, y + 22 * s, 24 * s, 4 * s);
  glowOrb(ctx, x, y - 20 * s, 34 * s, t.glow, 0.25 + 0.75 * lit);
  ctx.fillStyle = t.body;
  ctx.globalAlpha = 0.6 + 0.4 * lit;
  ctx.beginPath();
  ctx.arc(x, y - 20 * s, 15 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = t.band;
  ctx.lineWidth = 1.6 * s;
  ctx.beginPath();
  ctx.arc(x, y - 20 * s, 15 * s, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 15 * s, y - 20 * s);
  ctx.lineTo(x + 15 * s, y - 20 * s);
  ctx.stroke();
}

// A food stall: posts, a striped roof, a noren curtain in a cloth tone and
// a counter with little dishes. The festival's biggest silhouette.
function paintStall(ctx, x, y, s, tone) {
  const cloth = CLOTH_TONES[tone % CLOTH_TONES.length];
  ctx.fillStyle = NIGHT.wood;
  ctx.fillRect(x - 58 * s, y - 78 * s, 6 * s, 78 * s);
  ctx.fillRect(x + 52 * s, y - 78 * s, 6 * s, 78 * s);
  ctx.fillStyle = '#5a4030';
  ctx.fillRect(x - 62 * s, y - 26 * s, 124 * s, 10 * s);
  ctx.fillStyle = cloth;
  ctx.fillRect(x - 56 * s, y - 74 * s, 112 * s, 30 * s);
  ctx.fillStyle = 'rgba(246,231,200,0.9)';
  for (let i = -2; i <= 2; i++) ctx.fillRect(x + i * 22 * s - 1.5 * s, y - 70 * s, 3 * s, 22 * s);
  ctx.fillStyle = NIGHT.paper;
  ctx.beginPath();
  ctx.moveTo(x - 68 * s, y - 78 * s);
  ctx.lineTo(x, y - 100 * s);
  ctx.lineTo(x + 68 * s, y - 78 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e2483d';
  ctx.beginPath();
  ctx.moveTo(x - 68 * s, y - 78 * s);
  ctx.lineTo(x, y - 100 * s);
  ctx.lineTo(x + 68 * s, y - 78 * s);
  ctx.lineTo(x + 56 * s, y - 78 * s);
  ctx.lineTo(x, y - 92 * s);
  ctx.lineTo(x - 56 * s, y - 78 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f6e7c8';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(x - 36 * s + i * 24 * s, y - 32 * s, 5 * s, 0, Math.PI * 2);
    ctx.fill();
  }
}

// A takoyaki grill counter: dark iron plate, rows of golden balls, a sign.
function paintGrill(ctx, x, y, s, tone) {
  ctx.fillStyle = NIGHT.wood;
  ctx.fillRect(x - 40 * s, y - 30 * s, 80 * s, 30 * s);
  ctx.fillStyle = '#241d2e';
  ctx.beginPath();
  ctx.ellipse(x, y - 32 * s, 42 * s, 10 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e9a13b';
  for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.arc(x - 30 * s + i * 15 * s, y - 35 * s + r * 6 * s, 5.4 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = SWEET_TONES[tone % SWEET_TONES.length];
  ctx.fillRect(x - 16 * s, y - 62 * s, 32 * s, 16 * s);
  inkLine(ctx, x, y - 46 * s, x, y - 30 * s, 2 * s);
}

// A goldfish-scooping bowl on a low table: glass ring, teal water, fish.
function paintBowl(ctx, x, y, s, tone) {
  ctx.fillStyle = NIGHT.wood;
  ctx.fillRect(x - 30 * s, y - 12 * s, 60 * s, 8 * s);
  ctx.fillRect(x - 24 * s, y - 4 * s, 5 * s, 12 * s);
  ctx.fillRect(x + 19 * s, y - 4 * s, 5 * s, 12 * s);
  ctx.fillStyle = NIGHT.water;
  ctx.beginPath();
  ctx.ellipse(x, y - 22 * s, 30 * s, 13 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(190,240,245,0.75)';
  ctx.lineWidth = 2 * s;
  ctx.stroke();
  const fish = ['#e2483d', '#e9a13b', '#f6e7c8'];
  for (let i = 0; i < 3; i++) {
    const fx = x + (i - 1) * 13 * s, fy = y - 22 * s + (i % 2) * 4 * s;
    ctx.fillStyle = fish[(tone + i) % 3];
    ctx.beginPath();
    ctx.ellipse(fx, fy, 5.5 * s, 2.8 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(fx + 5 * s, fy);
    ctx.lineTo(fx + 9 * s, fy - 3 * s);
    ctx.lineTo(fx + 9 * s, fy + 3 * s);
    ctx.closePath();
    ctx.fill();
  }
}

// A fox mask on a display pole, white or vermilion with painted markings.
function paintMask(ctx, x, y, s, tone) {
  const face = MASK_TONES[tone % MASK_TONES.length];
  ctx.fillStyle = NIGHT.wood;
  ctx.fillRect(x - 2 * s, y - 8 * s, 4 * s, 26 * s);
  ctx.fillStyle = face;
  ctx.beginPath();
  ctx.moveTo(x - 13 * s, y - 34 * s);
  ctx.lineTo(x - 6 * s, y - 46 * s);
  ctx.lineTo(x - 2 * s, y - 36 * s);
  ctx.lineTo(x + 2 * s, y - 36 * s);
  ctx.lineTo(x + 6 * s, y - 46 * s);
  ctx.lineTo(x + 13 * s, y - 34 * s);
  ctx.quadraticCurveTo(x + 12 * s, y - 12 * s, x, y - 8 * s);
  ctx.quadraticCurveTo(x - 12 * s, y - 12 * s, x - 13 * s, y - 34 * s);
  ctx.fill();
  ctx.fillStyle = '#2a2135';
  ctx.beginPath();
  ctx.ellipse(x - 6 * s, y - 26 * s, 2.6 * s, 1.6 * s, -0.4, 0, Math.PI * 2);
  ctx.ellipse(x + 6 * s, y - 26 * s, 2.6 * s, 1.6 * s, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e2483d';
  ctx.lineWidth = 1.6 * s;
  ctx.beginPath();
  ctx.moveTo(x - 3 * s, y - 16 * s);
  ctx.quadraticCurveTo(x, y - 13 * s, x + 3 * s, y - 16 * s);
  ctx.stroke();
}

// A small vermilion torii gate.
function paintTorii(ctx, x, y, s) {
  ctx.fillStyle = '#c23a30';
  ctx.fillRect(x - 34 * s, y - 66 * s, 6 * s, 66 * s);
  ctx.fillRect(x + 28 * s, y - 66 * s, 6 * s, 66 * s);
  ctx.fillRect(x - 44 * s, y - 74 * s, 88 * s, 8 * s);
  ctx.fillRect(x - 38 * s, y - 58 * s, 76 * s, 6 * s);
  ctx.fillRect(x - 3 * s, y - 74 * s, 6 * s, 20 * s);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(x - 44 * s, y - 68 * s, 88 * s, 2 * s);
}

// A stone lantern: stacked grey blocks with a warm window.
function paintStoneLantern(ctx, x, y, s, tone, lit) {
  const stone = '#8b93ad';
  glowOrb(ctx, x, y - 34 * s, 26 * s, 'rgba(255,190,90,0.5)', lit * 0.8);
  ctx.fillStyle = stone;
  ctx.fillRect(x - 10 * s, y - 6 * s, 20 * s, 6 * s);
  ctx.fillRect(x - 4 * s, y - 22 * s, 8 * s, 16 * s);
  ctx.fillRect(x - 11 * s, y - 40 * s, 22 * s, 18 * s);
  ctx.beginPath();
  ctx.moveTo(x - 15 * s, y - 40 * s);
  ctx.lineTo(x, y - 52 * s);
  ctx.lineTo(x + 15 * s, y - 40 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = lit > 0.4 ? '#ffd977' : '#4a4358';
  ctx.fillRect(x - 6 * s, y - 36 * s, 12 * s, 10 * s);
}

// A festival drum on its stand, vermilion body and a pale skin.
function paintDrum(ctx, x, y, s, tone) {
  ctx.strokeStyle = NIGHT.wood;
  ctx.lineWidth = 4 * s;
  ctx.beginPath();
  ctx.moveTo(x - 18 * s, y);
  ctx.lineTo(x + 14 * s, y - 26 * s);
  ctx.moveTo(x + 18 * s, y);
  ctx.lineTo(x - 14 * s, y - 26 * s);
  ctx.stroke();
  ctx.fillStyle = CLOTH_TONES[tone % CLOTH_TONES.length];
  ctx.beginPath();
  ctx.ellipse(x, y - 30 * s, 24 * s, 17 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f6e7c8';
  ctx.beginPath();
  ctx.ellipse(x, y - 33 * s, 20 * s, 13 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a2135';
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * 17 * s, y - 33 * s + Math.sin(a) * 10.5 * s, 1.7 * s, 0, Math.PI * 2);
    ctx.fill();
  }
}

// A wind chime: glass bell, clapper and a paper strip that carries a tone.
function paintChime(ctx, x, y, s, tone, lit) {
  glowOrb(ctx, x, y + 10 * s, 16 * s, 'rgba(160,230,230,0.4)', lit * 0.7);
  inkLine(ctx, x, y - 16 * s, x, y, 1.4 * s);
  ctx.fillStyle = 'rgba(170,225,235,0.85)';
  ctx.beginPath();
  ctx.arc(x, y + 4 * s, 8 * s, Math.PI, 0);
  ctx.lineTo(x + 8 * s, y + 8 * s);
  ctx.lineTo(x - 8 * s, y + 8 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = SWEET_TONES[tone % SWEET_TONES.length];
  ctx.fillRect(x - 5 * s, y + 12 * s, 10 * s, 20 * s);
  ctx.fillStyle = 'rgba(42,33,53,0.7)';
  ctx.fillRect(x - 1 * s, y + 16 * s, 2 * s, 12 * s);
}

// A fan seller's rack: three open folding fans in cloth tones.
function paintFans(ctx, x, y, s, tone) {
  ctx.fillStyle = NIGHT.wood;
  ctx.fillRect(x - 26 * s, y - 4 * s, 52 * s, 5 * s);
  for (let i = 0; i < 3; i++) {
    const fx = x - 17 * s + i * 17 * s, fy = y - 6 * s;
    ctx.fillStyle = CLOTH_TONES[(tone + i) % CLOTH_TONES.length];
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.arc(fx, fy, 15 * s, Math.PI * 1.15, Math.PI * 1.85);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(246,231,200,0.8)';
    ctx.lineWidth = 1.2 * s;
    for (const a of [1.3, 1.5, 1.7]) {
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx + Math.cos(a * Math.PI) * 15 * s, fy + Math.sin(a * Math.PI) * 15 * s);
      ctx.stroke();
    }
  }
}

// Candy apples on sticks, lined in a wooden box, glossy sweet tones.
function paintCandy(ctx, x, y, s, tone) {
  ctx.fillStyle = NIGHT.wood;
  ctx.fillRect(x - 30 * s, y - 14 * s, 60 * s, 14 * s);
  for (let i = 0; i < 4; i++) {
    const ax = x - 21 * s + i * 14 * s;
    inkLine(ctx, ax, y - 12 * s, ax, y - 22 * s, 2 * s);
    ctx.fillStyle = SWEET_TONES[(tone + i) % SWEET_TONES.length];
    ctx.beginPath();
    ctx.arc(ax, y - 30 * s, 8 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.arc(ax - 3 * s, y - 33 * s, 2.4 * s, 0, Math.PI * 2);
    ctx.fill();
  }
}

// A tall nobori banner on a bamboo pole, cloth tone with a paper roundel.
function paintBanner(ctx, x, y, s, tone) {
  ctx.fillStyle = '#6b5136';
  ctx.fillRect(x - 1.5 * s, y - 96 * s, 3 * s, 96 * s);
  const cloth = CLOTH_TONES[tone % CLOTH_TONES.length];
  ctx.fillStyle = cloth;
  ctx.fillRect(x + 2 * s, y - 94 * s, 22 * s, 62 * s);
  ctx.fillStyle = NIGHT.paper;
  ctx.beginPath();
  ctx.arc(x + 13 * s, y - 76 * s, 7 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = cloth;
  ctx.beginPath();
  ctx.arc(x + 13 * s, y - 76 * s, 3.4 * s, 0, Math.PI * 2);
  ctx.fill();
}

// An open paper umbrella resting on a stand.
function paintUmbrella(ctx, x, y, s, tone) {
  const cloth = CLOTH_TONES[(tone + 1) % CLOTH_TONES.length];
  inkLine(ctx, x, y - 34 * s, x, y + 2 * s, 2.4 * s);
  ctx.fillStyle = cloth;
  ctx.beginPath();
  ctx.moveTo(x - 30 * s, y - 26 * s);
  ctx.quadraticCurveTo(x, y - 52 * s, x + 30 * s, y - 26 * s);
  ctx.quadraticCurveTo(x + 15 * s, y - 31 * s, x, y - 26 * s);
  ctx.quadraticCurveTo(x - 15 * s, y - 31 * s, x - 30 * s, y - 26 * s);
  ctx.fill();
  ctx.strokeStyle = 'rgba(246,231,200,0.65)';
  ctx.lineWidth = 1.2 * s;
  for (const f of [-0.6, -0.3, 0, 0.3, 0.6]) {
    ctx.beginPath();
    ctx.moveTo(x, y - 44 * s);
    ctx.lineTo(x + f * 44 * s, y - 27 * s);
    ctx.stroke();
  }
}

// Dango skewers in a cup: three pastel dumplings on each stick.
function paintDango(ctx, x, y, s, tone) {
  ctx.fillStyle = '#3f6d8e';
  ctx.beginPath();
  ctx.moveTo(x - 12 * s, y - 16 * s);
  ctx.lineTo(x + 12 * s, y - 16 * s);
  ctx.lineTo(x + 8 * s, y);
  ctx.lineTo(x - 8 * s, y);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 3; i++) {
    const dx = x - 9 * s + i * 9 * s;
    inkLine(ctx, dx, y - 14 * s, dx, y - 40 * s, 1.6 * s);
    for (let j = 0; j < 3; j++) {
      ctx.fillStyle = SWEET_TONES[(tone + i + j) % SWEET_TONES.length];
      ctx.beginPath();
      ctx.arc(dx, y - 22 * s - j * 8 * s, 4.6 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// A firework burst: rays from a centre, drawn at a given bloom 0..1 so a
// breathing difference can open and close it. Colour cycles by tone.
function paintFirework(ctx, x, y, s, tone, bloom) {
  if (bloom <= 0.02) return;
  const colours = ['#ffd977', '#ff8a5c', '#9fe8e0', '#f2a7c3', '#cfd8ff'];
  const c = colours[tone % colours.length];
  ctx.save();
  ctx.globalAlpha = Math.min(1, bloom * 1.2);
  ctx.strokeStyle = c;
  ctx.lineWidth = 2 * s;
  const rays = 12;
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * Math.PI * 2 + tone;
    const r0 = 6 * s * bloom, r1 = 30 * s * bloom;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0);
    ctx.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1);
    ctx.stroke();
    ctx.fillStyle = '#fff3d6';
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * r1, y + Math.sin(a) * r1, 1.8 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export const PROP_PAINTS = {
  lantern: (ctx, x, y, s, tone, lit) => paintLantern(ctx, x, y - 10 * s, s, tone, lit),
  globe: (ctx, x, y, s, tone, lit) => paintGlobe(ctx, x, y - 24 * s, s, tone, lit),
  stall: (ctx, x, y, s, tone) => paintStall(ctx, x, y, s, tone),
  grill: (ctx, x, y, s, tone) => paintGrill(ctx, x, y, s, tone),
  bowl: (ctx, x, y, s, tone) => paintBowl(ctx, x, y, s, tone),
  mask: (ctx, x, y, s, tone) => paintMask(ctx, x, y, s, tone),
  torii: (ctx, x, y, s) => paintTorii(ctx, x, y, s),
  stone: (ctx, x, y, s, tone, lit) => paintStoneLantern(ctx, x, y, s, tone, lit),
  drum: (ctx, x, y, s, tone) => paintDrum(ctx, x, y, s, tone),
  chime: (ctx, x, y, s, tone, lit) => paintChime(ctx, x, y - 30 * s, s, tone, lit),
  fans: (ctx, x, y, s, tone) => paintFans(ctx, x, y, s, tone),
  candy: (ctx, x, y, s, tone) => paintCandy(ctx, x, y, s, tone),
  banner: (ctx, x, y, s, tone) => paintBanner(ctx, x, y, s, tone),
  umbrella: (ctx, x, y, s, tone) => paintUmbrella(ctx, x, y, s, tone),
  dango: (ctx, x, y, s, tone) => paintDango(ctx, x, y, s, tone),
};

// Anchor radius (scene units) a click may land within to claim each kind,
// and the vertical centre offset of its visual mass from the anchor point.
export const PROP_HIT = {
  lantern: { r: 30, cy: -10 },
  globe: { r: 26, cy: -44 },
  stall: { r: 62, cy: -50 },
  grill: { r: 40, cy: -30 },
  bowl: { r: 34, cy: -20 },
  mask: { r: 24, cy: -26 },
  torii: { r: 46, cy: -40 },
  stone: { r: 26, cy: -26 },
  drum: { r: 32, cy: -28 },
  chime: { r: 20, cy: -22 },
  fans: { r: 30, cy: -16 },
  candy: { r: 32, cy: -20 },
  banner: { r: 26, cy: -60 },
  umbrella: { r: 34, cy: -30 },
  dango: { r: 24, cy: -22 },
};

export function paintProp(ctx, item, lit) {
  const paint = PROP_PAINTS[item.kind];
  if (!paint) return;
  ctx.save();
  if (item.flip) {
    ctx.translate(item.x * 2, 0);
    ctx.scale(-1, 1);
  }
  paint(ctx, item.x, item.y, item.s * (item.scaleMul || 1), item.tone, lit);
  ctx.restore();
}

export function paintFireworkAt(ctx, x, y, s, tone, bloom) {
  paintFirework(ctx, x, y, s, tone, bloom);
}
