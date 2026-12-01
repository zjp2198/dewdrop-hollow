// main.js — boots Dewdrop Hollow: state, input, sound and the render loop.
// The game is a single canvas; ?shot=<scene> stages a fixed garden for the
// screenshots in shots.js, using the game's own state.

import { newGame } from './state.js';
import { render, W, H, splash, plotRect } from './render.js';
import { attachInput, makeUi } from './input.js';
import { makeSounds } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('garden');
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext('2d');

const state = newGame();
const ui = makeUi();
const sounds = makeSounds();

attachInput(canvas, state, ui, sounds);
applyShot(state, ui);

// Watering also splashes where the can lands: input handles the logic, the
// loop adds the droplets when a plot was just watered.
let lastWatered = 0;
canvas.addEventListener('click', () => {
  if (state.selectedTool === 'can' && ui.hoverBed >= 0) {
    const now = Date.now();
    if (now - lastWatered > 120) {
      lastWatered = now;
      const plot = state.beds[ui.hoverBed].plots[ui.hoverPlot];
      if (!plot.weed) {
        // Droplets fall over the hovered plot; the geometry comes from
        // render so they land on the soil, not the page.
        const pr = plotRect(ui.hoverBed, ui.hoverPlot);
        splash(pr.x + pr.w / 2, pr.y + pr.h / 2);
      }
    }
  }
});

function frame(t) {
  // In a staged shot the can keeps pouring, so its droplets show.
  if (window.__shotWatering && ui.mouse && t - lastShotSplash > 350) {
    lastShotSplash = t;
    splash(ui.mouse.x + 28, ui.mouse.y - 6);
  }
  render(ctx, state, ui, t);
  requestAnimationFrame(frame);
}
let lastShotSplash = 0;
requestAnimationFrame(frame);

// Exposed for play-testing in the console: window.__garden.state.
window.__garden = { state, ui };
