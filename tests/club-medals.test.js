/* Runs inside the real game frame after boot with a disposable save.

   Medals are metadata on the three Club games. The game rules and payouts stay
   untouched; the shared wave record is the only source of the best score. */

async function runClubMedalsTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const expected = {
    pizzaparlor: [40, 70, 100],
    pufflepatrol: [20, 35, 50],
    jetpackjaunt: [20, 50, 80],
  };

  try {
    Object.entries(expected).forEach(([kind, thresholds]) => {
      const tiers = gameMedalTiers(kind);
      check(`${kind} has an ordered three-medal ladder`,
        tiers.length === 3 && tiers.map((tier) => tier.at).join(',') === thresholds.join(','),
        tiers.map((tier) => `${tier.icon}${tier.at}`).join(' · '));
    });
    check('Pizza Parlor Bronze starts at its threshold',
      gameMedalForScore('pizzaparlor', 39) === null
        && gameMedalForScore('pizzaparlor', 40)?.id === 'bronze');
    check('Pizza Parlor Gold replaces Silver at its threshold',
      gameMedalForScore('pizzaparlor', 70)?.id === 'silver'
        && gameMedalForScore('pizzaparlor', 100)?.id === 'gold');
    check('the next unearned threshold is exposed',
      gameNextMedal('pizzaparlor', 70)?.id === 'gold'
        && gameNextMedal('pizzaparlor', 100) === null);

    const pizzaCard = waveGameCardInfo('pizzaparlor');
    check('the Activities card shows the stored best and every threshold',
      pizzaCard.includes('best 45')
        && pizzaCard.includes('🥉40')
        && pizzaCard.includes('🥈70')
        && pizzaCard.includes('🥇100'),
      pizzaCard);

    const resultChips = waveRewardChips('pizzaparlor', 72);
    check('the result shows the earned medal and next threshold',
      !resultChips.includes('best 72')
        && resultChips.includes('Silver')
        && resultChips.includes('next 🥇 100'),
      resultChips);
    const bestLine = bestChips(GameScores.card(state, 'pizzaparlor', 72));
    check('the shared best line names the run once',
      bestLine.includes('Best 72') && bestLine.includes('New best'),
      bestLine);

    const result = Actions.finishGame({ game: 'pizzaparlor', score: 72, coins: 24, xp: 10 });
    check('finishing the game records the new best',
      state.waveGames.pizzaparlor.best === 72 && result.wave?.best === 72,
      `${state.waveGames.pizzaparlor.best} / ${result.wave?.best}`);
    check('best scores stay independent per game',
      state.waveGames.pufflepatrol.best === 18 && state.waveGames.jetpackjaunt.best === 0,
      `Puffle Patrol ${state.waveGames.pufflepatrol.best} · Jetpack ${state.waveGames.jetpackjaunt.best}`);
    check('the normal game reward payload is still present',
      result.coins > 0 && result.feasts === 1 && result.foods.length >= 2 && result.snacks.length === 2);

    saveState(true);
    const saved = JSON.parse(localStorage.getItem('sprite-hollow.save.v2') || '{}');
    check('per-game best scores persist',
      saved.waveGames?.pizzaparlor?.best === 72
        && saved.waveGames?.pufflepatrol?.best === 18
        && saved.waveGames?.jetpackjaunt?.best === 0);

    const incoming = JSON.parse(JSON.stringify(state));
    incoming.savedAt = state.savedAt + 1000;
    incoming.waveGames = {
      pizzaparlor: { plays: 5, best: 99 },
      pufflepatrol: { plays: 2, best: 12 },
      jetpackjaunt: { plays: 1, best: 60 },
    };
    const merged = SaveCompare.merge(state, incoming);
    check('save merging keeps the best score from either device',
      merged.save.waveGames.pizzaparlor.best === 99
        && merged.save.waveGames.pufflepatrol.best === 18
        && merged.save.waveGames.jetpackjaunt.best === 60,
      JSON.stringify(merged.save.waveGames));
  } catch (err) {
    check('Club medal regression completed', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
