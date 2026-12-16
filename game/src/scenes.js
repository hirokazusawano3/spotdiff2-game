// scenes.js — the festival itself: eight locales, three visits each, laid
// out by seeded builders so a scene is data, not pixels. A scene is a list
// of placed props plus thirteen differences; five of the thirteen breathe
// (they surface and sink on their own cycle), eight sit still. Nothing in
// here touches the DOM, so a Node script can count the whole festival and
// the ledger can quote the totals without fear of lying.

import { makeRng, seedFromText } from './rng.js';
import { PROP_HIT } from './props.js';
import { NIGHT_PHASES } from './palette.js';

export const SCENE_W = 600;
export const SCENE_H = 450;
export const DIFFS_PER_SCENE = 13;
export const BREATHING_PER_SCENE = 5;

const LIT_KINDS = ['lantern', 'globe', 'stone'];
const HANG_KINDS = ['lantern', 'chime'];

export const LOCALES = [
  { id: 'avenue', name: 'Lantern Avenue', backdrop: 'street', pool: ['lantern', 'lantern', 'globe', 'banner', 'stall', 'chime', 'umbrella', 'globe'] },
  { id: 'goldfish', name: 'Kingyo Pools', backdrop: 'river', pool: ['bowl', 'bowl', 'globe', 'stone', 'fans', 'chime', 'lantern'] },
  { id: 'shrine', name: 'Shrine Steps', backdrop: 'shrine', pool: ['torii', 'stone', 'lantern', 'banner', 'drum', 'globe', 'stone'] },
  { id: 'sweets', name: 'Sweet Stalls', backdrop: 'market', pool: ['candy', 'dango', 'grill', 'stall', 'fans', 'globe', 'candy'] },
  { id: 'masks', name: 'Mask Row', backdrop: 'market', pool: ['mask', 'mask', 'fans', 'stall', 'lantern', 'dango', 'globe'] },
  { id: 'river', name: 'Moon River', backdrop: 'river', pool: ['globe', 'stone', 'umbrella', 'bowl', 'banner', 'lantern', 'stone'] },
  { id: 'drums', name: 'Taiko Green', backdrop: 'shrine', pool: ['drum', 'drum', 'banner', 'lantern', 'torii', 'mask', 'globe'] },
  { id: 'fireworks', name: 'Hanabi Hill', backdrop: 'hill', pool: ['lantern', 'globe', 'umbrella', 'stall', 'chime', 'globe', 'lantern'] },
];

// Seven nights hold the twenty-four scenes: the first and last nights of
// the festival run long, the middle nights run three scenes each.
export const NIGHT_SIZES = [4, 3, 3, 4, 3, 3, 4];
export const NIGHT_NAMES = ['Opening Night', 'Night of Pools', 'Night of Bells', 'Midsummer Night', 'Night of Masks', 'Night of Rivers', 'Closing Night'];

function placeItems(rng, locale) {
  const items = [];
  const wanted = rng.int(26, 32);
  let guard = 0;
  while (items.length < wanted && guard < 400) {
    guard++;
    const kind = rng.pick(locale.pool);
    let x, y, s;
    if (HANG_KINDS.includes(kind)) {
      x = rng.range(45, 555);
      y = rng.range(150, 215);
      s = rng.range(0.8, 1.05);
    } else if (rng.chance(0.45)) {
      x = rng.range(50, 550);
      y = rng.range(298, 330);
      s = rng.range(0.68, 0.86);
    } else {
      x = rng.range(55, 545);
      y = rng.range(372, 406);
      s = rng.range(0.92, 1.14);
    }
    if (kind === 'stall' || kind === 'torii') {
      s *= 0.92;
      x = Math.min(520, Math.max(80, x));
    }
    const tooClose = items.some((it) => Math.hypot(it.x - x, (it.y - y) * 1.4) < 36);
    if (tooClose) continue;
    items.push({ kind, x, y, s, tone: rng.int(0, 5), flip: rng.chance(0.5), breathItem: false });
  }
  items.sort((a, b) => a.y - b.y);
  return items;
}

function anchorOf(item) {
  const hit = PROP_HIT[item.kind] || { r: 26, cy: -20 };
  return { x: item.x, y: item.y + hit.cy * item.s, r: hit.r * item.s };
}

