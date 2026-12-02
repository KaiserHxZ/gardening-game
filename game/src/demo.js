// Demo states for screenshots: the game itself honours ?shot= in its URL and
// sets up a real, playable state. No image is ever edited afterwards.
import { seasonForDay } from './state.js';
import { weatherForDay } from './weather.js';

export function applyDemoShot(state, shot) {
  if (shot === 'growth') {
    state.day = 8;
    state.coins = 73;
    state.score = 41;
    state.weather = weatherForDay(8);
    state.tool = 'harvest';
    state.message = 'Summer day 3: ripe crops are ready to pick!';
    const ripe = [
      [0, 'sunberry'], [1, 'starcarrot'], [3, 'velvetpea'],
      [4, 'dawnpepper'], [9, 'moonbean'], [12, 'cloudmelon'],
    ];
    for (const [index, id] of ripe) {
      state.plots[index].crop = id;
      state.plots[index].growth = 100;
      state.plots[index].moisture = 70;
    }
    state.plots[2].crop = 'moonbean';
    state.plots[2].growth = 45;
    state.plots[6].crop = 'cloudmelon';
    state.plots[6].growth = 62;
    state.harvest.sunberry = 6;
    state.harvest.starcarrot = 4;
    state.harvest.moonbean = 2;
    return;
  }
  if (shot === 'summary') {
    state.day = 20;
    state.coins = 128;
    state.score = 96;
    state.weather = 'Sunny';
    state.summary = {
      finalScore: 262,
      coins: 128,
      harvestTotal: 18,
      harvestValue: 38,
      rewards: ['Spring', 'Summer', 'Autumn', 'Winter'],
    };
    state.message = 'The year is done. Here is your season summary.';
    return;
  }
  // Default and 'cover': the inherited garden, watering can in hand, every
  // required element visible in the first frame.
  state.tool = 'can';
  state.weather = weatherForDay(state.day);
  state.plots[5].pest = true;
  state.plots[5].crop = 'velvetpea';
  state.plots[5].growth = 55;
  state.message = 'Cover garden: seeds, sprouts, flowers and ripe crops side by side.';
}

export function shotFromUrl(search) {
  const params = new URLSearchParams(search);
  return params.get('shot') || 'cover';
}

export function seasonLabelForDay(day) {
  return seasonForDay(day).name;
}
