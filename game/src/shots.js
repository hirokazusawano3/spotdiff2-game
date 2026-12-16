// shots.js — the four photographs the entry is judged by, staged by the
// game's own code: ?shot=cover plays the first scene with four marks down
// and a firework mid-bloom; ?shot=breath freezes a river scene at the top
// of a breathing cycle with the moonbeam laid on; ?shot=map and
// ?shot=ledger show the campaign and the counts with a hunt in progress.
// Frozen clocks keep every render of a shot identical.

import { startScene } from './engine.js';

function tuneElapsedTo(diff, u) {
  const { period, phase, duty } = diff.breath;
  let e = u * duty * period - phase;
  e = ((e % period) + period) % period;
  return e + period * 3;
}

function markFound(game, picks) {
  const play = game.play;
  for (const [idx, mark] of picks) {
    play.found.set(idx, mark);
    game.totals.found++;
    if (mark === 'silver') game.totals.memory++;
  }
}

function seedCampaign(game) {
  const flat = game.data.nights.flat();
  const stars = [3, 3, 2, 3, 2];
  flat.slice(0, 5).forEach((scene, i) => {
    game.records[scene.id] = { stars: stars[i], score: 1180 + i * 140 };
  });
  game.unlocked = 6;
  game.totals.found = 61;
  game.totals.memory = 17;
  game.totals.hints = 9;
  game.totals.misses = 14;
  game.totals.scenesCleared = 5;
  game.totals.score = 6840;
}

export function applyShot(game) {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return false;
  const flat = game.data.nights.flat();
  if (shot === 'cover') {
    const scene = flat[0];
    startScene(game, scene);
    const play = game.play;
    const statics = scene.diffs.map((d, i) => [d, i]).filter(([d]) => !d.breath);
    const breathers = scene.diffs.map((d, i) => [d, i]).filter(([d]) => d.breath);
    markFound(game, [
      [statics[0][1], 'gold'],
      [statics[2][1], 'gold'],
      [statics[4][1], 'gold'],
      [breathers[0][1], 'silver'],
    ]);
    const hero = breathers.map(([d, i]) => [d, i]).find(([d, i]) => !play.found.has(i) && d.kind === 'appear') || breathers[1];
    play.elapsed = tuneElapsedTo(hero[0], 0.5);
    play.timeLeft = 97;
    play.score = 430;
    play.streak = 3;
    play.message = 'Caught it glowing — gold mark, +110. Nine still hiding.';
    play.messageUntil = 1e9;
    play.frozen = true;
    return true;
  }
  if (shot === 'breath') {
    const scene = flat.find((s) => s.backdrop === 'river') || flat[3];
    startScene(game, scene);
    const play = game.play;
    const statics = scene.diffs.map((d, i) => [d, i]).filter(([d]) => !d.breath);
    const breathers = scene.diffs.map((d, i) => [d, i]).filter(([d]) => d.breath);
    markFound(game, [
      [statics[1][1], 'gold'],
      [statics[3][1], 'gold'],
      [statics[5][1], 'gold'],
      [statics[6][1], 'gold'],
      [breathers[2][1], 'silver'],
    ]);
    const hero = breathers.find(([d, i]) => !play.found.has(i) && d.kind === 'appear') || breathers[0];
    play.elapsed = tuneElapsedTo(hero[0], 0.33);
    const hintTarget = statics.find(([, i]) => !play.found.has(i));
    play.hint = { diff: hintTarget[1], until: 1e9 };
    play.timeLeft = 64;
    play.score = 610;
    play.streak = 2;
    play.message = 'It opens — mark it now, or trust your memory when it fades.';
    play.messageUntil = 1e9;
    play.frozen = true;
    return true;
  }
  if (shot === 'map') {
    seedCampaign(game);
    game.screen = 'map';
    return true;
  }
  if (shot === 'ledger') {
    seedCampaign(game);
    game.screen = 'ledger';
    return true;
  }
  return false;
}
