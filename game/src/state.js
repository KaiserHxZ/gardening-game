// Garden state: one object holds everything a day-end needs to carry over.
// Moisture and fertility live on each plot and persist between days, so
// yesterday's watering still matters tomorrow.
import { CROPS, cropById } from './crops.js';

export const SEASONS = [
  { name: 'Spring', colour: '#94d82d', reward: 'Spring Fair +12 coins', rewardCoins: 12 },
  { name: 'Summer', colour: '#ffd43b', reward: 'Summer Fair +16 coins', rewardCoins: 16 },
  { name: 'Autumn', colour: '#ff922b', reward: 'Harvest Fair +20 coins', rewardCoins: 20 },
  { name: 'Winter', colour: '#74c0fc', reward: 'Frost Fair +24 coins', rewardCoins: 24 },
];

export const DAYS_PER_SEASON = 5;
export const TOTAL_DAYS = 20;
export const BED_NAMES = ['Bed A', 'Bed B', 'Bed C', 'Bed D', 'Bed E', 'Bed F'];

export function seasonForDay(day) {
  return SEASONS[Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON))];
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function emptyPlot() {
  return { crop: null, growth: 0, moisture: 55, fertility: 60, pest: false };
}

export function createGardenState() {
  const plots = [];
  for (let bed = 0; bed < 6; bed += 1) {
    for (let slot = 0; slot < 3; slot += 1) plots.push(emptyPlot());
  }
  const state = {
    day: 1,
    coins: 40,
    score: 0,
    water: 8,
    waterMax: 10,
    selectedCrop: 'sunberry',
    tool: 'can',
    seeds: {},
    harvest: {},
    plots,
    weather: 'Sunny',
    message: 'Welcome to Starpetal Garden! Water a plot, then plant a seed.',
    seasonRewards: [],
    summary: null,
    muted: false,
    shooedToday: 0,
  };
  for (const crop of CROPS) {
    state.seeds[crop.id] = 4;
    state.harvest[crop.id] = 0;
  }
  state.seeds.sunberry = 6;
  state.seeds.cloudmelon = 3;
  // An inherited garden: some beds already hold crops at different stages,
  // so the first frame already shows seed, sprout, growing and ripe plants.
  const inherited = [
    [0, 'sunberry', 100], [1, 'starcarrot', 55], [2, 'moonbean', 20],
    [3, 'velvetpea', 100], [4, 'dawnpepper', 72], [6, 'cloudmelon', 35],
    [7, 'sunberry', 8], [9, 'starcarrot', 100], [12, 'moonbean', 88],
  ];
  for (const [index, id, growth] of inherited) {
    state.plots[index].crop = id;
    state.plots[index].growth = growth;
    state.plots[index].moisture = 40 + ((index * 17) % 50);
  }
  state.harvest.sunberry = 3;
  state.harvest.starcarrot = 2;
  state.harvest.velvetpea = 1;
  return state;
}

export function harvestCount(state) {
  return Object.values(state.harvest).reduce((sum, n) => sum + n, 0);
}

export function seasonSummaryText(state) {
  const season = seasonForDay(state.day);
  return `${season.name} ends: ${season.reward}`;
}

// Advance one day: growth uses moisture, fertility and weather; rain refills
// water and soil; pests may arrive; a season ending pays its fair reward.
export function applyDayEnd(state, weather, pestIndexes) {
  const season = seasonForDay(state.day);
  const out = { grown: 0, dried: 0, pests: 0, reward: 0, notes: [] };
  for (const plot of state.plots) {
    if (plot.crop) {
      const crop = cropById(plot.crop);
      const moist = plot.moisture / 100;
      const fertile = 0.6 + (plot.fertility / 100) * 0.6;
      const weatherBoost = weather === 'Rain' ? 1.25 : weather === 'Heatwave' ? 0.7 : 1;
      const gain = Math.round((100 / crop.days) * (0.35 + moist * 0.75) * fertile * weatherBoost);
      const before = plot.growth;
      plot.growth = Math.min(100, plot.growth + gain);
      if (plot.growth > before) out.grown += 1;
      plot.fertility = Math.max(20, plot.fertility - 6);
    }
    plot.moisture = weather === 'Rain'
      ? Math.min(100, plot.moisture + 35)
      : Math.max(5, plot.moisture - (weather === 'Heatwave' ? 30 : 18));
    if (plot.moisture < 25) out.dried += 1;
  }
  for (const index of pestIndexes) {
    const plot = state.plots[index];
    if (plot && plot.crop && plot.growth < 100 && !plot.pest) {
      plot.pest = true;
      out.pests += 1;
    }
  }
  if (weather === 'Rain') state.water = state.waterMax;
  if (dayInSeason(state.day) === DAYS_PER_SEASON) {
    out.reward = season.rewardCoins;
    state.coins += season.rewardCoins;
    state.seasonRewards.push(season.name);
    out.notes.push(seasonSummaryText(state));
  }
  state.day += 1;
  if (state.day > TOTAL_DAYS) {
    const harvestValue = Object.entries(state.harvest)
      .reduce((sum, [id, n]) => sum + n * (cropById(id)?.value ?? 0), 0);
    state.summary = {
      finalScore: state.score + state.coins + harvestValue,
      coins: state.coins,
      harvestTotal: harvestCount(state),
      harvestValue,
      rewards: [...state.seasonRewards],
    };
  }
  return out;
}
