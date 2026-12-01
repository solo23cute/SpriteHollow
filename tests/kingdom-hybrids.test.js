/* The Kingdom hub keeps its own hybrid table (src/data-kingdom.js,
   SPRITE_KINGDOM_HYBRIDS) while the Nursery breeds from HYBRID_NAMES in
   src/data.js. A hybrid lives in both places: the hub names the family pair and
   the recipe, the core table names the pair and the form. Nothing derives one
   from the other, so a fourth hybrid added to only one side would ship a card
   that no Nursery pair can produce (or a pair with no card).

   The check reads both live tables and compares them, so it holds for whatever
   number of hybrids the hub carries rather than pinning today's three. */

async function runKingdomHybridsTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });

  try {
    /* The hub's tables live in the lazily loaded kingdom chunk. */
    if (typeof ensureRoute === 'function') await ensureRoute('kingdom');

    const api = (typeof window !== 'undefined' && window.SPRITE_KINGDOM) || {};
    const families = Array.isArray(api.families) ? api.families : [];
    const hybrids = Array.isArray(api.hybrids) ? api.hybrids : [];
    const registry = typeof HYBRID_NAMES !== 'undefined' && HYBRID_NAMES ? HYBRID_NAMES : {};
    const familyFor = (id) => families.find((family) => family && family.id === id) || null;
    /* The core table sorts its key; wave data is hand-written and the lookup in
       src/data.js accepts either order, so accept the same three forms here. */
    const registeredName = (a, b) => registry[[a, b].sort().join('+')]
      || registry[`${a}+${b}`]
      || registry[`${b}+${a}`]
      || '';

    add('the Kingdom hybrid table loads with the hub',
      hybrids.length > 0 && families.length > 0,
      `${hybrids.length} hybrids · ${families.length} families`);

    const unresolved = [];
    const rows = hybrids.map((hybrid) => {
      const parents = Array.isArray(hybrid && hybrid.parents) ? hybrid.parents : [];
      const resolved = parents.map((id) => {
        const family = familyFor(id);
        const species = family && family.base;
        const real = !!(species && typeof ELEMENTS !== 'undefined' && ELEMENTS[species]);
        if (!real) unresolved.push(`${hybrid && hybrid.id}:${id}`);
        return real ? species : '';
      });
      if (parents.length !== 2) unresolved.push(`${hybrid && hybrid.id}:${parents.length} parents`);
      return { hybrid, key: resolved.join('+'), resolvable: resolved.length === 2 && resolved.every(Boolean) };
    });

    add('every Kingdom hybrid names two real families',
      unresolved.length === 0,
      unresolved.length ? `unresolved ${unresolved.join(', ')}` : `${rows.length} pairs anchored to a species`);

    const missing = rows.filter((row) => row.resolvable && !registeredName(...row.hybrid.parents.map((id) => (familyFor(id) || {}).base)).trim())
      .map((row) => row.hybrid.name);

    add('every Kingdom hybrid is registered in HYBRID_NAMES',
      rows.length > 0 && missing.length === 0,
      missing.length ? `not in the Nursery: ${missing.join(', ')}` : `${rows.length} registered pairs`);

    const shortName = (name) => String(name || '').replace(/\s+Puffle$/, '').trim();
    const renamed = [];
    rows.forEach((row) => {
      if (!row.resolvable) return;
      const [a, b] = row.hybrid.parents.map((id) => (familyFor(id) || {}).base);
      const hubName = shortName(row.hybrid.name);
      const nurseryName = String(registeredName(a, b) || '').trim();
      if (!nurseryName || nurseryName !== hubName) {
        renamed.push(`${row.hybrid.name} → hub "${hubName}" / Nursery "${nurseryName || 'missing'}"`);
      }
    });

    add('the registered hybrid name matches the hub name',
      rows.length > 0 && renamed.length === 0,
      renamed.length ? renamed.join(' · ') : rows.map((row) => shortName(row.hybrid.name)).join(', '));

    const pairs = rows.filter((row) => row.resolvable).map((row) => row.key.split('+').sort().join('+'));
    const duplicates = pairs.filter((key, index) => pairs.indexOf(key) !== index);

    add('no two Kingdom hybrids claim the same species pair',
      duplicates.length === 0,
      duplicates.length ? `repeat ${[...new Set(duplicates)].join(', ')}` : `${pairs.length} distinct pairs`);
  } catch (err) {
    add('Kingdom hybrid drift test crashed', false, err && err.stack ? err.stack : err);
  }

  return { pass: checks.length > 0 && checks.every((check) => check.ok), checks };
}
