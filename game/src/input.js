// input.js — mouse and keyboard for Dewdrop Hollow. Clicks land on plots, seed
// packets, tools and the End Day button; keys 1-4 pick tools, Space ends the day.

import { CROPS, CROP_ORDER } from './crops.js';
import { plantSeed, waterPlot, harvestPlot, clearPlot, buySeeds, endDay } from './state.js';
import { bedRect, plotRect, SIDEBAR } from './render.js';

export function makeUi() {
  return { mouse: null, hoverBed: -1, hoverPlot: -1, hoverEndDay: false };
}

function plotAt(state, x, y) {
  for (let b = 0; b < state.beds.length; b++) {
    const bed = bedRect(b);
    if (x < bed.x || x > bed.x + bed.w || y < bed.y || y > bed.y + bed.h) continue;
    for (let p = 0; p < 4; p++) {
      const r = plotRect(b, p);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
        return { bed: b, plot: p, rect: r };
      }
    }
  }
  return null;
}

function endDayButtonAt(x, y) {
  return x >= 1120 && x <= 1264 && y >= 12 && y <= 52;
}

function seedPacketAt(state, x, y) {
  const sb = SIDEBAR;
  const top = sb.y + 216 + 16;
  if (x < sb.x + 12 || x > sb.x + sb.w - 12) return null;
  for (let i = 0; i < CROP_ORDER.length; i++) {
    const py = top + i * 44;
    if (y >= py && y <= py + 38) return CROP_ORDER[i];
  }
  return null;
}

function toolAt(state, x, y) {
  const sb = SIDEBAR;
  const tools = ['can', 'seed', 'basket', 'shovel'];
  if (x < sb.x + 12 || x > sb.x + sb.w - 12) return null;
  for (let i = 0; i < tools.length; i++) {
    const ty = sb.y + 40 + i * 40;
    if (y >= ty && y <= ty + 34) return tools[i];
  }
  return null;
}

// Buy with a double purpose: clicking a packet selects it; Shift-click buys 3.
export function attachInput(canvas, state, ui, sounds) {
  function pos(event) {
    const r = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - r.left) * (canvas.width / r.width),
      y: (event.clientY - r.top) * (canvas.height / r.height),
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = pos(event);
    ui.mouse = p;
    ui.hoverEndDay = endDayButtonAt(p.x, p.y);
    const hit = plotAt(state, p.x, p.y);
    ui.hoverBed = hit ? hit.bed : -1;
    ui.hoverPlot = hit ? hit.plot : -1;
  });

  canvas.addEventListener('mouseleave', () => {
    ui.mouse = null;
    ui.hoverBed = -1;
    ui.hoverPlot = -1;
    ui.hoverEndDay = false;
  });

  canvas.addEventListener('click', (event) => {
    const p = pos(event);
    if (endDayButtonAt(p.x, p.y)) {
      endDay(state, Math.random);
      sounds.day();
      return;
    }
    const tool = toolAt(state, p.x, p.y);
    if (tool) {
      state.selectedTool = tool;
      state.message = tool === 'can'
        ? 'Watering can in hand — click a plot to water it.'
        : tool === 'seed'
          ? `Seed pouch in hand — ${CROPS[state.selectedSeed].name} selected. Click empty soil to plant.`
          : tool === 'basket'
            ? 'Harvest basket in hand — click a ripe crop to pick it.'
            : 'Shovel in hand — click a weed or a plant to clear it.';
      return;
    }
    const packet = seedPacketAt(state, p.x, p.y);
    if (packet) {
      if (event.shiftKey) {
        if (buySeeds(state, packet, 3)) sounds.coin();
      } else {
        state.selectedSeed = packet;
        state.selectedTool = 'seed';
        state.message = `${CROPS[packet].name} selected. Click empty soil to plant (Shift-click a packet to buy 3).`;
      }
      return;
    }
    const hit = plotAt(state, p.x, p.y);
    if (!hit) return;
    const plot = state.beds[hit.bed].plots[hit.plot];
    if (state.selectedTool === 'can') {
      if (waterPlot(state, plot)) {
        sounds.water();
        state.message = 'Splish! The soil drinks it in.';
      }
    } else if (state.selectedTool === 'seed') {
      if (plantSeed(state, plot)) sounds.plant();
    } else if (state.selectedTool === 'basket') {
      if (harvestPlot(state, plot)) sounds.harvest();
      else if (plot.crop !== null) state.message = 'Not ripe yet — keep it watered and wait for the sun.';
    } else if (state.selectedTool === 'shovel') {
      if (clearPlot(state, plot)) sounds.dig();
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === '1') state.selectedTool = 'can';
    else if (event.key === '2') state.selectedTool = 'seed';
    else if (event.key === '3') state.selectedTool = 'basket';
    else if (event.key === '4') state.selectedTool = 'shovel';
    else if (event.key === ' ') {
      event.preventDefault();
      endDay(state, Math.random);
      sounds.day();
    } else if (event.key >= '5' && event.key <= '9') {
      const idx = Number(event.key) - 5;
      if (idx < CROP_ORDER.length) {
        state.selectedSeed = CROP_ORDER[idx];
        state.selectedTool = 'seed';
      }
    }
  });
}
