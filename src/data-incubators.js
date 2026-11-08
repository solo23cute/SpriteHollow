/* Incubator Nursery Data & Mechanics.
   Provides Warm, Crystal, and Cosmic Incubators for accelerating egg hatching and boosting mutation chances. */

const INCUBATOR_TYPES = {
  warm: { key: 'warm', name: 'Warm Lamp', icon: '🪔', speedMult: 1.5, mutBonus: 0.05, cost: 0, desc: 'Cozy lamp warmth. Eggs hatch 50% faster.' },
  crystal: { key: 'crystal', name: 'Crystal Prism', icon: '💎', speedMult: 2.5, mutBonus: 0.15, cost: 150, desc: 'Refracts starlight. Eggs hatch 2.5x faster with +15% mutation chance.' },
  cosmic: { key: 'cosmic', name: 'Cosmic Nebula', icon: '🌌', speedMult: 5.0, mutBonus: 0.30, cost: 300, desc: 'Infused with cosmic dust. Eggs hatch 5x faster with +30% mutation chance.' },
  warmer: { key: 'warmer', name: 'Ember Warmer', icon: '🔥', speedMult: 7.5, mutBonus: 0.40, cost: 600, desc: 'A banked ember bed. Eggs hatch 7.5x faster with +40% mutation chance.' },
  chill: { key: 'chill', name: 'Chill Stone', icon: '❄️', speedMult: 1.6, mutBonus: 0.08, cost: 0, desc: 'Cooling stone. Frozen puff eggs only warm here.' },
  off: { key: 'off', name: 'Heat off', icon: '⭕', speedMult: 1, mutBonus: 0, cost: 0, desc: 'No heat at all. Eggs warm at their own slow pace.' },
};
const INCUBATOR_KEYS = Object.keys(INCUBATOR_TYPES);

function getIncubatorState() {
  if (typeof state === 'undefined') return {};
  if (!state.incubators) state.incubators = { warm: true, crystal: false, cosmic: false, warmer: false, chill: true, off: true, active: 'warm', slots: {} };
  state.incubators.warm = true;
  state.incubators.chill = true;
  state.incubators.off = true;
  if (state.incubators.warmer === undefined) state.incubators.warmer = false;
  if (!INCUBATOR_TYPES[state.incubators.active] || !state.incubators[state.incubators.active]) state.incubators.active = 'warm';
  return state.incubators;
}

function activeIncubator() {
  const st = getIncubatorState();
  return INCUBATOR_TYPES[st.active] || INCUBATOR_TYPES.warm;
}

function unlockIncubator(key) {
  const inc = INCUBATOR_TYPES[key];
  if (!inc || state.coins < inc.cost) return { ok: false, reason: 'coins' };
  const st = getIncubatorState();
  if (st[key]) return { ok: false, reason: 'unlocked' };
  state.coins -= inc.cost;
  st[key] = true;
  return { ok: true, key };
}
