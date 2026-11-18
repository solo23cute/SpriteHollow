/* Cross-device save conflict chooser regression. */

async function runSaveConflictTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const waitFor = async (probe, label, timeout = 12000) => {
    const start = Date.now();
    let lastError = null;
    while (Date.now() - start < timeout) {
      try {
        const value = probe();
        if (value) return value;
      } catch (err) { lastError = err; }
      await sleep(50);
    }
    throw new Error(`timed out waiting for ${label}${lastError ? ` (${lastError.message})` : ''}`);
  };
  const sheetText = () => (document.querySelector('[data-save-conflict]') || {}).textContent || '';

  const incoming = {
    v: 2,
    started: true,
    createdAt: 500,
    savedAt: 3000,
    hollowName: 'Phone Hollow',
    coins: 800,
    activeId: 'incoming-only',
    theme: { scene: 'grove' },
    sprites: [
      { id: 'shared-a', name: 'Shared A', element: 'ember', stage: 'baby', level: 9, xp: 0, bond: 40, hatch: 100 },
      { id: 'incoming-only', name: 'Incoming Only', element: 'frost', stage: 'baby', level: 3, xp: 0, bond: 10, hatch: 100 },
      { id: 'shared-b', name: 'Shared B', element: 'water', stage: 'baby', level: 2, xp: 0, bond: 10, hatch: 100 },
    ],
    unlockedScenes: ['grove', 'cove'],
    wardrobe: ['hat', 'crown'],
    foodUnlocks: ['berry', 'cake'],
    vaultDoors: ['normal', 'fire'],
    guardiansBeaten: { normal: 2, fire: 1 },
    secretUnlocks: ['secret-one', 'secret-two'],
    stats: { hatches: 12, games: 4 },
    codeRedeems: { codeB: 1 },
    biomesVisited: ['grove', 'cove'],
    world: { badges: [{ key: 'cove', count: 2, first: 2, last: 2 }] },
    houses: { houseA: { id: 'houseA', name: 'House A', members: ['shared-a', 'incoming-only'], bond: 20, milestone: 100 } },
    homeUpgrades: { lamp: true },
    speciesHomes: { 'shared-a': { tier: 'oak', taps: { fruit: 1, canopy: 3 } } },
    inventory: { snacks: { water: 7 }, foods: { cake: 1 } },
    arcade: { coins: 20, monthClaims: ['b'] },
    seen: { intro: true, tour: false },
    flight: { startedAt: 1200, claimed: false, giftClaimed: true },
  };

  try {
    const SC = window.SaveCompare;
    check('SaveCompare is available', !!SC && SC.VERSION === 1);
    /* Boot gives the live save a fresh timestamp; anchor it for the comparison. */
    state.savedAt = 2000;

    const comparison = SC.compare(state, incoming);
    check('comparison shows sprite additions on both sides',
      comparison.sprites.onlyLeft.includes('device-only') && comparison.sprites.onlyRight.includes('incoming-only'),
      `${comparison.sprites.onlyLeft.join(',')} / ${comparison.sprites.onlyRight.join(',')}`);
    check('comparison shows shared sprites and better progress',
      comparison.sprites.shared === 2 && comparison.sprites.betterRight === 1,
      `${comparison.sprites.shared} shared · ${comparison.sprites.betterRight} better incoming`);
    check('comparison shows coin and date winners',
      comparison.coins.winner === 'right' && comparison.coins.delta === 300 && comparison.dates.newer === 'right',
      `${comparison.coins.left} -> ${comparison.coins.right} · ${comparison.dates.newer}`);
    const scenes = comparison.unlocks.groups.find((group) => group.key === 'scenes');
    check('comparison shows unlock additions', !!scenes && scenes.onlyRight.includes('cove'),
      scenes ? scenes.onlyRight.join(',') : 'no scenes group');

    const merged = SC.merge(state, incoming);
    const ids = merged.save.sprites.map((sprite) => sprite.id);
    const sharedA = merged.save.sprites.find((sprite) => sprite.id === 'shared-a');
    const sharedB = merged.save.sprites.find((sprite) => sprite.id === 'shared-b');
    check('merge keeps every unique sprite', ids.length === 4 && ids.includes('device-only') && ids.includes('incoming-only'), ids.join(','));
    check('merge keeps the more advanced copy of a shared sprite',
      sharedA.level === 9 && sharedB.level === 4, `${sharedA.level} / ${sharedB.level}`);
    check('merge keeps the larger coin balance instead of adding them', merged.save.coins === 800, String(merged.save.coins));
    check('merge unions unlocks and custom progress',
      merged.save.unlockedScenes.includes('cove')
        && merged.save.wardrobe.includes('crown')
        && merged.save.guardiansBeaten.fire === 1
        && merged.save.secretUnlocks.includes('secret-two')
        && merged.save.homeUpgrades.lamp === true
        && merged.save.codeRedeems.codeA === 1
        && merged.save.codeRedeems.codeB === 1,
      `${merged.save.unlockedScenes.length} scenes · ${merged.save.wardrobe.length} wardrobe`);
    check('merge keeps the best stats and both house members',
      merged.save.stats.hatches === 12
        && merged.save.stats.games === 4
        && merged.save.houses.houseA.members.includes('device-only')
        && merged.save.houses.houseA.members.includes('incoming-only')
        && merged.save.speciesHomes['shared-a'].taps.fruit === 2
        && merged.save.speciesHomes['shared-a'].taps.canopy === 3,
      `${merged.save.stats.hatches} hatches`);
    check('merge uses the newer save for settings and the save date',
      merged.save.savedAt === 3000 && merged.save.createdAt === 500 && merged.report.base === 'incoming',
      `${merged.save.savedAt} · ${merged.report.base}`);
    check('merge leaves both source saves unchanged',
      state.sprites.length === 3 && incoming.sprites.length === 3 && state.coins === 500,
      `${state.sprites.length} / ${incoming.sprites.length}`);

    const validation = SaveSchema.parse(JSON.stringify(merged.save));
    check('the merged save passes the schema boundary', validation.ok, validation.ok ? 'readable' : validation.error);

    /* The real save-code path must open the chooser instead of overwriting. */
    const applied = applySaveCode(incoming, { source: 'save code' });
    await waitFor(() => document.querySelector('[data-save-conflict]'), 'save conflict sheet');
    check('the save-code path opens the comparison chooser',
      sheetText().includes('Device Hollow')
        && sheetText().includes('Phone Hollow')
        && sheetText().includes('What merging keeps')
        && !!document.querySelector('[data-save-conflict-keep]')
        && !!document.querySelector('[data-save-conflict-use]')
        && !!document.querySelector('[data-save-conflict-merge]'),
      'device and incoming summaries');
    document.querySelector('[data-save-conflict-keep]').click();
    check('keeping this device changes nothing', (await applied) === false && state.coins === 500, String(state.coins));
    await waitFor(() => !document.querySelector('[data-save-conflict]'), 'chooser close');

    let captured = null;
    const choice = openSaveConflictChooser(incoming, {
      source: 'save code',
      onCommit: async (next, mode) => {
        captured = { next, mode };
        return true;
      },
    });
    await waitFor(() => document.querySelector('[data-save-conflict-merge]'), 'merge button');
    document.querySelector('[data-save-conflict-merge]').click();
    const mergedChoice = await choice;
    check('merge action commits the combined save',
      mergedChoice === true && captured && captured.mode === 'merge'
        && captured.next.sprites.length === 4 && captured.next.coins === 800,
      captured ? `${captured.mode} · ${captured.next.sprites.length} sprites` : 'not captured');
    await waitFor(() => !document.querySelector('[data-save-conflict]'), 'merge chooser close');

    return { pass: checks.every((entry) => entry.ok), checks };
  } catch (err) {
    checks.push({ name: 'save conflict regression completed', ok: false, detail: err && err.message ? err.message : String(err) });
    return { pass: false, checks };
  }
}
