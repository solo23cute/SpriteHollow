/* Runs inside the real game frame after boot with a disposable save. Covers
   live card preservation, a level-up reorder, search and element-filter reset
   paths, focus fallback when the focused card is filtered or retired out,
   retirement transit between the two grids, a capped arrival burst, and a
   two-hatch batch commit. */

async function runCollectionLiveRefreshTest() {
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
      } catch (err) {
        lastError = err;
      }
      await sleep(50);
    }
    throw new Error(`timed out waiting for ${label}${lastError ? ` (${lastError.message})` : ''}`);
  };
  const textOf = (node) => (node && node.textContent ? node.textContent.trim() : '');
  const hasChip = (card, pattern) => !!card && [...card.querySelectorAll('.chip')].some((chip) => pattern.test(textOf(chip)));
  const cardsIn = (selector) => [...document.querySelectorAll(`${selector} > .sprite-card`)];
  const cardFor = (selector, id) => document.querySelector(`${selector} [data-sprite="${id}"]`);
  const nodesById = (cards) => new Map(cards.map((card) => [card.dataset.sprite, card]));

  /* A live repaint must keep every card whose sprite did not change on its
     original node. Counting cards alone would pass a full rebuild too. */
  const mountedLoss = (selector, before, skippedId = null) => {
    const after = cardsIn(selector);
    const now = nodesById(after);
    return {
      after: after.length,
      duplicated: now.size !== after.length,
      lost: [...before]
        .filter(([id, node]) => id !== skippedId && now.get(id) !== node)
        .map(([id]) => id),
    };
  };
  const preservation = (selector, before, changedId) => {
    const result = mountedLoss(selector, before, changedId);
    return {
      ok: result.after === before.size && !result.duplicated && result.lost.length === 0,
      detail: `${result.after} cards · ${result.lost.length ? `replaced ${result.lost.slice(0, 3).join(', ')}` : 'unchanged nodes kept'}`,
    };
  };
  const drift = (node, top) => (node && top != null ? Math.abs(node.getBoundingClientRect().top - top) : null);
  const loadAll = async (selector, cards, label) => {
    await waitFor(() => cards().length >= 24, `${label} first batch`);
    if (cards().length < 30) document.querySelector(`${selector} .lazy-grid-more`)?.click();
    await waitFor(() => cards().length === 30, `${label} all cards`);
  };

  try {
    await waitFor(() => document.querySelector('[data-tab="collection"]'), 'app navigation');
    document.querySelector('[data-tab="collection"]').click();
    await waitFor(() => document.querySelector('[data-grid]'), 'collection grid');
    await loadAll('[data-grid]', () => cardsIn('[data-grid]'), 'active collection');
    await waitFor(() => {
      const section = document.querySelector('[data-retired]');
      return section && !section.hidden;
    }, 'retirement section');
    await loadAll('[data-retired-grid]', () => cardsIn('[data-retired-grid]'), 'retirement');

    const target = state.sprites.find((sprite) => sprite.id === 'collection-live-refresh-1');
    const retiredTarget = state.sprites.find((sprite) => sprite.id === 'collection-live-refresh-31');
    check('the disposable save loads with both targets and full grids',
      state.hollowName === 'Collection Live Refresh Regression Hollow'
        && !!target && !!retiredTarget && retiredTarget.retired === true
        && cardsIn('[data-grid]').length === 30 && cardsIn('[data-retired-grid]').length === 30,
      `${state.hollowName} · ${state.sprites.length} sprites · ${cardsIn('[data-grid]').length} active · ${cardsIn('[data-retired-grid]').length} retired`);
    if (!target || !retiredTarget) throw new Error('regression targets missing from the disposable save');

    const screen = document.querySelector('.screen');
    const targetCard = cardFor('[data-grid]', target.id);
    targetCard.focus();
    screen.scrollTop = Math.min(180, Math.max(0, screen.scrollHeight - screen.clientHeight));
    await sleep(80);
    const viewTop = screen.getBoundingClientRect().top;
    const anchor = cardsIn('[data-grid]').find((card) => card !== targetCard && card.getBoundingClientRect().bottom > viewTop);
    const anchorId = anchor ? anchor.dataset.sprite : null;
    const anchorTop = anchor ? anchor.getBoundingClientRect().top : null;
    check('collection viewport is scrolled with a visible anchor',
      screen.scrollTop > 0 && !!anchor,
      `${Math.round(screen.scrollTop)}px scroll · ${anchorId ? `anchor ${anchorId}` : 'no anchor'}`);

    const activeBeforeRest = nodesById(cardsIn('[data-grid]'));
    target.restUntil = Date.now() + 60 * 1000;
    commit('regression-rest');
    await waitFor(() => hasChip(cardFor('[data-grid]', target.id), /^resting$/i), 'resting chip');
    const anchorAfterRest = anchorId ? cardFor('[data-grid]', anchorId) : null;
    const rest = preservation('[data-grid]', activeBeforeRest, target.id);
    check('resting refresh keeps every unchanged active card mounted', rest.ok, rest.detail);
    check('resting refresh keeps focus and the visible scroll anchor',
      document.activeElement?.dataset.sprite === target.id && anchorAfterRest && drift(anchorAfterRest, anchorTop) <= 1,
      `${document.activeElement?.dataset.sprite || 'no focus'} focused · ${drift(anchorAfterRest, anchorTop) == null ? 'no anchor' : `${drift(anchorAfterRest, anchorTop).toFixed(1)}px drift`}`);

    const activeBeforeFinish = nodesById(cardsIn('[data-grid]'));
    const finishAnchorTop = anchorAfterRest ? anchorAfterRest.getBoundingClientRect().top : null;
    target.restUntil = 0;
    target.variant = 'gold';
    commit('regression-finish');
    await waitFor(() => hasChip(cardFor('[data-grid]', target.id), /Gold/), 'finish chip');
    const anchorAfterFinish = anchorId ? cardFor('[data-grid]', anchorId) : null;
    const finish = preservation('[data-grid]', activeBeforeFinish, target.id);
    check('finish refresh keeps every unchanged active card mounted', finish.ok, finish.detail);
    check('finish refresh keeps focus and the visible scroll anchor',
      document.activeElement?.dataset.sprite === target.id && anchorAfterFinish && drift(anchorAfterFinish, finishAnchorTop) <= 1,
      `${document.activeElement?.dataset.sprite || 'no focus'} focused · ${drift(anchorAfterFinish, finishAnchorTop) == null ? 'no anchor' : `${drift(anchorAfterFinish, finishAnchorTop).toFixed(1)}px drift`}`);

    const retiredBeforeRest = nodesById(cardsIn('[data-retired-grid]'));
    retiredTarget.restUntil = Date.now() + 60 * 1000;
    commit('regression-retired-rest');
    await waitFor(() => hasChip(cardFor('[data-retired-grid]', retiredTarget.id), /^resting$/i), 'retired resting chip');
    const retiredRest = preservation('[data-retired-grid]', retiredBeforeRest, retiredTarget.id);
    check('retired resting refresh keeps every unchanged retirement card mounted', retiredRest.ok, retiredRest.detail);

    const retiredBeforeFinish = nodesById(cardsIn('[data-retired-grid]'));
    retiredTarget.restUntil = 0;
    retiredTarget.variant = 'gold';
    commit('regression-retired-finish');
    await waitFor(() => hasChip(cardFor('[data-retired-grid]', retiredTarget.id), /Gold/), 'retired finish chip');
    const retiredFinish = preservation('[data-retired-grid]', retiredBeforeFinish, retiredTarget.id);
    check('retired finish refresh keeps every unchanged retirement card mounted', retiredFinish.ok, retiredFinish.detail);

    /* Simulate a level-up commit. The new level sorts this card to the front,
       so the refresh must reorder without rebuilding unchanged cards or
       moving focus and the visible anchor. */
    const promoted = state.sprites.find((sprite) => sprite.id === 'collection-live-refresh-20');
    if (!promoted) throw new Error('level-up target missing from the disposable save');
    const activeBeforeLevel = nodesById(cardsIn('[data-grid]'));
    const retiredBeforeLevel = cardsIn('[data-retired-grid]').length;
    const levelAnchorTop = anchorId ? cardFor('[data-grid]', anchorId)?.getBoundingClientRect().top : null;
    promoted.level = 9;
    promoted.stage = 'juvenile';
    commit('regression-level-up');
    await waitFor(() => cardsIn('[data-grid]')[0]?.dataset.sprite === promoted.id, 'level-up reorder');
    const activeAfterLevel = cardsIn('[data-grid]');
    const retiredAfterLevel = cardsIn('[data-retired-grid]').length;
    const levelAnchor = anchorId ? cardFor('[data-grid]', anchorId) : null;
    const levelLoss = mountedLoss('[data-grid]', activeBeforeLevel, promoted.id);
    check('a level-up reorder keeps both mounted counts',
      activeAfterLevel.length === activeBeforeLevel.size && retiredAfterLevel === retiredBeforeLevel
        && !levelLoss.duplicated,
      `${activeAfterLevel.length} active / ${retiredAfterLevel} retired · ${levelLoss.duplicated ? 'duplicate cards' : 'unique cards'}`);
    check('a level-up reorder keeps every unchanged card node',
      levelLoss.lost.length === 0,
      levelLoss.lost.length ? `replaced ${levelLoss.lost.slice(0, 3).join(', ')}` : 'unchanged nodes kept');
    check('a level-up reorder keeps focus and the visible scroll anchor',
      document.activeElement?.dataset.sprite === target.id && levelAnchor && drift(levelAnchor, levelAnchorTop) <= 1,
      `${document.activeElement?.dataset.sprite || 'no focus'} focused · ${drift(levelAnchor, levelAnchorTop) == null ? 'no anchor' : `${drift(levelAnchor, levelAnchorTop).toFixed(1)}px drift`}`);

    /* Reset paths rebuild the active grid from scratch. Exercise an element
       filter and search: one full batch, the sentinel, totals, scroll, an
       empty result, and returning to the full grid. */
    const countText = () => textOf(document.querySelector('[data-count]'));
    const resetScroll = screen.scrollTop;
    document.querySelector('[data-filter="normal"]').click();
    await waitFor(() => cardsIn('[data-grid]').length === 24
      && !document.querySelector('[data-grid] .lazy-grid-more'), 'normal element filter');
    const normalCards = cardsIn('[data-grid]');
    check('the element filter resets to one full batch with stable totals and scroll',
      normalCards.length === 24
        && /30 sprites.*30 retired.*0 eggs/.test(countText())
        && cardsIn('[data-retired-grid]').length === 30
        && Math.abs(screen.scrollTop - resetScroll) <= 1,
      `${normalCards.length} cards · ${countText()} · ${Math.round(screen.scrollTop)}px scroll`);

    document.querySelector('[data-filter="all"]').click();
    await waitFor(() => cardsIn('[data-grid]').length === 24
      && document.querySelector('[data-grid] .lazy-grid-more')?.textContent.includes('6 left'), 'full element filter grid');
    const allCards = cardsIn('[data-grid]');
    check('clearing the element filter restores the 30-card grid at one batch',
      allCards.length === 24 && /30 sprites.*30 retired.*0 eggs/.test(countText())
        && Math.abs(screen.scrollTop - resetScroll) <= 1,
      `${allCards.length} cards · ${document.querySelector('[data-grid] .lazy-grid-more')?.textContent || 'no sentinel'} · ${Math.round(screen.scrollTop)}px scroll`);
    await loadAll('[data-grid]', () => cardsIn('[data-grid]'), 'active collection after element filter');

    const search = document.querySelector('[data-sprite-search]');
    cardFor('[data-grid]', target.id)?.focus({ preventScroll: true });
    search.value = 'Puffer 2';
    search.dispatchEvent(new Event('input', { bubbles: true }));
    await waitFor(() => cardsIn('[data-grid]').length === 12, 'search reset');
    const filteredCards = cardsIn('[data-grid]');
    const filteredIds = new Set(filteredCards.map((card) => card.dataset.sprite));
    const filteredFocus = document.activeElement?.dataset.sprite;
    check('search mounts all matches without a sentinel and keeps totals and scroll',
      filteredCards.length === 12 && !document.querySelector('[data-grid] .lazy-grid-more')
        && /30 sprites.*30 retired.*0 eggs/.test(countText())
        && Math.abs(screen.scrollTop - resetScroll) <= 1,
      `${filteredCards.length} results · ${countText()} · ${Math.round(screen.scrollTop)}px scroll`);
    check('filtering away the focused card focuses the next surviving card',
      !filteredIds.has(target.id) && filteredFocus === 'collection-live-refresh-2',
      `${filteredCards.length} results · ${filteredFocus || 'no focus'} focused`);

    search.value = 'zzzz-no-match';
    search.dispatchEvent(new Event('input', { bubbles: true }));
    await waitFor(() => !cardsIn('[data-grid]').length
      && document.querySelector('[data-grid] .empty-state'), 'empty search state');
    const emptyText = textOf(document.querySelector('[data-grid] .empty-state'));
    /* The search chain covers the retirement home now, so a query nothing
       matches empties that grid too instead of leaving thirty cards below an
       empty state that says nothing matched. */
    check('an empty search empties every grid and keeps the scroll',
      emptyText.includes('No sprites match') && !document.querySelector('[data-grid] .lazy-grid-more')
        && /30 sprites.*30 retired.*0 eggs/.test(countText())
        && cardsIn('[data-retired-grid]').length === 0
        && Math.abs(screen.scrollTop - resetScroll) <= 1,
      `${emptyText.slice(0, 32)}… · ${countText()} · ${cardsIn('[data-retired-grid]').length} retired · ${Math.round(screen.scrollTop)}px scroll`);

    search.value = '';
    search.dispatchEvent(new Event('input', { bubbles: true }));
    await waitFor(() => cardsIn('[data-grid]').length === 24
      && document.querySelector('[data-grid] .lazy-grid-more')?.textContent.includes('6 left'), 'full grid after clearing search');
    const clearedCards = cardsIn('[data-grid]');
    check('clearing search restores the full 30-card grid at one batch',
      clearedCards.length === 24 && /30 sprites.*30 retired.*0 eggs/.test(countText())
        && Math.abs(screen.scrollTop - resetScroll) <= 1,
      `${clearedCards.length} cards · ${document.querySelector('[data-grid] .lazy-grid-more')?.textContent || 'no sentinel'} · ${Math.round(screen.scrollTop)}px scroll`);
    await loadAll('[data-grid]', () => cardsIn('[data-grid]'), 'active collection after search');
    /* Clearing the search remounts the retirement home lazily — the empty
       state cleared it — so load it back before checking card transit. */
    await loadAll('[data-retired-grid]', () => cardsIn('[data-retired-grid]'), 'retirement after search');

    /* A sprite crossing between the grids must arrive as a card without
       evicting one that was already mounted. */
    const traveler = state.sprites.find((sprite) => sprite.id === 'collection-live-refresh-5');
    if (!traveler) throw new Error('retirement traveler missing from the disposable save');
    const activeBeforeRetire = nodesById(cardsIn('[data-grid]'));
    const retiredBeforeRetire = nodesById(cardsIn('[data-retired-grid]'));
    const activeOrderBeforeRetire = [...activeBeforeRetire.keys()];
    const nextActiveId = activeOrderBeforeRetire[activeOrderBeforeRetire.indexOf(traveler.id) + 1] || null;
    traveler.stage = 'elder';
    traveler.level = STAGE_LEVEL.elder;
    cardFor('[data-grid]', traveler.id)?.focus({ preventScroll: true });
    const retireResult = Actions.retire(traveler.id);
    await waitFor(() => cardFor('[data-retired-grid]', traveler.id), 'traveler in retirement');
    const activeAfterRetire = cardsIn('[data-grid]');
    const retiredAfterRetire = cardsIn('[data-retired-grid]');
    const lostAfterRetire = [
      ...mountedLoss('[data-grid]', activeBeforeRetire, traveler.id).lost,
      ...mountedLoss('[data-retired-grid]', retiredBeforeRetire).lost,
    ];
    check('retiring a sprite preserves the mounted count in both grids',
      retireResult?.ok === true
        && activeAfterRetire.length === 29 && retiredAfterRetire.length === 31
        && lostAfterRetire.length === 0,
      `${activeAfterRetire.length} active / ${retiredAfterRetire.length} retired · ${lostAfterRetire.length} mounted cards lost`);
    check('retiring the focused card focuses the next active card',
      !!nextActiveId && document.activeElement?.dataset.sprite === nextActiveId,
      `${document.activeElement?.dataset.sprite || 'no focus'} focused · expected ${nextActiveId || 'none'}`);

    const activeBeforeUnretire = nodesById(cardsIn('[data-grid]'));
    const retiredBeforeUnretire = nodesById(cardsIn('[data-retired-grid]'));
    const unretireResult = Actions.unretire(traveler.id);
    await waitFor(() => cardFor('[data-grid]', traveler.id), 'traveler back in the collection');
    const activeAfterUnretire = cardsIn('[data-grid]');
    const retiredAfterUnretire = cardsIn('[data-retired-grid]');
    const lostAfterUnretire = [
      ...mountedLoss('[data-grid]', activeBeforeUnretire).lost,
      ...mountedLoss('[data-retired-grid]', retiredBeforeUnretire, traveler.id).lost,
    ];
    check('unretiring a sprite restores both mounted counts',
      unretireResult?.ok === true
        && activeAfterUnretire.length === 30 && retiredAfterUnretire.length === 30
        && lostAfterUnretire.length === 0,
      `${activeAfterUnretire.length} active / ${retiredAfterUnretire.length} retired · ${lostAfterUnretire.length} mounted cards lost`);

    /* Commit a whole retirement-home wave at once. The active grid had one
       LazyGrid batch already mounted; refresh may add one batch of arrivals,
       but must leave the remaining new sprites behind its sentinel. */
    const arriving = state.sprites.filter((sprite) => sprite.retired === true);
    const activeBeforeBurst = cardsIn('[data-grid]').length;
    arriving.forEach((sprite) => { sprite.retired = false; });
    commit('regression-arrival-burst');
    await waitFor(() => cardsIn('[data-grid]').length === 54, 'capped arrival burst');
    const activeAfterBurst = cardsIn('[data-grid]');
    check('a burst of arriving sprites mounts one capped, duplicate-free batch',
      arriving.length === 30 && activeBeforeBurst === 30
        && activeAfterBurst.length === 54
        && nodesById(activeAfterBurst).size === activeAfterBurst.length,
      `${arriving.length} arriving · ${activeBeforeBurst} before · ${activeAfterBurst.length} after · ${nodesById(activeAfterBurst).size} unique`);

    /* Finish loading the burst, then batch-hatch two eggs in one commit. With
       the grid fully mounted both arrivals must load, retain every old node,
       and leave no sentinel behind. */
    document.querySelector('[data-grid] .lazy-grid-more')?.click();
    await waitFor(() => cardsIn('[data-grid]').length === 60, 'all burst arrivals');
    const hatchEggs = ['Alpha', 'Beta'].map((label) => makeSprite({
      element: 'normal',
      breed: 'puff',
      stage: 'egg',
      hatch: 100,
      name: `Hatchling ${label}`,
    }));
    state.sprites.push(...hatchEggs);
    const activeBeforeHatches = nodesById(cardsIn('[data-grid]'));
    const hatchResult = Actions.hatchEggs(hatchEggs.map((egg) => egg.id));
    await waitFor(() => cardsIn('[data-grid]').length === 62, 'two-hatch arrivals');
    const activeAfterHatches = cardsIn('[data-grid]');
    const hatchIds = hatchResult.hatched.map((sprite) => sprite.id);
    const hatchLoss = mountedLoss('[data-grid]', activeBeforeHatches);
    check('a two-hatch commit loads both arrivals without evicting mounted cards',
      hatchResult.ok === true && hatchIds.length === 2
        && hatchIds.every((id) => !!cardFor('[data-grid]', id))
        && activeAfterHatches.length === 62
        && hatchLoss.lost.length === 0 && !hatchLoss.duplicated,
      `${hatchIds.length} hatches · ${activeAfterHatches.length} cards · ${hatchLoss.lost.length} replaced`);
    check('the two-hatch commit keeps counts and removes the finished sentinel',
      /62 sprites.*0 retired.*0 eggs/.test(countText())
        && cardsIn('[data-retired-grid]').length === 0
        && !document.querySelector('[data-grid] .lazy-grid-more'),
      `${countText()} · no sentinel`);

    return { pass: checks.every((entry) => entry.ok), checks };
  } catch (err) {
    checks.push({ name: 'collection live refresh regression completed', ok: false, detail: err && err.message ? err.message : String(err) });
    return { pass: false, checks };
  }
}
