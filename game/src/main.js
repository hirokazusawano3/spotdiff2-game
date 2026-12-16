// main.js — boots Tsukimatsuri: builds the festival, wires input to the
// engine, and runs the frame loop. The loop advances the hunt clock,
// asks the current screen to draw, and routes button actions: begin,
// map, help, ledger, the moonbeam, scene picks from the map, and the
// end-of-scene choices.

import { buildAllScenes } from './scenes.js';
import { createGame, startScene, tick, clickAt, useHint } from './engine.js';
import { createRenderer } from './render.js';
import { drawTitle, drawPlay, drawMap, drawLedger, drawHelp } from './screens.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';
import { soundFind, soundMemory, soundMiss, soundHint, soundClear } from './audio.js';

const canvas = document.getElementById('stage');
const data = buildAllScenes();
const game = createGame(data);
const renderer = createRenderer(canvas);

function flatScenes() {
  return data.nights.flat();
}

function firstOpenScene() {
  const flat = flatScenes();
  for (let i = 0; i < game.unlocked; i++) if (!game.records[flat[i].id]) return flat[i];
  return flat[Math.min(game.unlocked, flat.length) - 1];
}

const actions = {
  onAction(action) {
    if (action === 'begin') startScene(game, firstOpenScene());
    else if (action === 'map') game.screen = 'map';
    else if (action === 'help') game.screen = 'help';
    else if (action === 'ledger') game.screen = 'ledger';
    else if (action === 'title') game.screen = 'title';
    else if (action === 'quit') game.screen = 'map';
    else if (action === 'hint') {
      useHint(game);
      soundHint();
    } else if (action === 'replay' && game.play) startScene(game, game.play.scene);
    else if (action === 'next' && game.play) {
      const flat = flatScenes();
      const idx = flat.indexOf(game.play.scene);
      if (idx + 1 < flat.length && idx + 1 < game.unlocked) startScene(game, flat[idx + 1]);
      else game.screen = 'map';
    } else if (action.startsWith('scene:')) {
      const idx = Number(action.slice(6));
      const flat = flatScenes();
      if (flat[idx] && idx < game.unlocked) startScene(game, flat[idx]);
    }
  },
  onPanelClick(sx, sy) {
    const before = game.play.found.size;
    const misses = game.play.misses;
    clickAt(game, sx, sy);
    if (game.play.found.size > before) {
      const marks = [...game.play.found.values()];
      if (marks[marks.length - 1] === 'silver') soundMemory();
      else soundFind();
      if (game.play.done && game.play.cleared) soundClear();
    } else if (game.play.misses > misses) soundMiss();
  },
  onKey(key) {
    if (game.screen === 'play') {
      if (key === 'h' || key === 'H') actions.onAction('hint');
      if (key === 'Escape') actions.onAction('quit');
    }
  },
};

attachInput(canvas, game, renderer, actions);
applyShot(game);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (game.screen === 'play') tick(game, dt);
  const t = game.play && game.screen === 'play' ? game.play.elapsed : now / 1000;
  renderer.resetRegions();
  if (game.screen === 'title') drawTitle(renderer, game, t);
  else if (game.screen === 'play') drawPlay(renderer, game, t);
  else if (game.screen === 'map') drawMap(renderer, game, t);
  else if (game.screen === 'ledger') drawLedger(renderer, game, t);
  else if (game.screen === 'help') drawHelp(renderer, game, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
