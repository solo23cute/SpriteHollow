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
    const live = typeof atlasPageHTML === 'function' ? atlasPageHTML() : '';
    const tierRows = (live.match(/<tr id="tier-/g) || []).length;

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
    add('every growth tier is on the page with its level range',
      stages.length > 0 && stageGaps.length === 0,
      stageGaps.length ? stageGaps.map((stage) => stage.name).join(' · ') : `${stages.length} growth tiers`);

    /* The drift guard: the file a browser gets is the page these tables build
       right now. Line endings are normalised because git may hand out CRLF. */
    const saved = await fetch('/atlas.html?build=' + Date.now()).then((response) => (response.ok ? response.text() : ''));
    const normalise = (text) => text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    add('the committed atlas.html is the page the tables build',
      !!saved && normalise(saved) === normalise(live),
      saved
        ? (normalise(saved) === normalise(live) ? `${saved.length} bytes match` : `stale by ${Math.abs(saved.length - live.length)} bytes`)
        : 'atlas.html is missing — run python tools/build-atlas.py');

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
