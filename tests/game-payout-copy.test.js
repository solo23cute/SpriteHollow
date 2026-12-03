/* Runs inside the real game frame. The UI must quote the payout the economy
   can actually pay: the nominal rarity table runs to +100,000, while
   gameCoinPayout clamps the whole game payout to 200 coins. */

async function runGamePayoutCopyTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  try {
    check('the payout cap is 200', GAME_COIN_CAP === 200, String(GAME_COIN_CAP));
    check('the nominal table still advertises far more than the cap',
      RARITY_COIN_BONUS.creator === 100000 && RARITY_COIN_BONUS.common > GAME_COIN_CAP,
      `${RARITY_COIN_BONUS.common}..${RARITY_COIN_BONUS.creator}`);

    const tiers = RARITY_TIER_ORDER.filter((key) => !!RARITY_COIN_BONUS[key]);
    check('every tier ceiling is the cap',
      tiers.every((key) => gamePayoutCeiling(key) === GAME_COIN_CAP),
      tiers.map((key) => `${key}:${gamePayoutCeiling(key)}`).join(','));

    const sprite = activeSprite();
    check('the seeded sprite carries a large nominal bonus',
      spriteRarityBonus(sprite) >= 25000,
      String(spriteRarityBonus(sprite)));
    check('the payout the game reports is the cap',
      gameCoinPayout(0).payout === GAME_COIN_CAP,
      String(gameCoinPayout(0).payout));

    /* The fortnight's event is the one boost applied after the cap, so the
       challenge game pays the boosted cap during its own event. Deriving the
       expectation keeps this true in every fortnight instead of only neutral
       ones. */
    const liveEvent = typeof WeeklyChallenge !== 'undefined' ? WeeklyChallenge.eventFor() : null;
    const expectedPayout = liveEvent && liveEvent.game === 'catch'
      ? Math.round(GAME_COIN_CAP * liveEvent.coinBoost)
      : GAME_COIN_CAP;
    const game = Actions.finishGame({ game: 'catch', score: 12, coins: 0, xp: 10, joy: 2 });
    check('a finished game pays the cap, plus its live event boost',
      game && game.coins === expectedPayout,
      game ? `${game.coins} vs ${expectedPayout}` : 'no result');

    App.go('play');
    for (let attempt = 0; attempt < 60 && !document.querySelector('.play-rarity-chip'); attempt += 1) await sleep(50);
    const rarityChip = document.querySelector('.play-rarity-chip');
    check('the active sprite chip shows the real payout',
      !!rarityChip && rarityChip.textContent.includes(`up to ${GAME_COIN_CAP}`),
      rarityChip ? rarityChip.textContent : 'no chip');
    check('game cards quote the real range',
      Array.from(document.querySelectorAll('.game-card')).some((card) => card.textContent.includes(`${GAME_COIN_BASE}–${GAME_COIN_CAP} coins`)),
      document.querySelector('.game-card') ? document.querySelector('.game-card').textContent.slice(0, 90) : 'no cards');

    const playSmart = Array.from(document.querySelectorAll('.card')).find((card) => card.textContent.includes('Rewards scale with score'));
    check('the reward copy names the cap',
      !!playSmart && playSmart.textContent.includes(`capped at ${GAME_COIN_CAP} coins`),
      playSmart ? 'found' : 'no copy card');
    check('the reward copy separates listed from paid',
      !!playSmart && playSmart.textContent.includes('table value') && playSmart.textContent.includes('paid'),
      playSmart ? 'found' : 'no copy card');
    check('the tier chips show listed and paid numbers',
      Array.from(document.querySelectorAll('.card .chip')).some((chip) => /\+[\d,]+ listed → 200 paid/.test(chip.textContent)),
      Array.from(document.querySelectorAll('.card .chip')).slice(0, 3).map((chip) => chip.textContent).join(' | '));

    await ensureRoute('codex');
    App.go('codex');
    for (let attempt = 0; attempt < 80 && !document.querySelector('[data-apex-strip]'); attempt += 1) await sleep(50);
    const apex = document.querySelector('[data-apex-strip]');
    check('the apex cards quote nominal and paid',
      !!apex && apex.textContent.includes('nominal') && apex.textContent.includes(`${GAME_COIN_CAP} paid`)
      && !apex.textContent.includes('/ game'),
      apex ? apex.textContent.replace(/\s+/g, ' ').slice(0, 120) : 'no apex strip');

    const gamesGuide = typeof WIKI_GUIDES !== 'undefined' ? WIKI_GUIDES.find((guide) => guide.id === 'games') : null;
    const guideBody = gamesGuide ? gamesGuide.body() : '';
    check('the Wiki payout section names the cap',
      guideBody.includes(`capped at <b>${GAME_COIN_CAP} coins</b>`)
      && guideBody.includes('God 150,000'),
      guideBody.includes('Rarity play payouts') ? 'found' : 'no rarity section');

    /* The growth guides print the ladder too: they have to reach the numbered
       stages now that the cap is 500,000,000, not stop at 1,000. */
    const growthGuide = typeof WIKI_GUIDES !== 'undefined' ? WIKI_GUIDES.find((guide) => guide.id === 'growth') : null;
    const growthBody = growthGuide ? growthGuide.body() : '';
    check('the Wiki growth guide climbs past the named stages',
      growthBody.includes(`level ${MAX_LEVEL.toLocaleString()}`)
        && growthBody.includes(STAGE_LADDER_TOTAL.toLocaleString())
        && !/Sensei is the final/.test(growthBody),
      growthBody.includes('numbered stages') ? 'numbered ladder' : 'no ladder');

    const rebirthGuide = typeof WIKI_GUIDES !== 'undefined' ? WIKI_GUIDES.find((guide) => guide.id === 'rebirth') : null;
    const rebirthBody = rebirthGuide ? rebirthGuide.body() : '';
    check('the Wiki rebirth guide reads the live MAX level',
      rebirthBody.includes(MAX_LEVEL.toLocaleString()) && !/level 1,000/.test(rebirthBody),
      rebirthBody.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 90));

    return { pass: checks.every((entry) => entry.ok), checks };
  } catch (err) {
    check('game payout copy test ran', false, err && err.message ? err.message : String(err));
    return { pass: false, checks };
  }
}
