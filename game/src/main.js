// Game loop and actions for Starpetal Garden. Planting, watering and
// harvesting happen instantly on the click; the day-end is one clean step.
import { CROPS, cropById, cropValueInSeason } from './crops.js';
import {
  createGardenState, applyDayEnd, seasonForDay, TOTAL_DAYS,
} from './state.js';
import { weatherForDay, pickPestIndexes } from './weather.js';
import { drawGarden } from './render.js';
import { attachGardenInput } from './input.js';
import { playGardenTone, toggleGardenMute } from './audio.js';
import { applyDemoShot, shotFromUrl } from './demo.js';

const canvas = document.getElementById('gardenCanvas');
const ctx = canvas.getContext('2d');

let state = createGardenState();
state.weather = weatherForDay(state.day);
applyDemoShot(state, shotFromUrl(window.location.search));

export function selectCrop(cropId) {
  state.selectedCrop = cropId;
  state.tool = 'seed';
  const crop = cropById(cropId);
  state.message = `Seed in hand: ${crop.name} (${crop.cost} coins, ${crop.days} days, best in ${crop.season}). Click an empty plot.`;
  playGardenTone(state, 'plant');
  drawGarden(ctx, state, canvas.width, canvas.height);
}

export function selectTool(tool) {
  state.tool = tool;
  state.message = tool === 'can'
    ? 'Watering can in hand. Click a plot to water it.'
    : tool === 'harvest'
      ? 'Harvest tool in hand. Click a ripe crop to pick it.'
      : 'Seed tool in hand. Pick a seed below, then a plot.';
  drawGarden(ctx, state, canvas.width, canvas.height);
}

export function useToolOnPlot(index) {
  const plot = state.plots[index];
  if (plot.pest) {
    plot.pest = false;
    state.shooedToday += 1;
    state.score += 2;
    state.message = 'Glow-moth shooed! +2 score. The plant is safe.';
    playGardenTone(state, 'shoo');
    drawGarden(ctx, state, canvas.width, canvas.height);
    return;
  }
  if (state.tool === 'can') {
    if (state.water <= 0) {
      state.message = 'Tank is empty! Click the water barrel (or press R) to refill.';
      playGardenTone(state, 'error');
    } else {
      state.water -= 1;
      plot.moisture = Math.min(100, plot.moisture + 40);
      plot.fertility = Math.min(100, plot.fertility + 4);
      state.message = `Watered plot ${index + 1}. Moisture ${Math.round(plot.moisture)}% — growth carries into tomorrow.`;
      playGardenTone(state, 'water');
    }
  } else if (state.tool === 'seed') {
    const crop = cropById(state.selectedCrop);
    if (plot.crop) {
      state.message = 'That plot is already planted. Water it or wait for it to ripen.';
      playGardenTone(state, 'error');
    } else if (state.seeds[crop.id] <= 0) {
      state.message = `No ${crop.name} seeds left. Earn coins by harvesting ripe crops.`;
      playGardenTone(state, 'error');
    } else if (state.coins < crop.cost) {
      state.message = `Not enough coins for ${crop.name} (${crop.cost} coins). Harvest something ripe first.`;
      playGardenTone(state, 'error');
    } else {
      state.seeds[crop.id] -= 1;
      state.coins -= crop.cost;
      plot.crop = crop.id;
      plot.growth = 0;
      plot.moisture = Math.max(plot.moisture, 45);
      state.message = `Planted ${crop.name}! It needs ${crop.days} days. Best payoff in ${crop.season}.`;
      playGardenTone(state, 'plant');
    }
  } else if (state.tool === 'harvest') {
    if (!plot.crop) {
      state.message = 'Nothing to pick here. Plant a seed first.';
      playGardenTone(state, 'error');
    } else if (plot.growth < 100) {
      state.message = `${cropById(plot.crop).name} is not ripe yet — water it and end the day.`;
      playGardenTone(state, 'error');
    } else {
      const crop = cropById(plot.crop);
      const season = seasonForDay(state.day);
      const value = cropValueInSeason(crop, season.name);
      state.harvest[crop.id] += 1;
      state.coins += value;
      state.score += value;
      state.message = `Picked ${crop.name} for ${value} coins${crop.season === season.name ? ' (season bonus x2!)' : ''}.`;
      plot.crop = null;
      plot.growth = 0;
      playGardenTone(state, 'harvest');
    }
  }
  drawGarden(ctx, state, canvas.width, canvas.height);
}

export function endGardenDay() {
  if (state.summary) return;
  const weather = weatherForDay(state.day + 1 <= TOTAL_DAYS ? state.day + 1 : state.day);
  const pests = pickPestIndexes(state, state.day % 3 === 0 ? 2 : 1, Math.random);
  const result = applyDayEnd(state, weather, pests);
  state.weather = weatherForDay(state.day);
  if (state.summary) {
    state.message = 'The year is done — see your season summary!';
  } else {
    state.message = `Day ${state.day}: ${result.grown} crops grew, ${result.pests} pest(s) arrived${result.reward ? `, ${seasonForDay(state.day - 1).name} fair paid +${result.reward} coins` : ''}. ${state.weather} today.`;
  }
  state.shooedToday = 0;
  playGardenTone(state, 'day');
  drawGarden(ctx, state, canvas.width, canvas.height);
}

export function refillWater() {
  state.water = state.waterMax;
  state.message = 'Water tank refilled from the rain barrel.';
  playGardenTone(state, 'water');
  drawGarden(ctx, state, canvas.width, canvas.height);
}

export function restartGarden() {
  state = createGardenState();
  state.weather = weatherForDay(state.day);
  applyDemoShot(state, 'cover');
  state.summary = null;
  state.day = 1;
  state.message = 'A fresh year in Starpetal Garden. Water, plant, harvest!';
  drawGarden(ctx, state, canvas.width, canvas.height);
}

export function toggleMute() {
  const muted = toggleGardenMute(state);
  state.message = muted ? 'Sound off.' : 'Sound on.';
  drawGarden(ctx, state, canvas.width, canvas.height);
}

export function cropCatalogue() {
  return CROPS.map((crop) => crop.name).join(', ');
}

attachGardenInput(canvas, state, {
  selectCrop, selectTool, useToolOnPlot, endGardenDay, refillWater, restartGarden, toggleMute,
});
drawGarden(ctx, state, canvas.width, canvas.height);
