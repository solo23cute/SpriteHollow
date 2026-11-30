/* The Band Table: the playable edge of the 1,000-tier ladder.

   The ladder itself is derived from facts the save already keeps. This layer
   adds only what a player earns by standing in a band: a raid clear, a ranked
   rival result, a one-time seal, and the vigil that brings Cindralith home.
   All progress is small integer state, cleaned at the save boundary. */

const BAND_TABLE_VERSION = 1;
const BAND_TABLE_MIN_RATING = 800;
const BAND_TABLE_MAX_RATING = 3000;
const BAND_TABLE_WEEK_EPOCH = Date.UTC(2024, 0, 1);

/* A deterministic weekly rule keeps the ten trials from becoming solved once.
   Nothing is stored: the week number picks the rule, so every device and a
   reload agree without a server. */
const BAND_TABLE_WEEKLY = [
  { key: 'ember', name: 'Ember Week', icon: '🔥', blurb: 'Strikes deal 20% more damage.', damage: 1.2 },
  { key: 'guardian', name: 'Guardian Week', icon: '🛡️', blurb: 'Guard restores 6 more health and softens 4 more damage.', guardHeal: 6, guard: 4 },
  { key: 'focus', name: 'Focus Week', icon: '✦', blurb: 'Focus stacks to 4 instead of 3.', focusCap: 4 },
  { key: 'swift', name: 'Swift Week', icon: '💨', blurb: 'Band enemies deal 10% less damage.', incoming: 0.9 },
  { key: 'gilded', name: 'Gilded Week', icon: '🪙', blurb: 'Raid and rival coin rewards are 25% higher.', coins: 1.25 },
];

function bandTableWeekIndex(now) {
  const date = new Date(Number(now) || Date.now());
  const monday = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const weekday = monday.getUTCDay() || 7;
  monday.setUTCDate(monday.getUTCDate() - (weekday - 1));
  return Math.floor((monday.getTime() - BAND_TABLE_WEEK_EPOCH) / (7 * 86400000));
}

function bandTableWeeklyModifier(now) {
  const index = bandTableWeekIndex(now);
  const row = BAND_TABLE_WEEKLY[((index % BAND_TABLE_WEEKLY.length) + BAND_TABLE_WEEKLY.length) % BAND_TABLE_WEEKLY.length];
  return { ...row, index };
}

/* The first hollow is the seat, not a raid tier. Every other band gets one
   boss, one rival and one seal. `raidHp` / `pvpHp` are deliberately modest:
   the tier power curve decides the pace, not a wall of inflated numbers. */
const BAND_TABLE_TRIALS = [
  { key: 'mortal', boss: 'The Unnamed Gardener', rival: 'The First Keeper', mechanic: 'No immunity, no gimmick. Learn Strike, Focus and Guard.', raidHp: 80, pvpHp: 90, pvpRating: 900, rewardCoins: 140, sealCoins: 120, seal: 'Mortal Seal' },
  { key: 'hollow', boss: 'The Hollow King’s Champion', rival: 'The Gilded Sentinel', mechanic: 'The champion guards every third turn. Break the guard with Focus.', raidHp: 95, pvpHp: 105, pvpRating: 1020, rewardCoins: 180, sealCoins: 160, seal: 'Hollow Seal' },
  { key: 'void', boss: 'The Absent Throne', rival: 'The Hollow Echo', mechanic: 'The throne repeats your last stance. Change rhythm or be answered.', raidHp: 110, pvpHp: 120, pvpRating: 1140, rewardCoins: 220, sealCoins: 200, seal: 'Void Seal' },
  { key: 'dream', boss: 'The Sleeper Beneath', rival: 'The Lucid Twin', mechanic: 'The dream punishes repetition. Every fourth turn hits harder.', raidHp: 125, pvpHp: 135, pvpRating: 1260, rewardCoins: 260, sealCoins: 240, seal: 'Dream Seal' },
  { key: 'creator', boss: 'The Unfinished God', rival: 'The Blueprint', mechanic: 'The god rebuilds its guard. Focus then Strike is the clean answer.', raidHp: 140, pvpHp: 150, pvpRating: 1380, rewardCoins: 300, sealCoins: 280, seal: 'Creator Seal' },
  { key: 'cosmic', boss: 'The Star That Learned Hunger', rival: 'The Orbit Duelist', mechanic: 'Gravity makes every guard worth less. Keep moving.', raidHp: 155, pvpHp: 165, pvpRating: 1500, rewardCoins: 340, sealCoins: 320, seal: 'Cosmic Seal' },
  { key: 'multiverse', boss: 'Every Version at Once', rival: 'The Other You', mechanic: 'The boss mirrors your stance. The rival mirrors your patience.', raidHp: 170, pvpHp: 180, pvpRating: 1620, rewardCoins: 380, sealCoins: 360, seal: 'Multiverse Seal' },
  { key: 'origin', boss: 'The Lanternless Flame', rival: 'The First Ember', mechanic: 'The first fire tests whether you can carry heat without spending it.', raidHp: 185, pvpHp: 195, pvpRating: 1740, rewardCoins: 420, sealCoins: 400, seal: 'Origin Seal' },
  { key: 'architect', boss: 'The Living Blueprint', rival: 'The Realmwright', mechanic: 'The blueprint redraws the floor. Guard early and strike last.', raidHp: 200, pvpHp: 210, pvpRating: 1860, rewardCoins: 460, sealCoins: 440, seal: 'Architect Seal' },
  { key: 'beyond', boss: 'The Last Name', rival: 'The Beyond', mechanic: 'No new rule. Everything you have learned, at once.', raidHp: 215, pvpHp: 225, pvpRating: 1980, rewardCoins: 500, sealCoins: 480, seal: 'Beyond Seal' },
];

