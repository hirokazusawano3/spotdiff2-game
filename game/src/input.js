// input.js — pointer and keys. A press is first offered to the screen's
// buttons (the renderer's region registry, topmost last drawn wins); only
// a press that hits no button and lands inside a picture during play is a
// hunt click, translated into that picture's own 600x450 scene space —
// both pictures accept clicks and both mark the same difference.

import { SCENE_W, SCENE_H } from './scenes.js';
import { unlockAudio } from './audio.js';

export function attachInput(canvas, game, renderer, actions) {
  const toCanvas = (evt) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((evt.clientX - rect.left) / rect.width) * canvas.width,
      y: ((evt.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  canvas.addEventListener('pointerdown', (evt) => {
    unlockAudio();
    const { x, y } = toCanvas(evt);
    const region = renderer.hit(x, y);
    if (region) {
      actions.onAction(region.action);
      return;
    }
    if (game.screen !== 'play' || !game.play || game.play.done) return;
    for (let side = 0; side < 2; side++) {
      const ox = renderer.PANEL_X[side];
      if (x >= ox && x < ox + SCENE_W && y >= renderer.PANEL_Y && y < renderer.PANEL_Y + SCENE_H) {
        actions.onPanelClick(x - ox, y - renderer.PANEL_Y);
        return;
      }
    }
  });

  window.addEventListener('keydown', (evt) => {
    unlockAudio();
    actions.onKey(evt.key);
  });
}
