// shots.js — stages the garden for screenshots. A ?shot=<name> query on the
// page builds one fixed scene through the game's own state functions, so each
// screenshot is a real render of the game's code: beds at several growth
// stages, the watering can in hand, seeds and harvests in the sidebar, and
// the seasonal calendar on screen.

import { CROPS } from './crops.js';
import { plotRect, splash } from './render.js';

function setPlot(state, bed, plot, cropId, progress, moisture) {
  const p = state.beds[bed].plots[plot];
  p.crop = cropId;
  p.progress = progress;
  p.moisture = moisture;
  p.weed = false;
}

function stageGarden(state, plan) {
  for (const [bed, plot, crop, progress, moisture] of plan) {
    setPlot(state, bed, plot, crop, progress, moisture);
  }
}

// A garden in full swing: every bed planted, crops at every stage, a few ripe.
function cover(state) {
  state.seasonIndex = 0; // Spring
  state.day = 5;
  state.coins = 86;
  state.earned = 74;
  state.harvested = { radish: 6, sunpetal: 3, frostmint: 2 };
  state.seeds = { radish: 5, sunpetal: 4, moonberry: 3, gourd: 2, frostmint: 4 };
  stageGarden(state, [
    [0, 0, 'radish', 1, 80], [0, 1, 'radish', 0.6, 55], [0, 2, 'radish', 0.3, 40], [0, 3, 'radish', 1, 70],
    [1, 0, 'sunpetal', 0.85, 75], [1, 1, 'sunpetal', 0.5, 60], [1, 2, 'sunpetal', 0.2, 35], [1, 3, 'sunpetal', 1, 65],
    [2, 0, 'moonberry', 0.7, 70], [2, 1, 'moonberry', 0.4, 50], [2, 2, 'moonberry', 0.15, 30], [2, 3, 'moonberry', 0.95, 85],
    [3, 0, 'gourd', 0.55, 65], [3, 1, 'gourd', 0.3, 45], [3, 2, 'gourd', 0.8, 75], [3, 3, 'gourd', 0.1, 25],
    [4, 0, 'frostmint', 1, 60], [4, 1, 'frostmint', 0.45, 55], [4, 2, 'frostmint', 0.75, 70], [4, 3, 'frostmint', 0.2, 40],
    [5, 0, 'radish', 0.9, 80], [5, 1, 'sunpetal', 0.65, 60], [5, 2, 'moonberry', 0.35, 45], [5, 3, 'gourd', 0.5, 55],
  ]);
  state.beds[4].plots[2].weed = false;
  state.beds[5].plots[1].weed = true; // one weed shows the shovel's job
  state.selectedTool = 'can';
  state.selectedSeed = 'sunpetal';
  state.message = 'Spring, Day 5 — the beds are humming. Water the thirsty ones!';
  return { bed: 1, plot: 1 };
}

// Planting time: young sprouts, empty soil waiting, seed pouch in hand.
function plant(state) {
  state.seasonIndex = 0; // Spring
  state.day = 2;
  state.coins = 52;
  state.earned = 12;
  state.harvested = { radish: 1 };
  state.seeds = { radish: 8, sunpetal: 5, moonberry: 2, gourd: 2, frostmint: 3 };
  stageGarden(state, [
    [0, 0, 'radish', 0.25, 60], [0, 1, 'radish', 0.1, 45], [0, 2, 'radish', 0.4, 70],
    [1, 0, 'sunpetal', 0.2, 55], [1, 1, 'sunpetal', 0.05, 40],
    [2, 0, 'moonberry', 0.15, 50],
    [4, 0, 'frostmint', 0.3, 65], [4, 1, 'frostmint', 0.12, 45],
  ]);
  state.selectedTool = 'seed';
  state.selectedSeed = 'sunpetal';
  state.message = 'Pick a seed packet, then click empty soil to plant it.';
  return { bed: 0, plot: 3 };
}

