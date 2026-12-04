/* Rarity Atlas page.

   The atlas is a generated file, which is only safe while the file and the
   tables agree. This suite rebuilds the page from the live registries with the
   same builder the generator uses, checks that every tier, breed, band,
   mutation and growth stage reaches the page, and then fails if the committed
   atlas.html is not byte-for-byte that build. */

async function runAtlasPageTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });

  try {
    /* Load the builder exactly as the generator does, so this suite grades the
       same function that writes the file. */
    await new Promise((resolve, reject) => {
      const tag = document.createElement('script');
      tag.src = '/src/atlas-page.js?suite=1';
      tag.onload = resolve;
      tag.onerror = () => reject(new Error('could not load src/atlas-page.js'));
      document.body.appendChild(tag);
    });

    const order = typeof RARITY_TIER_ORDER !== 'undefined' ? RARITY_TIER_ORDER : [];
    const rows = typeof spriteFamilyRows === 'function' ? spriteFamilyRows() : (typeof SPRITE_PUFFLE_FAMILY !== 'undefined' ? SPRITE_PUFFLE_FAMILY : []);
    const bands = typeof HATCH_EGG_BANDS !== 'undefined' ? HATCH_EGG_BANDS : [];
    const mutations = typeof HATCH_MUTATIONS !== 'undefined' ? HATCH_MUTATIONS : [];
    const stages = typeof HATCH_GROWTH_STAGES !== 'undefined' ? HATCH_GROWTH_STAGES : [];
    const completeElements = typeof ELEMENT_KEYS !== 'undefined' && Array.isArray(ELEMENT_KEYS) ? ELEMENT_KEYS.length : 0;
    const completeCouples = typeof HYBRID_NAMES !== 'undefined' && HYBRID_NAMES ? Object.keys(HYBRID_NAMES).length : 0;
    const live = typeof atlasPageHTML === 'function' ? atlasPageHTML() : '';
    const cosmosPage = typeof atlasCosmosPageHTML === 'function' ? atlasCosmosPageHTML() : '';
    const tierRows = (live.match(/<tr id="tier-/g) || []).length;

    /* The cosmos page carries the million-scale layer that used to sit in the
       Kingdom tab: a spread of bloodlines, worlds, dishes and fusions, plus the
       age ladder and the ultra ranks. */
    const cosmosAges = typeof PUFFLE_COSMOS !== 'undefined' ? PUFFLE_COSMOS.ages : [];
    const bloodlineRows = (cosmosPage.match(/data-cosmos-family=/g) || []).length;
    const ageRows = (cosmosPage.match(/data-cosmos-age=/g) || []).length;
    add('the cosmos page is built from the cosmos module',
      cosmosPage.startsWith('<!DOCTYPE html>')
        && cosmosPage.includes('data-cosmos-bloodlines="1000000"')
        && cosmosPage.includes('data-cosmos-worlds="10000"')
        && cosmosPage.includes('data-cosmos-dishes="400"')
        && cosmosPage.includes(`data-cosmos-ages="${cosmosAges.length}"`),
      `${cosmosPage.length} bytes · ${bloodlineRows} bloodlines · ${ageRows} ages`);

    add('every age reaches the cosmos page',
      cosmosAges.length > 0 && ageRows === cosmosAges.length
        && cosmosAges.every((age) => cosmosPage.includes(`data-cosmos-age="${age.index}"`)),
      `${ageRows}/${cosmosAges.length} ages`);

    /* Forty rows in one flat block read as one long list; the climb from Spark
       to the First Puff has to break into its sections, in ladder order, with
       every age under exactly one heading. */
    const expectedSections = [];
    cosmosAges.forEach((age) => {
      if (!expectedSections.includes(age.group)) expectedSections.push(age.group);
    });
    const sectionsHTML = cosmosPage.match(/<tbody data-cosmos-age-group="[^"]+">[\s\S]*?<\/tbody>/g) || [];
    const sectionInfo = sectionsHTML.map((html) => ({
      group: (html.match(/data-cosmos-age-group="([^"]+)"/) || [])[1] || '',
      rows: (html.match(/data-cosmos-age=/g) || []).length,
      label: (html.match(/class="letter-row"><th[^>]*>([^<]+)/) || [])[1] || '',
    }));
    add('the age ladder is drawn in sections, in ladder order',
      sectionInfo.length === expectedSections.length
        && JSON.stringify(sectionInfo.map((section) => section.group)) === JSON.stringify(expectedSections),
      sectionInfo.map((section) => `${section.group}:${section.rows}`).join(' · '));
    add('every age lands under exactly one section heading',
      sectionInfo.reduce((sum, section) => sum + section.rows, 0) === cosmosAges.length
        && expectedSections.every((group, index) => sectionInfo[index].rows === cosmosAges.filter((age) => age.group === group).length),
      `${sectionInfo.reduce((sum, section) => sum + section.rows, 0)}/${cosmosAges.length} ages across ${sectionInfo.length} sections`);
    add('the sections are named as the progression reads',
      /Early ages/.test(sectionInfo[0] ? sectionInfo[0].label : '')
        && /Divine/.test(sectionInfo[sectionInfo.length - 1] ? sectionInfo[sectionInfo.length - 1].label : '')
        && /Millionth-Age Ascensions/.test(cosmosPage) && /Secret Evolutions/.test(cosmosPage)
        && /Ancient ages/.test(cosmosPage) && /Mythic ages/.test(cosmosPage) && /Legendary ages/.test(cosmosPage),
      sectionInfo.map((section) => section.label.trim() || section.group).join(' · '));

    add('the atlas page is built from the live tables',
      live.startsWith('<!DOCTYPE html>') && live.includes(`data-atlas-tiers="${order.length}"`)
        && live.includes('Rarity Atlas') && live.length > 20000,
      `${live.length} bytes · ${tierRows} tier rows`);

    add('every rarity tier has its own row',
      tierRows === order.length && order.every((key) => live.includes(`id="tier-${key}"`)),
      `${tierRows}/${order.length} rows`);

    /* Price and band are the two columns the page exists for: a priced tier has
       to print the shelf price, and a tier with a band has to link that band. */
    const pricedMismatch = order.filter((key) => {
      const meta = typeof TIER_EGG_META === 'object' && TIER_EGG_META ? TIER_EGG_META[key] : null;
      const row = (live.match(new RegExp(`<tr id="tier-${key}"[\\s\\S]*?</tr>`)) || [])[0] || '';
      if (!meta) return !row.includes('data-tier-price=""');
      return !row.includes(`data-tier-price="${meta.price}"`)
        || !row.includes(`${String(meta.price).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} 🪙`);
    });
    add('each tier row prints its own egg price',
      pricedMismatch.length === 0,
      pricedMismatch.length ? pricedMismatch.slice(0, 5).join(' · ') : `${order.filter((key) => TIER_EGG_META[key]).length} priced tiers`);

    const bandMismatch = bands.filter((band) => {
      const row = (live.match(new RegExp(`<tr id="tier-${band.rarity}"[\\s\\S]*?</tr>`)) || [])[0] || '';
      return !row.includes(`href="#band-${band.key}"`);
    });
    add('the seven band rungs link the band they roll from',
      bandMismatch.length === 0,
      bandMismatch.length ? bandMismatch.map((band) => band.key).join(' · ') : `${bands.length} bands`);

    /* A breed is context-free on the page, so it has to appear under the rung it
       actually hatches from or the reader is sent to the wrong egg. */
    /* Names carry apostrophes (Halfpeel'd, Lil' Squibbly), so the page escapes
       them and the comparison has to escape them the same way, in the same
       row: a breed that landed under a neighbouring tier is not "on the page". */
    const escaped = (value) => String(value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    const orderKeys = new Set(order);
    const orphanBreeds = rows.filter((row) => {
      const key = row.eggRarity || row.rarity;
      const where = orderKeys.has(key)
        ? (live.match(new RegExp(`<tr id="tier-${key}"[\\s\\S]*?</tr>`)) || [])[0] || ''
        : (live.match(/<table data-unplaced[\s\S]*?<\/table>/) || [])[0] || '';
      return !where.includes(escaped(row.name));
    });
    add('every breed is listed under the tier it hatches from',
      orphanBreeds.length === 0,
      orphanBreeds.length ? orphanBreeds.slice(0, 4).map((row) => row.key).join(' · ') : `${rows.length} breeds`);

    /* Muffles and Ruffles are native families with their own breed tables, not
       rows copied into the puffle table. They must reach both sides of the
       collection: a family roster claims every breed, and the atlas lists every
       breed. A one-sided join strands a hatchable sprite in one screen only. */
    const groups = typeof SPECIES_FAMILY_GROUPS !== 'undefined' && Array.isArray(SPECIES_FAMILY_GROUPS)
      ? SPECIES_FAMILY_GROUPS : [];
    const rosterKeys = new Set(groups.flatMap((group) => group.species || []));
    const nativeKeys = new Set(rows.map((row) => row.key).filter((key) => /^(sm|rf)_/.test(key)));
    const nativeRoster = [...rosterKeys].filter((key) => /^(sm|rf)_/.test(key));
    const unrostered = [...nativeKeys].filter((key) => !rosterKeys.has(key)
      || (typeof speciesFamilyFor === 'function' && !speciesFamilyFor(key)));
    const unlisted = nativeRoster.filter((key) => !nativeKeys.has(key));
    add('every Muffle and Ruffle breed is in a family roster and on the atlas',
      nativeKeys.size === nativeRoster.length && unrostered.length === 0 && unlisted.length === 0,
      unrostered.length || unlisted.length
        ? [...unrostered.map((key) => `roster:${key}`), ...unlisted.map((key) => `atlas:${key}`)].slice(0, 6).join(' · ')
        : `${nativeKeys.size} native breeds · ${groups.length} family groups`);

    /* The atlas now cross-indexes the two rarity scales: every rank has a
       collection tier, and every collection tier names its ranks, eggs,
       families, elements, couples, evolution lines and native breeds. These
       checks are intentionally data-first: a hand-written list that misses a
       newly generated dusk twin or hybrid form fails here. */
    const collection = typeof atlasCollectionIndex === 'function' ? atlasCollectionIndex() : [];
    const rankCoverage = collection.flatMap((group) => group.ranks.map((entry) => entry.key));
    add('every rarity rank carries one collection tier',
      collection.length === 12 && rankCoverage.length === order.length
        && new Set(rankCoverage).size === order.length
        && order.every((key) => !!RARITY_SPEC[key].collectionTier),
      collection.length ? `${collection.length} collection tiers · ${rankCoverage.length}/${order.length} ranks` : 'no collection index');

    const unlinkedRanks = order.filter((key) => {
      const row = (live.match(new RegExp(`<tr id="tier-${key}"[\\s\\S]*?</tr>`)) || [])[0] || '';
      const tierKey = RARITY_SPEC[key] && RARITY_SPEC[key].collectionTier;
      return !tierKey || !row.includes(`href="#collection-${tierKey}"`);
    });
    add('every rank row links the collection tier it belongs to',
      unlinkedRanks.length === 0,
      unlinkedRanks.length ? unlinkedRanks.slice(0, 5).join(' · ') : `${order.length} linked rank rows`);

    const pageKeys = (kind) => new Set([...live.matchAll(new RegExp(`data-coverage-${kind}="([^"]+)"`, 'g'))]
      .map((match) => match[1]));

    /* One canonical tier egg per rank, plus the band eggs. Every shell name in
       the Nest's rosters is a cosmetic label on that egg, not a separate hatch
       pool, so no shell label belongs in this coverage count. */
    const eggFor = (key) => {
      const meta = typeof TIER_EGG_META === 'object' && TIER_EGG_META ? TIER_EGG_META[key] : null;
      return meta ? [meta.name] : [];
    };
    const expectedEggs = new Set(order.flatMap(eggFor).concat(bands.map((band) => band.name)));
    const tierEggCount = order.filter((key) => eggFor(key).length).length;
    const canonicalEggCount = tierEggCount + bands.length;
    const pageEggs = [...pageKeys('eggs')];
    const expectedEggKeys = new Set([...expectedEggs].map(escaped));
    const eggGaps = [...expectedEggs].filter((name) => !pageKeys('eggs').has(escaped(name)));
    const extraEggs = pageEggs.filter((name) => !expectedEggKeys.has(name));
    add('every tier egg and band egg is listed on a collection tier',
      expectedEggs.size > 0 && eggGaps.length === 0,
      eggGaps.length ? eggGaps.slice(0, 5).join(' · ') : `${expectedEggs.size} eggs`);
    add('the atlas counts one canonical tier egg per rank, not shop shell labels',
      expectedEggs.size === canonicalEggCount && pageEggs.length === canonicalEggCount
        && extraEggs.length === 0 && live.includes(`data-atlas-eggs="${canonicalEggCount}"`),
      extraEggs.length ? `${extraEggs.length} extra egg labels: ${extraEggs.slice(0, 5).join(' · ')}`
        : `${pageEggs.length} egg entries · ${tierEggCount} tier eggs + ${bands.length} bands`);

    const familyGaps = groups.filter((group) => !pageKeys('families').has(group.id));
    add('every species family reaches a collection tier',
      groups.length > 0 && familyGaps.length === 0,
      familyGaps.length ? familyGaps.slice(0, 5).map((group) => group.id).join(' · ') : `${groups.length} families`);

    const elementalFamilies = typeof PUFFLE_EVOLUTION_FAMILIES === 'object' && PUFFLE_EVOLUTION_FAMILIES
      ? Object.keys(PUFFLE_EVOLUTION_FAMILIES) : [];
    const elementalGaps = elementalFamilies.filter((key) => !pageKeys('elementalFamilies').has(key));
    add('every elemental family reaches a collection tier',
      elementalFamilies.length > 0 && elementalGaps.length === 0,
      elementalGaps.length ? elementalGaps.slice(0, 5).join(' · ') : `${elementalFamilies.length} elemental families`);

    const elementAliases = typeof PUFFLE_ELEMENT_CANONICAL === 'object' && PUFFLE_ELEMENT_CANONICAL
      ? PUFFLE_ELEMENT_CANONICAL : {};
    const elementFamilies = typeof PUFFLE_ELEMENT_FAMILIES !== 'undefined' && Array.isArray(PUFFLE_ELEMENT_FAMILIES)
      ? PUFFLE_ELEMENT_FAMILIES : [];
    const elementFamilySet = new Set(elementFamilies);
    const elementTypeFor = (row) => {
      const word = String(row.puffleElement || '').toLowerCase();
      if (elementFamilySet.has(word)) return word;
      return elementAliases[word] || '';
    };
    const expectedTypes = new Set(rows.map(elementTypeFor).filter(Boolean));
    const elementGaps = [...expectedTypes].filter((key) => !pageKeys('elements').has(key));
    add('every element type reaches a collection tier',
      expectedTypes.size > 0 && elementGaps.length === 0,
      elementGaps.length ? elementGaps.slice(0, 5).join(' · ') : `${expectedTypes.size} element types · ${rows.length} native breeds`);

    /* The category is the element taxonomy, not the breed roster: every key has
       to be a canonical family, and no breed key may appear in it. */
    const rowBreedKeys = new Set(rows.map((row) => row.key));
    const strayElements = [...pageKeys('elements')].filter((key) => !elementFamilies.includes(key) || rowBreedKeys.has(key));
    add('the elements category holds only canonical element types',
      pageKeys('elements').size > 0 && strayElements.length === 0,
      strayElements.length ? strayElements.slice(0, 5).join(' · ') : `${pageKeys('elements').size} element types`);

    /* One label per type per tier: a dusk twin or a second flavour word must not
       print "Air" twice under the same collection tier. */
    const repeatedElements = [...live.matchAll(/<details class="coverage-group" data-coverage-group="elements">[\s\S]*?<div class="coverage-list">([\s\S]*?)<\/div>/g)]
      .filter((match) => {
        const labels = [...match[1].matchAll(/data-coverage-elements="[^"]+">([^<]+)</g)].map((entry) => entry[1]);
        return new Set(labels).size !== labels.length;
      }).length;
    add('each element type is listed once per collection tier',
      repeatedElements === 0,
      repeatedElements ? `${repeatedElements} tier(s) repeat a label` : `${collection.length} tiers`);

    const nativeBreedGaps = rows.filter((row) => !pageKeys('breeds').has(row.key));
    add('every Puffle, Sprite Puffle, Muffle and Ruffle reaches a collection tier',
      rows.length > 0 && nativeBreedGaps.length === 0,
      nativeBreedGaps.length ? nativeBreedGaps.slice(0, 5).map((row) => row.key).join(' · ') : `${rows.length} native breeds`);

    const couples = typeof HYBRID_SPECIES !== 'undefined' && Array.isArray(HYBRID_SPECIES) ? HYBRID_SPECIES : [];
    const coupleGaps = couples.filter((entry) => !pageKeys('couples').has(entry.key));
    add('every native hybrid couple reaches a collection tier',
      couples.length > 0 && coupleGaps.length === 0,
      coupleGaps.length ? coupleGaps.slice(0, 5).map((entry) => entry.key).join(' · ') : `${couples.length} couples`);

    const chains = typeof window !== 'undefined' && window.PUFFLE_EVOLUTION_CHAINS
      ? Object.keys(window.PUFFLE_EVOLUTION_CHAINS) : [];
    const chainGaps = chains.filter((key) => !pageKeys('evolutions').has(key));
    add('every puffle evolution line reaches a collection tier',
      chains.length > 0 && chainGaps.length === 0,
      chainGaps.length ? chainGaps.slice(0, 5).join(' · ') : `${chains.length} evolution lines`);

    add('the atlas prints the collection tier totals',
      live.includes(`data-atlas-collection-tiers="${collection.length}"`)
        && live.includes(`data-atlas-elements="${expectedTypes.size}"`)
        && live.includes(`data-atlas-families="${new Set(groups.map((group) => group.id)).size}"`)
        && live.includes(`data-atlas-elemental-families="${elementalFamilies.length}"`)
        && live.includes(`data-atlas-couples="${new Set(couples.map((entry) => entry.key)).size}"`),
      collection.length ? `${collection.length} tiers · ${new Set(couples.map((entry) => entry.key)).size} couples` : 'missing totals');

    /* The tiers are native-only by design. The page has to say that in the
       labels and expose the complete index totals, or a native count reads as
       the whole roster. */
    add('the atlas separates native tiers from the complete indexes',
      live.includes('Sprite Puffle families') && live.includes('hybrid Sprite Puffle families')
        && live.includes(`data-atlas-complete-elements="${completeElements}"`)
        && live.includes(`data-atlas-complete-couples="${completeCouples}"`)
        && live.includes('complete indexes cover')
        && live.includes('Collection screen and Breeding Codex'),
      `${rows.length} native breeds · ${completeElements} indexed Sprite Puffle families · ${completeCouples} indexed hybrid Sprite Puffle families`);

    /* A rarity key the ladder does not carry has no row to sit under, so the
       page keeps a named section for those breeds. Nothing is dropped, and the
       section makes a mistyped rarity visible instead of invisible. */
    const offLadder = rows.filter((row) => !orderKeys.has(row.eggRarity || row.rarity));
    const unplacedTable = (live.match(/<table data-unplaced="(\d+)"[\s\S]*?<\/table>/) || [])[0] || '';
    add('breeds on a rarity the ladder does not carry are listed, not dropped',
      offLadder.length
        ? !!unplacedTable && live.includes(`data-unplaced="${offLadder.length}"`)
          && offLadder.every((row) => live.includes(`data-unplaced-breed="${row.key}"`))
        : !unplacedTable,
      offLadder.length ? `${offLadder.length} off-ladder · ${offLadder.map((row) => row.eggRarity || row.rarity).join(', ')}` : 'none off-ladder');

    const bandGaps = bands.filter((band) => {
      const section = (live.match(new RegExp(`<section id="band-${band.key}"[\\s\\S]*?</section>`)) || [])[0] || '';
      return !section || !hatchBandBreeds(band.key).length || !section.includes('data-band');
    });
    add('every band section names the breeds that hatch in it',
      bandGaps.length === 0,
      bandGaps.length ? bandGaps.map((band) => band.key).join(' · ') : `${bands.length} band sections`);

    const mutationGaps = mutations.filter((mutation) => !live.includes(`id="mutation-${mutation.key}"`)
      || !live.includes(`data-mutation-odds="${mutation.odds}"`));
    add('every mutation is on the page with its odds',
      mutations.length > 0 && mutationGaps.length === 0,
      mutationGaps.length ? mutationGaps.map((mutation) => mutation.key).join(' · ') : `${mutations.length} mutations`);

    const stageGaps = stages.filter((stage) => {
      const levels = hatchGrowthStageLevels(stage);
      return !live.includes(`id="stage-${stage.tier}"`)
        || (levels.max ? !live.includes(`Lv ${levels.min}–${levels.max}`) : false);
    });
    add('the atlas growth table counts the named stages into the numbered ladder',
      live.includes(`numbered stages of ${STAGE_LADDER_SPAN} levels each running to level ${MAX_LEVEL.toLocaleString()}`)
        && live.includes('stage 200 of 10,000,000 numbered stages'),
      'numbered ladder note');

    add('every growth tier is on the page with its level range',
      stages.length > 0 && stageGaps.length === 0,
      stageGaps.length ? stageGaps.map((stage) => stage.name).join(' · ') : `${stages.length} growth tiers`);

    /* The wiki hub is deliberately small and the native roster stays on one
       page. Both read atlasBreedRows(), so a breed cannot appear on one and
       disappear from the other. */
    const hub = typeof atlasWikiPageHTML === 'function' ? atlasWikiPageHTML() : '';
    const breedIndex = typeof atlasNativeBreedIndexHTML === 'function' ? atlasNativeBreedIndexHTML() : '';
    add('the wiki hub links the breed index and the atlas',
      hub.startsWith('<!DOCTYPE html>') && hub.includes('href="native-breeds.html"')
        && hub.includes('href="atlas.html"') && hub.includes(`data-wiki-breeds="${rows.length}"`),
      hub ? `${rows.length} breeds linked · ${hub.length} bytes` : 'no wiki hub');

    add('the wiki hub separates native tiers from the complete indexes',
      hub.includes('Complete indexes') && hub.includes('hybrid Sprite Puffle families')
        && hub.includes(`data-wiki-complete-elements="${completeElements}"`)
        && hub.includes(`data-wiki-complete-couples="${completeCouples}"`),
      `${completeElements} indexed Sprite Puffle families · ${completeCouples} indexed hybrid Sprite Puffle families`);

    const breedKeys = [...breedIndex.matchAll(/data-native-breed="([^"]+)"/g)].map((match) => match[1]);
    const expectedBreedKeys = rows.map((row) => row.key);
    add('the native breed index lists every atlas breed once on one page',
      breedIndex.startsWith('<!DOCTYPE html>')
        && breedIndex.includes(`data-native-breeds="${rows.length}"`)
        && breedKeys.length === expectedBreedKeys.length
        && new Set(breedKeys).size === expectedBreedKeys.length
        && expectedBreedKeys.every((key) => breedKeys.includes(key))
        && breedIndex.includes('href="atlas.html#tier-'),
      breedIndex ? `${breedKeys.length}/${expectedBreedKeys.length} rows · ${breedIndex.length} bytes` : 'no breed index');

    /* The three search-facing pages: guides, egg odds and puffle families.
       Each one is generated, so each one is checked against the table it reads
       before the byte comparison below proves the committed file matches. */
    /* The guide table lives in the Wiki screen module, so load it first. The
       check below requires a non-empty list: an unloaded table once made the
       index empty and a zero-to-zero comparison called that a pass. */
    const wikiGuides = typeof atlasEnsureWikiGuides === 'function'
      ? await atlasEnsureWikiGuides() : [];
    const guidesPage = typeof atlasGuidesPageHTML === 'function' ? atlasGuidesPageHTML() : '';
    const eggsPage = typeof atlasEggsPageHTML === 'function' ? atlasEggsPageHTML() : '';
    const pufflesPage = typeof atlasPufflesPageHTML === 'function' ? atlasPufflesPageHTML() : '';
    const guideIds = [...guidesPage.matchAll(/data-guide="([^"]+)"/g)].map((match) => match[1]);
    add('the guide index lists every in-game wiki guide once',
      wikiGuides.length > 0 && guideIds.length === wikiGuides.length && new Set(guideIds).size === wikiGuides.length
        && wikiGuides.every((guide) => guideIds.includes(guide.id))
        && guidesPage.includes(`data-guides="${wikiGuides.length}"`),
      guidesPage ? `${guideIds.length}/${wikiGuides.length} guides · ${guidesPage.length} bytes` : 'no guide index');

    const guidePages = typeof atlasGuidePagesHTML === 'function' ? atlasGuidePagesHTML() : {};
    const detailNames = Object.keys(guidePages);
    const linkedDetails = detailNames.filter((name) => guidesPage.includes(`href="${name}"`));
    add('the guide index links every generated full guide page',
      detailNames.length > 0 && linkedDetails.length === detailNames.length
        && detailNames.every((name) => guidePages[name].startsWith('<!DOCTYPE html>')
          && guidePages[name].includes('data-guide-page=')),
      `${linkedDetails.length}/${detailNames.length} pages · ${detailNames.slice(0, 4).join(', ')}`);

    add('every pilot guide page carries its own canonical and Twitter title',
      detailNames.every((name) => {
        const page = guidePages[name];
        const id = name.replace(/^guide-/, '').replace(/\.html$/, '');
        return page.includes(`rel="canonical" href="https://www.spriteshollowsgames.com/guide-${id}"`)
          && page.includes('name="twitter:title"')
          && page.includes('name="twitter:description"');
      }),
      `${detailNames.length} guide pages`);

    const pityRules = typeof HATCH_PITY_RULES !== 'undefined' && Array.isArray(HATCH_PITY_RULES) ? HATCH_PITY_RULES : [];
    const pricedRungs = order.filter((key) => typeof TIER_EGG_META === 'object' && TIER_EGG_META
      && TIER_EGG_META[key] && Number.isFinite(Number(TIER_EGG_META[key].price)));
    const eggBands = [...eggsPage.matchAll(/data-egg-band="([^"]+)"/g)].map((match) => match[1]);
    const eggPity = [...eggsPage.matchAll(/data-egg-pity="([^"]+)"/g)].map((match) => match[1]);
    const eggShelf = [...eggsPage.matchAll(/data-egg-shelf="([^"]+)"/g)].map((match) => match[1]);
    add('the egg page lists every band, pity guarantee and priced shelf rung',
      eggBands.length === bands.length && bands.every((band) => eggBands.includes(band.key))
        && eggPity.length === pityRules.length && pityRules.every((rule) => eggPity.includes(rule.key))
        && eggShelf.length === pricedRungs.length && pricedRungs.every((key) => eggShelf.includes(key))
        && eggsPage.includes(`data-egg-bands="${bands.length}"`),
      `${eggBands.length} bands · ${eggPity.length} pity · ${eggShelf.length} priced rungs · ${eggsPage.length} bytes`);

    /* The Atlas counts the canonical egg, not its cosmetic shell roster. The
       shells stay public on the egg page, so this guards both halves: the shelf
       still names every shell, and the Atlas does not silently become the only
       place to find them. */
    const shellNames = pricedRungs.flatMap((key) => (typeof tierEggShells === 'function' ? tierEggShells(key) : []));
    const shellTotal = shellNames.length;
    const missingShellNames = shellNames.filter((name) => !eggsPage.includes(`data-egg-shell="${escaped(name)}"`));
    add('the egg page keeps the named shells the atlas leaves shop-side',
      shellTotal > pricedRungs.length && eggsPage.includes(`data-egg-shell-count="${shellTotal}"`)
        && missingShellNames.length === 0,
      missingShellNames.length ? `${missingShellNames.length} missing: ${missingShellNames.slice(0, 4).join(' · ')}`
        : `${shellTotal} named shells across ${pricedRungs.length} tier eggs`);

    const bandLinks = bands.filter((band) => eggsPage.includes(`data-atlas-band-link="${band.key}"`)
      && eggsPage.includes(`href="atlas.html#band-${band.key}"`));
    add('every egg band links its rarity atlas band section',
      bands.length > 0 && bandLinks.length === bands.length,
      `${bandLinks.length}/${bands.length} band links`);

    add('the egg page explains the saved pity streak and its reset',
      eggsPage.includes('data-pity-streak-rule="saved"')
        && eggsPage.includes('counts band eggs opened since that band or better')
        && eggsPage.includes('resets only when its guarantee pays'),
      eggsPage.includes('data-pity-streak-rule="saved"') ? 'saved-streak copy present' : 'copy missing');

    const animalFamilies = typeof ANIMAL_PUFFLE_FAMILIES !== 'undefined' && Array.isArray(ANIMAL_PUFFLE_FAMILIES)
      ? ANIMAL_PUFFLE_FAMILIES : [];
    const animalIds = [...pufflesPage.matchAll(/data-animal-family="([^"]+)"/g)].map((match) => match[1]);
    const spritePuffles = rows.filter((row) => /^sp_/.test(String(row.key)));
    const pageElements = new Set([...pufflesPage.matchAll(/data-puffle-element="([^"]+)"/g)].map((match) => match[1]));
    const missingElements = [...new Set(spritePuffles.map((row) => String(row.puffleElement || 'Unplaced')))]
      .filter((key) => !pageElements.has(key));
    add('the puffle page groups every breed and lists every animal family',
      pufflesPage.includes(`data-puffle-breeds="${spritePuffles.length}"`)
        && missingElements.length === 0
        && animalIds.length === animalFamilies.length
        && animalFamilies.every((family) => animalIds.includes(family.id)),
      `${spritePuffles.length} breeds · ${pageElements.size} elements · ${animalIds.length} families · ${pufflesPage.length} bytes`);

    /* The table is readable, but a search engine also needs the roster as an
       ordered list. Each family's ItemList URL points at the row anchor, so a
       result can land on that family instead of the top of a long page. */
    const puffleLdMatch = pufflesPage.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    let puffleLd = null;
    try { puffleLd = puffleLdMatch ? JSON.parse(puffleLdMatch[1]) : null; } catch (err) { puffleLd = null; }
    const puffleCollection = puffleLd && Array.isArray(puffleLd['@graph'])
      ? puffleLd['@graph'].find((node) => node && node.mainEntity && node.mainEntity['@type'] === 'ItemList')
      : null;
    const puffleItems = puffleCollection ? puffleCollection.mainEntity.itemListElement || [] : [];
    add('the puffle page publishes its family roster as an ItemList',
      !!puffleCollection
        && puffleCollection.mainEntity.numberOfItems === animalFamilies.length
        && puffleItems.length === animalFamilies.length
        && animalFamilies.every((family, index) => puffleItems[index]
          && puffleItems[index].name === family.name
          && puffleItems[index].url.endsWith(`#animal-${family.id}`)),
      `${puffleItems.length}/${animalFamilies.length} family items`);

    add('the puffle page lists every stage of every animal family',
      animalFamilies.length > 0
        && animalFamilies.every((family) => (family.stages || []).every((stage) => pufflesPage.includes(escaped(stage)))),
      `${animalFamilies.reduce((sum, family) => sum + (family.stages || []).length, 0)} stages`);

    const mythGroups = typeof MYTH_PUFFLE_GROUPS !== 'undefined' && Array.isArray(MYTH_PUFFLE_GROUPS)
      ? MYTH_PUFFLE_GROUPS : [];
    const mythIds = [...pufflesPage.matchAll(/data-myth-group="([^"]+)"/g)].map((match) => match[1]);
    add('the puffle page lists every mythical wing and creature count',
      mythGroups.length > 0 && mythIds.length === mythGroups.length
        && mythGroups.every((group) => mythIds.includes(group.id))
        && pufflesPage.includes(`data-myth-groups="${mythGroups.length}"`),
      `${mythIds.length}/${mythGroups.length} wings`);

    const evolutionChains = typeof window !== 'undefined' && window.PUFFLE_EVOLUTION_CHAINS
      ? window.PUFFLE_EVOLUTION_CHAINS : {};
    const chainIds = [...pufflesPage.matchAll(/data-evolution-chain="([^"]+)"/g)].map((match) => match[1]);
    add('the puffle page lists every evolution line and its stages',
      Object.keys(evolutionChains).length > 0 && chainIds.length === Object.keys(evolutionChains).length
        && Object.keys(evolutionChains).every((key) => chainIds.includes(key)
          && (evolutionChains[key].stages || []).every((stage) => pufflesPage.includes(escaped(stage)))),
      `${chainIds.length}/${Object.keys(evolutionChains).length} evolution lines`);

    const puffleBreedLinks = spritePuffles.filter((row) => pufflesPage.includes(`href="native-breeds.html#breed-${escaped(row.key)}"`));
    add('the puffle page deep-links breeds to the native breed index',
      spritePuffles.length > 0 && puffleBreedLinks.length >= Math.min(3, spritePuffles.length),
      `${puffleBreedLinks.length}/${spritePuffles.length} linked breeds`);

    /* The drift guard: the files a browser gets are the pages these tables
       build right now. Line endings are normalised because git may hand out
       CRLF. */
    const saved = await fetch('/atlas.html?build=' + Date.now()).then((response) => (response.ok ? response.text() : ''));
    const normalise = (text) => text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    add('the committed atlas.html is the page the tables build',
      !!saved && normalise(saved) === normalise(live),
      saved
        ? (normalise(saved) === normalise(live) ? `${saved.length} bytes match` : `stale by ${Math.abs(saved.length - live.length)} bytes`)
        : 'atlas.html is missing — run python tools/build-atlas.py');

    const companionPairs = [
      ['/wiki.html', hub], ['/native-breeds.html', breedIndex],
      ['/guides.html', guidesPage], ['/eggs.html', eggsPage], ['/puffles.html', pufflesPage],
      ['/cosmos.html', cosmosPage],
      ...Object.entries(guidePages).map(([name, page]) => ['/' + name, page]),
    ];
    const companion = await Promise.all(companionPairs.map(async ([name, expected]) => {
      const body = await fetch(name + '?build=' + Date.now()).then((response) => (response.ok ? response.text() : ''));
      return { name, ok: !!body && normalise(body) === normalise(expected), bytes: body.length };
    }));
    add('the committed wiki hub and native breed index are the pages the tables build',
      companion.every((entry) => entry.ok),
      companion.map((entry) => entry.ok ? `${entry.name} ${entry.bytes} bytes match` : `${entry.name} stale`).join(' · '));

    /* A JSON-LD block is data a crawler reads, not code the page runs, so it is
       allowed; every other script tag still means the page depends on a file. */
    const executable = [...live.matchAll(/<script\b([^>]*)>/gi)]
      .filter((match) => !/type=["']application\/ld\+json["']/i.test(match[1]));
    /* A canonical is a metadata link, not a file the page fetches: it is the
       one absolute href the page is meant to carry. Everything else still has
       to be inline. */
    const externalLinks = [...live.matchAll(/<link\b([^>]*)>/gi)]
      .filter((match) => !/rel=["']canonical["']/i.test(match[1]));
    add('the page stands alone: no executable scripts, no external assets',
      executable.length === 0 && externalLinks.length === 0 && !/src="http/i.test(live)
        && live.includes('<style>'),
      executable.length ? `${executable.length} executable script tag(s)`
        : externalLinks.length ? `${externalLinks.length} external link tag(s)`
        : 'inline styles only · JSON-LD data · canonical link');
  } catch (err) {
    add('the atlas page builds', false, err && err.stack ? err.stack : String(err));
  }

  return { pass: checks.length > 1 && checks.every((entry) => entry.ok), checks };
}