/* Cindralith is not an egg in a band pool. It is the Origin creature choosing
   to be found, so the vigil reads three existing kinds of progress. */
const BAND_TABLE_VIGIL = Object.freeze({
  band: 'creator',
  seals: 3,
  name: 'Cindralith’s Vigil',
  icon: '🔥',
  blurb: 'The Last Lantern does not hatch. It decides the Hollow has earned a keeper.',
});

function bandTableInt(value, min, max) {
  const number = Math.floor(Number(value) || 0);
  return Math.max(min, Math.min(max, number));
}

function bandTableClean(raw) {
  const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const savedTrials = source.trials && typeof source.trials === 'object' ? source.trials : {};
  const trials = {};
  BAND_TABLE_TRIALS.forEach((trial) => {
    const saved = savedTrials[trial.key] && typeof savedTrials[trial.key] === 'object' ? savedTrials[trial.key] : {};
    trials[trial.key] = {
      raidWins: bandTableInt(saved.raidWins, 0, 9999),
      raidBest: bandTableInt(saved.raidBest, 0, 999999),
      pvpWins: bandTableInt(saved.pvpWins, 0, 9999),
      pvpLosses: bandTableInt(saved.pvpLosses, 0, 9999),
      pvpRating: bandTableInt(saved.pvpRating === undefined ? trial.pvpRating : saved.pvpRating, BAND_TABLE_MIN_RATING, BAND_TABLE_MAX_RATING),
    };
  });
  const known = new Set(BAND_TABLE_TRIALS.map((trial) => trial.key));
  const seals = Array.from(new Set((Array.isArray(source.seals) ? source.seals : [])
    .filter((key) => typeof key === 'string' && known.has(key))));
  const seen = Array.from(new Set((Array.isArray(source.seen) ? source.seen : [])
    .filter((key) => typeof key === 'string' && known.has(key))));
  return {
    v: BAND_TABLE_VERSION,
    trials,
    seals,
    seen,
    cindralith: !!source.cindralith,
    cindralithAt: bandTableInt(source.cindralithAt, 0, 0x7fffffffffff),
  };
}

function bandTableTrialList() {
  return BAND_TABLE_TRIALS.map((trial) => {
    const band = typeof TIER_BANDS_BY_KEY !== 'undefined' ? TIER_BANDS_BY_KEY[trial.key] : null;
    return {
      ...trial,
      band,
      name: band ? band.name : trial.key,
      icon: band ? band.icon : '🐉',
      accent: band ? band.accent : '#ffd166',
      from: band ? band.from : 1,
      to: band ? band.to : 100,
    };
  });
}

function bandTrialFor(key) {
  return bandTableTrialList().find((trial) => trial.key === String(key || '')) || null;
}

function bandTableHighestTier(save, now) {
  if (typeof tierForSprite !== 'function') return 0;
  const source = save && typeof save === 'object' ? save : {};
  const paths = source.ascension && source.ascension.paths && typeof source.ascension.paths === 'object'
    ? source.ascension.paths : {};
  const time = now === undefined ? Date.now() : now;
  return (Array.isArray(source.sprites) ? source.sprites : []).reduce((highest, sprite) => {
    if (!sprite || sprite.stage === 'egg' || sprite.retired) return highest;
    const info = tierForSprite(sprite, time, paths[String(sprite.id)] || null);
    return info ? Math.max(highest, Number(info.tier) || 0) : highest;
  }, 0);
}

/* What raises the next rung. This is guidance, not a second tier formula:
   base creatures move with age or line rarity; an ascended creature moves with
   bond; Cindralith and the First Hollow are already at their authored seats. */
