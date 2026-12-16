// screens.js — the five faces of the game: the title under its moon, the
// hunt itself with its counter and clock, the seven-night festival map,
// the ledger that proves the festival's size and the player's record, and
// the rules. Each draws through the renderer's button registry so input
// stays a simple action lookup.

import { NIGHT } from './palette.js';
import { paintProp } from './props.js';
import { remaining, SCENE_TIME, HINT_COST, GOLD_POINTS, SILVER_POINTS, MISS_PENALTY } from './engine.js';
import { DISPLAY, BODY, roundRect } from './render.js';

function skyline(ctx, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, 800);
  grad.addColorStop(0, '#101736');
  grad.addColorStop(0.7, '#241d4e');
  grad.addColorStop(1, '#1d2447');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = 'rgba(207,216,255,0.75)';
  for (let i = 0; i < 70; i++) {
    const x = (i * 173) % 1280, y = (i * 97) % 380;
    ctx.globalAlpha = 0.35 + 0.3 * Math.sin(t * 0.8 + i);
    ctx.beginPath();
    ctx.arc(x, y, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = NIGHT.roofFar;
  for (let x = -10; x < 1280; x += 92) {
    ctx.beginPath();
    ctx.moveTo(x, 800);
    ctx.lineTo(x, 716);
    ctx.lineTo(x + 46, 688);
    ctx.lineTo(x + 92, 716);
    ctx.lineTo(x + 92, 800);
    ctx.closePath();
    ctx.fill();
  }
}

function heading(ctx, text, sub) {
  ctx.fillStyle = '#ffd977';
  ctx.font = `44px ${DISPLAY}`;
  ctx.textAlign = 'center';
  ctx.fillText(text, 640, 74);
  if (sub) {
    ctx.fillStyle = '#cfd8ff';
    ctx.font = `17px ${BODY}`;
    ctx.fillText(sub, 640, 106);
  }
}

function star(ctx, x, y, r, filled) {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  if (filled) {
    ctx.fillStyle = '#ffd977';
    ctx.fill();
  } else {
    ctx.strokeStyle = 'rgba(255,217,119,0.5)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  ctx.restore();
}

export function drawTitle(r, game, t) {
  const { ctx, button } = r;
  skyline(ctx, t);
  // The great moon, and a wire of lanterns swaying beneath it.
  const halo = ctx.createRadialGradient(640, 196, 10, 640, 196, 190);
  halo.addColorStop(0, 'rgba(247,234,208,0.4)');
  halo.addColorStop(1, 'rgba(247,234,208,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(450, 6, 380, 380);
  ctx.fillStyle = NIGHT.moon;
  ctx.beginPath();
  ctx.arc(640, 196, 88, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(216,190,145,0.55)';
  ctx.beginPath();
  ctx.arc(606, 168, 10, 0, Math.PI * 2);
  ctx.arc(668, 232, 8, 0, Math.PI * 2);
  ctx.arc(646, 148, 6, 0, Math.PI * 2);
  ctx.arc(596, 214, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(16,12,26,0.9)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, 66);
  ctx.quadraticCurveTo(640, 128, 1280, 60);
  ctx.stroke();
  for (let i = 0; i < 7; i++) {
    const x = 130 + i * 170;
    const sway = Math.sin(t * 0.9 + i * 1.4) * 4;
    paintProp(ctx, { kind: 'lantern', x: x + sway, y: 128 + Math.sin(i * 1.2) * 10, s: 0.95, tone: i % 6, flip: false }, 0.75 + 0.25 * Math.sin(t * 1.7 + i * 2.2));
  }
  const titleGrad = ctx.createLinearGradient(0, 330, 0, 420);
  titleGrad.addColorStop(0, '#ffe9a8');
  titleGrad.addColorStop(0.55, '#ffd977');
  titleGrad.addColorStop(1, '#c96a1e');
  ctx.fillStyle = titleGrad;
  ctx.font = `92px ${DISPLAY}`;
  ctx.textAlign = 'center';
  ctx.fillText('TSUKIMATSURI', 640, 408);
  ctx.fillStyle = '#f6e7c8';
  ctx.font = `italic 21px ${DISPLAY}`;
  ctx.fillText('One moonlit festival, two memories. Its lanterns breathe — mark a difference while it glows,', 640, 452);
  ctx.fillText('trust your memory for silver while it sleeps, or wait for the glow and pay in time.', 640, 480);
  const totals = game.data.totals;
  ctx.fillStyle = '#9fe8e0';
  ctx.font = `19px ${BODY}`;
  ctx.fillText(`${totals.scenes} SCENES · ${totals.differences} DIFFERENCES · ${totals.breathing} THAT BREATHE · ${totals.nights} NIGHTS · ${totals.props} PROPS PLACED`, 640, 528);
  button(490, 566, 300, 58, 'Begin the Hunt', 'begin', { fill: '#8e2f1e', edge: '#ffd977', size: 21 });
  button(290, 644, 200, 48, 'Festival Map', 'map');
  button(540, 644, 200, 48, 'How to Play', 'help');
  button(790, 644, 200, 48, 'The Ledger', 'ledger');
  ctx.fillStyle = 'rgba(246,231,200,0.66)';
  ctx.font = `15px ${BODY}`;
  ctx.fillText('Gold for a find in the open · silver for one from memory · beware plain lantern light, it shimmers on both sides alike', 640, 742);
}

export function drawPlay(r, game, t) {
  const { ctx, button } = r;
  const play = game.play;
  const scene = play.scene;
  skyline(ctx, t);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd977';
  ctx.font = `24px ${DISPLAY}`;
  ctx.fillText('TSUKIMATSURI', 26, 40);
  ctx.fillStyle = '#f6e7c8';
  ctx.font = `19px ${DISPLAY}`;
  ctx.fillText(`Night ${scene.night} — ${scene.name}`, 26, 68);
  ctx.fillStyle = 'rgba(246,231,200,0.6)';
  ctx.font = `14px ${BODY}`;
  ctx.fillText('The same moment, remembered twice. Click a difference on either picture.', 26, 92);
  // The remaining counter, big enough to read across the room.
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd977';
  ctx.font = `54px ${DISPLAY}`;
  ctx.fillText(`${remaining(game)} LEFT`, 640, 62);
  ctx.fillStyle = '#cfd8ff';
  ctx.font = `15px ${BODY}`;
  ctx.fillText(`of ${scene.diffs.length} differences`, 640, 88);
  // Score and the clock.
  ctx.textAlign = 'right';
  ctx.fillStyle = '#f6e7c8';
  ctx.font = `22px ${BODY}`;
  ctx.fillText(`SCORE ${play.score}`, 1254, 40);
  const frac = Math.max(0, play.timeLeft / SCENE_TIME);
  ctx.fillStyle = 'rgba(246,231,200,0.18)';
  roundRect(ctx, 1034, 54, 220, 14, 7);
  ctx.fill();
  ctx.fillStyle = play.timeLeft < 30 ? '#e2483d' : '#7fd4d8';
  if (frac > 0) {
    roundRect(ctx, 1034, 54, 220 * frac, 14, 7);
    ctx.fill();
  }
  ctx.fillStyle = '#cfd8ff';
  ctx.font = `14px ${BODY}`;
  ctx.fillText(`${Math.ceil(play.timeLeft)} seconds`, 1254, 88);
  r.drawPanel(game, scene, 'A', r.PANEL_X[0], play.elapsed);
  r.drawPanel(game, scene, 'B', r.PANEL_X[1], play.elapsed);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = `italic 20px ${DISPLAY}`;
  const showing = play.elapsed < play.messageUntil ? play.message : 'Some differences breathe: watch for a glow that comes and goes.';
  ctx.fillText(showing, 640, 606);
  ctx.fillStyle = 'rgba(246,231,200,0.75)';
  ctx.font = `15px ${BODY}`;
  ctx.fillText(`Streak ×${play.streak} · Misses ${play.misses} · Moonbeams ${game.totals.hints} · Found ${play.found.size}`, 640, 636);
  button(190, 668, 250, 54, `Moonbeam Hint (−${HINT_COST})`, 'hint', { edge: '#7fd4d8' });
  button(515, 668, 250, 54, 'Festival Map', 'map');
  button(840, 668, 250, 54, 'Leave Scene', 'quit');
  if (play.done) drawSceneEnd(r, game);
}

function drawSceneEnd(r, game) {
  const { ctx, button } = r;
  const play = game.play;
  ctx.fillStyle = 'rgba(10,8,24,0.72)';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = '#241d4e';
  ctx.strokeStyle = '#c9a24d';
  ctx.lineWidth = 2;
  roundRect(ctx, 330, 218, 620, 360, 16);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd977';
  ctx.font = `38px ${DISPLAY}`;
  ctx.fillText(play.cleared ? 'The Scene Is Yours' : 'The Lanterns Dim', 640, 282);
  if (play.cleared) {
    for (let i = 0; i < 3; i++) star(ctx, 592 + i * 48, 326, 19, i < play.stars);
    ctx.fillStyle = '#f6e7c8';
    ctx.font = `19px ${BODY}`;
    ctx.fillText(`Score ${play.score} — including ${Math.floor(play.timeLeft)} seconds of moonlight to spare`, 640, 382);
    ctx.fillText(`Found ${play.found.size} · from memory ${[...play.found.values()].filter((v) => v === 'silver').length} · misses ${play.misses}`, 640, 416);
  } else {
    ctx.fillStyle = '#f6e7c8';
    ctx.font = `19px ${BODY}`;
    ctx.fillText(`Time ran out with ${remaining(game)} differences still hiding.`, 640, 360);
    ctx.fillText('The festival will still be there tomorrow night.', 640, 394);
  }
  button(380, 470, 160, 50, 'Replay', 'replay');
  button(560, 470, 160, 50, 'Next Scene', 'next', { fill: '#8e2f1e', edge: '#ffd977' });
  button(740, 470, 160, 50, 'Festival Map', 'map');
}

export function drawMap(r, game, t) {
  const { ctx, button } = r;
  skyline(ctx, t);
  heading(ctx, 'The Seven Nights', 'Every scene of the festival, in the order the moon allows. Gold stars are yours already.');
  const flat = game.data.nights.flat();
  game.data.nights.forEach((group, n) => {
    const y = 138 + n * 88;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd977';
    ctx.font = `20px ${DISPLAY}`;
    ctx.fillText(`Night ${n + 1}`, 60, y + 8);
    ctx.fillStyle = '#cfd8ff';
    ctx.font = `14px ${BODY}`;
    ctx.fillText(game.data.nights[n] && nightName(n), 60, y + 32);
    group.forEach((scene, i) => {
      const idx = flat.indexOf(scene);
      const x = 340 + i * 185;
      const rec = game.records[scene.id];
      const open = idx < game.unlocked;
      ctx.beginPath();
      ctx.arc(x, y, 24, 0, Math.PI * 2);
      ctx.fillStyle = rec ? '#8e2f1e' : open ? '#2c2150' : 'rgba(30,28,54,0.7)';
      ctx.fill();
      ctx.strokeStyle = open ? '#ffd977' : 'rgba(201,162,77,0.3)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = open ? '#f6e7c8' : 'rgba(246,231,200,0.35)';
      ctx.font = `19px ${DISPLAY}`;
      ctx.textAlign = 'center';
      ctx.fillText(open ? `${idx + 1}` : '·', x, y + 7);
      ctx.font = `12.5px ${BODY}`;
      ctx.fillStyle = 'rgba(246,231,200,0.8)';
      ctx.fillText(scene.name.split(' · ')[0], x, y + 42);
      if (rec) for (let s = 0; s < 3; s++) star(ctx, x - 14 + s * 14, y + 58, 6, s < rec.stars);
      if (open) r.button(x - 32, y - 26, 64, 64, '', `scene:${idx}`, { fill: 'rgba(0,0,0,0)', edge: 'rgba(0,0,0,0)' });
    });
  });
  button(40, 726, 170, 48, '← Title', 'title');
}

function nightName(n) {
  return ['Opening Night', 'Night of Pools', 'Night of Bells', 'Midsummer Night', 'Night of Masks', 'Night of Rivers', 'Closing Night'][n];
}

export function drawLedger(r, game, t) {
  const { ctx, button } = r;
  skyline(ctx, t);
  heading(ctx, 'The Festival Ledger', 'What the festival holds, and what your hunt has made of it — counted, not promised.');
  const totals = game.data.totals;
  const mine = game.totals;
  const col = (x, title, rows) => {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd977';
    ctx.font = `24px ${DISPLAY}`;
    ctx.fillText(title, x, 168);
    ctx.font = `18px ${BODY}`;
    rows.forEach((row, i) => {
      ctx.fillStyle = 'rgba(246,231,200,0.85)';
      ctx.fillText(row[0], x, 208 + i * 34);
      ctx.fillStyle = '#9fe8e0';
      ctx.textAlign = 'right';
      ctx.fillText(`${row[1]}`, x + 420, 208 + i * 34);
      ctx.textAlign = 'left';
    });
  };
  col(120, 'THE FESTIVAL', [
    ['Scenes across seven nights', totals.scenes],
    ['Differences hidden in all', totals.differences],
    ['Differences that breathe', totals.breathing],
    ['Props placed across all scenes', totals.props],
    ['Kinds of festival prop', 15],
    ['Seconds on each scene clock', SCENE_TIME],
  ]);
  col(720, 'YOUR HUNT', [
    ['Differences found', mine.found],
    ['Found from memory (silver)', mine.memory],
    ['Moonbeams spent', mine.hints],
    ['Misses and shimmers clicked', mine.misses],
    ['Scenes cleared', mine.scenesCleared],
    ['Score banked', mine.score],
  ]);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd977';
  ctx.font = `20px ${DISPLAY}`;
  ctx.fillText('Stars by Night', 640, 478);
  game.data.nights.forEach((group, n) => {
    const earned = group.reduce((sum, s) => sum + (game.records[s.id]?.stars || 0), 0);
    const x = 130 + n * 148;
    ctx.fillStyle = 'rgba(246,231,200,0.85)';
    ctx.font = `14px ${BODY}`;
    ctx.fillText(`Night ${n + 1}`, x, 516);
    for (let s = 0; s < 3; s++) star(ctx, x - 16 + s * 16, 544, 8, s < Math.min(3, earned));
    ctx.fillStyle = 'rgba(207,216,255,0.8)';
    ctx.fillText(`${earned} / ${group.length * 3}`, x, 576);
  });
  ctx.fillStyle = 'rgba(246,231,200,0.7)';
  ctx.font = `15px ${BODY}`;
  ctx.fillText(`Gold ${GOLD_POINTS} for a find in the open · silver ${SILVER_POINTS} from memory · moonbeam −${HINT_COST} · a miss −${MISS_PENALTY} · leftover seconds become points`, 640, 640);
  button(40, 726, 170, 48, '← Title', 'title');
  button(1070, 726, 170, 48, 'Begin →', 'begin', { fill: '#8e2f1e', edge: '#ffd977' });
}

export function drawHelp(r, game, t) {
  const { ctx, button } = r;
  skyline(ctx, t);
  heading(ctx, 'How to Play', 'A hunt for differences in a festival that will not sit still.');
  const blocks = [
    ['1 · Two memories of one moment', 'Two pictures of the same festival moment hang side by side. Thirteen things differ between them — a lantern gone, a mask repainted, a drum grown. Click a difference on either picture to ring it in gold.'],
    ['2 · Five of them breathe', 'Five differences in every scene surface and sink on their own cycle: a flare that brightens, a firework that opens, a light that goes out. Catch one glowing for gold (+100) — or click the spot from memory while it sleeps for silver (+150). Waiting costs the clock.'],
    ['3 · Lantern light lies', 'Golden shimmers drift over both pictures at once; they are on both sides alike and clicking one is a miss (−25). Every third miss gutters a lantern and burns 20 seconds.'],
    ['4 · The moonbeam', `The Moonbeam button (−${HINT_COST} points) lays a column of moonlight on one unfound difference for three seconds. Clear all thirteen before the 180 seconds run out; every second left becomes a point, and three stars want a clean, quick hunt.`],
  ];
  blocks.forEach((b, i) => {
    const y = 150 + i * 128;
    ctx.fillStyle = 'rgba(36,29,78,0.85)';
    ctx.strokeStyle = 'rgba(201,162,77,0.55)';
    ctx.lineWidth = 1.4;
    roundRect(ctx, 150, y, 980, 108, 12);
    ctx.fill();
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd977';
    ctx.font = `21px ${DISPLAY}`;
    ctx.fillText(b[0], 178, y + 36);
    ctx.fillStyle = 'rgba(246,231,200,0.9)';
    ctx.font = `16px ${BODY}`;
    wrapText(ctx, b[1], 178, y + 66, 924, 22);
  });
  button(40, 726, 170, 48, '← Title', 'title');
  button(1070, 726, 170, 48, 'Begin →', 'begin', { fill: '#8e2f1e', edge: '#ffd977' });
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineHeight;
    } else line = trial;
  }
  if (line) ctx.fillText(line, x, yy);
}