function buildDiffs(rng, items) {
  const diffs = [];
  const order = rng.shuffle(items.map((_, i) => i));
  const staticKinds = ['missing', 'recolor', 'resize', 'flip', 'missing', 'recolor', 'extra', 'resize'];
  let cursor = 0;
  const takeItem = (filter) => {
    while (cursor < order.length) {
      const idx = order[cursor++];
      if (!filter || filter(items[idx])) return idx;
    }
    return -1;
  };
  for (const kind of staticKinds) {
    if (kind === 'extra') {
      const kindPool = ['globe', 'mask', 'candy', 'fans', 'dango', 'chime'];
      const kindName = rng.pick(kindPool);
      const item = {
        kind: kindName,
        x: rng.range(60, 540),
        y: HANG_KINDS.includes(kindName) ? rng.range(150, 210) : rng.range(300, 400),
        s: rng.range(0.8, 1.05),
        tone: rng.int(0, 5),
        flip: false,
        breathItem: false,
      };
      const a = anchorOf(item);
      diffs.push({ kind, x: a.x, y: a.y, r: a.r, item: -1, extraItem: item, breath: null });
      continue;
    }
    const idx = takeItem(null);
    if (idx < 0) continue;
    const a = anchorOf(items[idx]);
    diffs.push({
      kind,
      x: a.x, y: a.y, r: a.r,
      item: idx,
      altTone: (items[idx].tone + rng.int(1, 4)) % 6,
      altScale: rng.chance(0.5) ? 1.35 : 0.68,
      breath: null,
    });
  }
  // Breathing differences: two flares and one state-flip on lit props, and
  // two apparitions (a firework, a firefly cluster) that own no prop.
  const breath = () => ({ period: rng.range(7.5, 12), phase: rng.range(0, 9), duty: 0.34 });
  const litIdx = items.map((it, i) => (LIT_KINDS.includes(it.kind) ? i : -1)).filter((i) => i >= 0);
  const litOrder = rng.shuffle(litIdx);
  const breathKinds = ['flare', 'flare', 'state'];
  for (let i = 0; i < breathKinds.length; i++) {
    const idx = litOrder[i % Math.max(1, litOrder.length)];
    if (idx === undefined) break;
    items[idx].breathItem = true;
    const a = anchorOf(items[idx]);
    diffs.push({ kind: breathKinds[i], x: a.x, y: a.y, r: Math.max(a.r, 30), item: idx, breath: breath() });
  }
  for (const appearKind of ['firework', 'fireflies']) {
    const inSky = appearKind === 'firework';
    diffs.push({
      kind: 'appear',
      appearKind,
      x: rng.range(70, 530),
      y: inSky ? rng.range(52, 120) : rng.range(240, 330),
      r: inSky ? 40 : 34,
      item: -1,
      tone: rng.int(0, 4),
      breath: breath(),
    });
  }
  return diffs.slice(0, DIFFS_PER_SCENE);
}

function buildScene(locale, variant) {
  const seed = seedFromText(`tsukimatsuri/${locale.id}/${variant}`);
  const rng = makeRng(seed);
  const items = placeItems(rng, locale);
  const diffs = buildDiffs(rng, items);
  const stars = [];
  for (let i = 0; i < 46; i++) stars.push({ x: rng.range(4, 596), y: rng.range(4, 150), r: rng.range(0.6, 1.7), tw: rng.range(0, 6.28) });
  const ambientFireworks = [];
  for (let i = 0; i < 3; i++) ambientFireworks.push({ x: rng.range(70, 530), y: rng.range(45, 115), s: rng.range(0.8, 1.3), tone: rng.int(0, 4), offset: rng.range(0, 26) });
  return {
    id: `${locale.id}-${variant}`,
    name: `${locale.name} · ${NIGHT_PHASES[variant].name}`,
    locale: locale.id,
    backdrop: locale.backdrop,
    phase: variant,
    seed,
    items,
    diffs,
    stars,
    ambientFireworks,
    moonX: rng.range(430, 540),
    moonY: rng.range(48, 84),
  };
}

export function buildAllScenes() {
  const scenes = [];
  for (const locale of LOCALES) for (let v = 0; v < 3; v++) scenes.push(buildScene(locale, v));
  // Deal the scenes across the seven nights in a fixed festive order.
  const order = [0, 5, 12, 18, 3, 9, 15, 21, 6, 13, 1, 8, 19, 23, 4, 10, 16, 2, 7, 14, 20, 11, 17, 22];
  const nights = [];
  let at = 0;
  NIGHT_SIZES.forEach((size, n) => {
    const group = [];
    for (let i = 0; i < size; i++) {
      const scene = scenes[order[at++]];
      scene.night = n + 1;
      group.push(scene);
    }
    nights.push(group);
  });
  const totals = {
    scenes: scenes.length,
    differences: scenes.reduce((sum, s) => sum + s.diffs.length, 0),
    breathing: scenes.reduce((sum, s) => sum + s.diffs.filter((d) => d.breath).length, 0),
    props: scenes.reduce((sum, s) => sum + s.items.length + s.diffs.filter((d) => d.extraItem).length, 0),
    nights: nights.length,
  };
  return { scenes, nights, totals };
}

// The breathing envelope: 0 while a difference sleeps, rising to 1 while it
// surfaces. A smooth sine hump over the duty slice of each cycle.
export function breathEnvelope(diff, t) {
  if (!diff.breath) return 1;
  const { period, phase, duty } = diff.breath;
  const p = ((t + phase) % period) / period;
  if (p >= duty) return 0;
  return Math.pow(Math.sin((p / duty) * Math.PI), 0.7);
}

export function breathSurfaced(diff, t) {
  return breathEnvelope(diff, t) > 0.45;
}
