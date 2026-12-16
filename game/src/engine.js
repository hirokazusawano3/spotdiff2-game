// engine.js — the hunt itself. A scene gives the player 180 seconds and
// thirteen differences. Eight sit still; five breathe. A breathing
// difference found while it glows pays gold (100); the same spot clicked
// from memory while it sleeps pays silver (150) — or the player waits for
// the next glow and pays in clock. Shimmers of plain lantern light drift
// over both pictures at once and punish blind clicking, and the Moonbeam
// hint rings one unfound difference for three seconds at 40 points.

import { breathSurfaced } from './scenes.js';

export const SCENE_TIME = 180;
export const GOLD_POINTS = 100;
export const SILVER_POINTS = 150;
export const MISS_PENALTY = 25;
export const HINT_COST = 40;

export function createGame(data) {
  return {
    data,
    screen: 'title',
    unlocked: 1,
    records: {},
    totals: { found: 0, memory: 0, misses: 0, hints: 0, scenesCleared: 0, score: 0 },
    play: null,
    mapNight: 1,
  };
}

export function flatScenes(game) {
  return game.data.nights.flat();
}

export function startScene(game, scene) {
  game.play = {
    scene,
    found: new Map(),
    score: 0,
    timeLeft: SCENE_TIME,
    elapsed: 0,
    misses: 0,
    streak: 0,
    bestStreak: 0,
    hint: null,
    shimmers: [],
    nextShimmer: 2.2,
    message: 'Find the differences — some of them breathe.',
    messageUntil: 4,
    done: false,
    stars: 0,
    frozen: false,
    guttered: 0,
  };
  game.screen = 'play';
}

export function remaining(game) {
  const play = game.play;
  return play.scene.diffs.length - play.found.size;
}

function setMessage(play, text, seconds = 3.2) {
  play.message = text;
  play.messageUntil = play.elapsed + seconds;
}

export function tick(game, dt) {
  const play = game.play;
  if (!play || play.done || play.frozen) return;
  play.elapsed += dt;
  play.timeLeft -= dt;
  if (play.hint && play.elapsed > play.hint.until) play.hint = null;
  play.shimmers = play.shimmers.filter((s) => play.elapsed < s.until);
  if (play.elapsed >= play.nextShimmer) {
    play.nextShimmer = play.elapsed + 3.4 + Math.random() * 2.4;
    for (let tries = 0; tries < 8; tries++) {
      const x = 50 + Math.random() * 500;
      const y = 60 + Math.random() * 330;
      const clear = play.scene.diffs.every((d, i) => play.found.has(i) || Math.hypot(d.x - x, d.y - y) > 46);
      if (clear) {
        play.shimmers.push({ x, y, until: play.elapsed + 1.3, born: play.elapsed });
        break;
      }
    }
  }
  if (play.timeLeft <= 0) {
    play.timeLeft = 0;
    finishScene(game, false);
  }
}

export function clickAt(game, sx, sy) {
  const play = game.play;
  if (!play || play.done) return;
  let best = -1;
  let bestDist = Infinity;
  play.scene.diffs.forEach((d, i) => {
    if (play.found.has(i)) return;
    const dist = Math.hypot(d.x - sx, d.y - sy);
    if (dist < d.r * 1.15 && dist < bestDist) {
      best = i;
      bestDist = dist;
    }
  });
  if (best >= 0) {
    const diff = play.scene.diffs[best];
    const sleeping = diff.breath && !breathSurfaced(diff, play.elapsed);
    play.streak++;
    play.bestStreak = Math.max(play.bestStreak, play.streak);
    const streakBonus = Math.min(play.streak - 1, 5) * 10;
    if (sleeping) {
      play.found.set(best, 'silver');
      play.score += SILVER_POINTS + streakBonus;
      game.totals.memory++;
      setMessage(play, `From memory! The ${nameOf(diff)} was sleeping — silver mark, +${SILVER_POINTS + streakBonus}.`);
    } else {
      play.found.set(best, 'gold');
      play.score += GOLD_POINTS + streakBonus;
      setMessage(play, diff.breath ? `Caught it glowing — gold mark, +${GOLD_POINTS + streakBonus}.` : `Found — the ${nameOf(diff)}, +${GOLD_POINTS + streakBonus}.`);
    }
    game.totals.found++;
    if (play.found.size === play.scene.diffs.length) finishScene(game, true);
    return;
  }
  const decoy = play.shimmers.find((s) => Math.hypot(s.x - sx, s.y - sy) < 30);
  play.streak = 0;
  play.misses++;
  game.totals.misses++;
  play.score = Math.max(0, play.score - MISS_PENALTY);
  if (play.misses % 3 === 0) {
    play.timeLeft = Math.max(0, play.timeLeft - 20);
    play.guttered++;
    setMessage(play, 'Three misses — a lantern gutters in the wind. −20 seconds.');
  } else if (decoy) {
    setMessage(play, 'Only lantern light — it shimmers on both pictures alike. −25.');
  } else {
    setMessage(play, 'The same on both sides. −25.');
  }
}

function nameOf(diff) {
  if (diff.kind === 'appear') return diff.appearKind === 'firework' ? 'firework' : 'firefly cluster';
  if (diff.kind === 'flare') return 'lantern flare';
  if (diff.kind === 'state') return 'lantern light';
  return 'difference';
}

export function useHint(game) {
  const play = game.play;
  if (!play || play.done || play.hint) return;
  const open = play.scene.diffs.map((d, i) => i).filter((i) => !play.found.has(i));
  if (open.length === 0) return;
  const pick = open[Math.floor(Math.random() * open.length)];
  play.hint = { diff: pick, until: play.elapsed + 3.5 };
  play.score = Math.max(0, play.score - HINT_COST);
  game.totals.hints++;
  setMessage(play, `The moonbeam rests on one difference — ${HINT_COST} points.`);
}

function finishScene(game, cleared) {
  const play = game.play;
  play.done = true;
  play.cleared = cleared;
  if (cleared) {
    play.score += Math.floor(play.timeLeft);
    if (play.timeLeft >= 60 && play.misses <= 2) play.stars = 3;
    else if (play.timeLeft >= 25) play.stars = 2;
    else play.stars = 1;
    const id = play.scene.id;
    const prev = game.records[id];
    if (!prev || play.score > prev.score) game.records[id] = { stars: Math.max(play.stars, prev?.stars || 0), score: play.score };
    game.totals.scenesCleared++;
    game.totals.score += play.score;
    const flat = flatScenes(game);
    const idx = flat.indexOf(play.scene);
    game.unlocked = Math.min(flat.length, Math.max(game.unlocked, idx + 2));
  }
}
