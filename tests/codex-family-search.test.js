/* Runs inside the real game frame after boot with a disposable save.

   The Codex family search uses the shared species-family taxonomy. Its search
   matches each species' family label, so a family label returns exactly that
   family and clearing the query restores the full roster.
   The grid is lazy and virtual, so the test scrolls through every batch for two
   different families and checks each card that loads, not just the first 12. */

async function runCodexFamilySearchTest() {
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
  const countOf = (node) => Number((node.textContent.match(/^(\d+)/) || [])[1] || 0);
  const settles = async (probe, timeout = 400) => {
    const end = Date.now() + timeout;
    while (Date.now() < end) {
      if (probe()) return true;
      await sleep(25);
    }
    return false;
  };

  try {
    await waitFor(() => document.querySelector('[data-tab="codex"]'), 'app navigation');
    document.querySelector('[data-tab="codex"]').click();
    const search = await waitFor(() => document.querySelector('[data-codex-search]'), 'Codex search');
    const countEl = await waitFor(() => document.querySelector('[data-codex-count]'), 'Codex count');
    const baseline = countEl.textContent;
    const grid = document.querySelector('[data-codex-grid]');
    const screen = await waitFor(() => document.getElementById('screen'), 'Codex scroll container');

    /* Two large families exercise the virtual window repeatedly. A label with
       the taxonomy separator cannot collide with a species name, so the whole
       family matches. Membership goes through the resolver: a species listed
       in two family tables resolves to exactly one. */
    const families = SPECIES_FAMILY_GROUPS
      .filter((entry) => entry.label.includes(' · '))
      .map((entry) => {
        const roster = ELEMENT_KEYS.filter((key) => speciesFamilyFor(key)?.id === entry.id);
        return { entry, roster, expected: new Set(roster) };
      })
      .filter((family) => family.expected.size > 12)
      .sort((a, b) => b.expected.size - a.expected.size || a.entry.label.localeCompare(b.entry.label));
    if (families.length < 2) throw new Error('two scrollable family labels are required');

    const bottomSentinel = () => [...grid.querySelectorAll('.lazy-grid-sentinel')]
      .find((node) => !node.classList.contains('lazy-grid-top')) || null;
    const loadEveryCard = async ({ entry, roster, expected }) => {
      const seen = new Set();
      const wrong = new Set();
      let scrollMoves = 0;
      const collect = () => {
        grid.querySelectorAll('[data-type]').forEach((card) => {
          seen.add(card.dataset.type);
          if (speciesFamilyFor(card.dataset.type)?.id !== entry.id) wrong.add(card.dataset.type);
        });
      };
      collect();
      /* Headless frames do not reliably deliver IntersectionObserver callbacks,
         so each pass scrolls the real grid and then uses the bottom LazyGrid
         fallback button when the observer did not advance the batch. */
      for (let pass = 0; pass < roster.length && seen.size < expected.size; pass += 1) {
        const sentinel = bottomSentinel();
        if (!sentinel) break;
        const top = screen.scrollTop;
        sentinel.scrollIntoView({ block: 'end' });
        if (screen.scrollTop !== top) scrollMoves += 1;
        const before = seen.size;
        if (await settles(() => { collect(); return seen.size > before; })) continue;
        const more = sentinel.querySelector('.lazy-grid-more');
        if (!more) break;
        more.click();
        await settles(() => { collect(); return seen.size > before; }, 200);
      }
      collect();
      const missing = [...expected].filter((key) => !seen.has(key));
      return { seen, wrong, missing, uniqueCount: expected.size, scrollMoves };
    };

    const verifyFamily = async (family, label) => {
      const { entry, roster, expected } = family;
      search.value = entry.label;
      search.dispatchEvent(new Event('input', { bubbles: true }));
      await waitFor(() => countOf(countEl) === roster.length, `${entry.label} count`);
      const shown = countOf(countEl);
      check(`${label} family label searches the whole family`, shown === roster.length,
        `${entry.label}: ${shown} of ${roster.length}`);

      const loaded = await loadEveryCard(family);
      check(`every loaded card belongs to the ${label} family`,
        loaded.scrollMoves > 0
          && loaded.seen.size === expected.size
          && loaded.wrong.size === 0,
        `${loaded.seen.size} of ${expected.size} unique loaded (${roster.length} cards) · ${loaded.scrollMoves} scroll steps${loaded.wrong.size ? ` · wrong: ${[...loaded.wrong].slice(0, 4).join(', ')}` : ''}${loaded.missing.length ? ` · missing: ${loaded.missing.slice(0, 4).join(', ')}` : ''}`);
    };

    await verifyFamily(families[0], 'first');
    await verifyFamily(families[1], 'second');

    search.value = '';
    search.dispatchEvent(new Event('input', { bubbles: true }));
    await waitFor(() => countEl.textContent === baseline, 'Codex search to clear');
    check('clearing the search restores the full roster', countEl.textContent === baseline, baseline);
  } catch (err) {
    check('Codex family search regression completed', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
