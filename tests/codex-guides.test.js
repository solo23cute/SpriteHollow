/* Runs inside the real game frame after boot with a disposable save.

   The two new Codex guides are lazy, data-driven pages. This renders each one
   from its real data and checks the counts the page claims still match the
   tables it is built from, that the Brainiac renderer gets unique SVG ids, and
   that neither guide leaks an "undefined" into its copy. */

async function runCodexGuidesTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const waitFor = async (probe, label, timeout = 12000) => {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      const value = probe();
      if (value) return value;
      await sleep(50);
    }
    throw new Error(`timed out waiting for ${label}`);
  };
  const closeGuides = () => {
    document.querySelectorAll('.overlay [data-close]').forEach((button) => button.click());
  };
  const open = async (id, selector, label) => {
    closeGuides();
    const result = typeof openWikiGuide === 'function' ? openWikiGuide(id) : null;
    if (result && typeof result.then === 'function') await result;
    return waitFor(() => document.querySelector(`.overlay ${selector}`), label);
  };

  try {
    await waitFor(() => typeof openWikiGuide === 'function', 'Codex guide opener');

    const dossier = await open('famies', '.brainiac-dossier', 'Famies dossier');
    check('the Famies dossier renders every family', dossier.querySelectorAll('.bn-family').length === BRAINIAC_FAMILIES.length,
      `${dossier.querySelectorAll('.bn-family').length} of ${BRAINIAC_FAMILIES.length}`);
    check('the dossier renders every element', dossier.querySelectorAll('.bn-element').length === BRAINIAC_ELEMENTS.length,
      `${dossier.querySelectorAll('.bn-element').length} of ${BRAINIAC_ELEMENTS.length}`);
    check('the dossier renders every stage', dossier.querySelectorAll('.bn-stage').length === BRAINIAC_STAGES.length,
      `${dossier.querySelectorAll('.bn-stage').length} of ${BRAINIAC_STAGES.length}`);
    check('the dossier renders the eight current-style portraits',
      dossier.querySelectorAll('.bn-stage-grid .bn-stage-card').length === 8,
      String(dossier.querySelectorAll('.bn-stage-grid .bn-stage-card').length));
    const svgIds = [...dossier.querySelectorAll('.bn-stage-grid svg [id]')].map((node) => node.id);
    check('every portrait renderer id is unique', new Set(svgIds).size === svgIds.length,
      `${new Set(svgIds).size} unique of ${svgIds.length}`);
    const heroStage = dossier.querySelector('.bn-hero .bn-sprite-stage');
    const heroArt = dossier.querySelector('.bn-hero .bn-stage-art');
    const stageBox = heroStage.getBoundingClientRect();
    const artBox = heroArt.getBoundingClientRect();
    check('the phone-width hero sprite is larger',
      stageBox.width >= 118 && artBox.width >= 100,
      `${Math.round(stageBox.width)}px stage / ${Math.round(artBox.width)}px sprite`);
    const crownBox = dossier.querySelector('.bn-hero .sprite-ornament-crown').getBoundingClientRect();
    const haloBox = dossier.querySelector('.bn-hero .sprite-ornament-halo').getBoundingClientRect();
    const leftShard = dossier.querySelector('.bn-hero .sprite-ornament-shard-l').getBoundingClientRect();
    const rightShard = dossier.querySelector('.bn-hero .sprite-ornament-shard-r').getBoundingClientRect();
    const center = (box) => box.left + box.width / 2;
    check('the crown and halo stay centered on the hero',
      Math.abs(center(crownBox) - center(stageBox)) <= 2 && Math.abs(center(haloBox) - center(stageBox)) <= 2,
      `stage ${Math.round(center(stageBox))} · crown ${Math.round(center(crownBox))} · halo ${Math.round(center(haloBox))}`);
    check('the hero shards stay inside the stage',
      leftShard.left >= stageBox.left && rightShard.right <= stageBox.right
        && leftShard.top >= stageBox.top && rightShard.bottom <= stageBox.bottom,
      `stage ${Math.round(stageBox.left)}–${Math.round(stageBox.right)} · shards ${Math.round(leftShard.left)}–${Math.round(rightShard.right)}`);
    const liveSample = brainiacLivePuffleSample('test-live-puffle');
    const brainiacSample = brainiacSpriteSample('test-brainiac');
    const canonical = BRAINIAC_SPECIES;
    check('the Brainiac guide has one canonical species record',
      canonical.rank === 'ultimate' && canonical.faceKey === 'sp_sprite'
        && canonical.fur === 'plush' && canonical.wings === 'none'
        && canonical.palette.body === '#C4B5FD' && Object.keys(canonical.stats).length >= 5
        && canonical.ornaments.length === 5,
      `${canonical.rank} · ${canonical.faceKey} · ${canonical.fur}/${canonical.wings} · ${canonical.ornaments.length} ornaments`);
    check('the Brainiac sample derives from the canonical record',
      brainiacSample.faceKey === canonical.faceKey && brainiacSample.eyes === canonical.eyes
        && brainiacSample.iris === canonical.iris && brainiacSample.mouth === canonical.mouth
        && brainiacSample.fur === canonical.fur && brainiacSample.wings === canonical.wings
        && brainiacSample.palette === canonical.sprite.palette
        && brainiacSample.ornaments.join(' ') === canonical.ornaments.join(' ')
        && brainiacSample.custom.body === canonical.palette.body,
      `${brainiacSample.faceKey}/${brainiacSample.eyes}/${brainiacSample.iris}/${brainiacSample.mouth} · ${brainiacSample.custom.body}`);
    check('the hero sprite draws the canonical ornament list',
      canonical.ornaments.every((key) => !!dossier.querySelector(`.bn-hero .sprite-ornament-${key}`)),
      canonical.ornaments.join(' · '));
    const liveTraits = spriteTraits(liveSample);
    const brainiacTraits = spriteTraits(brainiacSample);
    check('the Brainiac hero keeps the live Sprite Puffle face',
      liveTraits.ears === brainiacTraits.ears && liveTraits.eyeStyle === brainiacTraits.eyeStyle
        && liveTraits.iris === brainiacTraits.iris && liveTraits.mouth === brainiacTraits.mouth
        && brainiacTraits.ears === 'tuft' && brainiacTraits.eyeStyle === 'sparkle'
        && brainiacTraits.iris === '#5CBFA0' && brainiacTraits.mouth === 'open',
      `${brainiacTraits.ears}/${brainiacTraits.eyeStyle}/${brainiacTraits.iris}/${brainiacTraits.mouth}`);
    const renderSample = (sample, id) => String(spriteSVG({ ...sample, id }, { expr: 'idle', still: true, vectorOnly: true }));
    const liveArt = renderSample(liveSample, 'test-live-render');
    const brainiacArt = renderSample(brainiacSample, 'test-brainiac-render');
    check('the shared sprite renderer owns the hero ornaments',
      brainiacArt.includes('sprite-ornament-crown') && brainiacArt.includes('sprite-ornament-psi')
        && !brainiacArt.includes('bn-crown'),
      'crown and psi are inside the sprite SVG');
    check('Brainiac intentionally stays wingless while the live puffle keeps round wings',
      canonical.wings === 'none' && brainiacSample.wings === 'none'
        && liveArt.includes('sprite-wings') && !brainiacArt.includes('sprite-wings'),
      `canonical ${canonical.wings} · live ${liveArt.includes('sprite-wings') ? 'winged' : 'wingless'} · Brainiac ${brainiacArt.includes('sprite-wings') ? 'winged' : 'wingless'}`);
    const bodyPath = 'M60 20c22 0 40 18 40 41s-18 41-40 41-40-18-40-41 18-41 40-41Z';
    const shadowOf = (svg) => (svg.match(/<ellipse[^>]*cy="104"[^>]*>/) || [''])[0];
    check('the Brainiac hero keeps the live body and ground shadow',
      liveArt.includes(bodyPath) && brainiacArt.includes(bodyPath)
        && !!shadowOf(liveArt) && shadowOf(liveArt) === shadowOf(brainiacArt),
      shadowOf(brainiacArt).includes('rx="25"') ? 'body path and 25×5 shadow match' : 'shadow differs');
    const compare = dossier.querySelector('.bn-compare');
    const compareCards = compare ? [...compare.querySelectorAll('.bn-compare-card')] : [];
    check('the guide compares Brainiac with a live Sprite Puffle',
      compareCards.length === 2 && compareCards[0].textContent.includes('Live Sprite Puffle')
        && compareCards[1].textContent.includes('Brainiac'),
      `${compareCards.length} comparison cards`);
    check('the live comparison card stays free of hero ornaments',
      compareCards.length === 2 && !compareCards[0].querySelector('.sprite-ornament-crown')
        && !!compareCards[1].querySelector('.sprite-ornament-crown'),
      compareCards[0] && compareCards[0].querySelector('.sprite-ornament-crown') ? 'live card has a crown' : 'live card is plain');
    check('the live comparison fits the phone column',
      !!compare && compare.scrollWidth <= compare.clientWidth + 1
        && compareCards.length === 2 && compareCards.every((card) => card.scrollWidth <= card.clientWidth + 1),
      compare ? `${compare.clientWidth}px grid · ${compareCards.map((card) => Math.round(card.getBoundingClientRect().width)).join('px / ')}px cards` : 'no comparison');
    const factBox = dossier.querySelector('.bn-facts');
    const factRows = [...factBox.querySelectorAll(':scope > div')];
    const factBoxRect = factBox.getBoundingClientRect();
    const clippedFacts = factRows.filter((row) => {
      const value = row.querySelector('b');
      const valueBox = value.getBoundingClientRect();
      return row.scrollWidth > row.clientWidth + 1 || value.scrollWidth > value.clientWidth + 1
        || valueBox.right > factBoxRect.right - 1;
    });
    check('phone fact values stay inside their rows',
      factBox.scrollWidth <= factBox.clientWidth + 1 && !clippedFacts.length,
      clippedFacts.length ? clippedFacts.map((row) => row.textContent).join(' · ') : `${factRows.length} rows fit`);
    const longFact = [...factBox.querySelectorAll('b')].find((value) => value.textContent.includes('Ancient Hollow'));
    const longFactStyle = longFact ? getComputedStyle(longFact) : null;
    const longFactLines = longFact && longFactStyle
      ? Math.round(longFact.getBoundingClientRect().height / parseFloat(longFactStyle.lineHeight)) : 0;
    check('long phone fact values wrap instead of clipping',
      !!longFact && longFactLines >= 2,
      longFact ? `${longFactLines} lines` : 'no long fact');
    const stageGrid = dossier.querySelector('.bn-stage-grid');
    const stageColumns = getComputedStyle(stageGrid).gridTemplateColumns.split(' ').filter(Boolean).length;
    check('the phone expression grid keeps its three columns',
      stageColumns === 3 && stageGrid.scrollWidth <= stageGrid.clientWidth + 1,
      `${stageColumns} columns`);
    check('the dossier has no missing copy', !dossier.textContent.includes('undefined'));

    const garden = await open('harvest', '.harvest-garden', 'Harvest Garden');
    check('the garden renders every species', garden.querySelectorAll('.hg-card').length === HARVEST_SPECIES.length,
      `${garden.querySelectorAll('.hg-card').length} of ${HARVEST_SPECIES.length}`);
    check('the garden renders every tier', garden.querySelectorAll('.hg-tier').length === HARVEST_TIERS.length,
      `${garden.querySelectorAll('.hg-tier').length} of ${HARVEST_TIERS.length}`);
    check('the garden keeps one rainbow mythic', garden.querySelectorAll('.hg-card.is-rainbow').length === 1,
      String(garden.querySelectorAll('.hg-card.is-rainbow').length));
    check('the garden has no missing copy', !garden.textContent.includes('undefined'));

    const conservatory = await open('rainbow', '.rainbow-conservatory', 'Rainbow Egg Conservatory');
    const prism = rainbowNewFamilies();
    const shelves = rainbowShelves();
    const tiers = rainbowTierRows();
    const coverage = rainbowCoverage();
    check('the conservatory renders all six new Prism families',
      prism.length === 6 && conservatory.querySelectorAll('.rw-new-families .rw-new-family').length === 6,
      `${conservatory.querySelectorAll('.rw-new-families .rw-new-family').length} of ${prism.length}`);
    check('new families reuse live Prism rows, not a parallel catalog',
      prism.length === PRISM_FAMILY_ROWS.length
        && prism.every((family, index) => family === PRISM_FAMILY_ROWS[index])
        && prism.every((family) => SPRITE_PUFFLE_FAMILY.includes(family)
          && family.collectionTier === 'rainbow'),
      prism.map((family) => family.key).join(' · '));
    check('every Prism family is a live species in its own band',
      prism.length === 6 && prism.every((family) => ELEMENTS[family.key]
        && family.eggRarity === typeEggRarity(family.key) && tierEggBandPool(family.eggRarity).includes(family.key)),
      prism.map((family) => `${family.key}:${family.eggRarity}`).join(' · '));
    check('the conservatory renders the three live shelves',
      shelves.length === 3 && conservatory.querySelectorAll('.rw-shelf-card').length === 3,
      `${conservatory.querySelectorAll('.rw-shelf-card').length} cards · ${shelves.length} shelves`);
    check('every shelf draws only live species',
      shelves.length === 3 && shelves.every((shelf) => shelf.members.length > 0
        && shelf.members.every((member) => !!ELEMENTS[member.key])),
      shelves.map((shelf) => `${shelf.key}:${shelf.members.length}`).join(' · '));
    const shelfKeys = Object.fromEntries(shelves.map((shelf) => [shelf.key, shelf.members.map((member) => member.key)]));
    const prismKeys = prism.map((family) => family.key);
    const elementalShelf = [...(shelfKeys.elementladder || []), ...(shelfKeys.dragonladder || [])];
    check('the three shelves partition the six Prism families',
      (shelfKeys.rainbowladder || []).length === 6 && prismKeys.every((key) => shelfKeys.rainbowladder.includes(key))
        && (shelfKeys.elementladder || []).length === 3 && (shelfKeys.dragonladder || []).length === 3
        && elementalShelf.length === 6 && new Set(elementalShelf).size === 6
        && prismKeys.every((key) => elementalShelf.includes(key)),
      shelves.map((shelf) => `${shelf.key}:${shelf.members.length}`).join(' · '));
    check('every Prism card renders its live sprite',
      prism.length === 6 && conservatory.querySelectorAll('.rw-prism-art svg').length === 6,
      `${conservatory.querySelectorAll('.rw-prism-art svg').length} sprite previews`);
    check('every Prism card opens its species entry',
      prism.length === 6 && conservatory.querySelectorAll('.rw-prism-open[data-wiki-type]').length === 6,
      `${conservatory.querySelectorAll('.rw-prism-open[data-wiki-type]').length} species links`);
    check('the guide reports live coverage, not a generated catalog',
      coverage.tiers === RARITY_TIER_ORDER.length && coverage.populatedTiers === coverage.tiers
        && coverage.species > 0 && coverage.liveFamilies > 0,
      `${coverage.liveFamilies} breeds · ${coverage.tiers} bands · ${coverage.populatedTiers} populated · ${coverage.species} species`);
    check('the hero reports every live egg shell',
      coverage.shells === Object.keys(EGG_TIERS).length,
      `${coverage.shells} of ${Object.keys(EGG_TIERS).length} shells`);
    check('the old generated catalog is gone',
      !conservatory.textContent.includes('128,772') && !conservatory.textContent.includes('new rainbow families')
        && !conservatory.textContent.includes('1,022 family dragons'),
      conservatory.textContent.includes('128,772') ? 'old egg count still rendered' : 'no generated counts or family dragons');
    const tierSelect = conservatory.querySelector('[data-rw-tier]');
    check('the ladder browser lists every live band',
      !!tierSelect && tierSelect.options.length === tiers.length,
      tierSelect ? `${tierSelect.options.length} of ${tiers.length} bands` : 'no band picker');
    const tierSearch = conservatory.querySelector('[data-rw-tier-search]');
    check('the band picker has a live search field', !!tierSearch, tierSearch ? 'search present' : 'no search');
    if (tierSearch && tierSelect) {
      tierSearch.value = 'legendary';
      tierSearch.dispatchEvent(new Event('input', { bubbles: true }));
      const visibleBands = [...tierSelect.options].filter((option) => !option.hidden);
      check('search filters the 125-band picker',
        visibleBands.length > 0 && visibleBands.length < tiers.length
          && visibleBands.every((option) => /legendary/i.test(option.textContent)),
        `${visibleBands.length} visible bands`);
      tierSearch.value = '';
      tierSearch.dispatchEvent(new Event('input', { bubbles: true }));
    }
    const tierDetail = conservatory.querySelector('[data-rw-tier-detail]');
    const liveTier = tiers.find((tier) => tier.key === 'legendary') || tiers.find((tier) => tier.species.length > 0);
    check('the ladder detail starts with a real band',
      !!tierDetail && !!liveTier && tierDetail.textContent.includes(liveTier.name)
        && tierDetail.querySelectorAll('.rw-tier-species .rw-species').length > 0,
      tierDetail && liveTier ? `${liveTier.name} · ${tierDetail.querySelectorAll('.rw-tier-species .rw-species').length} species shown` : 'no detail');
    check('band species open their live entries',
      !!tierDetail && tierDetail.querySelectorAll('.rw-tier-species [data-wiki-type]').length > 0,
      tierDetail ? `${tierDetail.querySelectorAll('.rw-tier-species [data-wiki-type]').length} linked species` : 'no species links');
    check('changing the ladder repaints live species and shells',
      !!tierSelect && !!tierDetail && !!liveTier
        && (tierSelect.value = liveTier.key, tierSelect.dispatchEvent(new Event('change')), true)
        && tierDetail.textContent.includes(rainbowName(liveTier.species[0]))
        && liveTier.shells.every((shell) => tierDetail.textContent.includes(shell)),
      liveTier ? `${liveTier.name} · ${liveTier.shells.length} shells` : 'no live tier');
    const largeTier = tiers.find((tier) => tier.species.length > 48);
    let pagedSpecies = 0;
    let moreButton = null;
    if (tierSelect && tierDetail && largeTier) {
      tierSelect.value = largeTier.key;
      tierSelect.dispatchEvent(new Event('change'));
      moreButton = tierDetail.querySelector('[data-rw-tier-more]');
      if (moreButton) moreButton.click();
      pagedSpecies = tierDetail.querySelectorAll('.rw-species').length;
    }
    check('the ladder pages past its first 48 species',
      !!largeTier && !!moreButton && pagedSpecies > 48 && pagedSpecies <= 96,
      largeTier ? `${largeTier.name} · ${pagedSpecies} species after one page` : 'no large band');
    const overflowingCards = [...conservatory.querySelectorAll('.rw-prism-card, .rw-shelf-card')]
      .filter((card) => card.scrollWidth > card.clientWidth + 1);
    check('the live cards fit the phone column',
      overflowingCards.length === 0,
      overflowingCards.length ? overflowingCards.map((card) => card.textContent.trim().slice(0, 24)).join(' · ') : 'all cards fit');
    check('the conservatory has no missing copy', !conservatory.textContent.includes('undefined'));

    /* The phone case boots at 390px. Narrow the actual game frame once more so
       both new guides are measured at the smallest supported phone. */
    const gameFrame = window.frameElement;
    if (gameFrame) {
      gameFrame.style.width = '320px';
      await sleep(120);
    }
    const smallScreen = !!gameFrame && Math.round(window.innerWidth) === 320;
    const narrowDossier = await open('famies', '.brainiac-dossier', 'Famies dossier at 320px');
    const narrowCompare = narrowDossier.querySelector('.bn-compare');
    const narrowCards = narrowCompare ? [...narrowCompare.querySelectorAll('.bn-compare-card')] : [];
    const narrowGuide = narrowDossier.getBoundingClientRect();
    const narrowCompareRect = narrowCompare ? narrowCompare.getBoundingClientRect() : null;
    const within = (rect, bounds) => rect.width > 0 && rect.height > 0
      && rect.left >= bounds.left - 1 && rect.right <= bounds.right + 1
      && rect.top >= bounds.top - 1 && rect.bottom <= bounds.bottom + 1;
    const insidePhone = (rect) => rect.left >= -1 && rect.right <= window.innerWidth + 1;
    const narrowLabels = narrowCards.flatMap((card) => [...card.querySelectorAll('b, small')]);
    const narrowOrnaments = narrowCards[1]
      ? [...narrowCards[1].querySelectorAll('.sprite-ornament-crown, .sprite-ornament-halo, .sprite-ornament-shard')]
      : [];
    const labelsInside = narrowLabels.every((label) => {
      const card = label.closest('.bn-compare-card').getBoundingClientRect();
      return within(label.getBoundingClientRect(), card)
        && label.scrollWidth <= label.clientWidth + 1;
    });
    const ornamentsInside = narrowOrnaments.length === 4
      && narrowOrnaments.every((ornament) => within(ornament.getBoundingClientRect(), narrowGuide));
    const narrowCardRects = narrowCards.map((card) => card.getBoundingClientRect());
    check('the Brainiac comparison fits a 320px phone without overflow',
      smallScreen && insidePhone(narrowGuide) && within(narrowCompareRect, narrowGuide)
        && narrowCards.length === 2 && narrowCompare.scrollWidth <= narrowCompare.clientWidth + 1
        && narrowCardRects.every((rect) => within(rect, narrowGuide))
        && narrowCards.every((card) => card.scrollWidth <= card.clientWidth + 1)
        && narrowLabels.length === 4 && labelsInside && ornamentsInside,
      narrowCompare
        ? `${window.innerWidth}px frame · guide ${Math.round(narrowGuide.width)}px · cards ${narrowCardRects.map((rect) => Math.round(rect.width)).join('/')}px · ${narrowOrnaments.length} ornaments · ${labelsInside ? 'labels fit' : 'label overflow'}`
        : 'no 320px comparison');

    const narrowSections = ['.bn-hero', '.bn-facts', '.bn-tiers', '.bn-elements', '.bn-families', '.bn-stage-grid'];
    const narrowSectionNodes = narrowSections.flatMap((selector) => [...narrowDossier.querySelectorAll(selector)]);
    const narrowSectionRects = narrowSectionNodes.map((node) => node.getBoundingClientRect());
    check('the full Brainiac dossier fits a 320px phone',
      smallScreen && insidePhone(narrowGuide)
        && narrowDossier.scrollWidth <= narrowDossier.clientWidth + 1
        && narrowSectionNodes.length >= narrowSections.length
        && narrowSectionRects.every((rect) => within(rect, narrowGuide)),
      `${Math.round(narrowDossier.scrollWidth)}px dossier · ${narrowSectionNodes.length} sections`);
    check('the Brainiac guide copy matches the wingless canonical record',
      BRAINIAC_SPECIES.wings === 'none' && narrowDossier.textContent.includes('stays wingless')
        && !narrowDossier.textContent.includes('Constellation wings')
        && !narrowDossier.textContent.includes('crown and wings'),
      'wingless copy · no constellation-wing references');

    const narrowRainbow = await open('rainbow', '.rainbow-conservatory', 'Rainbow Conservatory at 320px');
    const rainbowGuide = narrowRainbow.getBoundingClientRect();
    const rainbowGrids = [...narrowRainbow.querySelectorAll('.rw-grid')];
    const rainbowCards = [...narrowRainbow.querySelectorAll('.rw-prism-card, .rw-shelf-card')];
    const rainbowCardRects = rainbowCards.map((card) => card.getBoundingClientRect());
    const rainbowLabels = rainbowCards.flatMap((card) => [...card.querySelectorAll('b, small, .rw-band, dt, dd, .rw-shelf-members span, .rw-prism-open')]);
    const rainbowSearch = narrowRainbow.querySelector('.rw-tier-search');
    const rainbowPicker = narrowRainbow.querySelector('.rw-tier-picker');
    const rainbowDetail = narrowRainbow.querySelector('.rw-tier-detail');
    const pickerBoxes = [rainbowSearch, rainbowPicker, rainbowDetail].filter(Boolean);
    const pickerControls = [rainbowSearch && rainbowSearch.querySelector('input'), rainbowPicker && rainbowPicker.querySelector('select')].filter(Boolean);
    const pickerLabels = [rainbowSearch && rainbowSearch.querySelector('span'), rainbowPicker && rainbowPicker.querySelector('span')].filter(Boolean);
    const rainbowLabelsInside = rainbowLabels.every((label) => {
      const card = label.closest('.rw-prism-card, .rw-shelf-card');
      return !!card && within(label.getBoundingClientRect(), card.getBoundingClientRect())
        && label.scrollWidth <= label.clientWidth + 1;
    });
    const rainbowPickerInside = pickerBoxes.length === 3
      && pickerBoxes.every((part) => within(part.getBoundingClientRect(), rainbowGuide) && part.scrollWidth <= part.clientWidth + 1)
      && pickerControls.length === 2
      && within(pickerControls[0].getBoundingClientRect(), rainbowSearch.getBoundingClientRect())
      && within(pickerControls[1].getBoundingClientRect(), rainbowPicker.getBoundingClientRect())
      && pickerLabels.length === 2
      && pickerLabels.every((label) => {
        const parent = label.closest('.rw-tier-search, .rw-tier-picker');
        return !!parent && within(label.getBoundingClientRect(), parent.getBoundingClientRect())
          && label.scrollWidth <= label.clientWidth + 1;
      });
    const rainbowGridsStacked = rainbowGrids.length === 2
      && rainbowGrids.every((grid) => getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length === 1);
    check('the Rainbow Conservatory fits a 320px phone without overflow',
      smallScreen && insidePhone(rainbowGuide)
        && rainbowCards.length === 9 && rainbowCardRects.every((rect) => within(rect, rainbowGuide))
        && rainbowCards.every((card) => card.scrollWidth <= card.clientWidth + 1)
        && rainbowLabels.length > 0 && rainbowLabelsInside
        && rainbowGridsStacked && rainbowPickerInside,
      `${window.innerWidth}px frame · guide ${Math.round(rainbowGuide.width)}px · ${rainbowCards.length} cards · grids ${rainbowGridsStacked ? 'stacked' : 'overflow'} · picker ${rainbowPickerInside ? 'fits' : 'overflow'} · labels ${rainbowLabelsInside ? 'fit' : 'overflow'}`);

    const narrowSearchInput = rainbowSearch && rainbowSearch.querySelector('input');
    const narrowSelect = rainbowPicker && rainbowPicker.querySelector('select');
    let narrowBands = 0;
    if (narrowSearchInput && narrowSelect) {
      narrowSearchInput.value = 'legendary';
      narrowSearchInput.dispatchEvent(new Event('input', { bubbles: true }));
      narrowBands = [...narrowSelect.options].filter((option) => !option.hidden).length;
      narrowSearchInput.value = '';
      narrowSearchInput.dispatchEvent(new Event('input', { bubbles: true }));
    }
    let narrowPaged = 0;
    if (narrowSelect && rainbowDetail && largeTier) {
      narrowSelect.value = largeTier.key;
      narrowSelect.dispatchEvent(new Event('change', { bubbles: true }));
      const more = rainbowDetail.querySelector('[data-rw-tier-more]');
      if (more) more.click();
      narrowPaged = rainbowDetail.querySelectorAll('.rw-species').length;
    }
    const pickerAfter = [rainbowSearch, rainbowPicker, rainbowDetail].filter(Boolean);
    const rainbowGuideAfter = narrowRainbow.getBoundingClientRect();
    const pickerStillInside = pickerAfter.length === 3
      && pickerAfter.every((part) => within(part.getBoundingClientRect(), rainbowGuideAfter)
        && part.scrollWidth <= part.clientWidth + 1);
    check('the Rainbow picker remains usable at 320px',
      smallScreen && getComputedStyle(rainbowPicker).flexDirection === 'column'
        && narrowBands > 0 && narrowBands < tiers.length
        && narrowPaged > 48 && pickerStillInside,
      `${narrowBands} filtered bands · ${narrowPaged} paged species · picker ${pickerStillInside ? 'fits' : 'overflow'}`
        + ` · ${pickerAfter.map((part) => `${part.className || part.tagName}:${part.scrollWidth}/${part.clientWidth}`).join(' · ')}`);

    const pointerKey = 'sprite-hollow.slot.active';
    const pointer = localStorage.getItem(pointerKey);
    localStorage.setItem(pointerKey, '1');
    const firstSlotKey = harvestLedgerKey();
    localStorage.setItem(pointerKey, '2');
    const secondSlotKey = harvestLedgerKey();
    if (pointer === null) localStorage.removeItem(pointerKey);
    else localStorage.setItem(pointerKey, pointer);
    check('the stipend ledger follows the active save slot',
      firstSlotKey !== secondSlotKey && firstSlotKey.endsWith('.slot1') && secondSlotKey.endsWith('.slot2'),
      `${firstSlotKey} vs ${secondSlotKey}`);
  } catch (err) {
    check('Codex guides regression completed', false, err && err.message ? err.message : String(err));
  } finally {
    closeGuides();
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
