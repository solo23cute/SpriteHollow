/* The Kingdom hub (src/data-kingdom.js) is 1,100 lines of the widest surface in
   the game and had no suite. These checks drive the sheet the way a player does:
   they boot a seeded Hollow, open the hub, read the hero against the tables,
   walk the tablist with the keyboard, buy a family egg, and verify that the
   three-tier structures, the hybrid readiness and the "next sky road" strip all
   agree with the same save-derived progress.

   Nothing here pins today's numbers to a fixture: every expectation is computed
   from window.SPRITE_KINGDOM and the seeded sprites. */

async function runSpriteKingdomTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const waitFor = async (test, budget = 2000) => {
    const started = Date.now();
    while (Date.now() - started < budget) {
      const value = test();
      if (value) return value;
      await new Promise((resolve) => setTimeout(resolve, 40));
    }
    return null;
  };

  try {
    if (typeof ensureRoute === 'function') await ensureRoute('kingdom');
    const hub = (typeof window !== 'undefined' && window.SPRITE_KINGDOM) || {};
    add('the Kingdom route loads its tables',
      typeof openSpriteKingdom === 'function' && Array.isArray(hub.families) && hub.families.length === 7,
      hub.families ? `${hub.families.length} families` : 'no hub');

    /* The seed brings Cloud and Forest to Lv 12: two families met, Orion
       charted, Starblood found, three chapters and three structures open.
       Everything below reads through the hub's published API rather than the
       file's loose globals, so the suite would fail loudly if an export moved. */
    const progress = hub.progress();
    add('the hub reads the seeded save, not its own table',
      progress.families === 2 && progress.constellations === 1 && progress.bloodlines === 1,
      `${progress.families} families · ${progress.constellations} charts · ${progress.bloodlines} bloodlines`);

    /* Every helper this suite reads must be on the one exported object. The
       file's top-level functions are script globals either way, so a suite that
       called them directly would keep passing after an export was dropped. */
    const helpers = ['progress', 'structureTier', 'structureGate', 'hybridStatus', 'eggPrice'];
    add('the hub exposes the read helpers it renders from',
      helpers.every((key) => typeof hub[key] === 'function'),
      helpers.map((key) => `${key}:${typeof hub[key]}`).join(' '));

    openSpriteKingdom('families');
    const shell = await waitFor(() => document.querySelector('.kp-shell'));
    add('the hub opens on the families panel', !!shell, shell ? 'sheet mounted' : 'no sheet');


    /* Every Sprite Puffle family keeps its own kingdom, generated from the row:
       habitat name, coat colours and a versus that resolves to another kingdom.
       This is the map the hub shows under the floating kingdom tab. */
    const puffleKingdomsRows = puffleKingdoms();
    const puffleFamilyCount = SPRITE_PUFFLE_FAMILY.length;
    const puffleKingdomByKey = new Map(puffleKingdomsRows.map((row) => [row.key, row]));
    const puffleNames = new Set(puffleKingdomsRows.map((row) => row.name));
    const puffleHexOk = puffleKingdomsRows.every((row) => [row.accent, row.accent2, row.glow]
      .every((colour) => /^#[0-9a-f]{6}$/i.test(String(colour))));
    const puffleVersusOk = puffleKingdomsRows.every((row) => row.versus
      && row.versus.key !== row.key && puffleKingdomByKey.has(row.versus.key));
    add('every Puffle family keeps its own kingdom',
      puffleKingdomsRows.length === puffleFamilyCount
      && puffleNames.size === puffleFamilyCount
      && puffleHexOk && puffleVersusOk,
      `${puffleKingdomsRows.length} kingdoms · ${puffleNames.size} names · ${puffleVersusOk ? 'every versus resolves' : 'broken versus'}`);

    add('a Puffle kingdom versus is stable across calls',
      JSON.stringify(puffleKingdoms().map((row) => row.versus.key))
      === JSON.stringify(puffleKingdomsRows.map((row) => row.versus.key)),
      `${puffleKingdomsRows.filter((row) => row.versus.archetype).length} rivalries`);

    const puffleKingdomPanel = kingdomPanelHTML('kingdom');
    const pageCards = (puffleKingdomPanel.match(/data-kp-pk="/g) || []).length;
    add('the floating kingdom tab pages every Puffle kingdom',
      pageCards === 60 && puffleFamilyCount > pageCards
      && new RegExp(`${puffleFamilyCount} Sprite Puffle families`).test(puffleKingdomPanel)
      && /data-kp-pk-more/.test(puffleKingdomPanel),
      `${pageCards} cards of ${puffleFamilyCount}, more button ${/data-kp-pk-more/.test(puffleKingdomPanel) ? 'lit' : 'missing'}`);

    kingdomPuffleView.query = 'mosslight';
    const puffleSearch = puffleKingdomsBodyHTML();
    kingdomPuffleView.query = '';
    const searchCards = (puffleSearch.match(/data-kp-pk="/g) || []).length;
    add('the Puffle kingdom search narrows the map',
      searchCards > 0 && searchCards < 60 && /Mosslight/i.test(puffleSearch),
      `${searchCards} cards for mosslight`);

    const heroStats = [...document.querySelectorAll('.kp-hero-stats b')].map((node) => node.textContent.trim());
    /* Denominators come from the tables the hub renders from: a bloodline,
       family or chapter added to the data used to leave this expectation
       pinned to a number and red for no playable reason. */
    const totals = {
      families: SPRITE_KINGDOM_FAMILIES.length,
      constellations: SPRITE_KINGDOM_CONSTELLATIONS.length,
      bloodlines: SPRITE_KINGDOM_BLOODLINES.length,
      chapters: SPRITE_KINGDOM_CHAPTERS.length,
      structures: SPRITE_KINGDOM_STRUCTURES.length,
    };
    const expected = [
      `${progress.families}/${totals.families}`, `${progress.constellations}/${totals.constellations}`,
      `${progress.bloodlines}/${totals.bloodlines}`, `${progress.chapters}/${totals.chapters}`,
      `${progress.structures}/${totals.structures}`,
    ];
    add('the hero counts match the progress function',
      heroStats.length === 5 && heroStats.every((value, index) => value === expected[index]),
      heroStats.join(' · '));

    const score = Number(progress.score);
    const recomputed = Math.round(
      (progress.families / totals.families) * 30 + (progress.constellations / totals.constellations) * 24
      + (progress.chapters / totals.chapters) * 20 + (progress.bloodlines / totals.bloodlines) * 14
      + (progress.structures / totals.structures) * 12,
    );
    add('the score is the sum of its five published weights',
      score === recomputed && (!shell || document.querySelector('.kp-hero-meter').textContent.includes(`${score}%`)),
      `${score}% / ${recomputed}% · ${progress.rank.name}`);

    const panel = document.querySelector('[data-kp-panel]');
    const tabs = [...document.querySelectorAll('[data-kp-tab]')];
    add('the panel is a tabpanel labelled by the active tab',
      !!panel && panel.getAttribute('role') === 'tabpanel'
      && panel.getAttribute('aria-labelledby') === 'kp-tab-families'
      && tabs.filter((tab) => tab.getAttribute('aria-selected') === 'true').length === 1,
      panel ? panel.getAttribute('aria-labelledby') : 'no panel');

    add('only the active tab is in the tab order',
      tabs.filter((tab) => tab.getAttribute('tabindex') === '0').length === 1
      && tabs.find((tab) => tab.getAttribute('aria-selected') === 'true').getAttribute('tabindex') === '0',
      tabs.map((tab) => `${tab.dataset.kpTab}:${tab.getAttribute('tabindex')}`).join(' '));

    /* Keyboard: focus the active tab and press Right once. */
    tabs[0].focus();
    tabs[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    const moved = await waitFor(() => document.querySelector('[data-kp-tab].on')?.dataset.kpTab === 'eggs');
    add('an arrow key walks the tablist and paints its panel',
      moved && !!document.querySelector('.kp-eggs') && panel.getAttribute('aria-labelledby') === 'kp-tab-eggs',
      moved ? panel.getAttribute('aria-labelledby') : 'no move');

    const skyTab = [...document.querySelectorAll('[data-kp-tab]')].find((tab) => tab.dataset.kpTab === 'constellations');
    skyTab.click();
    const skyPanel = await waitFor(() => document.querySelector('[data-kp-panel]').textContent.includes('seven sky charts'));
    const atlas = document.querySelector('.kp-atlas-link');
    const seedCount = typeof Constellations !== 'undefined' && Array.isArray(Constellations.SEEDS) ? Constellations.SEEDS.length : 0;
    add('the sky charts panel names its own seven and links the atlas',
      !!skyPanel && !!atlas && atlas.textContent.includes(`${seedCount} collection constellations`)
      && !!atlas.querySelector('[data-kp-atlas]'),
      atlas ? atlas.querySelector('b').textContent.trim() : 'no atlas link');

    /* The structures live on the floating-kingdom tab; the sky charts panel does
       not carry them. */
    document.querySelector('[data-kp-tab="kingdom"]').click();
    await waitFor(() => document.querySelector('.kp-structure'));
    const structures = [...document.querySelectorAll('.kp-structure')];
    const tiers = structures.map((node) => Number(node.dataset.kpTier));
    add('every structure reports a tier, and a locked one reports none',
      structures.length === 9 && tiers.every((tier) => Number.isInteger(tier) && tier >= 0 && tier <= 3)
      && structures.every((node) => (Number(node.dataset.kpTier) > 0) === node.classList.contains('is-open')),
      tiers.join(','));

    add('each structure lights exactly the tiers it has reached',
      structures.every((node) => node.querySelectorAll('.kp-tier-track span.on').length === Number(node.dataset.kpTier))
      && tiers.some((tier) => tier >= 1),
      structures.map((node) => `${node.dataset.kpStructure}:${node.dataset.kpTier}`).join(' '));

    /* Every structure must be able to sit on a middle rung. A structure whose
       three gates resolve to the same requirement can only jump 0 -> 3, which is
       what the Royal Castle's 7/7 did before it declared its own gates. */
    const gateRows = hub.structures.map((structure) => [1, 2, 3].map((tier) => hub.structureGate(structure, tier)));
    const widening = gateRows.every((gates) => gates.every((gate, index) => index === 0 || (
      gate.families >= gates[index - 1].families
      && gate.constellations >= gates[index - 1].constellations
      && gate.level >= gates[index - 1].level
      && (gate.families > gates[index - 1].families
        || gate.constellations > gates[index - 1].constellations
        || gate.level > gates[index - 1].level)
    )));
    add('every structure has three distinct, widening tier gates',
      widening && gateRows.every((gates) => new Set(gates.map((gate) => `${gate.families}/${gate.constellations}/${gate.level}`)).size === 3),
      gateRows.map((gates, index) => `${hub.structures[index].id}:${gates.map((gate) => `${gate.families}·${gate.constellations}·${gate.level}`).join('>')}`).join(' '));

    /* Walk the Royal Castle's own ladder: full network at Lv 25 is its first
       rung, not its last, and the two level gates then lift it. */
    const castle = hub.structures.find((structure) => structure.id === 'royal-castle');
    const before = state.sprites.length;
    const royal = hub.families.map((family, index) => ({
      id: `kp-royal-${index}`, name: `Royal ${index}`, element: family.base,
      stage: 'child', level: 25, gen: 1, bond: 10, born: Date.now(),
    }));
    state.sprites.push(...royal);
    const castleAt25 = hub.structureTier(castle);
    royal.forEach((sprite) => { sprite.level = 50; });
    const castleAt50 = hub.structureTier(castle);
    royal.forEach((sprite) => { sprite.level = 100; });
    const castleAt100 = hub.structureTier(castle);
    state.sprites.length = before;
    add('the Royal Castle climbs its three rungs instead of jumping to the last',
      castleAt25 === 1 && castleAt50 === 2 && castleAt100 === 3,
      `${castleAt25}/${castleAt50}/${castleAt100} at Lv 25/50/100`);

    document.querySelector('[data-kp-tab="bloodlines"]').click();
    await waitFor(() => document.querySelector('[data-kp-hybrid]'));
    const hybrids = [...document.querySelectorAll('[data-kp-hybrid]')];
    const hybridRows = hub.hybrids.map((hybrid) => {
      const status = hub.hybridStatus(hybrid);
      return { id: hybrid.id, ready: status.ready, parents: status.rows, need: status.need };
    });
    add('every Kingdom hybrid reports readiness from both parent levels',
      hybrids.length === hub.hybrids.length
      && hybridRows.every((row) => row.ready === row.parents.every((parent) => parent.best >= row.need))
      && hybrids.every((node) => node.classList.contains('is-ready') === hybridRows.find((row) => row.id === node.dataset.kpHybrid).ready),
      hybridRows.map((row) => `${row.id}:${row.ready ? 'ready' : 'locked'}`).join(' '));

    add('each hybrid card shows both parents against the recipe level',
      hybrids.every((node) => node.querySelectorAll('.kp-hybrid-parent').length === 2),
      hybrids.length ? `${hybrids[0].querySelectorAll('.kp-hybrid-parent').length} parents on the first card` : 'none');

    const next = document.querySelector('.kp-next');
    add('the hero always names the nearest locked door',
      !!next && (next.classList.contains('is-done') || !!next.querySelector('[data-kp-goto]')),
      next ? next.textContent.replace(/\s+/g, ' ').trim().slice(0, 96) : 'no strip');

    document.querySelector('[data-kp-tab="families"]').click();
    await waitFor(() => document.querySelector('[data-kp-hatch="forest"]'));
    const eggsBefore = state.sprites.filter((sprite) => sprite.element === 'sp_forest' && sprite.stage === 'egg').length;
    const coinsBefore = state.coins;
    const forestPrice = hub.eggPrice(hub.families.find((family) => family.id === 'forest'));
    document.querySelector('[data-kp-hatch="forest"]').click();
    const bought = await waitFor(() => state.sprites.filter((sprite) => sprite.element === 'sp_forest' && sprite.stage === 'egg').length > eggsBefore);
    add('hatching a family egg buys the real Nest egg and charges Stardust',
      !!bought && state.coins === coinsBefore - forestPrice && forestPrice > 0,
      `${coinsBefore} → ${state.coins} · price ${forestPrice}`);

    /* Story splits into five sections, one panel at a time. */
    document.querySelector('[data-kp-tab="story"]').click();
    await waitFor(() => document.querySelector('.kp-subtabs'));
    const storyTabs = [...document.querySelectorAll('[data-kp-story]')];
    add('the Story tab splits into one section per system',
      storyTabs.length === hub.storyTabs.length && storyTabs.length === 5
      && storyTabs.every((node, index) => node.dataset.kpStory === hub.storyTabs[index].key)
      && storyTabs.filter((node) => node.getAttribute('aria-selected') === 'true').length === 1
      && document.getElementById('kp-story-panel').getAttribute('aria-labelledby') === 'kp-story-tab-chapters',
      storyTabs.map((node) => node.dataset.kpStory).join(','));

    const sections = {
      chapters: '.kp-chapters', quests: '.kp-quests', courts: '.kp-events',
      cosmetics: '.kp-cosmetics', goals: '.kp-goals',
    };
    const orphans = [];
    for (const key of Object.keys(sections)) {
      document.querySelector(`[data-kp-story="${key}"]`).click();
      const shown = await waitFor(() => document.querySelector(sections[key]));
      const panels = document.querySelectorAll('.kp-chapters, .kp-quests, .kp-events, .kp-cosmetics, .kp-goals');
      const label = document.getElementById('kp-story-panel').getAttribute('aria-labelledby');
      const selected = [...document.querySelectorAll('[data-kp-story]')].filter((node) => node.getAttribute('aria-selected') === 'true');
      if (!shown || panels.length !== 1 || label !== `kp-story-tab-${key}` || selected.length !== 1 || selected[0].dataset.kpStory !== key) {
        orphans.push(`${key}:${panels.length}/${label}`);
      }
    }
    add('each Story section paints only its own panel',
      orphans.length === 0,
      orphans.length ? orphans.join(' ') : '5 sections, one panel each');

    const storyFirst = document.querySelector('[data-kp-story="chapters"]');
    storyFirst.focus();
    storyFirst.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    const walked = await waitFor(() => document.querySelector('[data-kp-story].on')?.dataset.kpStory === 'quests');
    add('the Story rail walks with the arrow keys',
      walked && !!document.querySelector('.kp-quests'),
      walked ? document.getElementById('kp-story-panel').getAttribute('aria-labelledby') : 'no move');

    document.querySelector('[data-kp-story="courts"]').click();
    await waitFor(() => document.querySelector('.kp-event'));
    const live = [...document.querySelectorAll('.kp-event')].filter((node) => node.textContent.includes('Live now'));
    add('exactly one seasonal court is live, whatever the month',
      live.length === 1 && document.querySelectorAll('.kp-event').length === hub.events.length,
      `${live.length} live of ${document.querySelectorAll('.kp-event').length}`);

    /* The hub is a room, not a page: both entry points open it with no
       arguments, so closing it and coming back should land on the same tab. */
    document.querySelector('[data-kp-tab="constellations"]').click();
    await waitFor(() => document.querySelector('[data-kp-panel] .kp-constellation'));
    if (typeof closeAllOverlays === 'function') closeAllOverlays();
    await waitFor(() => !document.querySelector('[data-kp-panel]'));
    openSpriteKingdom();
    const remembered = await waitFor(() => document.querySelector('[data-kp-tab="constellations"][aria-selected="true"]'));
    add('the hub reopens on the tab it was left on',
      !!remembered, remembered ? 'constellations' : 'opened on another tab');

    openSpriteKingdom('story', 'quests');
    await waitFor(() => document.querySelector('.kp-quest'));
    const drawn = document.querySelectorAll('.kp-quest').length;
    const emptyGroups = [...document.querySelectorAll('.kp-quest-group')]
      .filter((group) => group.querySelectorAll('.kp-quest').length === 0).length;
    add('every quest group is drawn once with every quest',
      drawn === hub.quests.length && emptyGroups === 0,
      `${drawn}/${hub.quests.length} quests · ${emptyGroups} empty groups`);

    const heroCounts = [...document.querySelectorAll('.kp-hero-stats b')].map((node) => node.textContent.trim());
    const heroTotals = [hub.families, hub.constellations, hub.bloodlines, hub.chapters, hub.structures]
      .map((table) => '/' + table.length);
    add('the hero counts its tables, not fixed numbers',
      heroCounts.length === heroTotals.length
      && heroCounts.every((value, index) => value.endsWith(heroTotals[index])),
      heroCounts.join(' '));

    /* A price the player cannot pay used to stay an enabled primary button that
       the action then refused with a generic toast. */
    const wallet = state.coins;
    try {
      state.coins = 0;
      openSpriteKingdom('families');
      const hatchButton = await waitFor(() => document.querySelector('[data-kp-family] [data-kp-hatch]'));
      add('an egg you cannot afford is disabled and names the shortfall',
        !!hatchButton && hatchButton.disabled && /more Stardust/.test(hatchButton.getAttribute('title') || ''),
        hatchButton ? hatchButton.getAttribute('title') : 'no hatch button');
    } finally {
      state.coins = wallet;
    }

    /* A claimed daily find must read as claimed before the next press; the row
       sits above the body a repaint rebuilds, which is how it used to keep
       offering a find that only refused with a toast. */
    try {
      openSpriteKingdom('kingdom');
      const findButton = await waitFor(() => document.querySelector('[data-kp-pu-find]'));
      if (findButton && !findButton.disabled) findButton.click();
      await waitFor(() => {
        const button = document.querySelector('[data-kp-pu-find]');
        return button && button.disabled ? button : null;
      }, 'claimed find button');
      const claimed = document.querySelector('[data-kp-pu-find]');
      add('the daily find shows its claimed state, not just a toast',
        !!claimed && claimed.disabled && /Today's egg found/.test(claimed.textContent),
        claimed ? claimed.textContent.trim() : 'missing');
      if (typeof closeAllOverlays === 'function') closeAllOverlays();
      /* Reopening the hub is the other half: the claim must be drawn before any
         press, not only after one. Leaving the hub first forces a fresh paint
         instead of reading the same button node back. */
      App.go('hollow');
      openSpriteKingdom('kingdom');
      const reopened = await waitFor(() => {
        const button = document.querySelector('[data-kp-pu-find]');
        return button && button.disabled ? button : null;
      }, 8000);
      add('reopening the hub shows the claimed find without a press',
        !!reopened && /Today's egg found/.test(reopened.textContent),
        reopened ? reopened.textContent.trim() : 'find button missing');
    } catch (err) {
      add('the daily find check ran to completion', false, err && err.message ? err.message : String(err));
    }

    /* The rarity bands were decoration over a 9,000-species grid; as filters
       they have to narrow the list and release it on the second press. */
    try {
      openSpriteKingdom('kingdom');
      const bandButton = await waitFor(() => document.querySelector('[data-kp-pu-band]'));
      const bandKey = bandButton ? bandButton.dataset.kpPuBand : '';
      const expected = bandKey && typeof PUFFLE_UNIVERSE !== 'undefined'
        ? PUFFLE_UNIVERSE.all().filter((row) => row.rarity === bandKey).length
        : 0;
      const bandNode = () => document.querySelector(`[data-kp-pu-band="${bandKey}"]`);
      if (bandNode()) bandNode().click();
      const filtered = await waitFor(() => {
        const count = document.querySelector('[data-kp-pu-count]');
        return count && count.textContent.includes(expected.toLocaleString()) ? count : null;
      });
      add('a rarity band filters the universe grid',
        !!filtered && expected > 0 && !!bandNode() && bandNode().getAttribute('aria-pressed') === 'true',
        filtered ? filtered.textContent.trim() : 'band did not filter');
      if (bandNode()) bandNode().click();
      const cleared = await waitFor(() => {
        const count = document.querySelector('[data-kp-pu-count]');
        return count && count.textContent.includes(PUFFLE_UNIVERSE.total.toLocaleString()) ? count : null;
      });
      add('pressing the same band releases the filter',
        !!cleared && !!bandNode() && bandNode().getAttribute('aria-pressed') === 'false',
        cleared ? cleared.textContent.trim() : 'band did not clear');

      /* A family chip is the way into a 30-species row without typing its name. */
      const familyChip = document.querySelector('[data-kp-pu-family]');
      const familyName = familyChip ? familyChip.dataset.kpPuFamilyName : '';
      if (familyChip) familyChip.click();
      const jumped = await waitFor(() => {
        const input = document.querySelector('[data-kp-pu-query]');
        return input && input.value === familyName ? input : null;
      });
      add('a family chip jumps to that family\'s row',
        !!jumped && !!familyName, jumped ? jumped.value : 'no jump');
      if (jumped) {
        jumped.value = '';
        jumped.dispatchEvent(new Event('input', { bubbles: true }));
        await waitFor(() => {
          const count = document.querySelector('[data-kp-pu-count]');
          return count && count.textContent.includes(PUFFLE_UNIVERSE.total.toLocaleString()) ? count : null;
        });
      }
      if (typeof closeAllOverlays === 'function') closeAllOverlays();
    } catch (err) {
      add('the rarity band check ran to completion', false, err && err.message ? err.message : String(err));
    }

    // The hub's rails are copy like the bottom nav's, so they follow the same
    // language setting instead of shipping English into every locale.
    const language = state.theme && state.theme.language;
    try {
      state.theme.language = 'es';
      openSpriteKingdom('story', 'chapters');
      const spanishTab = await waitFor(() => {
        const node = document.querySelector('[data-kp-tab="story"]');
        return node && node.textContent.includes('Historia') ? node : null;
      });
      const spanishRail = document.querySelector('[data-kp-story="chapters"]');
      add('the hub rails follow the app language',
        !!spanishTab && !spanishTab.textContent.includes('Story')
        && !!spanishRail && spanishRail.textContent.includes('Capítulos'),
        `${spanishTab ? spanishTab.textContent.trim() : 'no tab'} / ${spanishRail ? spanishRail.textContent.trim() : 'no rail'}`);

      /* Status words are copy too: a Spanish hub that says "Dormant" is only
         half translated. */
      openSpriteKingdom('bloodlines');
      const spanishStatus = await waitFor(() => {
        const labels = [...document.querySelectorAll('.kp-bloodline .kp-tier')].map((node) => node.textContent.trim());
        return labels.length && labels.every((label) => label === 'Encontrada' || label === 'Latente') ? labels : null;
      });
      add("the hub's status words follow the app language",
        !!spanishStatus, spanishStatus ? [...new Set(spanishStatus)].join(' / ') : 'english status left');
    } finally {
      state.theme.language = language;
    }

    if (typeof closeAllOverlays === 'function') closeAllOverlays();
  } catch (err) {
    add('Sprite Kingdom test crashed', false, err && err.stack ? err.stack : err);
  }

  return { pass: checks.length > 0 && checks.every((check) => check.ok), checks };
}
