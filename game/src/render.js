// render.js — everything the player sees. Panels are baked once per scene
// onto offscreen canvases (backdrop and still props, with the right-hand
// picture's quiet differences applied), then each frame composites the
// baked panels with what must stay alive: breathing props, apparitions,
// fireflies, decoy shimmers, markers and the moonbeam. Screens — title,
// play, the seven-night map, the ledger, the rules — all draw on the one
// 1280x800 canvas in the same indigo-and-lantern hand.

import { NIGHT, NIGHT_PHASES } from './palette.js';
import { paintProp, paintFireworkAt, PROP_HIT } from './props.js';
import { SCENE_W, SCENE_H, breathEnvelope } from './scenes.js';
import { makeRng } from './rng.js';
import { remaining, SCENE_TIME, HINT_COST } from './engine.js';

export const VIEW_W = 1280;
export const VIEW_H = 800;
const PANEL_Y = 118;
const PANEL_X = [24, 656];

const DISPLAY = 'Georgia, "Times New Roman", serif';
const BODY = 'Verdana, Geneva, sans-serif';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const bases = new Map();
  let regions = [];

  function button(x, y, w, h, label, action, opts = {}) {
    ctx.save();
    ctx.fillStyle = opts.fill || 'rgba(38,32,74,0.92)';
    ctx.strokeStyle = opts.edge || '#c9a24d';
    ctx.lineWidth = 1.6;
    roundRect(ctx, x, y, w, h, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = opts.ink || '#f6e7c8';
    ctx.font = `${opts.size || 17}px ${BODY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + w / 2, y + h / 2 + 1);
    ctx.restore();
    regions.push({ x, y, w, h, action });
  }

  function hit(x, y) {
    for (let i = regions.length - 1; i >= 0; i--) {
      const r = regions[i];
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r;
    }
    return null;
  }

  // ---- panel baking ----------------------------------------------------

  function backdrop(g, scene) {
    const phase = NIGHT_PHASES[scene.phase];
    const grad = g.createLinearGradient(0, 0, 0, SCENE_H);
    grad.addColorStop(0, phase.skyTop);
    grad.addColorStop(0.62, phase.skyLow);
    grad.addColorStop(0.63, phase.ground);
    grad.addColorStop(1, phase.ground);
    g.fillStyle = grad;
    g.fillRect(0, 0, SCENE_W, SCENE_H);
    for (const st of scene.stars) {
      g.fillStyle = 'rgba(207,216,255,0.8)';
      g.beginPath();
      g.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      g.fill();
    }
    // The moon, with its halo — the festival's one steady light.
    const halo = g.createRadialGradient(scene.moonX, scene.moonY, 4, scene.moonX, scene.moonY, 74);
    halo.addColorStop(0, 'rgba(247,234,208,0.5)');
    halo.addColorStop(1, 'rgba(247,234,208,0)');
    g.fillStyle = halo;
    g.fillRect(scene.moonX - 74, scene.moonY - 74, 148, 148);
    g.fillStyle = NIGHT.moon;
    g.beginPath();
    g.arc(scene.moonX, scene.moonY, 27, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = NIGHT.moonShade;
    g.beginPath();
    g.arc(scene.moonX - 9, scene.moonY - 6, 5, 0, Math.PI * 2);
    g.arc(scene.moonX + 8, scene.moonY + 10, 3.6, 0, Math.PI * 2);
    g.fill();
    // Rooftop silhouettes along the horizon, then the ground dressing.
    g.fillStyle = NIGHT.roofFar;
    for (let x = -10; x < SCENE_W; x += 74) {
      g.beginPath();
      g.moveTo(x, 284);
      g.lineTo(x + 37, 258);
      g.lineTo(x + 74, 284);
      g.closePath();
      g.fill();
    }
    g.fillStyle = NIGHT.roofNear;
    g.fillRect(0, 282, SCENE_W, 8);
    // A festoon of small bulbs sagging along the roofline, lit warm.
    for (let i = 0; i <= 16; i++) {
      const fx = i * (SCENE_W / 16);
      const fy = 288 + Math.sin((i / 16) * Math.PI * 4) * 5 + 6;
      const bulb = g.createRadialGradient(fx, fy, 0, fx, fy, 9);
      bulb.addColorStop(0, 'rgba(255,205,102,0.85)');
      bulb.addColorStop(1, 'rgba(255,205,102,0)');
      g.fillStyle = bulb;
      g.fillRect(fx - 9, fy - 9, 18, 18);
      g.fillStyle = '#ffd977';
      g.beginPath();
      g.arc(fx, fy, 1.9, 0, Math.PI * 2);
      g.fill();
    }
    if (scene.backdrop === 'river') {
      g.fillStyle = NIGHT.water;
      g.fillRect(0, 356, SCENE_W, 94);
      g.strokeStyle = 'rgba(127,212,216,0.35)';
      g.lineWidth = 1.4;
      for (let i = 0; i < 7; i++) {
        const y = 368 + i * 12;
        g.beginPath();
        g.moveTo(14 + (i % 3) * 30, y);
        g.lineTo(120 + (i % 3) * 30, y);
        g.moveTo(330 + (i % 4) * 26, y);
        g.lineTo(430 + (i % 4) * 26, y);
        g.stroke();
      }
    } else if (scene.backdrop === 'shrine') {
      g.fillStyle = '#2a3054';
      for (let i = 0; i < 4; i++) g.fillRect(30 + i * 8, 300 + i * 34, SCENE_W - 60 - i * 16, 10);
    } else {
      g.strokeStyle = 'rgba(57,64,110,0.6)';
      g.lineWidth = 1.2;
      for (let i = 0; i < 5; i++) {
        g.beginPath();
        g.moveTo(0, 330 + i * 26);
        g.lineTo(SCENE_W, 322 + i * 26);
        g.stroke();
      }
    }
    // A wire across the top of the street, where hanging props belong.
    g.strokeStyle = 'rgba(16,12,26,0.85)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(0, 128);
    g.quadraticCurveTo(SCENE_W / 2, 152, SCENE_W, 124);
    g.stroke();
  }

  function diffForItem(scene, idx) {
    return scene.diffs.find((d) => d.item === idx) || null;
  }

  function bakePanel(scene, side) {
    const key = `${scene.id}:${side}`;
    if (bases.has(key)) return bases.get(key);
    const c = document.createElement('canvas');
    c.width = SCENE_W;
    c.height = SCENE_H;
    const g = c.getContext('2d');
    backdrop(g, scene);
    for (const item of scene.items) {
      if (item.breathItem) continue;
      const diff = diffForItem(scene, scene.items.indexOf(item));
      if (side === 'B' && diff && !diff.breath) {
        if (diff.kind === 'missing') continue;
        const shown = { ...item };
        if (diff.kind === 'recolor') shown.tone = diff.altTone;
        if (diff.kind === 'resize') shown.scaleMul = diff.altScale;
        if (diff.kind === 'flip') shown.flip = !item.flip;
        paintProp(g, shown, 0.85);
      } else {
        paintProp(g, item, 0.85);
      }
    }
    if (side === 'B') {
      for (const diff of scene.diffs) if (diff.extraItem) paintProp(g, diff.extraItem, 0.85);
    }
    bases.set(key, c);
    return c;
  }

  // ---- live layer --------------------------------------------------------

  function liveItemLit(diff, env, found) {
    const e = found ? 1 : env;
    if (!diff) return 0.85;
    if (diff.kind === 'flare') return 0.55 + 0.5 * e;
    if (diff.kind === 'state') return e > 0.45 ? 0.06 : 0.92;
    return 0.85;
  }

  function drawPanel(game, scene, side, ox, t) {
    const play = game.play;
    ctx.drawImage(bakePanel(scene, side), ox, PANEL_Y);
    ctx.save();
    ctx.beginPath();
    ctx.rect(ox, PANEL_Y, SCENE_W, SCENE_H);
    ctx.clip();
    const local = (x, y) => [ox + x, PANEL_Y + y];
    // Ambient fireworks bloom slowly over both pictures alike.
    for (const fw of scene.ambientFireworks) {
      const bloom = 0.35 + 0.3 * Math.sin(t * 0.23 + fw.offset);
      const [fx, fy] = local(fw.x, fw.y);
      paintFireworkAt(ctx, fx, fy, fw.s, fw.tone, Math.max(0, bloom));
    }
    // Breathing props are drawn live: steady on the left, cycling right.
    scene.items.forEach((item, idx) => {
      if (!item.breathItem) return;
      const diff = diffForItem(scene, idx);
      let lit = 0.85;
      if (side === 'B' && diff && diff.breath) {
        const found = play && play.found.has(scene.diffs.indexOf(diff));
        lit = liveItemLit(diff, breathEnvelope(diff, t), found);
      } else if (diff && diff.kind === 'state') {
        lit = 0.92;
      } else if (diff && diff.kind === 'flare') {
        lit = 0.55;
      }
      ctx.save();
      ctx.translate(ox, PANEL_Y);
      paintProp(ctx, item, lit);
      ctx.restore();
    });
    // Apparitions live only on the right, and only while they surface.
    if (side === 'B') {
      scene.diffs.forEach((diff, i) => {
        if (diff.kind !== 'appear') return;
        const found = play && play.found.has(i);
        const env = found ? 1 : breathEnvelope(diff, t);
        if (env <= 0.02) return;
        const [ax, ay] = local(diff.x, diff.y);
        if (diff.appearKind === 'firework') {
          paintFireworkAt(ctx, ax, ay, 1.05, diff.tone, env);
        } else {
          for (let k = 0; k < 6; k++) {
            const a = k * 1.7 + diff.tone;
            const fx = ax + Math.cos(a) * 16, fy = ay + Math.sin(a * 1.3) * 11;
            const r = 16 * env;
            const gr = ctx.createRadialGradient(fx, fy, 0, fx, fy, r);
            gr.addColorStop(0, 'rgba(255,230,150,0.85)');
            gr.addColorStop(1, 'rgba(255,230,150,0)');
            ctx.fillStyle = gr;
            ctx.fillRect(fx - r, fy - r, r * 2, r * 2);
            ctx.fillStyle = '#ffe9a8';
            ctx.beginPath();
            ctx.arc(fx, fy, 1.8, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      });
    }
    // Drifting fireflies and decoy shimmers — identical on both pictures.
    const flyRng = makeRng(scene.seed ^ 0x9e37);
    for (let k = 0; k < 7; k++) {
      const bx = flyRng.range(30, 570), by = flyRng.range(180, 400);
      const fx = bx + Math.sin(t * 0.5 + k * 2.1) * 16;
      const fy = by + Math.cos(t * 0.37 + k * 1.3) * 10;
      const [px, py] = local(fx, fy);
      ctx.fillStyle = 'rgba(255,233,168,0.75)';
      ctx.beginPath();
      ctx.arc(px, py, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    if (play) {
      for (const s of play.shimmers) {
        const age = (t - s.born) / 1.3;
        if (age < 0 || age > 1) continue;
        const [px, py] = local(s.x, s.y);
        ctx.strokeStyle = `rgba(255,215,130,${0.65 * (1 - age)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px, py, 6 + age * 22, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (play.hint) {
        const diff = scene.diffs[play.hint.diff];
        const [hx, hy] = local(diff.x, diff.y);
        const pulse = 0.6 + 0.4 * Math.sin(t * 9);
        const beam = ctx.createLinearGradient(0, PANEL_Y, 0, hy);
        beam.addColorStop(0, 'rgba(190,232,255,0)');
        beam.addColorStop(1, `rgba(190,232,255,${0.3 * pulse})`);
        ctx.fillStyle = beam;
        ctx.fillRect(hx - 20, PANEL_Y, 40, hy - PANEL_Y);
        ctx.strokeStyle = `rgba(190,232,255,${0.55 + 0.45 * pulse})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(hx, hy, diff.r * (0.8 + 0.12 * Math.sin(t * 9)), 0, Math.PI * 2);
        ctx.stroke();
      }
      // Markers: gold for a find in the open, silver for one from memory.
      play.found.forEach((mark, i) => {
        const diff = scene.diffs[i];
        const [mx, my] = local(diff.x, diff.y);
        const ring = mark === 'silver' ? '#dfe8ff' : '#ffd977';
        ctx.strokeStyle = ring;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(mx, my, diff.r * 0.72, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(20,16,34,0.65)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(mx, my, diff.r * 0.72 + 3.4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = ring;
        ctx.beginPath();
        ctx.arc(mx, my - diff.r * 0.72, 3, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    ctx.restore();
    // The gilded frame every picture hangs in.
    ctx.strokeStyle = '#c9a24d';
    ctx.lineWidth = 3;
    ctx.strokeRect(ox, PANEL_Y, SCENE_W, SCENE_H);
    ctx.strokeStyle = 'rgba(201,162,77,0.35)';
    ctx.lineWidth = 8;
    ctx.strokeRect(ox - 5, PANEL_Y - 5, SCENE_W + 10, SCENE_H + 10);
  }

  return { ctx, button, hit, drawPanel, PANEL_X, PANEL_Y, regions: () => regions, resetRegions: () => { regions = []; } };
}

export function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

export { DISPLAY, BODY, PANEL_X, PANEL_Y };