// Harvest day in Autumn: ripe crops everywhere, a full basket, coins piling up.
function harvest(state) {
  state.seasonIndex = 2; // Autumn
  state.day = 4;
  state.coins = 148;
  state.earned = 132;
  state.harvested = { radish: 8, sunpetal: 6, moonberry: 5, gourd: 2, frostmint: 3 };
  state.seeds = { radish: 2, sunpetal: 2, moonberry: 4, gourd: 3, frostmint: 2 };
  stageGarden(state, [
    [0, 0, 'radish', 1, 50], [0, 1, 'radish', 1, 45], [0, 2, 'radish', 0.7, 60], [0, 3, 'radish', 1, 40],
    [1, 0, 'sunpetal', 1, 55], [1, 1, 'sunpetal', 0.8, 60], [1, 2, 'sunpetal', 1, 50], [1, 3, 'sunpetal', 0.6, 65],
    [2, 0, 'moonberry', 1, 70], [2, 1, 'moonberry', 1, 65], [2, 2, 'moonberry', 0.9, 60], [2, 3, 'moonberry', 1, 55],
    [3, 0, 'gourd', 1, 75], [3, 1, 'gourd', 0.85, 70], [3, 2, 'gourd', 1, 65], [3, 3, 'gourd', 0.7, 60],
    [4, 0, 'frostmint', 1, 50], [4, 1, 'frostmint', 0.9, 55], [4, 2, 'frostmint', 1, 45], [4, 3, 'frostmint', 0.6, 60],
    [5, 0, 'moonberry', 1, 65], [5, 1, 'gourd', 0.95, 70], [5, 2, 'radish', 1, 50], [5, 3, 'sunpetal', 1, 55],
  ]);
  state.selectedTool = 'basket';
  state.selectedSeed = 'moonberry';
  state.message = 'Autumn harvest! Ripe crops glow — click one with the basket to pick it.';
  return { bed: 2, plot: 0 };
}

// The festival: the goal reached, the banner up, Winter beds still thriving.
function festival(state) {
  state.seasonIndex = 3; // Winter
  state.day = 6;
  state.coins = 243;
  state.earned = 208;
  state.festival = true;
  state.harvested = { radish: 10, sunpetal: 8, moonberry: 7, gourd: 4, frostmint: 9 };
  state.seeds = { radish: 3, sunpetal: 3, moonberry: 2, gourd: 1, frostmint: 6 };
  stageGarden(state, [
    [0, 0, 'frostmint', 1, 60], [0, 1, 'frostmint', 0.8, 55], [0, 2, 'frostmint', 1, 65], [0, 3, 'frostmint', 0.5, 50],
    [1, 0, 'radish', 0.9, 55], [1, 1, 'radish', 1, 50], [1, 2, 'radish', 0.6, 60], [1, 3, 'radish', 1, 45],
    [2, 0, 'moonberry', 0.85, 60], [2, 1, 'moonberry', 1, 65], [2, 2, 'moonberry', 0.7, 55], [2, 3, 'moonberry', 1, 60],
    [3, 0, 'gourd', 0.9, 70], [3, 1, 'gourd', 1, 65], [3, 2, 'gourd', 0.75, 60], [3, 3, 'gourd', 1, 55],
    [4, 0, 'frostmint', 1, 60], [4, 1, 'sunpetal', 0.8, 55], [4, 2, 'frostmint', 1, 65], [4, 3, 'frostmint', 0.9, 60],
    [5, 0, 'sunpetal', 1, 55], [5, 1, 'moonberry', 0.95, 60], [5, 2, 'gourd', 0.85, 65], [5, 3, 'frostmint', 1, 60],
  ]);
  state.selectedTool = 'can';
  state.selectedSeed = 'frostmint';
  state.message = 'Harvest Festival! You earned 200 coins — the hollow celebrates you!';
  return { bed: 4, plot: 0 };
}

const SCENES = { cover, plant, harvest, festival };

// Apply ?shot=<scene>: stage the garden and park the mouse (with the watering
// can in hand) over one plot, droplets falling, so the shot shows the tool at
// work. Returns true when a scene was applied.
export function applyShot(state, ui) {
  const params = new URLSearchParams(window.location.search);
  const name = params.get('shot');
  if (!name || !SCENES[name]) return false;
  const focus = SCENES[name](state);
  const r = plotRect(focus.bed, focus.plot);
  ui.mouse = { x: r.x + r.w / 2, y: r.y + r.h / 2 - 10 };
  ui.hoverBed = focus.bed;
  ui.hoverPlot = focus.plot;
  if (state.selectedTool === 'can') splash(r.x + r.w / 2, r.y + r.h / 2);
  // Keep the can pouring while the shot is staged, so the droplets are
  // visible in the capture instead of falling away in the first second.
  window.__shotWatering = state.selectedTool === 'can';
  return true;
}
