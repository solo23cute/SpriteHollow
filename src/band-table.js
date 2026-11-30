/* Band Table actions. The table's rewards are deliberately narrow: one-time
   seals, a raid clear, and a ranked rival rating. Cindralith's vigil is the
   only place the authored Origin creature enters a save. */

function bandTableState() {
  if (!state.bandTable || typeof state.bandTable !== 'object' || !state.bandTable.trials) {
    state.bandTable = typeof bandTableClean === 'function'
      ? bandTableClean(state.bandTable)
      : { v: 1, trials: {}, seals: [], seen: [], cindralith: false, cindralithAt: 0 };
  }
  return state.bandTable;
}

function bandTableEntry(trial) {
  const table = bandTableState();
  if (!table.trials[trial.key]) table.trials[trial.key] = bandTableClean(null).trials[trial.key];
  return table.trials[trial.key];
}

Object.assign(Actions, {
  claimBandSeal(bandKey) {
    const trial = typeof bandTrialFor === 'function' ? bandTrialFor(bandKey) : null;
    if (!trial) return { ok: false, reason: 'band' };
    const table = bandTableState();
    if (table.seals.includes(trial.key)) return { ok: false, reason: 'claimed', trial };
    const highest = bandTableHighestTier(state, Date.now());
    if (highest < trial.from) return { ok: false, reason: 'locked', need: trial.from, highest, trial };
    const coins = Math.max(0, Number(trial.sealCoins) || 0);
    table.seals.push(trial.key);
    if (!table.seen.includes(trial.key)) table.seen.push(trial.key);
    addCoinsRaw(coins);
    awardKeeperXpRaw(100 + trial.from, 'exploration');
    commit('claimBandSeal', { band: trial.key, coins, seals: table.seals.length });
    toast(`${trial.seal} claimed — +${coins} coins. ${table.seals.length} seal${table.seals.length === 1 ? '' : 's'} now stand at the table.`, trial.icon);
    return { ok: true, trial, seal: trial.seal, coins, seals: table.seals.length };
  },

  recordBandTrial(bandKey, mode, score, win) {
    const trial = typeof bandTrialFor === 'function' ? bandTrialFor(bandKey) : null;
    if (!trial) return { ok: false, reason: 'band' };
    if (mode !== 'raid' && mode !== 'pvp') return { ok: false, reason: 'mode' };
    const table = bandTableState();
    const entry = bandTableEntry(trial);
    const cleanScore = Math.max(0, Math.min(999999, Math.floor(Number(score) || 0)));
    const weekly = typeof bandTableWeeklyModifier === 'function' ? bandTableWeeklyModifier(Date.now()) : null;
    const coinBoost = weekly && Number(weekly.coins) > 0 ? Number(weekly.coins) : 1;
    let coins = 0;
    let xp = 0;
    let first = false;
    let rating = entry.pvpRating;
    if (mode === 'raid') {
      if (win) {
        first = entry.raidWins === 0;
        entry.raidWins += 1;
        entry.raidBest = Math.max(entry.raidBest, cleanScore);
        coins = Math.round((first ? trial.rewardCoins * 2 : trial.rewardCoins) * coinBoost);
        xp = first ? 150 : 80;
        addCoinsRaw(coins);
        awardKeeperXpRaw(xp, 'exploration');
      }
    } else {
      if (win) {
        entry.pvpWins += 1;
        entry.pvpRating = Math.min(BAND_TABLE_MAX_RATING, entry.pvpRating + 24);
        coins = Math.round(trial.rewardCoins * coinBoost);
        xp = 70;
        addCoinsRaw(coins);
        awardKeeperXpRaw(xp, 'exploration');
      } else {
        entry.pvpLosses += 1;
        entry.pvpRating = Math.max(BAND_TABLE_MIN_RATING, entry.pvpRating - 12);
      }
      rating = entry.pvpRating;
    }
    if (!table.seen.includes(trial.key)) table.seen.push(trial.key);
    commit('bandTrial', { band: trial.key, mode, win: !!win, score: cleanScore, coins, rating });
    return { ok: true, trial, mode, win: !!win, first, coins, xp, score: cleanScore, rating, entry: { ...entry } };
  },

  claimCindralith() {
    const status = bandTableCindralithStatus(state, Date.now());
    if (status.claimed) return { ok: false, reason: 'claimed' };
    if (!status.ready) return { ok: false, reason: 'requirements', missing: status.requirements.filter((row) => !row.met).map((row) => row.label) };
    const now = Date.now();
    const sprite = makeSprite({
      element: 'fire',
      name: 'Cindralith',
      stage: 'ancient',
      level: 500,
      bond: 100,
      gen: 5,
      palette: 'native',
      pattern: 'star',
      accessory: 'crown',
      variant: 'galaxy',
      shiny: true,
      shinyRolled: true,
      hatch: 100,
      born: now - 800 * 86400000,
      lineage: ['The Origin Nexus'],
    });
    sprite.cindralith = true;
    sprite.cindralithAt = now;
    sprite.needs = { hunger: 100, energy: 100, joy: 100, clean: 100 };
    state.sprites.push(sprite);
    if (!state.activeId) state.activeId = sprite.id;
    const table = bandTableState();
    table.cindralith = true;
    table.cindralithAt = now;
    if (!table.seen.includes('origin')) table.seen.push('origin');
    awardKeeperXpRaw(300, 'exploration');
    commit('cindralith', { spriteId: sprite.id, tier: 745 });
    toast('Cindralith has chosen the Hollow. The Last Lantern is home.', '🔥');
    return { ok: true, sprite, tier: 745 };
  },
});
