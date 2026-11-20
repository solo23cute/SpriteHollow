/* The rarity ladder on every browsing screen.

   The Roster lists species with no tier of its own, so it shows the ladder as a
   legend with nothing lit. The Codex type sheet has one subject, so it lights
   that species' rung. Both must reuse rarityLadderHTML and follow
   RARITY_TIER_ORDER rather than keeping their own tier list. */

async function runRarityLadderViewsTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const waitFor = async (probe, label, timeout = 20000) => {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      const value = probe();
      if (value) return value;
      await sleep(90);
    }
    throw new Error(`timed out waiting for ${label}`);
  };
  const rungsIn = (box) => [...box.querySelectorAll('.rarity-ladder .rl-step')];
  const litIn = (box) => rungsIn(box).filter((step) => step.classList.contains('on'));

  try {
    const order = RARITY_TIER_ORDER.slice();
    closeAllOverlays();

    /* --- Roster: the ladder as a legend ---------------------------------- */
    App.go('roster');
    const rosterBox = await waitFor(() => document.querySelector('[data-roster-ladder] .rarity-ladder')
      ? document.querySelector('[data-roster-ladder]') : null, 'roster ladder');
    const rosterRungs = rungsIn(rosterBox);
    add('the roster shows the ladder strip', rosterRungs.length === order.length,
      `${rosterRungs.length} rungs vs ${order.length} tiers`);
    add('the roster rungs follow RARITY_TIER_ORDER',
      rosterRungs.map((step) => step.dataset.ladderTier).join(' ') === order.join(' '),
      rosterRungs.map((step) => step.dataset.ladderTier).join(' '));
    add('the roster ladder is a legend with no rung lit', litIn(rosterBox).length === 0,
      `${litIn(rosterBox).length} lit`);
    add('the roster ladder states the tier count',
      (rosterBox.querySelector('.rarity-ladder-head')?.textContent || '').includes(`${order.length} tiers`),
      rosterBox.querySelector('.rarity-ladder-head')?.textContent?.trim());

    /* --- The rung numbers come from the rarity tables --------------------- */
    const rows = rosterRungs.map((step) => ({
      tier: step.dataset.ladderTier,
      odds: Number(step.dataset.ladderOdds),
      coins: Number(step.dataset.ladderCoins),
      text: step.textContent.replace(/\s+/g, ' ').trim(),
    }));
    add('every rung carries its wild odds from RARITY_SPAWN_WEIGHT',
      rows.every((row) => Math.abs(row.odds - (RARITY_SPAWN_WEIGHT[row.tier] || 0)) < 1e-12),
      rows.map((row) => `${row.tier}:${row.odds}`).join(' '));
    add('every rung carries its coin bonus from RARITY_COIN_BONUS',
      rows.every((row) => row.coins === (RARITY_COIN_BONUS[row.tier] || 0)),
      rows.map((row) => `${row.tier}:${row.coins}`).join(' '));
    /* The printed numbers must climb with the strip: each rung strictly rarer
       in the wild and strictly richer in coins than the one below. This is the
       guard that catches a transposed tier in either economy table. */
    add('the printed wild odds tighten with every rung',
      rows.every((row, i) => i === 0 || row.odds < rows[i - 1].odds),
      rows.map((row) => row.odds).join(' > '));
    add('the printed coin bonus grows with every rung',
      rows.every((row, i) => i === 0 || row.coins > rows[i - 1].coins),
      rows.map((row) => row.coins).join(' < '));
    add('the rungs print both numbers, not only the names',
      rows.every((row) => row.text.includes('%') && row.text.includes('🪙')),
      rows.slice(0, 2).map((row) => row.text).join(' | '));
    const master = rows.find((row) => row.tier === 'master');
    const legendary = rows.find((row) => row.tier === 'legendary');
    add('master outranks legendary in both numbers',
      master.odds < legendary.odds && master.coins > legendary.coins,
      `odds ${master.odds} < ${legendary.odds}, coins ${master.coins} > ${legendary.coins}`);

    /* --- Codex: the ladder lit for the opened species -------------------- */
    closeAllOverlays();
    App.go('codex');
    const card = await waitFor(() => document.querySelector('[data-codex-grid] .type-card[data-type]'), 'codex cards');
    const speciesKey = card.dataset.type;
    const expectedTier = typeEggRarity(speciesKey);
    card.click();
    const sheet = await waitFor(() => [...document.querySelectorAll('.overlay')]
      .reverse().find((box) => box.querySelector('.rarity-ladder')), 'codex type sheet ladder');
    const codexRungs = rungsIn(sheet);
    add('the codex type sheet shows the ladder strip', codexRungs.length === order.length,
      `${codexRungs.length} rungs vs ${order.length} tiers`);
    add('the codex rungs follow RARITY_TIER_ORDER',
      codexRungs.map((step) => step.dataset.ladderTier).join(' ') === order.join(' '),
      codexRungs.map((step) => step.dataset.ladderTier).join(' '));
    const lit = litIn(sheet);
    add('the codex lights exactly one rung', lit.length === 1, `${lit.length} lit`);
    add('the codex lights the species\' own tier', lit[0]?.dataset.ladderTier === expectedTier,
      `${lit[0]?.dataset.ladderTier || 'none'} vs ${expectedTier} for ${speciesKey}`);
    add('the codex rung position matches the ladder',
      (sheet.querySelector('.rarity-ladder-head')?.textContent || '').includes(`${order.indexOf(expectedTier) + 1} of ${order.length}`),
      sheet.querySelector('.rarity-ladder-head')?.textContent?.trim());

    /* --- One implementation, not three ---------------------------------- */
    const parse = (markup) => new DOMParser().parseFromString(markup, 'text/html').body.firstElementChild;
    add('the roster renders the shared ladder markup',
      rosterBox.querySelector('.rarity-ladder').outerHTML === parse(rarityLadderHTML()).outerHTML,
      'identical to rarityLadderHTML()');
    add('the codex sheet renders the shared ladder markup',
      sheet.querySelector('.rarity-ladder').outerHTML === parse(rarityLadderHTML(expectedTier)).outerHTML,
      `identical to rarityLadderHTML('${expectedTier}')`);
  } catch (err) {
    add('the ladder views test ran to completion', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.every((check) => check.ok), checks };
}
