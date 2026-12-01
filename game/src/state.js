// state.js — the garden's state: beds, plots, coins, the calendar and the day.
// Six beds of four plots each. Water lives in the soil from day to day, so a
// plot watered yesterday is still damp this morning.

import { CROPS, CROP_ORDER, SEASONS, DAYS_PER_SEASON, dailyGrowth, isRipe } from './crops.js';

export const BEDS = 6;
export const PLOTS_PER_BED = 4;
export const START_COINS = 40;
export const FESTIVAL_GOAL = 200;
export const WATER_PER_CAN = 45;
export const DAILY_DRYING = 25;
export const MOISTURE_TO_GROW = 20;

export function newPlot() {
  return { crop: null, progress: 0, moisture: 30, weed: false };
}

export function newGame() {
  const beds = [];
  for (let b = 0; b < BEDS; b++) {
    const plots = [];
    for (let p = 0; p < PLOTS_PER_BED; p++) plots.push(newPlot());
    beds.push({ id: b, plots });
  }
  const seeds = {};
  for (const id of CROP_ORDER) seeds[id] = id === 'radish' ? 4 : 2;
  return {
    beds,
    coins: START_COINS,
    earned: 0,
    harvested: {},
    seeds,
    day: 1, // day inside the current season, 1..7
    seasonIndex: 0,
    year: 1,
    selectedTool: 'can',
    selectedSeed: 'radish',
    festival: false,
    message: 'Welcome to Dewdrop Hollow! Plant a seed, water it, harvest it.',
    messageAt: 0,
    stats: { planted: 0, watered: 0, harvested: 0, days: 0 },
  };
}

export function seasonName(state) {
  return SEASONS[state.seasonIndex];
}

// Absolute day number inside the year, 1..28, for the calendar strip.
export function yearDay(state) {
  return state.seasonIndex * DAYS_PER_SEASON + state.day;
}

export function allPlots(state) {
  const out = [];
  for (const bed of state.beds) for (const plot of bed.plots) out.push(plot);
  return out;
}

export function canPlant(state, plot) {
  return plot.crop === null && !plot.weed;
}

export function plantSeed(state, plot) {
  const id = state.selectedSeed;
  if (!canPlant(state, plot)) return false;
  if ((state.seeds[id] ?? 0) <= 0) {
    state.message = `No ${CROPS[id].name} seeds left — buy more from the seed stall.`;
    return false;
  }
  state.seeds[id] -= 1;
  plot.crop = id;
  plot.progress = 0;
  plot.moisture = Math.max(plot.moisture, 35);
  state.stats.planted += 1;
  state.message = `Planted ${CROPS[id].name}. Keep it watered!`;
  return true;
}

export function waterPlot(state, plot) {
  if (plot.weed) {
    state.message = 'That plot is weedy — clear it with the shovel first.';
    return false;
  }
  plot.moisture = Math.min(100, plot.moisture + WATER_PER_CAN);
  state.stats.watered += 1;
  return true;
}

export function harvestPlot(state, plot) {
  if (!isRipe(plot)) return false;
  const crop = CROPS[plot.crop];
  state.coins += crop.sellPrice;
  state.earned += crop.sellPrice;
  state.harvested[plot.crop] = (state.harvested[plot.crop] ?? 0) + 1;
  state.stats.harvested += 1;
  plot.crop = null;
  plot.progress = 0;
  state.message = `Harvested ${crop.name} for ${crop.sellPrice} coins!`;
  if (!state.festival && state.earned >= FESTIVAL_GOAL) {
    state.festival = true;
    state.message = `Harvest Festival! You earned ${FESTIVAL_GOAL} coins — the hollow celebrates you!`;
  }
  return true;
}

export function clearPlot(state, plot) {
  if (plot.weed) {
    plot.weed = false;
    state.message = 'Weed pulled. The soil is clear again.';
    return true;
  }
  if (plot.crop !== null) {
    plot.crop = null;
    plot.progress = 0;
    state.message = 'Plant pulled up.';
    return true;
  }
  return false;
}

export function buySeeds(state, id, count) {
  const crop = CROPS[id];
  const cost = crop.seedCost * count;
  if (state.coins < cost) {
    state.message = `Not enough coins for ${count} × ${crop.name} seeds (${cost} coins).`;
    return false;
  }
  state.coins -= cost;
  state.seeds[id] = (state.seeds[id] ?? 0) + count;
  state.message = `Bought ${count} × ${crop.name} seeds for ${cost} coins.`;
  return true;
}

// One day passes: soil dries, watered crops grow, a weed may sprout.
export function endDay(state, random) {
  const season = seasonName(state);
  for (const plot of allPlots(state)) {
    if (plot.crop !== null && !plot.weed) {
      if (plot.moisture >= MOISTURE_TO_GROW) {
        plot.progress = Math.min(1, plot.progress + dailyGrowth(CROPS[plot.crop], season));
      }
    }
    plot.moisture = Math.max(0, plot.moisture - DAILY_DRYING);
  }
  // A weed sneaks in on some nights, on a plot that is not empty of trouble.
  if (random() < 0.45) {
    const empties = allPlots(state).filter((p) => p.crop === null && !p.weed);
    if (empties.length > 0) {
      const pick = empties[Math.floor(random() * empties.length)];
      pick.weed = true;
    }
  }
  state.day += 1;
  state.stats.days += 1;
  if (state.day > DAYS_PER_SEASON) {
    state.day = 1;
    state.seasonIndex = (state.seasonIndex + 1) % SEASONS.length;
    if (state.seasonIndex === 0) state.year += 1;
    state.message = `${seasonName(state)} arrives in the hollow — new favourites, new chances.`;
  } else {
    state.message = `Day ${state.day} of ${seasonName(state)}. The garden wakes up damp and hopeful.`;
  }
  state.messageAt = Date.now();
}
