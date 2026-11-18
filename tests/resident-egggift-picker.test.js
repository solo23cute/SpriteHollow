/* Resident picker and egg gift picker regression.

   Both pickers are virtual LazyGrids. This probe covers the first batch, the
   observer-driven next batch, scroll-rooted observers, the silent-observer
   fallback, search/filter resets, empty states, selecting a row, and
   observer/grid cleanup when the sheet closes. */

async function runResidentEggGiftPickerTest() {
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
  const setSearch = (input, value) => {
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  };
  const bottomSentinel = (list) => [...list.querySelectorAll('.lazy-grid-sentinel')]
    .find((node) => !node.classList.contains('lazy-grid-top')) || null;
  const bottomFallback = (list) => bottomSentinel(list)?.querySelector('.lazy-grid-more') || null;
  const fallbackHidden = (list) => {
    const button = bottomFallback(list);
    return !!button && button.hidden && getComputedStyle(button).display === 'none';
  };
  const fallbackVisible = (list) => {
    const button = bottomFallback(list);
    return !!button && !button.hidden && getComputedStyle(button).display !== 'none';
  };
  const liveObservers = (list) => observers.filter((entry) =>
    [...entry.elements].some((element) => list.contains(element)));

  const NativeIntersectionObserver = window.IntersectionObserver;
  const observers = [];
  let egg = null;
  let residentOverlay = null;

  try {
    /* Headless frames do not reliably deliver observer callbacks. Capture the
       production callback and invoke the active sentinel's callback directly. */
    window.IntersectionObserver = class {
      constructor(callback, options = {}) {
        this.callback = callback;
        this.options = options;
        this.elements = new Set();
        this.disconnected = false;
        observers.push(this);
      }
      observe(element) { this.elements.add(element); }
      disconnect() { this.disconnected = true; this.elements.clear(); }
    };

    const loadNextBatch = (list) => {
      const sentinel = bottomSentinel(list);
      const observer = sentinel
        ? [...observers].reverse().find((entry) => entry.elements.has(sentinel))
        : null;
      if (!observer) throw new Error('no active bottom observer');
      list.scrollTop = list.scrollHeight;
      observer.callback([{ isIntersecting: true, target: sentinel }]);
    };

    /* Egg gift picker: 60-card first batch, observer append, search resets,
       empty state, count recovery, and row selection. */
    let pickedEgg = null;
    egg = openEggGiftPicker((key) => { pickedEgg = key; });
    const eggSearch = document.querySelector('#egg-gift-search');
    const eggOverlay = eggSearch.closest('.overlay');
    const eggCount = eggOverlay.querySelector('[data-egg-gift-count]');
    const eggEmpty = eggOverlay.querySelector('[data-egg-gift-empty]');
    const eggList = eggOverlay.querySelector('[data-egg-picker-list]');
    const poolSize = dailyEggPool().length;
    const matchText = (n) => `${n.toLocaleString()} match${n === 1 ? '' : 'es'}`;

    await waitFor(() => eggList.querySelectorAll('[data-egg-pick]').length === 60, 'first egg batch');
    check('egg gift picker mounts its first batch and count',
      eggCount.textContent === matchText(poolSize) && eggEmpty.hidden,
      `${eggCount.textContent} · expected ${matchText(poolSize)} · empty hidden=${eggEmpty.hidden}`);
    const eggObservers = liveObservers(eggList);
    check('egg gift picker roots the observer at its scroll container and hides the fallback',
      fallbackHidden(eggList) && eggObservers.length > 0
        && eggObservers.every((entry) => entry.options.root === eggList),
      `fallback=${bottomFallback(eggList) ? 'present' : 'missing'} · hidden=${bottomFallback(eggList)?.hidden} · observers=${eggObservers.length} · roots=${eggObservers.map((entry) => entry.options.root === eggList ? 'list' : 'other').join(',')}`);

    await waitFor(() => fallbackVisible(eggList), 'egg fallback reveal');
    check('egg gift picker reveals the manual fallback when the observer stays quiet',
      fallbackVisible(eggList),
      `hidden=${bottomFallback(eggList)?.hidden} · display=${bottomFallback(eggList) ? getComputedStyle(bottomFallback(eggList)).display : 'missing'}`);

    loadNextBatch(eggList);
    await waitFor(() => eggList.querySelectorAll('[data-egg-pick]').length === 120, 'second egg batch');
    check('egg gift picker appends the next LazyGrid batch and re-hides the fallback',
      eggList.querySelectorAll('[data-egg-pick]').length === 120 && fallbackHidden(eggList),
      `${eggList.querySelectorAll('[data-egg-pick]').length} rows · fallback hidden=${bottomFallback(eggList)?.hidden}`);

    eggList.scrollTop = 240;
    setSearch(eggSearch, 'Bloom');
    await waitFor(() => eggList.querySelectorAll('[data-egg-pick]').length > 0
      && eggCount.textContent !== matchText(poolSize), 'egg search reset');
    check('egg gift picker search resets the grid to the top',
      eggList.scrollTop === 0 && eggEmpty.hidden,
      `scrollTop=${eggList.scrollTop} · empty=${eggEmpty.hidden}`);

    const eggObserversBeforeEmpty = liveObservers(eggList);
    setSearch(eggSearch, 'zzzz-no-species');
    check('egg gift picker shows its empty state, clears the grid, and disconnects observers',
      eggCount.textContent === '0 matches'
        && !eggEmpty.hidden
        && eggEmpty.textContent.includes('zzzz-no-species')
        && eggList.children.length === 0
        && eggObserversBeforeEmpty.length > 0
        && eggObserversBeforeEmpty.every((entry) => entry.disconnected && entry.elements.size === 0),
      `${eggCount.textContent} · ${eggEmpty.textContent} · ${eggList.children.length} nodes · ${eggObserversBeforeEmpty.filter((entry) => entry.disconnected).length}/${eggObserversBeforeEmpty.length} disconnected`);

    setSearch(eggSearch, '');
    await waitFor(() => eggList.querySelectorAll('[data-egg-pick]').length === 60, 'egg search recovery');
    check('egg gift picker restores the full first batch after clearing search',
      eggCount.textContent === matchText(poolSize)
        && eggEmpty.hidden
        && eggList.querySelectorAll('[data-egg-pick]').length === 60,
      `${eggCount.textContent} · ${eggList.querySelectorAll('[data-egg-pick]').length} rows`);

    const eggTarget = eggList.querySelector('[data-egg-pick]');
    const eggKey = eggTarget.dataset.eggPick;
    const eggObserversBeforeClose = liveObservers(eggList);
    eggTarget.click();
    await waitFor(() => !eggOverlay.isConnected, 'egg picker selection close');
    check('selecting an egg row closes the sheet, reports the key, and cleans up the grid',
      pickedEgg === eggKey
        && eggList.children.length === 0
        && !bottomSentinel(eggList)
        && eggObserversBeforeClose.length > 0
        && eggObserversBeforeClose.every((entry) => entry.disconnected && entry.elements.size === 0),
      `picked=${pickedEgg || 'none'} · expected=${eggKey} · ${eggList.children.length} nodes · ${eggObserversBeforeClose.filter((entry) => entry.disconnected).length}/${eggObserversBeforeClose.length} disconnected`);
    egg = null;

    /* Resident picker: 80-card first batch of 90 residents, observer append,
       query/habitat/home resets, empty state, count recovery, and selection. */
    App.go('hollow');
    const find = await waitFor(() => document.querySelector('[data-find-resident]'), 'resident finder button');
    find.click();
    const residentInput = await waitFor(() => document.querySelector('[data-resident-name]'), 'resident picker');
    residentOverlay = residentInput.closest('.overlay');
    const residentCount = residentOverlay.querySelector('[data-resident-count]');
    const residentEmpty = residentOverlay.querySelector('[data-resident-empty]');
    const residentResults = residentOverlay.querySelector('[data-resident-results]');
    const residentHabitat = residentOverlay.querySelector('[data-resident-habitat]');

    await waitFor(() => residentResults.querySelectorAll('[data-resident-id]').length === 80, 'first resident batch');
    check('resident picker mounts its first batch and count',
      residentCount.textContent === '90 residents' && residentEmpty.hidden,
      `${residentCount.textContent} · empty hidden=${residentEmpty.hidden}`);
    const residentObservers = liveObservers(residentResults);
    check('resident picker roots the observer at its scroll container and hides the fallback',
      fallbackHidden(residentResults) && residentObservers.length > 0
        && residentObservers.every((entry) => entry.options.root === residentResults),
      `fallback=${bottomFallback(residentResults) ? 'present' : 'missing'} · hidden=${bottomFallback(residentResults)?.hidden} · observers=${residentObservers.length} · roots=${residentObservers.map((entry) => entry.options.root === residentResults ? 'list' : 'other').join(',')}`);

    await waitFor(() => fallbackVisible(residentResults), 'resident fallback reveal');
    check('resident picker reveals the manual fallback when the observer stays quiet',
      fallbackVisible(residentResults),
      `hidden=${bottomFallback(residentResults)?.hidden} · display=${bottomFallback(residentResults) ? getComputedStyle(bottomFallback(residentResults)).display : 'missing'}`);

    loadNextBatch(residentResults);
    await waitFor(() => residentResults.querySelectorAll('[data-resident-id]').length === 90, 'second resident batch');
    check('resident picker appends the next LazyGrid batch and removes the sentinel',
      residentResults.querySelectorAll('[data-resident-id]').length === 90
        && !bottomSentinel(residentResults),
      `${residentResults.querySelectorAll('[data-resident-id]').length} rows`);

    residentResults.scrollTop = 300;
    setSearch(residentInput, 'Ember Resident');
    check('resident search resets the grid to the top',
      residentCount.textContent === '5 residents'
        && residentResults.scrollTop === 0
        && residentResults.querySelectorAll('[data-resident-id]').length === 5
        && residentEmpty.hidden,
      `${residentCount.textContent} · scrollTop=${residentResults.scrollTop} · ${residentResults.querySelectorAll('[data-resident-id]').length} rows`);

    setSearch(residentInput, '');
    residentHabitat.value = 'Ember';
    residentHabitat.dispatchEvent(new Event('change', { bubbles: true }));
    check('resident habitat filter resets the grid and count',
      residentCount.textContent === '5 residents'
        && residentResults.scrollTop === 0
        && residentResults.querySelectorAll('[data-resident-id]').length === 5,
      `${residentCount.textContent} · scrollTop=${residentResults.scrollTop} · ${residentResults.querySelectorAll('[data-resident-id]').length} rows`);

    residentHabitat.value = 'all';
    residentHabitat.dispatchEvent(new Event('change', { bubbles: true }));
    residentOverlay.querySelector('[data-home-status="home"]').click();
    check('resident home filter updates the count and rows',
      residentCount.textContent === '5 residents at home'
        && residentResults.querySelectorAll('[data-resident-id]').length === 5,
      `${residentCount.textContent} · ${residentResults.querySelectorAll('[data-resident-id]').length} rows`);

    residentOverlay.querySelector('[data-home-status="all"]').click();
    const residentObserversBeforeEmpty = liveObservers(residentResults);
    setSearch(residentInput, 'zzzz-no-resident');
    check('resident picker shows its empty state outside the grid and disconnects observers',
      residentCount.textContent === '0 residents'
        && !residentEmpty.hidden
        && residentEmpty.textContent.includes('zzzz-no-resident')
        && residentResults.children.length === 0
        && !bottomSentinel(residentResults)
        && residentObserversBeforeEmpty.length > 0
        && residentObserversBeforeEmpty.every((entry) => entry.disconnected && entry.elements.size === 0),
      `${residentCount.textContent} · ${residentEmpty.textContent} · ${residentResults.children.length} nodes · ${residentObserversBeforeEmpty.filter((entry) => entry.disconnected).length}/${residentObserversBeforeEmpty.length} disconnected`);

    setSearch(residentInput, '');
    await waitFor(() => residentResults.querySelectorAll('[data-resident-id]').length === 80, 'resident recovery');
    check('resident picker recovers after clearing the empty search',
      residentCount.textContent === '90 residents' && residentEmpty.hidden,
      `${residentCount.textContent} · empty=${residentEmpty.hidden}`);

    const target = [...residentResults.querySelectorAll('[data-resident-id]')]
      .find((row) => row.dataset.residentId !== state.activeId);
    const targetId = target?.dataset.residentId;
    const residentObserversBeforeClose = liveObservers(residentResults);
    target?.click();
    await waitFor(() => !residentOverlay.isConnected, 'resident picker selection close');
    check('selecting a resident row closes the sheet, changes the active sprite, and cleans up the grid',
      !!targetId && state.activeId === targetId
        && residentResults.children.length === 0
        && !bottomSentinel(residentResults)
        && residentObserversBeforeClose.length > 0
        && residentObserversBeforeClose.every((entry) => entry.disconnected && entry.elements.size === 0),
      `active=${state.activeId} · expected=${targetId || 'none'} · ${residentResults.children.length} nodes · ${residentObserversBeforeClose.filter((entry) => entry.disconnected).length}/${residentObserversBeforeClose.length} disconnected`);
    residentOverlay = null;
  } catch (err) {
    check('resident and egg gift picker regression ran', false, err && err.message ? err.message : String(err));
  } finally {
    try { if (egg) egg.close(); } catch (err) { /* cleanup is best effort */ }
    try { if (residentOverlay?.isConnected) residentOverlay.querySelector('[data-close]')?.click(); } catch (err) { /* cleanup is best effort */ }
    window.IntersectionObserver = NativeIntersectionObserver;
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
