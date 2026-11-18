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
    const owned = new Set(state.sprites.map((sprite) => sprite.element));

    const sortSelect = await waitFor(() => document.querySelector('[data-type-sort]'), 'type sort control');
    const sortLabels = [...sortSelect.options].map((option) => option.textContent.trim());
    check('the type shelf offers cheapest, rarest, name, and missing-first sorting',
      sortLabels.join('|') === 'Cheapest|Rarest|Name|Missing first', sortLabels.join(' · '));
    check('the type shelf defaults to cheapest for a new save',
      sortSelect.value === 'cheapest' && state.typeEggSort === 'cheapest',
      `${sortSelect.value} · ${state.typeEggSort}`);

    const setViewport = async (width) => {
      const frame = window.frameElement;
      if (!frame) throw new Error('layout check needs the test harness frame');
      frame.style.width = `${width}px`;
      frame.style.height = '844px';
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
      firstRow.slice(1).forEach((card, index) => {
        const xStep = card.getBoundingClientRect().left - firstRow[index].getBoundingClientRect().left;
        const expectedStep = cardWidth + columnGap;
        if (Math.abs(xStep - expectedStep) > 0.75) {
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
        const actualWidth = spacer.getBoundingClientRect().width;
        if (Math.abs(actualWidth - spacerWidth) > 1) {
          problems.push(`${width}px spacer ${actualWidth.toFixed(1)}px wide, expected ${spacerWidth.toFixed(1)}px`);
        }
      }
      return problems;
    };
    const layoutProblems = [];
    for (const width of [320, 340, 360, 377, 390, 900]) {
      await setViewport(width);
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
    check('missing-first starts with eggs that are not in the Hollow',
      missingFirstCards.length > 0 && missingFirstCards.every((card) => !owned.has(card.key)),
      missingFirstCards.slice(0, 3).map((card) => card.name).join(' · '));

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
      check('missing-first puts every unowned egg before owned eggs within a rank',
        mixedCards.length === mixedRoster.length
          && mixedCards.every((card, index) => index === 0
            || (owned.has(mixedCards[index - 1].key) ? 1 : 0) <= (owned.has(card.key) ? 1 : 0)),
        `${mixedRank} · ${mixedCards.length} cards`);
      pick('rarity', 'all');
      await waitFor(() => totalFiltered() === TYPE_EGG_SPECIES.length, 'rank filter cleared after sort check');
    }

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
    familyToggle.click();
    const familyBrowser = await waitFor(() => {
      const node = document.querySelector('[data-type-family-browser]');
      return node && !node.hidden ? node : null;
    }, 'family browser');
    await waitFor(() => familyBrowser.querySelectorAll('[data-type-family-option]').length > 0, 'first family window');
    const familyOptions = () => [...familyBrowser.querySelectorAll('[data-type-family-option]')];
    check('the family browser virtualizes its initial window',
      familyOptions().length > 0 && familyOptions().length < TYPE_FAMILY_ROWS.length + 1,
      `${familyOptions().length} of ${TYPE_FAMILY_ROWS.length + 1} rows mounted`);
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
    familySearch.value = targetFamily.id;
    familySearch.dispatchEvent(new Event('input', { bubbles: true }));
    await waitFor(() => familyOptions().length === 1, 'family search result');
    check('family search keeps its input focused and mounts only matching rows',
      document.activeElement === familySearch
        && familyOptions().length === 1
        && familyOptions()[0].dataset.typeFamilyOption === targetFamily.id,
      `${familyOptions().length} result · ${targetFamily.label}`);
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
    document.querySelector('[data-type-clear]').click();
    await waitFor(() => totalFiltered() === TYPE_EGG_SPECIES.length, 'family filter clear');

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
    screen.scrollTop = gridTop + gridRowStep;
    screen.dispatchEvent(new Event('scroll'));
    await sleep(220);
    check('a small scroll stays inside the window hysteresis',
      Number(shelf.dataset.windowStart) === start,
      `${shelf.dataset.windowStart} + ${countCards()} cards after one row`);

    const liveBeforeScrollAdvance = textOf(liveRegion);
    screen.scrollTop = gridTop + gridRowStep * 4;
    screen.dispatchEvent(new Event('scroll'));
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
    splashCard.click();
    const modal = await waitFor(() => document.querySelector('.overlay.center .modal'), 'starter hatch modal');
    const splashAfter = state.sprites.filter((sprite) => sprite.stage === 'egg' && sprite.element === 'splash').length;
    check('buying the starter egg charges the listed price and adds one egg',
      state.coins === coinsBefore - price && splashAfter === splashBefore + 1,
      `${coinsBefore} -> ${state.coins} · ${splashAfter} eggs`);
    check('the starter purchase opens the hatch flow',
      !!modal.querySelector('[data-warm]') && !!modal.querySelector('[data-hatch]'));

    const ownedSplash = await waitFor(() => {
      const card = document.querySelector('[data-starter-key="splash"]');
      return card && card.classList.contains('owned') ? card : null;
    }, 'owned Splash starter step');
    check('the starter step becomes Owned',
      textOf(ownedSplash.querySelector('.starter-state')) === 'Owned' && !!ownedSplash.disabled,
      textOf(ownedSplash.querySelector('.starter-state')));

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
    check('clearing a pin while scrolled restores normal order without moving the window',
      typeFilter.pin === null
        && !pinShelf.querySelector('.apex-focus')
        && Number(pinShelf.dataset.windowStart) > 0
        && firstAfterPinClear !== baseSpecies
        && Math.abs(screen.scrollTop - pinScrollTop) <= pinRowStep,
      `${firstAfterPinClear || 'none'} first · ${pinShelf.querySelectorAll('.apex-focus').length} apex · window ${pinShelf.dataset.windowStart}+${pinShelf.dataset.windowSize} · scroll ${screen.scrollTop}/${pinScrollTop.toFixed(1)}`);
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
  } catch (err) {
    const detail = err && err.stack ? err.stack.split('\n').slice(0, 3).join(' | ') : (err && err.message ? err.message : String(err));
    check('type egg filter and starter regression completed', false, detail);
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
