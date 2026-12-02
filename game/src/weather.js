// Weather and pests: a fixed 5-day cycle per season keeps the game fair and
// readable, while pests are picked from planted plots each morning.
export const WEATHER_CYCLE = ['Sunny', 'Cloudy', 'Rain', 'Sunny', 'Heatwave'];

export function weatherForDay(day) {
  return WEATHER_CYCLE[(day - 1) % WEATHER_CYCLE.length];
}

export function weatherHint(weather) {
  if (weather === 'Rain') return 'Rain: soil soaks, tank refills';
  if (weather === 'Heatwave') return 'Heatwave: soil dries fast';
  if (weather === 'Cloudy') return 'Cloudy: steady growing';
  return 'Sunny: good growing';
}

export function pickPestIndexes(state, count, randomValue) {
  const planted = state.plots
    .map((plot, index) => ({ plot, index }))
    .filter(({ plot }) => plot.crop && plot.growth < 100 && !plot.pest)
    .map(({ index }) => index);
  const picks = [];
  const pool = [...planted];
  while (pool.length > 0 && picks.length < count) {
    const at = Math.floor(randomValue() * pool.length);
    picks.push(pool.splice(at, 1)[0]);
  }
  return picks;
}

export function pestWarning(state) {
  const count = state.plots.filter((plot) => plot.pest).length;
  return count === 0 ? 'No pests today' : `${count} glow-moth${count > 1 ? 's' : ''}! Click a plot to shoo it.`;
}
