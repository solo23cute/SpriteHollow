/* Runs inside the real game frame after boot with a disposable save. */

async function runTypeEggFamilyTest() {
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
  const totalFiltered = () => Number((textOf(document.querySelector('[data-type-count]')).match(/^(\d+)/) || [])[1] || 0);
  const searchTerm = (value) => {
    const search = document.querySelector('[data-type-search]');
    search.value = value;
    search.dispatchEvent(new Event('input', { bubbles: true }));
  };
  const pick = (attribute, value) => {
    const node = document.querySelector(`.type-tools [data-${attribute}="${value}"]`);
    if (!node) throw new Error(`missing [data-${attribute}="${value}"]`);
    if (typeof node.click !== 'function') throw new Error(`not clickable [data-${attribute}="${value}"]: ${node.constructor?.name} ${node.outerHTML?.slice(0, 120)}`);
    node.click();
  };

  try {
    await waitFor(() => document.querySelector('[data-tab="nest"]'), 'app navigation');
    document.querySelector('[data-tab="nest"]').click();
    const starter = await waitFor(() => document.querySelector('[data-type-starter]'), 'starter path');
    await waitFor(() => document.querySelector('[data-type-search]'), 'type search');
    const shelf = document.querySelector('#nest-type-shop');
    const countCards = () => document.querySelectorAll('#nest-type-shop [data-buy-type]').length;
    const windowSize = Number(shelf.dataset.windowSize);
    const liveRegion = await waitFor(() => document.querySelector('[data-type-range-live]'), 'type range live region');
    const positionedCards = [...shelf.querySelectorAll('[data-buy-type]')];
    check('type shelf cards expose full-list position semantics',
      positionedCards.length > 0 && positionedCards.every((card) =>
        Number(card.getAttribute('aria-posinset')) === Number(card.dataset.gridIndex) + 1
        && Number(card.getAttribute('aria-setsize')) === TYPE_EGG_SPECIES.length),
      `${positionedCards.length} cards · setsize ${positionedCards[0]?.getAttribute('aria-setsize')}`);
    check('the type range status announces the initial full-list range',
      liveRegion.getAttribute('role') === 'status'
        && liveRegion.getAttribute('aria-live') === 'polite'
        && textOf(liveRegion) === `Showing type eggs 1–${windowSize} of ${TYPE_EGG_SPECIES.length}.`
        && shelf.getAttribute('aria-label') === `Type eggs, showing 1–${windowSize} of ${TYPE_EGG_SPECIES.length}`,
      `${textOf(liveRegion)} · ${shelf.getAttribute('aria-label')}`);
    const owned = new Set(state.sprites
      .filter((sprite) => sprite.stage !== 'egg' && !sprite.retired)
      .map((sprite) => sprite.element));

    const sortSelect = await waitFor(() => document.querySelector('[data-type-sort]'), 'type sort control');
    const sortLabels = [...sortSelect.options].map((option) => option.textContent.trim());
    check('the type shelf offers price, rarity, name, and cheapest-missing sorting',
      sortLabels.join('|') === 'Price · low to high|Rarity · high to low|Name · A to Z|Cheapest missing',
      sortLabels.join(' · '));
    check('the type shelf defaults to cheapest for a new save',
      sortSelect.value === 'cheapest' && state.typeEggSort === 'cheapest',
      `${sortSelect.value} · ${state.typeEggSort}`);

    const setViewport = async (width, height = 844) => {
      const frame = window.frameElement;
      if (!frame) throw new Error('layout check needs the test harness frame');
      frame.style.width = `${width}px`;
      frame.style.height = `${height}px`;
      window.dispatchEvent(new Event('resize'));
      await sleep(200);
    };
    const toolbarProblems = (width) => {
      const problems = [];
      const doc = document.documentElement;
      const tools = document.querySelector('.type-tools');
      const pageOverflow = Math.max(doc.scrollWidth, document.body.scrollWidth) - doc.clientWidth;
      const toolsOverflow = tools.scrollWidth - tools.clientWidth;
      if (pageOverflow > 1) problems.push(`${width}px page overflow ${pageOverflow}px`);
      if (toolsOverflow > 1) problems.push(`${width}px toolbar overflow ${toolsOverflow}px`);

      const clipped = [...tools.querySelectorAll('.type-rarities .tr-name')]
        .filter((label) => label.scrollWidth > label.clientWidth + 1)
        .map((label) => textOf(label));
      if (clipped.length) problems.push(`${width}px clipped ranks ${clipped.join(', ')}`);

      /* The Show row now carries four chips: each has to fit its own label and
         stay inside the row, on one line or wrapped, never squeezed or clipped. */
      const showChips = [...tools.querySelectorAll('.type-owned-btn')];
      if (showChips.length !== 4) problems.push(`${width}px has ${showChips.length} show chips, expected 4`);
      const showGroupBox = tools.querySelector('.type-owned').getBoundingClientRect();
      for (const chip of showChips) {
        const box = chip.getBoundingClientRect();
        const name = textOf(chip);
        /* The two-column small-width row leaves every chip room for its emoji
           and label, so even Linux Chrome's wider glyphs must fit outright. */
        if (chip.scrollWidth > chip.clientWidth + 1) {
          problems.push(`${width}px clipped chip "${name}" ${chip.scrollWidth}/${chip.clientWidth}`);
        }
        if (box.left < showGroupBox.left - 0.5 || box.right > showGroupBox.right + 0.5) {
          problems.push(`${width}px chip "${name}" leaves the show row`);
        }
        if (box.height < 20) problems.push(`${width}px chip "${name}" collapsed to ${box.height.toFixed(1)}px`);
      }

      for (const key of ['show', 'rank']) {
        const label = tools.querySelector(`[data-type-group-label='${key}']`);
        const group = label?.closest('.type-filter-group');
        const first = group?.querySelector('[data-owned], [data-rarity]');
        if (!label || !group || !first) {
          problems.push(`${width}px missing ${key} label or group`);
          continue;
        }
        const labelBox = label.getBoundingClientRect();
        const firstBox = first.getBoundingClientRect();
        const centerDelta = Math.abs((labelBox.top + labelBox.bottom) / 2 - (firstBox.top + firstBox.bottom) / 2);
        if (centerDelta > 1.5) problems.push(`${width}px ${key} label off-center by ${centerDelta.toFixed(1)}px`);
        if (labelBox.right > firstBox.left + 0.5) problems.push(`${width}px ${key} label overlaps its group`);
      }
      return problems;
    };
    const gridGeometryProblems = (width) => {
      const problems = [];
      const cards = [...shelf.querySelectorAll('[data-buy-type]')];
      const columns = Number(shelf.dataset.columns);
      if (!cards.length || !columns) return [`${width}px has no rendered grid`];
      const firstRowTop = cards[0].offsetTop;
      const firstRow = cards.filter((card) => Math.abs(card.offsetTop - firstRowTop) < 0.5);
      const sample = shelf.querySelector('.type-egg');
      const styles = getComputedStyle(shelf);
      const rowGap = parseFloat(styles.rowGap) || 0;
      const columnGap = parseFloat(styles.columnGap) || 0;
      const cardWidth = parseFloat(getComputedStyle(sample).width) || sample.offsetWidth;
      const rowStep = sample.offsetHeight + rowGap;
      if (columns !== firstRow.length) {
        problems.push(`${width}px says ${columns} columns but lays out ${firstRow.length} (client ${shelf.clientWidth}, card ${sample.offsetWidth}, tracks ${styles.gridTemplateColumns})`);
      }
      if (Math.abs(shelf.scrollWidth - shelf.clientWidth) > 1) {
        problems.push(`${width}px grid scrollWidth ${shelf.scrollWidth}px vs clientWidth ${shelf.clientWidth}px`);
      }
      if (cards.length > 60) {
        problems.push(`${width}px renders ${cards.length} cards, over the 60-card bound`);
      }
      const spacerWidth = columns * cardWidth + (columns - 1) * columnGap;
      /* The app's auto-fit camera scales #app, so getBoundingClientRect() is in
         screen pixels while computed widths are layout pixels. Offset metrics
         stay in the layout the grid actually uses at every zoom level. */
      firstRow.slice(1).forEach((card, index) => {
        const xStep = card.offsetLeft - firstRow[index].offsetLeft;
        const expectedStep = cardWidth + columnGap;
        /* offsetLeft is an integer, so one pixel of rounding is expected. */
        if (Math.abs(xStep - expectedStep) > 1) {
          problems.push(`${width}px column step ${xStep.toFixed(1)}px, expected ${expectedStep.toFixed(1)}px`);
        }
        if (Math.abs(card.offsetTop - firstRowTop) > 0.5) {
          problems.push(`${width}px first row wraps early`);
        }
      });
      const secondRow = cards.find((card) => card.offsetTop > firstRowTop + 0.5);
      if (secondRow && Math.abs(secondRow.offsetTop - firstRowTop - rowStep) > 0.5) {
        problems.push(`${width}px row step ${secondRow.offsetTop - firstRowTop}px, expected ${rowStep}px`);
      }
      for (const spacer of shelf.querySelectorAll('.type-egg-grid-spacer')) {
        const rows = Number(spacer.dataset.gridRows || 0);
        const expected = Math.max(0, rows * rowStep - rowGap);
        if (!rows || Math.abs(spacer.offsetHeight - expected) > 0.5) {
          problems.push(`${width}px spacer ${spacer.offsetHeight}px tall, expected ${expected}px`);
        }
        const actualWidth = spacer.offsetWidth;
        if (Math.abs(actualWidth - spacerWidth) > 1) {
          problems.push(`${width}px spacer ${actualWidth.toFixed(1)}px wide, expected ${spacerWidth.toFixed(1)}px`);
        }
      }
      return problems;
    };
    /* Every direct child of #screen rises 7px over .32s when the Nest mounts.
       A transformed ancestor scales getBoundingClientRect() (offsetWidth stays
       exact), so measure once the entrance has settled at each new viewport. */
    const settleScreenRise = async () => {
      await waitFor(() => [...document.querySelectorAll('#screen > *')].every((node) =>
        !node.getAnimations().some((animation) => animation.playState === 'running')), 'screen entrance settle');
    };
    await settleScreenRise();
    const layoutProblems = [];
    for (const width of [320, 340, 360, 377, 390, 900]) {
      await setViewport(width);
      await settleScreenRise();
      layoutProblems.push(...toolbarProblems(width), ...gridGeometryProblems(width));
    }
    await setViewport(390);
    check('the Nest filter toolbar and type grid fit at small-phone, phone, and desktop widths',
      !layoutProblems.length,
      layoutProblems.join(' · ') || '320px, 340px, 360px, 377px, 390px, and 900px clean');

    const typeCards = () => [...shelf.querySelectorAll('[data-buy-type]')].map((card) => ({
      key: card.dataset.buyType,
      name: textOf(card.querySelector('b')),
      price: Number((textOf(card.querySelector('.te-price')).match(/[\d,]+/) || ['0'])[0].replace(/,/g, '')),
    }));
    const chooseSort = async (value) => {
      const select = document.querySelector('[data-type-sort]');
      select.value = value;
      select.dispatchEvent(new Event('change', { bubbles: true }));
      await waitFor(() => state.typeEggSort === value && document.querySelector('[data-type-sort]').value === value, `sort ${value}`);
    };

    const cheapestCards = typeCards();
    check('cheapest sorts the shelf by listed price',
      cheapestCards.length > 1 && cheapestCards.every((card, index) =>
        index === 0 || cheapestCards[index - 1].price <= card.price),
      cheapestCards.slice(0, 3).map((card) => `${card.name} ${card.price}`).join(' · '));

    await chooseSort('rarest');
    const rarestCards = typeCards();
    check('rarest sorts the shelf from the top rank down',
      rarestCards.length > 1 && rarestCards.every((card, index) =>
        index === 0 || RARITY_TIER_ORDER.indexOf(typeEggRarity(rarestCards[index - 1].key))
          >= RARITY_TIER_ORDER.indexOf(typeEggRarity(card.key))),
      rarestCards.slice(0, 3).map((card) => `${card.name} ${typeEggRarity(card.key)}`).join(' · '));

    await chooseSort('name');
    const namedCards = typeCards();
    check('name sorts the shelf alphabetically',
      namedCards.length > 1 && namedCards.every((card, index) =>
        index === 0 || namedCards[index - 1].name.localeCompare(card.name) <= 0),
      namedCards.slice(0, 3).map((card) => card.name).join(' · '));

    await chooseSort('missing-first');
    const missingFirstCards = typeCards();
    check('cheapest missing starts with unowned eggs in price order',
      missingFirstCards.length > 1
        && missingFirstCards.every((card) => !owned.has(card.key))
        && missingFirstCards.every((card, index) => index === 0
          || missingFirstCards[index - 1].price <= card.price),
      missingFirstCards.slice(0, 3).map((card) => `${card.name} ${card.price}`).join(' · '));

    const mixedRank = RARITY_TIER_ORDER.find((key) => {
      const roster = TYPE_EGG_SPECIES.filter((species) => typeEggRarity(species) === key);
      const ownedCount = roster.filter((species) => owned.has(species)).length;
      return roster.length <= windowSize && ownedCount > 0 && ownedCount < roster.length;
    });
    if (mixedRank) {
      const mixedRoster = TYPE_EGG_SPECIES.filter((species) => typeEggRarity(species) === mixedRank);
      pick('rarity', mixedRank);
      await waitFor(() => totalFiltered() === mixedRoster.length, `${mixedRank} sort filter`);
      const mixedCards = typeCards();
      check('cheapest missing puts every unowned egg before owned eggs within a rank',
        mixedCards.length === mixedRoster.length
          && mixedCards.every((card, index) => index === 0
            || (owned.has(mixedCards[index - 1].key) ? 1 : 0) <= (owned.has(card.key) ? 1 : 0)),
        `${mixedRank} · ${mixedCards.length} cards`);
      pick('rarity', 'all');
      await waitFor(() => totalFiltered() === TYPE_EGG_SPECIES.length, 'rank filter cleared after sort check');
    }

    /* Affordable is a live wallet check, not a saved preference: lower the
       wallet, toggle it, and only eggs at or under that price should remain. */
    const affordableButton = await waitFor(() => document.querySelector('[data-type-affordable]'), 'affordable filter');
    const coinsBeforeAffordable = state.coins;
    state.coins = 200;
    affordableButton.click();
    const affordableExpected = TYPE_EGG_SPECIES
      .filter((key) => (TYPE_EGG_PRICE[key] || 120) <= 200).length;
    await waitFor(() => totalFiltered() === affordableExpected, 'affordable filter count');
    const affordableSummary = textOf(document.querySelector('[data-type-filter-summary]')).toLowerCase();
    check('Affordable keeps only eggs at or under the wallet',
      affordableExpected > 0 && affordableExpected < TYPE_EGG_SPECIES.length
        && typeCards().every((card) => card.price <= 200)
        && affordableButton.getAttribute('aria-pressed') === 'true'
        && affordableSummary.includes('affordable'),
      `${affordableExpected} of ${TYPE_EGG_SPECIES.length} at 200 coins`);
    state.coins = coinsBeforeAffordable;
    affordableButton.click();
    await waitFor(() => totalFiltered() === TYPE_EGG_SPECIES.length
      && affordableButton.getAttribute('aria-pressed') === 'false', 'affordable filter off');
    check('turning Affordable off restores every egg and hides the summary',
      totalFiltered() === TYPE_EGG_SPECIES.length
        && document.querySelector('[data-type-filter-summary]').hidden
        && document.querySelector('[data-type-clear]').hidden);

    /* Owned means a living, hatched sprite, not an egg or a retirement-home
       sprite. Add both cases temporarily so the filter count and card badges
       prove the semantics without changing the rest of the fixture. */
    const fixtureCandidates = TYPE_EGG_SPECIES.filter((key) => !owned.has(key));
    const eggFixture = fixtureCandidates[0];
    const retiredFixture = fixtureCandidates[1];
    if (!eggFixture || !retiredFixture) throw new Error('no spare type species for ownership fixture');
    const fixtureIds = ['type-owned-egg-fixture', 'type-owned-retired-fixture'];
    state.sprites.push(
      { ...state.sprites[0], id: fixtureIds[0], element: eggFixture, name: 'Egg fixture', stage: 'egg', hatch: 25, retired: false },
      { ...state.sprites[0], id: fixtureIds[1], element: retiredFixture, name: 'Retired fixture', stage: 'adult', retired: true, retiredAt: Date.now() },
    );
    commit('type-owned-semantics-fixture', {});
    pick('owned', 'owned');
    await waitFor(() => totalFiltered() === owned.size, 'owned semantics count');
    check('Owned excludes unhatched eggs and retired sprites',
      totalFiltered() === owned.size,
      `${totalFiltered()} owned of ${owned.size} living species`);
    searchTerm('normal');
    const livingCard = await waitFor(() => document.querySelector('#nest-type-shop [data-buy-type="normal"]'), 'living owned badge');
    check('owned type-egg cards show an Owned badge', !!livingCard.querySelector('.te-owned'));

    pick('owned', 'all');
    searchTerm(eggFixture);
    const eggCard = await waitFor(() => document.querySelector(`#nest-type-shop [data-buy-type="${eggFixture}"]`), 'unhatched egg card');
    check('unhatched eggs do not show an Owned badge', !eggCard.querySelector('.te-owned'));
    searchTerm(retiredFixture);
    const retiredCard = await waitFor(() => document.querySelector(`#nest-type-shop [data-buy-type="${retiredFixture}"]`), 'retired sprite card');
    check('retired sprites do not show an Owned badge', !retiredCard.querySelector('.te-owned'));

    searchTerm('');
    pick('owned', 'all');
    state.sprites = state.sprites.filter((sprite) => !fixtureIds.includes(sprite.id));
    commit('type-owned-semantics-cleanup', {});
    await waitFor(() => totalFiltered() === TYPE_EGG_SPECIES.length, 'ownership fixture cleanup');

    /* A species name unique in the roster keeps the expected count exact. */
    const searchSpecies = TYPE_EGG_SPECIES.find((key) => {
      const name = String(ELEMENTS[key]?.name || '').trim();
      return name.length > 3 && TYPE_EGG_SPECIES.filter((other) =>
        String(ELEMENTS[other]?.name || '').toLowerCase().includes(name.toLowerCase())).length === 1;
    }) || TYPE_EGG_SPECIES[0];
    const term = String(ELEMENTS[searchSpecies].name).trim();
    const expectedMatches = TYPE_EGG_SPECIES.filter((key) =>
      `${ELEMENTS[key].name} ${key}`.toLowerCase().includes(term.toLowerCase())).length;
    searchTerm(term);
    await waitFor(() => totalFiltered() === expectedMatches, 'search-only count');
    const rendered = [...shelf.querySelectorAll('[data-buy-type]')]
      .map((card) => `${textOf(card.querySelector('b'))} ${card.dataset.buyType}`.toLowerCase());
    check('search narrows the grid and hides the starter path',
      expectedMatches > 0 && expectedMatches < TYPE_EGG_SPECIES.length && starter.hidden
        && rendered.length > 0 && rendered.every((name) => name.includes(term.toLowerCase())),
      `"${term}": ${totalFiltered()} of ${TYPE_EGG_SPECIES.length}`);

    /* A family label is not part of the species text search; the family browser
       is the dedicated way to filter by taxonomy. */
    const familyTerm = SPECIES_FAMILY_GROUPS
      .map((family) => String(family.label).split('·').pop().trim())
      .find((term) => term.length >= 3 && !TYPE_EGG_SPECIES.some((key) =>
        `${ELEMENTS[key]?.name || key} ${key}`.toLowerCase().includes(term.toLowerCase())));
    if (!familyTerm) throw new Error('no family-only search term available');
    searchTerm(familyTerm);
    await waitFor(() => totalFiltered() === 0, 'family-label text search');
    check('family labels stay out of the type text search',
      totalFiltered() === 0 && countCards() === 0 && !!document.querySelector('[data-type-family-toggle]'),
      `"${familyTerm}" -> 0 eggs`);
    searchTerm('');
    document.querySelector('[data-type-clear]')?.click();
    await waitFor(() => totalFiltered() === TYPE_EGG_SPECIES.length, 'family-label search cleanup');

    const familyToggle = await waitFor(() => document.querySelector('[data-type-family-toggle]'), 'family toggle');
    /* Capture the rising animations at the click and keep the Animation objects.
       The picker's rise is declared `both`, so a finished animation stays in
       getAnimations() as 'finished' with the name still set: a list of names
       captured after the picker appears cannot tell a wait that watched it from
       one that found it already over. Holding the objects lets the check below
       require them to be running at the click and at their end once settled. */
    const risingAt = () => {
      const node = document.querySelector('[data-type-family-browser]');
      return node
        ? node.getAnimations().filter((animation) => !!animation.animationName)
        : [];
    };
    familyToggle.click();
    let riseAtOpen = risingAt();
    const familyBrowser = await waitFor(() => {
      const node = document.querySelector('[data-type-family-browser]');
      return node && !node.hidden ? node : null;
    }, 'family browser');
    await waitFor(() => familyBrowser.querySelectorAll('[data-type-family-option]').length > 0, 'first family window');
    /* Only if the picker is built lazily and was not in the document at the
       click: capture now, and let the running check below fail loudly rather
       than accept a list that was already finished. */
    if (!riseAtOpen.length) riseAtOpen = risingAt();
    const familyOptions = () => [...familyBrowser.querySelectorAll('[data-type-family-option]')];
    check('the family browser virtualizes its initial window',
      familyOptions().length > 0 && familyOptions().length < TYPE_FAMILY_ROWS.length + 1,
      `${familyOptions().length} of ${TYPE_FAMILY_ROWS.length + 1} rows mounted`);

    /* Each row doubles as a completion readout, counting living, hatched
       species the same way the family overview does. */
    const allOption = await waitFor(() => familyBrowser.querySelector('[data-type-family-list] [data-type-family-option=""]'), 'All families row');
    const allOwnedBadge = allOption.querySelector('.tfo-owned');
    const typeOwned = TYPE_EGG_SPECIES.filter((key) => owned.has(key)).length;
    check('the All families row counts every owned living species',
      textOf(allOwnedBadge) === `${typeOwned}/${TYPE_EGG_SPECIES.length}`
        && allOwnedBadge.getAttribute('aria-label') === `${typeOwned} of ${TYPE_EGG_SPECIES.length} owned`,
      textOf(allOwnedBadge));
    const badgeFamily = TYPE_FAMILY_ROWS.find((family) => family.species.includes('normal'));
    const badgeSearch = familyBrowser.querySelector('[data-type-family-search]');
    badgeSearch.value = badgeFamily.id;
    badgeSearch.dispatchEvent(new Event('input', { bubbles: true }));
    await waitFor(() => familyOptions().length === 1, 'badge family search');
    const badgeOwned = badgeFamily.species.filter((key) => owned.has(key)).length;
    check('a family row counts its owned living species',
      textOf(familyOptions()[0].querySelector('.tfo-owned')) === `${badgeOwned}/${badgeFamily.count}`
        && familyOptions()[0].querySelector('.tfo-owned').getAttribute('aria-label') === `${badgeOwned} of ${badgeFamily.count} owned`,
      `${badgeOwned}/${badgeFamily.count} · ${badgeFamily.label}`);
    badgeSearch.value = '';
    badgeSearch.dispatchEvent(new Event('input', { bubbles: true }));
    await waitFor(() => familyOptions()[0]?.dataset.typeFamilyOption === '', 'badge search clear');

    /* At 390px the picker is a fixed search field over an inner scrolling
       options grid; the page behind it must not be what scrolls. */
    const familyList = familyBrowser.querySelector('[data-type-family-list]');
    const familySearchField = familyBrowser.querySelector('[data-type-family-search]');
    const nearestScroller = (node) => {
      let current = node ? node.parentElement : null;
      while (current && current !== document.body) {
        const style = getComputedStyle(current);
        if (/(auto|scroll)/.test(style.overflowY) && current.scrollHeight > current.clientHeight + 1) return current;
        current = current.parentElement;
      }
      return null;
    };
    const listRect = familyList.getBoundingClientRect();
    const searchRect = familySearchField.getBoundingClientRect();
    check('the family picker scrolls inside its options grid',
      window.innerWidth === 390
        && nearestScroller(familyOptions()[0]) === familyList
        && /(auto|scroll)/.test(getComputedStyle(familyList).overflowY)
        && familyList.scrollHeight > familyList.clientHeight + 1
        && listRect.height > 0 && listRect.height <= 341
        && familyBrowser.scrollHeight <= familyBrowser.clientHeight + 1
        && searchRect.bottom <= listRect.top + 0.5,
      `${window.innerWidth}px viewport · ${familyList.clientHeight}px grid · ${familyList.scrollHeight}px rows`);

    /* Showing the picker restarts the screen-rise animation on it: every
       direct child of #screen animates 7px -> 0 for .32s with a per-child
       delay, so the whole panel - search field and options grid together -
       is still drifting for a moment after it opens. Wait for that to finish,
       and compare the search field against the grid it sits above rather than
       against the viewport, so a settle margin is never read as the grid
       scrolling the page. */
    await waitFor(() => {
      const transform = getComputedStyle(familyBrowser).transform;
      return (transform === 'none' || /^matrix\(1, 0, 0, 1, 0, 0\)$/.test(transform))
        && !familyBrowser.getAnimations().some((animation) => animation.playState === 'running');
    }, 'family picker settle');
    const riseAfterSettle = familyBrowser.getAnimations()
      .filter((animation) => !!animation.animationName && animation.playState === 'running')
      .map((animation) => animation.animationName);
    /* A rise caught mid-flight must also have reached its own end, or it was
       cancelled (a re-render) rather than settled. */
    const finite = riseAtOpen.filter((animation) => {
      const timing = animation.effect && animation.effect.getComputedTiming
        ? animation.effect.getComputedTiming()
        : null;
      return !!timing && isFinite(Number(timing.endTime));
    });
    const ranToEnd = finite.length > 0 && finite.every((animation) => {
      const timing = animation.effect.getComputedTiming();
      return Number(animation.currentTime) >= Number(timing.endTime) - 1;
    });
    /* What this can prove: the picker carries a finite, named entrance
       animation, it reached its own end, and nothing is still running when the
       panel is measured. Watching it start cannot be proven - a click that
       triggers a 137-row render can run longer than the 320ms rise, and the
       capture then finds it already finished (fill: both keeps it listed).
       Reaching the end is the property that separates that from a missing
       animation or a frozen clock: under virtual time, or with the rule absent,
       currentTime never leaves 0 and this fails. */
    check('the picker settles from a real entrance animation, not a missing one',
      finite.length > 0 && riseAfterSettle.length === 0 && ranToEnd,
      `${finite.map((animation) => animation.animationName + ' '
        + Math.round(Number(animation.currentTime || 0)) + '/'
        + Math.round(Number(animation.effect.getComputedTiming().endTime))).join(' ')
        || 'no animation'} after settle  ·  ${riseAfterSettle.join(' ') || 'none'} running`);
    const searchGapBefore = listRect.top - searchRect.bottom;
    const screenScroller = document.querySelector('#screen');
    const searchTopBefore = familySearchField.getBoundingClientRect().top;
    const screenBeforeScroll = screenScroller.scrollTop;
    const windowBeforeScroll = document.scrollingElement?.scrollTop || 0;
    familyList.scrollTop = Math.min(220, familyList.scrollHeight - familyList.clientHeight);
    familyList.dispatchEvent(new Event('scroll'));
    await sleep(180);
    const searchTopAfter = familySearchField.getBoundingClientRect().top;
    const searchGapAfter = familyList.getBoundingClientRect().top - familySearchField.getBoundingClientRect().bottom;
    const screenDelta = screenScroller.scrollTop - screenBeforeScroll;
    const windowDelta = (document.scrollingElement?.scrollTop || 0) - windowBeforeScroll;
    check('the family search field stays fixed while the options grid scrolls',
      familyList.scrollTop > 0
        && Math.abs(searchTopAfter - searchTopBefore) <= 1
        && Math.abs(searchGapAfter - searchGapBefore) <= 1
        && Math.abs(screenDelta) <= 1
        && Math.abs(windowDelta) <= 1
        && familySearchField.getBoundingClientRect().bottom <= familyList.getBoundingClientRect().top + 0.5,
      `scroll ${familyList.scrollTop}px · search Δ${(searchTopAfter - searchTopBefore).toFixed(1)}px`
        + ` · gap ${searchGapBefore.toFixed(1)}->${searchGapAfter.toFixed(1)} · screen Δ${screenDelta} · window Δ${windowDelta}`);
    familyList.scrollTop = 0;
    familyList.dispatchEvent(new Event('scroll'));
    await sleep(120);

    /* The same contract at the smallest supported phone widths. */
    const verifySmallPicker = async (width) => {
      await setViewport(width);
      await waitFor(() => {
        const transform = getComputedStyle(familyBrowser).transform;
        return (transform === 'none' || /^matrix\(1, 0, 0, 1, 0, 0\)$/.test(transform))
          && !familyBrowser.getAnimations().some((animation) => animation.playState === 'running');
      }, `${width}px picker settle`);
      const smallListRect = familyList.getBoundingClientRect();
      const smallBrowserRect = familyBrowser.getBoundingClientRect();
      const smallHeadRect = familyBrowser.querySelector('.type-family-head').getBoundingClientRect();
      const smallHeadCopy = familyBrowser.querySelector('.type-family-head > div');
      const smallHeadButton = familyBrowser.querySelector('[data-type-family-close]').getBoundingClientRect();
      check(`the family picker scrolls inside its options grid at ${width}px`,
        window.innerWidth === width
          && nearestScroller(familyOptions()[0]) === familyList
          && /(auto|scroll)/.test(getComputedStyle(familyList).overflowY)
          && familyList.scrollHeight > familyList.clientHeight + 1
          && smallListRect.height > 0 && smallListRect.height <= 341
          && familyBrowser.scrollHeight <= familyBrowser.clientHeight + 1
          && familyBrowser.scrollWidth <= familyBrowser.clientWidth + 1,
        `${window.innerWidth}px · ${familyList.clientHeight}px grid · ${familyList.scrollHeight}px rows · ${familyBrowser.scrollWidth}/${familyBrowser.clientWidth} wide`);

      const smallSearchRect = familySearchField.getBoundingClientRect();
      check(`the ${width}px family search header stays above the grid without clipping`,
        smallSearchRect.width > 80
          && smallSearchRect.left >= smallBrowserRect.left - 0.5
          && smallSearchRect.right <= smallBrowserRect.right + 0.5
          && smallSearchRect.bottom <= smallListRect.top + 0.5
          && smallHeadRect.bottom <= smallSearchRect.top + 0.5
          && smallHeadCopy.scrollWidth <= smallHeadCopy.clientWidth + 1
          && smallHeadButton.right <= smallBrowserRect.right + 0.5
          && smallHeadCopy.getBoundingClientRect().right <= smallHeadButton.left + 0.5,
        `search ${smallSearchRect.width.toFixed(1)}px · head copy ${smallHeadCopy.scrollWidth}/${smallHeadCopy.clientWidth} · done ${smallHeadButton.right.toFixed(1)}/${smallBrowserRect.right.toFixed(1)}`);

      const smallScreenBefore = screenScroller.scrollTop;
      const smallWindowBefore = document.scrollingElement?.scrollTop || 0;
      const smallSearchTopBefore = smallSearchRect.top;
      familyList.scrollTop = Math.min(200, familyList.scrollHeight - familyList.clientHeight);
      familyList.dispatchEvent(new Event('scroll'));
      await sleep(180);
      const smallSearchTopAfter = familySearchField.getBoundingClientRect().top;
      check(`the ${width}px family search header stays fixed while the grid scrolls`,
        familyList.scrollTop > 0
          && Math.abs(smallSearchTopAfter - smallSearchTopBefore) <= 1
          && Math.abs(screenScroller.scrollTop - smallScreenBefore) <= 1
          && Math.abs((document.scrollingElement?.scrollTop || 0) - smallWindowBefore) <= 1
          && familySearchField.getBoundingClientRect().bottom <= familyList.getBoundingClientRect().top + 0.5,
        `scroll ${familyList.scrollTop}px · search Δ${(smallSearchTopAfter - smallSearchTopBefore).toFixed(1)}px`);
      familyList.scrollTop = 0;
      familyList.dispatchEvent(new Event('scroll'));
      await sleep(120);
    };
    await verifySmallPicker(320);
    await verifySmallPicker(360);

    /* A short phone still keeps the header visible and the grid scrollable. */
    await setViewport(320, 568);
    await settleScreenRise();
    familySearchField.focus({ preventScroll: false });
    await sleep(120);
    const shortListRect = familyList.getBoundingClientRect();
    const shortSearchRect = familySearchField.getBoundingClientRect();
    const shortGrid = Math.min(window.innerHeight * 0.42, 340);
    check('the 320×568 picker keeps the search header visible above a scrollable grid',
      Math.abs(familyList.offsetHeight - shortGrid) <= 2
        && shortSearchRect.top >= -0.5
        && shortSearchRect.bottom <= window.innerHeight + 0.5
        && shortListRect.top >= shortSearchRect.bottom - 0.5
        && nearestScroller(familyOptions()[0]) === familyList,
      `${window.innerWidth}×${window.innerHeight} · grid ${shortListRect.height.toFixed(1)}px · search ${shortSearchRect.top.toFixed(1)}–${shortSearchRect.bottom.toFixed(1)}`);
    const shortScreenBefore = screenScroller.scrollTop;
    familyList.scrollTop = Math.min(160, familyList.scrollHeight - familyList.clientHeight);
    familyList.dispatchEvent(new Event('scroll'));
    await sleep(180);
    check('the short-phone grid scrolls beneath a fixed search header',
      familyList.scrollTop > 0
        && Math.abs(familySearchField.getBoundingClientRect().top - shortSearchRect.top) <= 1
        && Math.abs(screenScroller.scrollTop - shortScreenBefore) <= 1
        && familySearchField.getBoundingClientRect().bottom <= familyList.getBoundingClientRect().top + 0.5,
      `scroll ${familyList.scrollTop}px · search Δ${(familySearchField.getBoundingClientRect().top - shortSearchRect.top).toFixed(1)}px`);
    familyList.scrollTop = 0;
    familyList.dispatchEvent(new Event('scroll'));
    await sleep(120);
    await setViewport(390);
    await sleep(160);
    familyOptions()[0].focus();
    document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    await waitFor(() => document.activeElement?.dataset.familyIndex === String(TYPE_FAMILY_ROWS.length), 'family End');
    document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    await waitFor(() => document.activeElement?.dataset.familyIndex === '0', 'family Home');
    document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageDown', bubbles: true }));
    await waitFor(() => document.activeElement?.dataset.familyIndex === '6', 'family PageDown');
    check('family keyboard navigation supports End, Home and page movement',
      document.activeElement?.dataset.familyIndex === '6'
        && familyOptions().filter((option) => option.tabIndex === 0).length === 1,
      `focus ${document.activeElement?.dataset.familyIndex}`);

    const targetFamily = TYPE_FAMILY_ROWS.find((family) => family.count > 0) || TYPE_FAMILY_ROWS[0];
    const familySearch = familyBrowser.querySelector('[data-type-family-search]');
    familySearch.focus();

    /* The row shows "N type eggs", but that count is a label, not search text:
       a numeric query must not match every family that happens to have it. */
    const countProbe = `${targetFamily.count} type eggs`;
    if (TYPE_FAMILY_ROWS.some((row) => row.search.includes(countProbe.toLowerCase()))) {
      throw new Error(`count probe "${countProbe}" collides with family search text`);
    }
    familySearch.value = countProbe;
    familySearch.dispatchEvent(new Event('input', { bubbles: true }));
    await waitFor(() => familyOptions().length === 0, 'family count search');
    check('family search ignores the visible egg count',
      familyOptions().length === 0
        && !familyBrowser.querySelector('[data-type-family-empty]').hidden,
      `"${countProbe}" -> 0 families`);

    /* The count check above must not pass just because every query is empty:
       the real label still has to find its own family. */
    familySearch.value = targetFamily.label;
    familySearch.dispatchEvent(new Event('input', { bubbles: true }));
    await waitFor(() => familyOptions().some((node) => node.dataset.typeFamilyOption === targetFamily.id),
      'family label search');
    check('family label search still returns its family',
      familyOptions().some((node) => node.dataset.typeFamilyOption === targetFamily.id),
      `"${targetFamily.label}" -> ${familyOptions().length} families`);

    /* The index includes every species name, so a player who knows the
       creature but not the taxonomy still lands on the right family. */
    const speciesProbe = targetFamily.species
      .map((key) => String(ELEMENTS[key]?.name || key))
      .find((name) => name.length > 4
        && TYPE_FAMILY_ROWS.filter((row) => row.search.includes(name.toLowerCase())).length === 1);
    if (!speciesProbe) throw new Error('no unique species name available for family search');
    familySearch.value = speciesProbe;
    familySearch.dispatchEvent(new Event('input', { bubbles: true }));
    await waitFor(() => familyOptions().length === 1, 'species-name search');
    check('family search finds a family by one of its species names',
      familyOptions()[0].dataset.typeFamilyOption === targetFamily.id,
      `"${speciesProbe}" -> ${familyOptions().length} family`);

    familySearch.value = `  ${targetFamily.label.toUpperCase()}  `;
    familySearch.dispatchEvent(new Event('input', { bubbles: true }));
    await waitFor(() => familyOptions().some((node) => node.dataset.typeFamilyOption === targetFamily.id),
      'family case-insensitive search');
    check('family search ignores case and surrounding spaces',
      familyOptions().some((node) => node.dataset.typeFamilyOption === targetFamily.id),
      `"${familySearch.value}" -> ${familyOptions().length} families`);

    familySearch.value = targetFamily.id;
    familySearch.dispatchEvent(new Event('input', { bubbles: true }));
    await waitFor(() => familyOptions().length === 1, 'family search result');
    check('family search keeps its input focused and mounts only matching rows',
      document.activeElement === familySearch
        && familyOptions().length === 1
        && familyOptions()[0].dataset.typeFamilyOption === targetFamily.id,
      `${familyOptions().length} result · ${targetFamily.label}`);

    familySearch.value = '';
    familySearch.dispatchEvent(new Event('input', { bubbles: true }));
    await waitFor(() => familyOptions()[0]?.dataset.typeFamilyOption === '', 'family search clear');
    const familyCountText = textOf(familyBrowser.querySelector('[data-type-family-count]'));
    check('clearing the family search restores the full picker',
      familyOptions()[0].dataset.typeFamilyOption === ''
        && textOf(familyOptions()[0]).includes('All families')
        && familyCountText === `${TYPE_FAMILY_ROWS.length} families · ${TYPE_EGG_SPECIES.length} type eggs`
        && familyBrowser.querySelector('[data-type-family-empty]').hidden,
      familyCountText);

    familySearch.value = targetFamily.id;
    familySearch.dispatchEvent(new Event('input', { bubbles: true }));
    await waitFor(() => familyOptions().length === 1, 'family search restored for selection');
    familySearch.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    await waitFor(() => document.activeElement?.dataset.typeFamilyOption === targetFamily.id, 'family keyboard focus');
    check('family options expose one roving tab stop after keyboard navigation',
      familyOptions().filter((option) => option.tabIndex === 0).length === 1
        && familyOptions().find((option) => option.tabIndex === 0) === document.activeElement,
      `focus ${document.activeElement?.dataset.typeFamilyOption}`);
    document.activeElement.click();
    await waitFor(() => familyBrowser.hidden && typeFilter.family === targetFamily.id, 'family selection');
    await waitFor(() => totalFiltered() === targetFamily.count, 'family filter count');
    check('choosing a family filters the shelf to that full family',
      totalFiltered() === targetFamily.count
        && countCards() === Math.min(targetFamily.count, Number(shelf.dataset.windowSize))
        && textOf(document.querySelector('[data-type-summary-chips]')).includes(targetFamily.label)
        && textOf(document.querySelector('[data-type-family-toggle-label]')) === targetFamily.label,
      `${targetFamily.label}: ${totalFiltered()} eggs`);

    const overview = await waitFor(() => {
      const node = document.querySelector('[data-type-family-overview]');
      return node && !node.hidden ? node : null;
    }, 'family overview');
    const familyLiving = new Set(state.sprites
      .filter((sprite) => sprite.stage !== 'egg' && !sprite.retired)
      .map((sprite) => sprite.element));
    const overviewOwned = targetFamily.species.filter((key) => familyLiving.has(key)).length;
    const overviewPrices = targetFamily.species.map((key) => TYPE_EGG_PRICE[key] || 120);
    const overviewMin = Math.min(...overviewPrices);
    const overviewMax = Math.max(...overviewPrices);
    const overviewMissing = targetFamily.species
      .filter((key) => !state.sprites.some((sprite) => sprite.element === key))
      .sort((a, b) => (TYPE_EGG_PRICE[a] || 120) - (TYPE_EGG_PRICE[b] || 120)
        || String(ELEMENTS[a]?.name || a).localeCompare(String(ELEMENTS[b]?.name || b)));
    const overviewCheapest = overviewMissing[0] || '';
    const rarityTotal = [...overview.querySelectorAll('[data-family-rarity-count]')]
      .reduce((sum, node) => sum + Number(node.dataset.familyRarityCount), 0);
    check('choosing a family shows its overview and completion',
      textOf(overview.querySelector('[data-family-title]')) === targetFamily.label
        && Number(textOf(overview.querySelector('[data-family-owned]'))) === overviewOwned
        && Number(textOf(overview.querySelector('[data-family-missing]'))) === targetFamily.count - overviewOwned
        && textOf(overview.querySelector('[data-family-price-range]')) === `${overviewMin.toLocaleString()}–${overviewMax.toLocaleString()}`
        && textOf(overview.querySelector('[data-family-description]')).length > 20
        && rarityTotal === targetFamily.count
        && overview.querySelector('[data-family-cheapest]').dataset.familyCheapest === overviewCheapest
        && (!overviewCheapest || textOf(overview.querySelector('[data-family-cheapest]')).includes(ELEMENTS[overviewCheapest]?.name || overviewCheapest))
        && overview.querySelectorAll('.tfo-milestone').length === 4
        && overview.querySelectorAll('[data-buy-type], [data-buy]').length === 0
        && overview.querySelectorAll('[data-family-claim]').length === 0
        && /eggs/i.test(textOf(overview.querySelector('.tfo-rule'))),
      `${overviewOwned}/${targetFamily.count} · ${rarityTotal} in mix · cheapest ${overviewCheapest || 'none'}`);

    /* One named, capped, confirmed, undoable purchase — never a random roll. */
    const familyBuy = await waitFor(() => document.querySelector('[data-family-buy-missing]'), 'family buy button');
    const buyPrice = TYPE_EGG_PRICE[overviewCheapest] || 120;
    check('the family buy shows one named egg and its price',
      textOf(familyBuy) === `Buy · ${buyPrice.toLocaleString()} 🪙`
        && textOf(overview.querySelector('[data-family-cheapest]')).includes(ELEMENTS[overviewCheapest].name),
      textOf(overview.querySelector('[data-family-cheapest]')));
    const coinsBeforeFamilyBuy = state.coins;
    const familyEggsBefore = state.sprites.filter((sprite) => sprite.element === overviewCheapest).length;
    familyBuy.click();
    const familyConfirm = await waitFor(() => document.querySelector('.overlay.center .modal'), 'family buy confirmation');
    check('the family buy confirms the named egg and price',
      textOf(familyConfirm).includes(ELEMENTS[overviewCheapest].name)
        && textOf(familyConfirm).includes(buyPrice.toLocaleString()),
      textOf(familyConfirm).slice(0, 120));
    familyConfirm.querySelector('[data-no]').click();
    await sleep(60);
    check('cancelling the family buy spends nothing',
      state.coins === coinsBeforeFamilyBuy
        && state.sprites.filter((sprite) => sprite.element === overviewCheapest).length === familyEggsBefore);
    const familyBuyAgain = await waitFor(() => document.querySelector('[data-family-buy-missing]'), 'family buy button again');
    familyBuyAgain.click();
    const familyYes = await waitFor(() => document.querySelector('.overlay.center .modal [data-yes]'), 'family buy confirm');
    familyYes.click();
    await waitFor(() => state.sprites.some((sprite) => sprite.element === overviewCheapest && sprite.stage === 'egg'), 'family egg');
    check('the family buy charges the listed price and adds that species',
      state.coins === coinsBeforeFamilyBuy - buyPrice
        && state.sprites.filter((sprite) => sprite.element === overviewCheapest && sprite.stage === 'egg').length === familyEggsBefore + 1,
      `${state.coins} coins · ${overviewCheapest}`);
    const familyUndo = await waitFor(() => document.querySelector('[data-toast-action]'), 'family buy undo');
    familyUndo.click();
    await waitFor(() => state.coins === coinsBeforeFamilyBuy, 'family buy refund');
    check('undo refunds the family buy and removes the egg',
      state.coins === coinsBeforeFamilyBuy
        && state.sprites.filter((sprite) => sprite.element === overviewCheapest).length === familyEggsBefore
        && !document.querySelector('.overlay.center .modal'),
      `${state.coins} coins`);

    /* Family and text search combine instead of one replacing the other. */
    const outsideSpecies = TYPE_EGG_SPECIES.find((key) => !targetFamily.speciesSet.has(key));
    searchTerm(outsideSpecies);
    await waitFor(() => totalFiltered() === 0, 'family + outside search');
    check('a family filter and the text search compose',
      totalFiltered() === 0 && countCards() === 0,
      `outside ${outsideSpecies} -> ${totalFiltered()} eggs`);
    searchTerm(targetFamily.species[0]);
    await waitFor(() => totalFiltered() >= 1, 'family + inside search');
    check('a family filter keeps its own species searchable',
      totalFiltered() >= 1 && totalFiltered() <= targetFamily.count
        && textOf(document.querySelector('[data-type-family-toggle-label]')) === targetFamily.label,
      `${targetFamily.species[0]} -> ${totalFiltered()} of ${targetFamily.count} eggs`);
    searchTerm('');
    await waitFor(() => totalFiltered() === targetFamily.count, 'family count after search clear');

    /* The Nest remount replaced the picker node, so re-query it. */
    const familyBrowserNow = document.querySelector('[data-type-family-browser]');

    /* The All row is the picker's escape hatch. */
    document.querySelector('[data-type-family-toggle]').click();
    await waitFor(() => !familyBrowserNow.hidden, 'family browser reopen');
    const allList = familyBrowserNow.querySelector('[data-type-family-list]');
    if (allList && allList.scrollTop > 0) {
      allList.scrollTop = 0;
      allList.dispatchEvent(new Event('scroll'));
      await sleep(120);
    }
    const allRow = await waitFor(() => familyBrowserNow.querySelector('[data-type-family-option=""]'), 'All families row');
    allRow.click();
    await waitFor(() => familyBrowser.hidden && totalFiltered() === TYPE_EGG_SPECIES.length, 'All families selection');
    check('All families clears the chosen family',
      totalFiltered() === TYPE_EGG_SPECIES.length
        && textOf(document.querySelector('[data-type-family-toggle-label]')) === 'All families'
        && document.querySelector('[data-type-family-overview]').hidden,
      `${totalFiltered()} eggs`);

    document.querySelector('[data-type-family-toggle]').click();
    await waitFor(() => !familyBrowserNow.hidden, 'family browser reopen for Escape');
    const escapeSearch = familyBrowserNow.querySelector('[data-type-family-search]');
    escapeSearch.focus();
    escapeSearch.value = 'zzzz-no-such-family';
    escapeSearch.dispatchEvent(new Event('input', { bubbles: true }));
    await waitFor(() => familyBrowserNow.querySelectorAll('[data-type-family-option]').length === 0, 'empty Escape search');
    escapeSearch.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await waitFor(() => !familyBrowserNow.hidden
      && escapeSearch.value === ''
      && familyBrowserNow.querySelector('[data-type-family-option=""]')
      && familyBrowserNow.querySelector('[data-type-family-empty]').hidden, 'Escape clears family search');
    check('Escape clears a typed family search before closing the picker',
      !familyBrowserNow.hidden
        && escapeSearch.value === ''
        && !!familyBrowserNow.querySelector('[data-type-family-option=""]')
        && familyBrowserNow.querySelector('[data-type-family-empty]').hidden,
      familyBrowserNow.hidden ? 'closed' : 'open with clear search');
    escapeSearch.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await waitFor(() => familyBrowserNow.hidden, 'Escape closes family browser');
    check('Escape closes the family browser and returns focus to its toggle',
      familyBrowserNow.hidden && document.activeElement === document.querySelector('[data-type-family-toggle]'),
      familyBrowserNow.hidden ? 'closed' : 'open');

    const ownedTotal = TYPE_EGG_SPECIES.filter((key) => owned.has(key)).length;
    pick('owned', 'owned');
    await waitFor(() => totalFiltered() === ownedTotal, 'owned filter count');
    check('Owned shows exactly the species in the Hollow', totalFiltered() === ownedTotal,
      `${totalFiltered()} of ${TYPE_EGG_SPECIES.length}`);

    const missingTotal = TYPE_EGG_SPECIES.length - ownedTotal;
    pick('owned', 'missing');
    await waitFor(() => totalFiltered() === missingTotal, 'missing filter count');
    check('Missing is the complement of Owned', totalFiltered() === missingTotal,
      `${totalFiltered()} of ${TYPE_EGG_SPECIES.length}`);

    /* Missing and Owned must partition one rank between them. */
    const rankKey = RARITY_TIER_ORDER.find((key) => {
      const inRank = TYPE_EGG_SPECIES.filter((species) => typeEggRarity(species) === key);
      const ownedInRank = inRank.filter((species) => owned.has(species)).length;
      return ownedInRank > 0 && ownedInRank < inRank.length;
    }) || 'common';
    const rankRoster = TYPE_EGG_SPECIES.filter((species) => typeEggRarity(species) === rankKey);
    const ownedInRank = rankRoster.filter((species) => owned.has(species)).length;
    const missingInRank = rankRoster.length - ownedInRank;

    pick('owned', 'all');
    pick('rarity', rankKey);
    await waitFor(() => totalFiltered() === rankRoster.length, `${rankKey} filter count`);
    check(`rank filter keeps only ${rankKey}`, totalFiltered() === rankRoster.length && countCards() > 0,
      `${totalFiltered()} of ${TYPE_EGG_SPECIES.length}`);

    pick('owned', 'missing');
    pick('rarity', rankKey);
    await waitFor(() => totalFiltered() === missingInRank, `${rankKey} missing count`);
    check(`Missing + ${rankKey} keeps that rank's unowned eggs`,
      totalFiltered() === missingInRank && missingInRank > 0,
      `${totalFiltered()} of ${rankRoster.length}`);

    pick('owned', 'owned');
    await waitFor(() => totalFiltered() === ownedInRank, `${rankKey} owned count`);
    check(`Owned + ${rankKey} is the other side of that rank`,
      totalFiltered() === ownedInRank && ownedInRank + missingInRank === rankRoster.length,
      `${totalFiltered()} of ${rankRoster.length}`);

    /* Missing and Owned also split the matches of a rank + search. */
    const termMatches = (word) => rankRoster.filter((species) =>
      `${ELEMENTS[species].name} ${species}`.toLowerCase().includes(word.toLowerCase()));

    const missingSpecies = rankRoster.find((species) => !owned.has(species));
    const missingTerm = String(ELEMENTS[missingSpecies].name).trim();
    pick('owned', 'missing');
    searchTerm(missingTerm);
    await waitFor(() => totalFiltered() === termMatches(missingTerm).length, 'missing + rank + search count');
    check('Missing + rank + search keeps only unowned matches',
      totalFiltered() === termMatches(missingTerm).length && totalFiltered() > 0,
      `"${missingTerm}" · ${totalFiltered()}`);

    const ownedSpeciesInRank = rankRoster.find((species) => owned.has(species));
    const ownedTerm = String(ELEMENTS[ownedSpeciesInRank].name).trim();
    pick('owned', 'owned');
    searchTerm(ownedTerm);
    await waitFor(() => totalFiltered() === termMatches(ownedTerm).length, 'owned + rank + search count');
    check('Owned + rank + search keeps only owned matches',
      totalFiltered() === termMatches(ownedTerm).length && totalFiltered() > 0,
      `"${ownedTerm}" · ${totalFiltered()}`);

    searchTerm('type-egg-no-match-zzzz');
    const emptyState = await waitFor(() => {
      const node = document.querySelector('[data-type-empty]');
      return node && !node.hidden ? node : null;
    }, 'empty filter state');
    const emptyClear = emptyState.querySelector('[data-type-empty-clear]');
    const emptySummary = document.querySelector('[data-type-filter-summary]');
    check('a zero-result search empties the grid and offers clear filters',
      totalFiltered() === 0 && countCards() === 0
        && /No type matches those filters\./.test(textOf(emptyState))
        && !!emptyClear && !emptySummary.hidden
        && /0 of/.test(textOf(document.querySelector('[data-type-summary-count]')))
        && /0 of/.test(textOf(emptyState)),
      `${totalFiltered()} results · ${countCards()} cards · ${textOf(emptyState).slice(0, 80)}`);
    emptyClear.click();
    await waitFor(() => !starter.hidden && totalFiltered() === TYPE_EGG_SPECIES.length && countCards() > 0, 'filters cleared');
    check('clearing filters restores the starter path and every egg',
      !starter.hidden && totalFiltered() === TYPE_EGG_SPECIES.length && countCards() > 0,
      `${totalFiltered()} eggs · ${countCards()} cards`);

    const featuredBox = document.querySelector('[data-type-featured]');
    const featuredCards = document.querySelectorAll('#nest-type-featured [data-buy-type]').length;
    check('the horizontal strip is limited to a small featured row',
      !!featuredBox && !featuredBox.hidden && featuredCards > 0 && featuredCards <= 6
        && shelf.classList.contains('type-egg-grid'),
      `${featuredCards} featured · ${countCards()} grid cards`);
    const heightProbe = shelf.querySelector('.type-egg');
    check('virtual grid cards fit their fixed row height',
      !!heightProbe && heightProbe.scrollHeight <= heightProbe.clientHeight + 1,
      heightProbe ? `${heightProbe.clientHeight}px row · ${heightProbe.scrollHeight}px content` : 'no card');

    /* The main shelf is a vertical, row-virtualized grid. Scroll the screen
       itself rather than a horizontal strip. */
    const screen = document.querySelector('#screen');
    const start = Number(shelf.dataset.windowStart);
    const gridTop = shelf.getBoundingClientRect().top - screen.getBoundingClientRect().top + screen.scrollTop;
    const gridRowStep = shelf.querySelector('.type-egg').offsetHeight
      + (parseFloat(getComputedStyle(shelf).rowGap) || 0);
    const initialCardX = shelf.querySelector('[data-buy-type]').offsetLeft;
    const scrollToRow = (rows) => {
      screen.scrollTop = gridTop + gridRowStep * rows;
      screen.dispatchEvent(new Event('scroll'));
    };
    scrollToRow(1);
    await sleep(220);
    /* The one-row scroll has to actually move the screen, or "the window
       stayed put" would also pass on a page that never scrolled at all. */
    check('a small scroll stays inside the window hysteresis',
      Number(shelf.dataset.windowStart) === start && screen.scrollTop > gridTop,
      `${shelf.dataset.windowStart} + ${countCards()} cards after one row · scrollTop ${Math.round(screen.scrollTop)} vs grid top ${Math.round(gridTop)}`);

    const liveBeforeScrollAdvance = textOf(liveRegion);
    /* The list keeps its lead while the viewport is still inside the rows it
       already covers and the move is within its hysteresis of one row, so the
       exact scroll distance that shifts the window depends on how many rows
       fit the viewport — which follows the platform's font metrics. Walk down
       until the window follows instead of assuming a fixed four rows, and
       report the measurements if it never does. */
    const windowRowCount = Math.ceil(Number(shelf.dataset.windowSize) / Math.max(1, Number(shelf.dataset.columns) || 1));
    let scrolledRows = 1;
    while (Number(shelf.dataset.windowStart) === start && scrolledRows < windowRowCount + 4) {
      scrolledRows += 1;
      scrollToRow(scrolledRows);
      await sleep(140);
    }
    check('scrolling past the window leads the virtualized grid to follow',
      Number(shelf.dataset.windowStart) > start,
      `${scrolledRows} rows · start ${shelf.dataset.windowStart} · ${Math.round(gridRowStep)}px rows · ${screen.clientHeight}px viewport · ${shelf.dataset.columns} columns · scrollTop ${Math.round(screen.scrollTop)}`);
    await waitFor(() => Number(shelf.dataset.windowStart) > start, 'vertical grid window advance');
    const advancedStart = Number(shelf.dataset.windowStart);
    const advancedCard = shelf.querySelector('[data-buy-type]');
    check('scrolling updates position semantics without announcing every window shift',
      textOf(liveRegion) === liveBeforeScrollAdvance
        && Number(advancedCard?.getAttribute('aria-posinset')) === advancedStart + 1
        && Number(advancedCard?.getAttribute('aria-setsize')) === TYPE_EGG_SPECIES.length,
      `${liveBeforeScrollAdvance} · posinset ${advancedCard?.getAttribute('aria-posinset')}`);
    const advancedCardX = shelf.querySelector('[data-buy-type]').offsetLeft;
    check('vertical scrolling advances the virtualized grid without growing the DOM or shifting cards',
      windowSize > 0 && Number(shelf.dataset.windowStart) > start
        && countCards() === Number(shelf.dataset.windowSize)
        && countCards() < 60
        && Math.abs(advancedCardX - initialCardX) <= 0.5,
      `${shelf.dataset.windowStart} + ${countCards()} cards · x ${initialCardX} -> ${advancedCardX}`);
    const scrolledGeometryProblems = gridGeometryProblems(390);
    check('the scrolled grid keeps the same exact card and spacer steps',
      !scrolledGeometryProblems.length,
      scrolledGeometryProblems.join(' · ') || 'before and after spacers exact');

    screen.scrollTop = 0;
    screen.dispatchEvent(new Event('scroll'));
    await waitFor(() => Number(shelf.dataset.windowStart) === 0, 'vertical grid reset');
    const firstGridCard = await waitFor(() => shelf.querySelector('[data-grid-index="0"]'), 'first grid card');
    const shelfTabStops = () => [...shelf.querySelectorAll('[data-buy-type]')]
      .filter((card) => card.tabIndex === 0);
    check('the type shelf exposes one roving tab stop',
      shelfTabStops().length === 1 && !shelfTabStops()[0].disabled,
      `${shelfTabStops().length} tab stops`);
    firstGridCard.focus();
    firstGridCard.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await waitFor(() => document.activeElement?.dataset.gridIndex === '1', 'keyboard grid right');
    const columns = Number(shelf.dataset.columns) || 1;
    document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    await waitFor(() => document.activeElement?.dataset.gridIndex === String(1 + columns), 'keyboard grid down');
    check('keyboard arrows move through the vertical grid',
      document.activeElement?.dataset.gridIndex === String(1 + columns)
        && shelfTabStops().length === 1
        && shelfTabStops()[0] === document.activeElement,
      `index ${document.activeElement?.dataset.gridIndex} · ${columns} columns`);

    document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    await waitFor(() => document.activeElement?.dataset.gridIndex === '0', 'keyboard grid Home');
    document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageDown', bubbles: true }));
    await waitFor(() => document.activeElement?.dataset.gridIndex === String(columns * 4), 'keyboard grid PageDown');
    check('Home and PageDown move to the first card and a page ahead',
      document.activeElement?.dataset.gridIndex === String(columns * 4)
        && shelfTabStops().length === 1
        && shelfTabStops()[0] === document.activeElement,
      `index ${document.activeElement?.dataset.gridIndex} · ${columns} columns`);
    document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageUp', bubbles: true }));
    await waitFor(() => document.activeElement?.dataset.gridIndex === '0', 'keyboard grid PageUp');
    document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    await waitFor(() => Number(shelf.dataset.windowStart) + Number(shelf.dataset.windowSize) === TYPE_EGG_SPECIES.length, 'keyboard grid End');
    await waitFor(() => shelf.contains(document.activeElement) && document.activeElement.dataset.gridIndex !== undefined, 'keyboard grid End focus');
    check('PageUp returns to the start and End moves to the final window',
      shelf.contains(document.activeElement)
        && document.activeElement.dataset.gridIndex !== undefined
        && shelfTabStops().length === 1
        && shelfTabStops()[0] === document.activeElement,
      `End window ${shelf.dataset.windowStart}+${shelf.dataset.windowSize} · focus ${document.activeElement?.dataset.gridIndex}`);
    const endStart = Number(shelf.dataset.windowStart);
    const endSize = Number(shelf.dataset.windowSize);
    check('keyboard movement announces the new full-list range',
      textOf(liveRegion) === `Showing type eggs ${endStart + 1}–${endStart + endSize} of ${TYPE_EGG_SPECIES.length}.`,
      textOf(liveRegion));

    screen.scrollTop = 0;
    screen.dispatchEvent(new Event('scroll'));
    await waitFor(() => Number(shelf.dataset.windowStart) === 0, 'keyboard end scroll reset');

    const focusIndex = columns * 4;
    const focusCard = await waitFor(() => shelf.querySelector(`[data-grid-index="${focusIndex}"]`), 'focused card for repaint');
    focusCard.focus({ preventScroll: true });
    const focusTop = gridTop + gridRowStep * 4;
    screen.scrollTop = focusTop;
    screen.dispatchEvent(new Event('scroll'));
    await waitFor(() => !focusCard.isConnected, 'scroll repaint during focus');
    check('a scroll repaint keeps keyboard focus on the same card without moving the shelf',
      document.activeElement?.dataset.gridIndex === String(focusIndex)
        && shelf.contains(document.activeElement)
        && Math.abs(screen.scrollTop - focusTop) <= 1,
      `index ${document.activeElement?.dataset.gridIndex} · scroll ${screen.scrollTop}`);

    const downwardCard = document.activeElement;
    const focusUpTop = gridTop + gridRowStep;
    screen.scrollTop = focusUpTop;
    screen.dispatchEvent(new Event('scroll'));
    await waitFor(() => !downwardCard.isConnected, 'upward grid window shift during focus');
    check('an upward window shift also retains the focused card without scrolling',
      document.activeElement?.dataset.gridIndex === String(focusIndex)
        && shelf.contains(document.activeElement)
        && Math.abs(screen.scrollTop - focusUpTop) <= 1,
      `index ${document.activeElement?.dataset.gridIndex} · scroll ${screen.scrollTop}`);

    screen.scrollTop = 0;
    screen.dispatchEvent(new Event('scroll'));
    await waitFor(() => Number(shelf.dataset.windowStart) === 0, 'focus-outside reset');
    const edgeCard = await waitFor(() => shelf.querySelector('[data-grid-index="0"]'), 'edge card for windowed-out focus');
    edgeCard.focus();
    const farTop = gridTop + gridRowStep * (columns * 2);
    screen.scrollTop = farTop;
    screen.dispatchEvent(new Event('scroll'));
    await waitFor(() => !edgeCard.isConnected && Number(shelf.dataset.windowStart) > 0, 'focused row windowed out');
    const activeAfterWindow = document.activeElement;
    const windowStart = Number(shelf.dataset.windowStart);
    const windowCount = Number(shelf.dataset.windowSize);
    const activeIndex = Number(activeAfterWindow?.dataset.gridIndex);
    const activeBox = activeAfterWindow?.getBoundingClientRect();
    const screenBox = screen.getBoundingClientRect();
    check('a focused card outside the new window hands focus to the nearest visible card',
      shelf.contains(activeAfterWindow)
        && Number.isFinite(activeIndex)
        && activeIndex >= windowStart && activeIndex < windowStart + windowCount
        && !!activeBox && activeBox.bottom > screenBox.top && activeBox.top < screenBox.bottom
        && Math.abs(screen.scrollTop - farTop) <= 1,
      `focus ${activeIndex} · window ${windowStart}+${windowCount} · scroll ${screen.scrollTop}`);

    screen.scrollTop = 0;
    screen.dispatchEvent(new Event('scroll'));

    const splashCard = await waitFor(() => document.querySelector('[data-starter-key="splash"]'), 'Splash starter step');
    const price = Number(TYPE_EGG_PRICE.splash);
    const coinsBefore = state.coins;
    const splashBefore = state.sprites.filter((sprite) => sprite.stage === 'egg' && sprite.element === 'splash').length;
    const starterChipBefore = textOf(document.querySelector('[data-type-starter] .starter-head .chip'));

    /* Lowering the wallet leaves this already-rendered card enabled; the
       purchase guard must still refuse it without charging or opening a hatch. */
    state.coins = price - 1;
    splashCard.click();
    await sleep(120);
    check('an unaffordable starter egg is refused without charging or hatching',
      state.coins === price - 1
        && state.sprites.filter((sprite) => sprite.stage === 'egg' && sprite.element === 'splash').length === splashBefore
        && !document.querySelector('.overlay.center .modal'),
      `coins ${state.coins} · ${splashBefore} eggs`);
    state.coins = coinsBefore;

    splashCard.click();
    const modal = await waitFor(() => document.querySelector('.overlay.center .modal'), 'starter hatch modal');
    const splashAfter = state.sprites.filter((sprite) => sprite.stage === 'egg' && sprite.element === 'splash').length;
    check('buying the starter egg charges the listed price and adds one egg',
      state.coins === coinsBefore - price && splashAfter === splashBefore + 1,
      `${coinsBefore} -> ${state.coins} · ${splashAfter} eggs`);
    check('the starter purchase opens the hatch flow',
      !!modal.querySelector('[data-warm]') && !!modal.querySelector('[data-hatch]'));

    const collectedSplash = await waitFor(() => {
      const card = document.querySelector('[data-starter-key="splash"]');
      return card && card.classList.contains('collected') ? card : null;
    }, 'collected Splash starter step');
    check('the starter step becomes Collected',
      textOf(collectedSplash.querySelector('.starter-state')) === 'Collected' && !!collectedSplash.disabled,
      textOf(collectedSplash.querySelector('.starter-state')));

    const starterChipAfter = textOf(document.querySelector('[data-type-starter] .starter-head .chip'));
    check('the starter path counts the bought egg',
      Number(starterChipAfter.split('/')[0]) === Number(starterChipBefore.split('/')[0]) + 1,
      `${starterChipBefore} -> ${starterChipAfter}`);
    const promotedStarter = document.querySelector('[data-starter-key].next');
    check('the next starter step is promoted after a purchase',
      !!promotedStarter && promotedStarter.dataset.starterKey !== 'splash',
      promotedStarter ? promotedStarter.dataset.starterKey : 'none');

    const coinsAfterBuy = state.coins;
    splashCard.click();
    await sleep(120);
    check('a starter egg already in the Nest is not bought twice',
      state.coins === coinsAfterBuy
        && state.sprites.filter((sprite) => sprite.stage === 'egg' && sprite.element === 'splash').length === splashAfter,
      `coins ${state.coins} · ${state.sprites.filter((sprite) => sprite.stage === 'egg' && sprite.element === 'splash').length} eggs`);

    /* Leave the purchase modal open no longer than the purchase checks need;
       the real hatch for the ownership regression runs at the end. */
    modal.querySelector('[data-later]')?.click();
    await waitFor(() => !document.querySelector('.overlay.center .modal'), 'starter hatch modal closed');

    /* A 'base' deep link from a constellation must pin the ordinary egg card,
       not an apex card, and keep the ordinary price in both the card and quick
       buy. A far-roster divine link must still pin its apex card first. */
    const deepSpecies = TYPE_EGG_SPECIES[TYPE_EGG_SPECIES.length - 1];
    const baseSpecies = TYPE_EGG_SPECIES.find((key) => !owned.has(key) && key !== deepSpecies) || TYPE_EGG_SPECIES[0];
    const basePrice = TYPE_EGG_PRICE[baseSpecies] || 120;

    document.querySelector('[data-tab="hollow"]').click();
    await waitFor(() => document.querySelector('[data-tab="nest"]'), 'navigation for base-focused egg');
    openApexTypeEgg(baseSpecies, 'base');
    const baseCard = await waitFor(() => document.querySelector(`#nest-type-shop [data-buy-type="${baseSpecies}"].apex-focus`), 'base-focused ordinary egg');
    check('base focus pins the ordinary card first',
      baseCard === document.querySelector('#nest-type-shop [data-buy-type]')
        && !baseCard.dataset.buyRank && !baseCard.classList.contains('apex'),
      `${baseSpecies} · ${countCards()} cards`);
    check('base focus shows the ordinary egg price',
      textOf(baseCard.querySelector('.te-price')).includes(`${basePrice.toLocaleString()} 🪙`),
      textOf(baseCard.querySelector('.te-price')));
    const pinnedShop = baseCard.closest('#nest-type-shop');
    const pinnedCards = [...pinnedShop.querySelectorAll('[data-buy-type]')];
    const pinnedFirstRow = pinnedCards.filter((card) =>
      Math.abs(card.offsetTop - pinnedCards[0].offsetTop) < 0.5).length;
    check('focused-card transforms do not change the measured column count',
      Number(pinnedShop.dataset.columns) === pinnedFirstRow,
      `${pinnedShop.dataset.columns} columns · ${pinnedFirstRow} first-row cards`);
    const baseQuick = await waitFor(() => {
      const box = document.querySelector('#nest-apex-quick');
      return box && !box.hidden ? box : null;
    }, 'base quick buy');
    check('base focus quick buy uses the ordinary price',
      textOf(baseQuick).includes(`${basePrice.toLocaleString()} 🪙`)
        && !/divine|celestial|eternal/i.test(textOf(baseQuick)),
      textOf(baseQuick).slice(0, 120));

    /* Base focus leaves the full roster on the shelf, so scrolling can move its
       pinned card out of the window. Clearing the pin must restore normal order
       without forcing the shelf back to the top. */
    const pinShelf = document.querySelector('#nest-type-shop');
    const pinGridTop = pinShelf.getBoundingClientRect().top
      - screen.getBoundingClientRect().top + screen.scrollTop;
    const pinRowStep = pinShelf.querySelector('.type-egg').offsetHeight
      + (parseFloat(getComputedStyle(pinShelf).rowGap) || 0);
    const pinScrollTop = pinGridTop + pinRowStep * 4;
    let pinnedWindowedOut = false;
    for (let attempt = 0; attempt < 30 && !pinnedWindowedOut; attempt += 1) {
      screen.scrollTop = pinScrollTop;
      screen.dispatchEvent(new Event('scroll'));
      await sleep(80);
      pinnedWindowedOut = Number(pinShelf.dataset.windowStart) > 0
        && !pinShelf.querySelector(`[data-buy-type="${baseSpecies}"]`);
    }
    check('scrolling can move a pinned card out of the virtualized window',
      typeFilter.pin === baseSpecies && pinnedWindowedOut,
      `${baseSpecies} pinned · window ${pinShelf.dataset.windowStart}+${pinShelf.dataset.windowSize}`);

    const clearAfterBasePin = await waitFor(() => {
      const clear = document.querySelector('[data-type-clear]');
      return clear && !clear.hidden ? clear : null;
    }, 'clear action after base pin');
    clearAfterBasePin.click();
    await waitFor(() => {
      const clear = document.querySelector('[data-type-clear]');
      return typeFilter.pin === null && clear && clear.hidden
        && totalFiltered() === TYPE_EGG_SPECIES.length;
    }, 'clear base pin while scrolled');
    const firstAfterPinClear = pinShelf.querySelector('[data-buy-type]')?.dataset.buyType;
    /* Dropping the pinned first card re-anchors the list by up to one row, and
       the browser snaps scrollTop to whole pixels, so compare in rows with a
       little slack instead of against exactly one row step. */
    const pinClearDriftRows = Math.abs(screen.scrollTop - pinScrollTop) / pinRowStep;
    check('clearing a pin while scrolled restores normal order without moving the window',
      typeFilter.pin === null
        && !pinShelf.querySelector('.apex-focus')
        && Number(pinShelf.dataset.windowStart) > 0
        && firstAfterPinClear !== baseSpecies
        && pinClearDriftRows <= 1.05,
      `${firstAfterPinClear || 'none'} first · ${pinShelf.querySelectorAll('.apex-focus').length} apex · window ${pinShelf.dataset.windowStart}+${pinShelf.dataset.windowSize} · scroll ${screen.scrollTop}/${pinScrollTop.toFixed(1)} · drift ${pinClearDriftRows.toFixed(3)} rows`);
    screen.scrollTop = 0;
    screen.dispatchEvent(new Event('scroll'));
    await waitFor(() => Number(pinShelf.dataset.windowStart) === 0, 'base pin-clear scroll reset');

    const apexPrice = typeEggApexPrice(deepSpecies, 'divine');
    document.querySelector('[data-tab="hollow"]').click();
    await waitFor(() => document.querySelector('[data-tab="nest"]'), 'navigation for deep-linked egg');
    openApexTypeEgg(deepSpecies, 'divine');
    const deepCard = await waitFor(() => document.querySelector(`#nest-type-shop [data-buy-type="${deepSpecies}"].apex-focus`), 'deep-linked pinned egg');
    check('deep-linked egg stays first in the virtualized grid',
      deepCard === document.querySelector('#nest-type-shop [data-buy-type]') && countCards() <= windowSize,
      `${deepSpecies} · ${countCards()} cards`);
    check('apex focus keeps its rank and premium price',
      deepCard.dataset.buyRank === 'divine'
        && deepCard.classList.contains('apex')
        && textOf(deepCard.querySelector('.te-rank')) === 'Divine'
        && textOf(deepCard.querySelector('.te-price')).includes(`${apexPrice.toLocaleString()} 🪙`),
      `${deepSpecies} · ${textOf(deepCard.querySelector('.te-price'))}`);
    const apexQuick = await waitFor(() => {
      const box = document.querySelector('#nest-apex-quick');
      return box && !box.hidden ? box : null;
    }, 'apex quick buy');
    check('apex focus quick buy keeps the premium price',
      textOf(apexQuick).includes(`${apexPrice.toLocaleString()} 🪙`)
        && /divine/i.test(textOf(apexQuick)),
      textOf(apexQuick).slice(0, 120));

    /* Filters intentionally live outside the Nest mount. Set every dimension,
       leave the screen, and confirm the remount restores them. */
    const clearAfterApex = await waitFor(() => {
      const clear = document.querySelector('[data-type-clear]');
      return clear && !clear.hidden ? clear : null;
    }, 'clear action after apex focus');
    clearAfterApex.click();
    await waitFor(() => {
      const clear = document.querySelector('[data-type-clear]');
      return clear && clear.hidden && totalFiltered() === TYPE_EGG_SPECIES.length;
    }, 'clear before filter persistence');

    const persistSpecies = TYPE_EGG_SPECIES.find((key) => !owned.has(key)) || TYPE_EGG_SPECIES[0];
    const persistRarity = typeEggRarity(persistSpecies);
    const persistTerm = String(ELEMENTS[persistSpecies].name).trim();
    pick('rarity', persistRarity);
    pick('owned', 'missing');
    searchTerm(persistTerm);
    await waitFor(() => totalFiltered() > 0, 'persistence filter results');
    const persistedCount = totalFiltered();
    const clearBeforeNavigation = document.querySelector('[data-type-clear]');
    check('clear filters is available while type filters are active',
      !!clearBeforeNavigation && !clearBeforeNavigation.hidden);
    const summaryBeforeNavigation = document.querySelector('[data-type-filter-summary]');
    const summaryText = textOf(summaryBeforeNavigation).toLowerCase();
    check('the active-filter summary shows labels and the filtered count',
      !summaryBeforeNavigation.hidden
        && summaryText.includes(String(TYPE_EGG_RARITIES[persistRarity].name).toLowerCase())
        && summaryText.includes('missing')
        && summaryText.includes(String(persistTerm).toLowerCase())
        && summaryText.includes(`${persistedCount} of`),
      textOf(summaryBeforeNavigation).slice(0, 160));

    document.querySelector('[data-tab="hollow"]').click();
    await waitFor(() => !document.querySelector('[data-type-search]'), 'Nest unmount for filter persistence');
    document.querySelector('[data-tab="nest"]').click();
    await waitFor(() => document.querySelector('[data-type-search]'), 'Nest remount for filter persistence');
    await waitFor(() => totalFiltered() === persistedCount, 'persisted type filter count');
    check('type filters survive switching Nest to Hollow and back',
      document.querySelector('[data-type-search]').value === persistTerm
        && document.querySelector('.type-rarities [data-rarity].on')?.dataset.rarity === persistRarity
        && document.querySelector('.type-owned [data-owned].on')?.dataset.owned === 'missing'
        && document.querySelector('[data-type-sort]').value === 'missing-first'
        && state.typeEggSort === 'missing-first'
        && totalFiltered() === persistedCount,
      `${persistRarity} · missing · ${document.querySelector('[data-type-sort]').value} · "${persistTerm}"`);

    document.querySelector('[data-type-clear]').click();
    await waitFor(() => {
      const clear = document.querySelector('[data-type-clear]');
      return clear && clear.hidden
        && document.querySelector('[data-type-search]').value === ''
        && document.querySelector('.type-rarities [data-rarity].on')?.dataset.rarity === 'all'
        && document.querySelector('.type-owned [data-owned].on')?.dataset.owned === 'all'
        && totalFiltered() === TYPE_EGG_SPECIES.length;
    }, 'clear type filters');
    check('clear filters resets rank, ownership, and search',
      document.querySelector('[data-type-search]').value === ''
        && document.querySelector('.type-rarities [data-rarity].on')?.dataset.rarity === 'all'
        && document.querySelector('.type-owned [data-owned].on')?.dataset.owned === 'all'
        && totalFiltered() === TYPE_EGG_SPECIES.length
        && document.querySelector('[data-type-clear]').hidden
        && document.querySelector('[data-type-filter-summary]').hidden
        && document.querySelector('[data-type-empty]').hidden);

    /* Filter state lives outside the Nest mount, so a chosen family must come
       back after a detour through the Hollow. This remounts the screen, so it
       runs last, after every check that holds a node reference. */
    const persistFamily = TYPE_FAMILY_ROWS.find((family) => family.count > 0) || TYPE_FAMILY_ROWS[0];
    document.querySelector('[data-type-family-toggle]').click();
    const persistBrowser = await waitFor(() => {
      const node = document.querySelector('[data-type-family-browser]');
      return node && !node.hidden ? node : null;
    }, 'family browser for persistence');
    const persistSearch = persistBrowser.querySelector('[data-type-family-search]');
    persistSearch.value = persistFamily.label;
    persistSearch.dispatchEvent(new Event('input', { bubbles: true }));
    const persistRow = await waitFor(() => [...persistBrowser.querySelectorAll('[data-type-family-option]')]
      .find((node) => node.dataset.typeFamilyOption === persistFamily.id), 'family row for persistence');
    persistRow.click();
    await waitFor(() => totalFiltered() === persistFamily.count, 'family selected for persistence');
    document.querySelector('[data-tab="hollow"]').click();
    await waitFor(() => !document.querySelector('[data-type-search]'), 'Nest unmount for family persistence');
    document.querySelector('[data-tab="nest"]').click();
    await waitFor(() => document.querySelector('[data-type-search]'), 'Nest remount for family persistence');
    await waitFor(() => totalFiltered() === persistFamily.count, 'family filter persistence');
    check('a chosen family survives leaving and returning to the Nest',
      totalFiltered() === persistFamily.count
        && textOf(document.querySelector('[data-type-family-toggle-label]')) === persistFamily.label,
      `${persistFamily.label}: ${totalFiltered()} eggs`);
    document.querySelector('[data-type-clear]').click();
    await waitFor(() => totalFiltered() === TYPE_EGG_SPECIES.length, 'family persistence clear');

    /* A small family with one seeded resident makes the first milestone ready:
       claim it and confirm the reward is paid once and recorded. */
    const claimFamily = TYPE_FAMILY_ROWS
      .filter((family) => family.count >= 2 && family.count <= 4)
      .find((family) => family.species.every((key) => !state.sprites
        .some((sprite) => sprite.stage !== 'egg' && sprite.element === key)));
    if (!claimFamily) throw new Error('no small unowned family to claim');
    const firstMilestone = FamilyCompletion.milestones(claimFamily)[0];
    state.sprites.push({
      id: 'family-claim-seed', element: claimFamily.species[0],
      stage: 'grown', level: 3, name: 'Claim helper',
    });
    document.querySelector('[data-type-family-toggle]').click();
    const claimBrowser = await waitFor(() => {
      const node = document.querySelector('[data-type-family-browser]');
      return node && !node.hidden ? node : null;
    }, 'claim family browser');
    const claimSearch = claimBrowser.querySelector('[data-type-family-search]');
    claimSearch.value = claimFamily.label;
    claimSearch.dispatchEvent(new Event('input', { bubbles: true }));
    const claimRow = await waitFor(() => [...claimBrowser.querySelectorAll('[data-type-family-option]')]
      .find((node) => node.dataset.typeFamilyOption === claimFamily.id), 'claim family row');
    claimRow.click();
    await waitFor(() => totalFiltered() === claimFamily.count, 'claim family selected');
    const coinsBeforeClaim = state.coins;
    const claimButton = await waitFor(() => document.querySelector('[data-family-claim]'), 'family claim button');
    claimButton.click();
    await waitFor(() => state.familyClaims && state.familyClaims[claimFamily.id] === 1, 'family claim recorded');
    check('claiming a family milestone pays its reward and records it',
      state.coins === coinsBeforeClaim + firstMilestone.coins
        && state.familyClaims[claimFamily.id] === 1
        && /Claimed/.test(textOf(document.querySelector('[data-type-family-overview]'))),
      `${claimFamily.label}: +${state.coins - coinsBeforeClaim} coins`);

    /* Reopening the picker should land on the family the player chose
       instead of dumping them back at the top of 124 rows. */
    const farFamily = TYPE_FAMILY_ROWS[TYPE_FAMILY_ROWS.length - 1];
    document.querySelector('[data-type-family-toggle]').click();
    const farBrowser = await waitFor(() => {
      const node = document.querySelector('[data-type-family-browser]');
      return node && !node.hidden ? node : null;
    }, 'far family picker');
    const farSearch = farBrowser.querySelector('[data-type-family-search]');
    farSearch.value = farFamily.id;
    farSearch.dispatchEvent(new Event('input', { bubbles: true }));
    const farRow = await waitFor(() => [...farBrowser.querySelectorAll('[data-type-family-option]')]
      .find((node) => node.dataset.typeFamilyOption === farFamily.id), 'far family row');
    farRow.click();
    await waitFor(() => typeFilter.family === farFamily.id, 'far family selected');
    document.querySelector('[data-type-family-toggle]').click();
    const reopened = await waitFor(() => {
      const node = document.querySelector('[data-type-family-browser]');
      return node && !node.hidden ? node : null;
    }, 'selected family reopen');
    const reopenedList = reopened.querySelector('[data-type-family-list]');
    await waitFor(() => reopenedList.scrollTop > 0
      && reopened.querySelector(`[data-type-family-option="${farFamily.id}"]`), 'selected family revealed');
    const revealed = reopened.querySelector(`[data-type-family-option="${farFamily.id}"]`);
    const reopenedBox = reopenedList.getBoundingClientRect();
    const revealedBox = revealed.getBoundingClientRect();
    check('reopening the picker reveals the family already chosen',
      reopenedList.scrollTop > 0
        && revealed.getAttribute('aria-selected') === 'true'
        && revealedBox.top >= reopenedBox.top - 1
        && revealedBox.bottom <= reopenedBox.bottom + 1,
      `${farFamily.label} · scroll ${reopenedList.scrollTop}px`);

    /* Hatching a real type egg must move the shelf, not just the synthetic
       egg and retired fixtures above. Clear the family picker, hatch the
       Splash egg bought earlier, then prove the card badge and Owned filter
       both count it only after the shell opens. */
    document.querySelector('[data-type-family-close]')?.click();
    document.querySelector('[data-type-clear]')?.click();
    await waitFor(() => totalFiltered() === TYPE_EGG_SPECIES.length, 'ownership hatch filter cleanup');
    const livingBeforeHatch = new Set(state.sprites
      .filter((sprite) => sprite.stage !== 'egg' && !sprite.retired)
      .map((sprite) => sprite.element));
    const ownedBeforeHatch = TYPE_EGG_SPECIES.filter((key) => livingBeforeHatch.has(key)).length;
    const splashEgg = state.sprites.find((sprite) => sprite.stage === 'egg' && sprite.element === 'splash');
    if (!splashEgg) throw new Error('no bought Splash egg available for the ownership hatch check');
    splashEgg.hatch = 100;
    const hatchResult = Actions.hatchEgg(splashEgg.id);
    check('the bought type egg hatches for the ownership regression',
      !!hatchResult.ok && findSprite(splashEgg.id).stage !== 'egg',
      hatchResult.ok ? findSprite(splashEgg.id).stage : hatchResult.reason || 'hatch failed');
    pick('owned', 'owned');
    await waitFor(() => totalFiltered() === ownedBeforeHatch + 1, 'Owned count after type egg hatch');
    const splashOwnedCard = await waitFor(
      () => document.querySelector('#nest-type-shop [data-buy-type="splash"]'),
      'Splash card after type egg hatch',
    );
    check('hatching a type egg turns on its Owned badge and increases the Owned filter count',
      !livingBeforeHatch.has('splash')
        && totalFiltered() === ownedBeforeHatch + 1
        && !!splashOwnedCard.querySelector('.te-owned'),
      `${ownedBeforeHatch} -> ${totalFiltered()} owned · ${splashOwnedCard.querySelector('.te-owned') ? 'badge on' : 'badge off'}`);
  } catch (err) {
    const detail = err && err.stack ? err.stack.split('\n').slice(0, 3).join(' | ') : (err && err.message ? err.message : String(err));
    check('type egg filter and starter regression completed', false, detail);
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
