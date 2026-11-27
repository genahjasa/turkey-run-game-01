// Gobble Dash: The Great Turkey Escape — tuning, palette and stage table.
// One job: every number and colour the rest of the game reads, in one place.

export const VIEW_W = 960;
export const VIEW_H = 540;
export const GROUND_Y = 462;
export const TURKEY_X = 230;
export const ESCAPE_METERS = 1000;
export const PX_PER_METER = 40;

export const PHYSICS = {
  gravity: 2300,
  jumpVelocity: -980,
  flapVelocity: -800,
  maxFall: 1200,
  baseSpeed: 265,
  maxSpeed: 540,
  turboMultiplier: 1.45,
  turboSeconds: 3,
  invincibleSeconds: 1.6,
};

export const FARMER = {
  startGap: 150,
  maxGap: 170,
  caughtAt: 0,
  driftPerSecond: -1.4,
  hitPenalty: 30,
  cornBonus: 3,
  hideBonus: 14,
  featherBonus: 10,
};

// Autumn palette: burnt orange, corn gold, barn red, leaf green, dusk plum.
export const PALETTE = {
  skyTop: '#f7b267',
  skyMid: '#f4845f',
  skyBottom: '#e3646e',
  sun: '#ffd166',
  cloud: '#fff3e0',
  hillFar: '#b08954',
  hillNear: '#7d5a3c',
  ground: '#8a5a33',
  groundTop: '#a9713f',
  grass: '#7fae4c',
  barnRed: '#a63d2f',
  barnRoof: '#6e2b20',
  cornGreen: '#5e8c3a',
  cornGold: '#e9b44c',
  turkeyBrown: '#8d5a2b',
  turkeyDark: '#6b421e',
  turkeyCream: '#f3e2c7',
  turkeyRed: '#c0392b',
  farmerShirt: '#3e6fb0',
  farmerOveralls: '#2f4d6d',
  farmerSkin: '#e8b98a',
  farmerHat: '#d9a441',
  knifeSteel: '#dfe6ea',
  knifeHandle: '#4a3226',
  fireCore: '#ffcf3f',
  fireMid: '#ff7b2f',
  fireEdge: '#e2483d',
  hay: '#e3b505',
  hudPanel: 'rgba(43, 24, 12, 0.72)',
  hudText: '#fff6e5',
  accent: '#ffd166',
  danger: '#ff5252',
};

// The run crosses three places; each changes the scenery, the danger mix
// and how fast new danger arrives. Farmyard -> Cornfield -> Kitchen Yard.
export const STAGES = [
  {
    name: 'Farmyard',
    from: 0,
    to: 333,
    sky: ['#f7b267', '#f4845f', '#e3646e'],
    spawnEvery: [520, 780],
    knives: 0.22,
    fires: 0.16,
    fences: 0.34,
    hay: 0.16,
    corn: 0.55,
    banner: 'STAGE 1 · THE FARMYARD',
  },
  {
    name: 'Cornfield',
    from: 333,
    to: 666,
    sky: ['#f2c14e', '#e07b39', '#b4503c'],
    spawnEvery: [440, 660],
    knives: 0.3,
    fires: 0.22,
    fences: 0.3,
    hay: 0.12,
    corn: 0.5,
    banner: 'STAGE 2 · THE CORNFIELD',
  },
  {
    name: 'Kitchen Yard',
    from: 666,
    to: 1000,
    sky: ['#e88a4f', '#c65a4a', '#7e2f4d'],
    spawnEvery: [370, 560],
    knives: 0.38,
    fires: 0.3,
    fences: 0.26,
    hay: 0.1,
    corn: 0.45,
    banner: 'FINAL STAGE · THE KITCHEN YARD',
  },
];

export function stageFor(meters) {
  for (const s of STAGES) if (meters < s.to) return s;
  return STAGES[STAGES.length - 1];
}

export function stageIndexFor(meters) {
  for (let i = 0; i < STAGES.length; i++) if (meters < STAGES[i].to) return i;
  return STAGES.length - 1;
}
