// Mouse and keyboard input: every action answers at once, on the click or
// keypress itself, with no animation delay in between.
import { CROPS } from './crops.js';
import { plotRect, seedCardRect, toolRect, endDayRect, barrelRect } from './render.js';

function inside(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

export function attachGardenInput(canvas, state, actions) {
  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  canvas.addEventListener('click', (event) => {
    const { x, y } = canvasPoint(event);
    if (state.summary) {
      actions.restartGarden();
      return;
    }
    if (inside(endDayRect(), x, y)) {
      actions.endGardenDay();
      return;
    }
    if (inside(barrelRect(), x, y)) {
      actions.refillWater();
      return;
    }
    for (const name of ['seed', 'can', 'harvest']) {
      if (inside(toolRect(name), x, y)) {
        actions.selectTool(name);
        return;
      }
    }
    for (let i = 0; i < CROPS.length; i += 1) {
      if (inside(seedCardRect(i), x, y)) {
        actions.selectCrop(CROPS[i].id);
        return;
      }
    }
    for (let i = 0; i < state.plots.length; i += 1) {
      if (inside(plotRect(i), x, y)) {
        actions.useToolOnPlot(i);
        return;
      }
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key >= '1' && key <= '6') {
      actions.selectCrop(CROPS[Number(key) - 1].id);
    } else if (key === 'q') actions.selectTool('seed');
    else if (key === 'w') actions.selectTool('can');
    else if (key === 'e') actions.selectTool('harvest');
    else if (key === 'n' || key === ' ') {
      event.preventDefault();
      actions.endGardenDay();
    } else if (key === 'r') {
      if (state.summary) actions.restartGarden();
      else actions.refillWater();
    } else if (key === 'm') actions.toggleMute();
  });
}

export function plotIndexAt(canvas, x, y) {
  for (let i = 0; i < 18; i += 1) {
    const r = plotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}
