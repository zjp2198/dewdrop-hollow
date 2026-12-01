// crops.js — the plants of Dewdrop Hollow: five original crops, each with its
// own schedule, price, favourite season and look. Growth is measured in days of
// watering: a plot only grows on a day it stayed damp enough.

export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const DAYS_PER_SEASON = 7;
export const SEASON_COLORS = {
  Spring: { sky: '#bfe8c9', leaf: '#7bc47f', accent: '#f4a7c3' },
  Summer: { sky: '#bfe6f2', leaf: '#4da34d', accent: '#ffd94d' },
  Autumn: { sky: '#f2d3a0', leaf: '#c97b2d', accent: '#e0642f' },
  Winter: { sky: '#d7e6f2', leaf: '#7fa3b8', accent: '#a8d8ea' },
};

// One crop definition. daysToGrow is the number of watered days from seed to
// ripe. bestSeason grows 30% faster, worstSeason 30% slower.
export const CROPS = {
  radish: {
    id: 'radish',
    name: 'Ember Radish',
    daysToGrow: 2,
    seedCost: 3,
    sellPrice: 7,
    bestSeason: 'Spring',
    worstSeason: 'Winter',
    leaf: '#5da24a',
    fruit: '#e14b4b',
    blurb: 'Quick and fiery. Ready in two watered days.',
  },
  sunpetal: {
    id: 'sunpetal',
    name: 'Sunpetal',
    daysToGrow: 3,
    seedCost: 5,
    sellPrice: 12,
    bestSeason: 'Summer',
    worstSeason: 'Winter',
    leaf: '#4d8a3d',
    fruit: '#ffc93d',
    blurb: 'A flower that follows the sun. Loves Summer.',
  },
  moonberry: {
    id: 'moonberry',
    name: 'Moonberry',
    daysToGrow: 4,
    seedCost: 8,
    sellPrice: 20,
    bestSeason: 'Autumn',
    worstSeason: 'Summer',
    leaf: '#5b4a8a',
    fruit: '#8a5fd0',
    blurb: 'Dusky berries that ripen as the nights lengthen.',
  },
  gourd: {
    id: 'gourd',
    name: 'Cloud Gourd',
    daysToGrow: 5,
    seedCost: 12,
    sellPrice: 30,
    bestSeason: 'Autumn',
    worstSeason: 'Spring',
    leaf: '#3d7a4d',
    fruit: '#e08a2f',
    blurb: 'Slow, heavy and worth the wait. An Autumn prize.',
  },
  frostmint: {
    id: 'frostmint',
    name: 'Frostmint',
    daysToGrow: 2,
    seedCost: 4,
    sellPrice: 9,
    bestSeason: 'Winter',
    worstSeason: 'Summer',
    leaf: '#4a9a8a',
    fruit: '#a8e8d8',
    blurb: 'Cool leaves that shrug off the frost. Winter-proof.',
  },
};

export const CROP_ORDER = ['radish', 'sunpetal', 'moonberry', 'gourd', 'frostmint'];

// Growth stages shown in the beds: 0 seed, 1 sprout, 2 leafy, 3 budding, 4 ripe.
export function growthStage(crop, progress) {
  if (!crop) return 0;
  if (progress >= 1) return 4;
  if (progress >= 0.72) return 3;
  if (progress >= 0.45) return 2;
  if (progress >= 0.18) return 1;
  return 0;
}

export function seasonMultiplier(crop, season) {
  if (crop.bestSeason === season) return 1.3;
  if (crop.worstSeason === season) return 0.7;
  return 1;
}

// How much a plot grows on one watered day, as a share of the whole journey.
export function dailyGrowth(crop, season) {
  return seasonMultiplier(crop, season) / crop.daysToGrow;
}

export function isRipe(plot) {
  return plot.crop !== null && plot.progress >= 1;
}
