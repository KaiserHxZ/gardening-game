// Crop catalogue for Starpetal Garden: six original crops, each with its own
// grow time, cost, payoff and favourite season. Payoff doubles in the crop's
// favourite season, which is what makes "plant now vs wait" a real choice.
export const CROPS = [
  {
    id: 'sunberry',
    name: 'Sunberry',
    short: 'SUN',
    colour: '#e63946',
    leaf: '#2f9e44',
    days: 2,
    cost: 3,
    value: 8,
    season: 'Spring',
    shape: 'berry',
    blurb: 'Fast and sunny',
  },
  {
    id: 'starcarrot',
    name: 'Starcarrot',
    short: 'CAR',
    colour: '#f4841c',
    leaf: '#37b24d',
    days: 2,
    cost: 4,
    value: 10,
    season: 'Summer',
    shape: 'carrot',
    blurb: 'Quick summer root',
  },
  {
    id: 'moonbean',
    name: 'Moonbean',
    short: 'BEA',
    colour: '#9775fa',
    leaf: '#4c6ef5',
    days: 3,
    cost: 5,
    value: 14,
    season: 'Summer',
    shape: 'vine',
    blurb: 'Climbs by moonlight',
  },
  {
    id: 'velvetpea',
    name: 'Velvetpea',
    short: 'PEA',
    colour: '#20c997',
    leaf: '#2b8a3e',
    days: 3,
    cost: 5,
    value: 15,
    season: 'Autumn',
    shape: 'pod',
    blurb: 'Soft pods, slow gold',
  },
  {
    id: 'dawnpepper',
    name: 'Dawnpepper',
    short: 'PEP',
    colour: '#fab005',
    leaf: '#2f9e44',
    days: 4,
    cost: 8,
    value: 24,
    season: 'Autumn',
    shape: 'pepper',
    blurb: 'Long grow, big dawn',
  },
  {
    id: 'cloudmelon',
    name: 'Cloudmelon',
    short: 'MEL',
    colour: '#69db7c',
    leaf: '#1971c2',
    days: 4,
    cost: 9,
    value: 26,
    season: 'Winter',
    shape: 'melon',
    blurb: 'Winter giant',
  },
];

export function cropById(id) {
  return CROPS.find((crop) => crop.id === id) || null;
}

export function growthStageName(growth) {
  if (growth <= 0) return 'Seed';
  if (growth < 35) return 'Sprout';
  if (growth < 70) return 'Growing';
  if (growth < 100) return 'Flowering';
  return 'Ripe';
}

export function cropValueInSeason(crop, seasonName) {
  return crop.season === seasonName ? crop.value * 2 : crop.value;
}