function bandTableNextRung(sprite, now, pathKey) {
  if (!sprite || typeof tierForSprite !== 'function') return null;
  const info = tierForSprite(sprite, now, pathKey || null);
  if (!info) return null;
  if (sprite.cindralith) {
    return { current: info.tier, tier: info.tier, label: 'Ancient Flame V', need: 'The lantern is already kept.', kind: 'cindralith' };
  }
  if (pathKey === 'first') {
    return { current: info.tier, tier: info.tier, label: 'The First Hollow', need: 'The seat is held.', kind: 'seat' };
  }
  if (pathKey && typeof TIER_PATH_BANDS !== 'undefined' && TIER_PATH_BANDS[pathKey]) {
    const band = TIER_BANDS_BY_KEY[TIER_PATH_BANDS[pathKey]];
    const bond = Math.max(0, Math.min(100, Math.floor(Number(sprite.bond) || 0)));
    if (!band || bond >= 100) {
      return { current: info.tier, tier: null, label: band ? `${band.name} summit` : 'Band summit', need: 'Bond is at its ceiling.', kind: 'summit' };
    }
    const nextBond = Math.min(100, (Math.floor(bond / 5) + 1) * 5);
    const nextTier = Math.min(band.to, band.from + Math.floor(nextBond / 5));
    const rank = typeof tierRank === 'function' ? tierRank(nextTier) : null;
    return { current: info.tier, tier: nextTier, label: rank ? rank.label : `Tier ${nextTier}`, need: `Reach Bond ${nextBond}`, kind: 'bond' };
  }
  if (info.tier >= 100) {
    return { current: info.tier, tier: null, label: 'Mortal summit', need: 'Take an ascension path to climb into the bands.', kind: 'ascend' };
  }
  const nextTier = info.tier + 1;
  const rank = typeof tierRank === 'function' ? tierRank(nextTier, info.rank && info.rank.rarityName) : null;
  return { current: info.tier, tier: nextTier, label: rank ? rank.label : `Tier ${nextTier}`, need: 'Age or a rarer line', kind: 'mortal' };
}

function bandTableCindralithStatus(save, now) {
  const source = save && typeof save === 'object' ? save : {};
  const table = bandTableClean(source.bandTable);
  const hasSprite = (Array.isArray(source.sprites) ? source.sprites : []).some((sprite) => sprite && sprite.cindralith);
  const highest = bandTableHighestTier(source, now);
  const creatorWins = table.trials.creator ? table.trials.creator.raidWins : 0;
  const claimed = !!table.cindralith || hasSprite;
  /* The existing path map reaches Creator at its deepest. Gating the vigil on
     an Origin-band resident would make Cindralith require Cindralith, so the
     vigil stands at the highest band a creature can actually reach today. */
  const requirements = [
    { key: 'band', label: 'Reach the Creator band', met: highest >= 401, detail: highest ? `Highest creature T${highest}` : 'No grown creature yet' },
    { key: 'raid', label: 'Clear the Creator raid trial', met: creatorWins > 0, detail: `${creatorWins} clear${creatorWins === 1 ? '' : 's'}` },
    { key: 'seals', label: `Claim ${BAND_TABLE_VIGIL.seals} band seals`, met: table.seals.length >= BAND_TABLE_VIGIL.seals, detail: `${table.seals.length}/${BAND_TABLE_VIGIL.seals} seals` },
  ];
  return { table, highest, claimed, ready: !claimed && requirements.every((row) => row.met), requirements };
}

function bandTableSealRows(save, now) {
  const table = bandTableClean(save && save.bandTable);
  const highest = bandTableHighestTier(save, now);
  return bandTableTrialList().map((trial) => ({
    ...trial,
    highest,
    claimed: table.seals.includes(trial.key),
    ready: !table.seals.includes(trial.key) && highest >= trial.from,
  }));
}

if (typeof window !== 'undefined') {
  window.BAND_TABLE_TRIALS = BAND_TABLE_TRIALS;
  window.BAND_TABLE_VIGIL = BAND_TABLE_VIGIL;
  window.bandTableClean = bandTableClean;
  window.bandTableTrialList = bandTableTrialList;
  window.bandTrialFor = bandTrialFor;
  window.BAND_TABLE_WEEKLY = BAND_TABLE_WEEKLY;
  window.bandTableWeekIndex = bandTableWeekIndex;
  window.bandTableWeeklyModifier = bandTableWeeklyModifier;
  window.bandTableHighestTier = bandTableHighestTier;
  window.bandTableNextRung = bandTableNextRung;
  window.bandTableCindralithStatus = bandTableCindralithStatus;
  window.bandTableSealRows = bandTableSealRows;
}
