/* The Puffverse catalog: 1,000 generated species and their hub tab.
   No species is hand-written, so these checks test the generator's invariants
   (quotas, contiguity, names, elements, rulers, determinism, the endless
   frontier) and then the panel that browses them. */

async function runPuffverseTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const waitFor = async (test, timeout = 5000) => {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      const value = test();
      if (value) return value;
      await new Promise((resolve) => setTimeout(resolve, 40));
    }
    return null;
  };
  try {
    /* The catalog rides the lazy kingdom route, so load it before reading. */
    if (typeof ensureRoute === 'function') await ensureRoute('kingdom');
    const P = window.PUFFVERSE;
    add('the catalog publishes its tables',
      !!P && P.families.length === 25 && P.regions.length === 11 && P.tiers.length === 9,
      P ? `${P.families.length} families / ${P.regions.length} regions / ${P.tiers.length} tiers` : 'missing');
    if (!P) return { pass: false, checks };

    add('the tier populations sum to the founding 1,000',
      P.tiers.reduce((sum, tier) => sum + tier.population, 0) === 1000 && P.founding === 1000,
      P.tiers.map((tier) => tier.population).join('+'));

    const catalog = P.catalog(1000);
    add('the founding catalog is contiguous and whole',
      catalog.length === 1000
      && catalog.every((entry, index) => entry.id === index + 1)
      && new Set(catalog.map((entry) => entry.number)).size === 1000,
      `${catalog.length} entries`);

    const names = new Set(catalog.map((entry) => entry.name));
    add('no two species share a name', names.size === 1000, `${names.size} distinct`);

    add('each rarity tier fills its quota',
      P.tiers.every((tier) => catalog.filter((entry) => entry.tier === tier.key).length === tier.population),
      P.tiers.map((tier) => catalog.filter((entry) => entry.tier === tier.key).length).join(','));

    const tallies = P.tallies();
    add('all 25 families are populated',
      tallies.families.filter((family) => family.count > 0).length === 25
      && tallies.families.every((family) => family.count >= 39),
      tallies.families.map((family) => family.count).join(','));

    add('every region hosts species',
      tallies.regions.every((region) => region.count > 0),
      tallies.regions.map((region) => region.count).join(','));

    add('every species maps to a real game element',
      catalog.every((entry) => entry.element && typeof ELEMENTS !== 'undefined' && !!ELEMENTS[entry.element]),
      [...new Set(catalog.map((entry) => entry.element))].length + ' elements');

    const rulers = [997, 998, 999, 1000].map((id) => P.species(id));
    add('the four rulers close the catalog',
      rulers.map((rul) => rul.name).join('|') === 'Auroruff|Eclipsebun|Chronofloof|Infinity Puff'
      && rulers[0].tier === 'cosmic' && rulers[3].tier === 'creator'
      && rulers.every((rul) => rul.ruler && rul.court),
      rulers.map((rul) => `${rul.number} ${rul.name}`).join(' · '));

    add('every species is a pure function of its number',
      JSON.stringify(P.species(427)) === JSON.stringify(P.species(427))
      && P.species(427).number === '#0427',
      P.species(427).name);

    const frontier = P.species(1500);
    add('the frontier keeps minting past #1000',
      frontier.id === 1500 && frontier.number === '#1500' && !!frontier.familyName
      && frontier.forms.length >= 4
      && /^[A-Za-z]+$/.test(frontier.name)
      && JSON.stringify(frontier) === JSON.stringify(P.species(1500)),
      `${frontier.number} ${frontier.name}`);

    let refused = false;
    try { P.species(10001); } catch (err) { refused = err instanceof RangeError; }
    add('an ID past the minted frontier is refused', refused, 'RangeError');

    add('rarer tiers climb further up the ladder',
      P.species(1).forms.length === 4 && P.species(950).forms.length === 5 && P.species(1000).forms.length === 6,
      `${P.species(1).forms.length}/${P.species(950).forms.length}/${P.species(1000).forms.length} forms`);

    /* ---- the hub tab ---- */
    openSpriteKingdom('puffverse');
    const shell = await waitFor(() => document.querySelector('[data-kp-tab="puffverse"]') && document.querySelector('.kp-pv-row'));
    const rows = document.querySelectorAll('.kp-pv-row').length;
    const rulerCards = document.querySelectorAll('.kp-pv-ruler').length;
    add('the hub lists the catalog and filters it',
      !!shell && rulerCards === 4 && rows === 40,
      `${rulerCards} rulers · ${rows} rows`);

    document.querySelector('[data-kp-pv-tier="creator"]').click();
    const creator = await waitFor(() => {
      const row = document.querySelector('.kp-pv-row');
      return document.querySelectorAll('.kp-pv-row').length === 1 && row && row.textContent.includes('Infinity Puff') ? row : null;
    });
    add('the rarity filter narrows to its quota',
      !!creator, creator ? creator.querySelector('.kp-pv-name').textContent : 'no row');

    document.querySelector('[data-kp-pv-tier="all"]').click();
    const input = await waitFor(() => document.querySelector('[data-kp-pv-query]'));
    input.value = 'Auroruff';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    const found = await waitFor(() => {
      const row = document.querySelector('.kp-pv-row');
      return document.querySelectorAll('.kp-pv-row').length === 1 && row && row.textContent.includes('Auroruff') ? row : null;
    });
    add('search finds a species by name', !!found, found ? found.querySelector('.kp-pv-name').textContent : 'no match');

    input.value = '#1500';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    const minted = await waitFor(() => {
      const row = document.querySelector('.kp-pv-row');
      return document.querySelectorAll('.kp-pv-row').length === 1
        && row && row.textContent.includes('#1500') && row.textContent.includes(P.species(1500).name) ? row : null;
    });
    add('the panel reaches a frontier species by number',
      !!minted, minted ? minted.querySelector('.kp-pv-name').textContent : 'no row');

    const row = found || document.querySelector('.kp-pv-row');
    row.open = true;
    const forms = await waitFor(() => row.querySelectorAll('.kp-pv-form').length);
    add('a row expands into its ladder and facts',
      !!forms && forms >= 4 && /Element/.test(row.textContent),
      `${forms || 0} forms`);
  } catch (err) {
    add('Puffverse test crashed', false, err && err.stack ? err.stack : err);
  }

  return { pass: checks.length > 0 && checks.every((check) => check.ok), checks };
}
