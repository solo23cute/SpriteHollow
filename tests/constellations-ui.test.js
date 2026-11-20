/* Constellation UI checks. This file is injected into the running game frame,
   so it drives the real Collection and Codex screens with the fixture save the
   harness wrote. */

async function runConstellationsUiTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const waitFor = async (fn, timeout = 6000) => {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      let value = null;
      try { value = fn(); } catch (err) { value = null; }
      if (value) return value;
      await sleep(60);
    }
    return null;
  };
  const sheetEl = () => document.querySelector('.overlay .sheet');
  const closeSheets = () => {
    document.querySelectorAll('.overlay [data-close]').forEach((button) => button.click());
  };
  const text = (selector) => {
    const el = document.querySelector(selector);
    return el ? el.textContent.trim() : '';
  };

  try {
    add('constellation modules load with the game',
      typeof Constellations === 'object'
      && typeof ConstellationRoutes === 'object'
      && typeof openConstellationAtlas === 'function'
      && typeof ConstellationRewards === 'undefined'
      && typeof Actions.claimConstellation === 'undefined');
    add('the retired claim field is dropped on load', !('constellationClaims' in state));
    /* ---- strip on Collection ---- */
    App.go('collection');
    /* Checked after a mount, because the tab bar is painted with the screen. */
    add('no new tab was added',
      document.querySelectorAll('[data-tab="constellations"]').length === 0
      && /Types/.test(document.querySelector('.tabbar') ? document.querySelector('.tabbar').textContent : 'Types'),
      String(document.querySelectorAll('[data-tab]').length) + ' tabs');
    const firstCard = await waitFor(() => document.querySelector('[data-constellation-strip] .constellation-card'));
    add('collection shows the constellation strip', !!firstCard);
    const cards = document.querySelectorAll('[data-constellation-strip] .constellation-card');
    add('strip shows the three nearest charts', cards.length === 3, String(cards.length));
    add('strip starts with the closest chart', cards[0].dataset.constellation === 'tidepool-shallows', cards[0].dataset.constellation);
    add('strip card carries real progress', /4\/5/.test(cards[0].textContent), cards[0].textContent.trim().slice(0, 70));
    add('strip cards show the constellation progress bar',
      !!cards[0].querySelector('.constellation-bar') && !cards[0].querySelector('.cc-bar'),
      cards[0].querySelector('.constellation-bar')?.outerHTML || 'missing');
    add('strip progress matches the chart',
      cards[0].querySelector('.constellation-bar i')?.style.width === '80%',
      cards[0].querySelector('.constellation-bar i')?.style.width || 'missing');
    const strip = document.querySelector('.constellation-strip');
    add('the constellation strip keeps horizontal scrolling',
      getComputedStyle(strip).overflowX === 'auto', getComputedStyle(strip).overflowX);
    add('the constellation strip hides its scrollbar chrome',
      getComputedStyle(document.querySelector('.constellation-strip')).scrollbarWidth === 'none'
      && getComputedStyle(document.querySelector('.constellation-strip'), '::-webkit-scrollbar').display === 'none',
      getComputedStyle(document.querySelector('.constellation-strip')).scrollbarWidth);
    add('the next-goal rail hides its scrollbar chrome',
      getComputedStyle(document.querySelector('.cgr-cards')).scrollbarWidth === 'none'
      && getComputedStyle(document.querySelector('.cgr-cards'), '::-webkit-scrollbar').display === 'none',
      getComputedStyle(document.querySelector('.cgr-cards')).scrollbarWidth);
    add('strip reports lit charts, not rewards', /1 lit/.test(text('[data-constellation-strip]')) && !/claimed|reward/i.test(text('[data-constellation-strip]')), text('[data-constellation-strip]').slice(0, 80));
    add('a finished chart is not ranked as nearest', Array.from(cards).every((card) => card.dataset.constellation !== 'meadow-kin'));

    /* ---- detail sheet ---- */
    cards[0].click();
    const sheet = await waitFor(sheetEl);
    add('a strip card opens its detail sheet', !!sheet && /Tidepool Shallows/.test(sheet.textContent));
    add('sheet lists every member', document.querySelectorAll('.overlay .constellation-member').length === 5, String(document.querySelectorAll('.overlay .constellation-member').length));
    add('sheet marks the owned members', document.querySelectorAll('.overlay .constellation-member.is-owned').length === 4, String(document.querySelectorAll('.overlay .constellation-member.is-owned').length));
    add('detail sheet has no claim control', !document.querySelector('.overlay [data-c-claim]') && !/claimed|reward/i.test(sheet ? sheet.textContent : ''));
    add('habitat chart offers the travel route', !!document.querySelector('.overlay [data-c-travel]'));
    add('habitat chart offers the missing base egg',
      /Penguin/.test(text('.overlay [data-c-buy]')),
      text('.overlay [data-c-buy]'));
    add('the egg route is the plain band, not apex',
      ConstellationRoutes.planFor(state, 'tidepool-shallows', {}).egg.focusRank === 'base');
    closeSheets();
    await sleep(140);

    /* ---- atlas ---- */
    document.querySelector('[data-constellation-atlas]').click();
    const atlas = await waitFor(() => (
      document.querySelectorAll('.overlay .constellation-row').length === 19 ? sheetEl() : null
    ));
    add('atlas lists all 19 charts', document.querySelectorAll('.overlay .constellation-row').length === 19, String(document.querySelectorAll('.overlay .constellation-row').length));
    add('atlas groups habitat and fusion charts', /Habitat charts/.test(atlas.textContent) && /Fusion charts/.test(atlas.textContent));
    add('atlas counts only tracked completion charts', /1 of 18 charts lit/.test(atlas.textContent), atlas.textContent.slice(0, 90));
    const secretAtlasRow = document.querySelector('.overlay [data-constellation-row="secret-fusions"]');
    add('atlas labels Secret Fusions as non-completable',
      !!secretAtlasRow && /cannot be completed/i.test(secretAtlasRow.textContent)
      && !secretAtlasRow.classList.contains('is-complete'),
      secretAtlasRow ? secretAtlasRow.textContent.trim().slice(0, 100) : 'missing row');
    const meadowRow = document.querySelector('.overlay [data-constellation-row="meadow-kin"]');
    add('a completed chart is flagged complete in the atlas',
      !!meadowRow && meadowRow.classList.contains('is-complete') && /complete/i.test(meadowRow.textContent),
      meadowRow ? meadowRow.textContent.trim().slice(0, 80) : 'missing row');

    /* ---- completed chart has no claim surface ---- */
    meadowRow.click();
    const completeSheet = await waitFor(sheetEl);
    add('a completed chart still opens its detail sheet', !!completeSheet && /Meadow Kin/.test(completeSheet.textContent));
    add('a completed chart offers no claim', !document.querySelector('.overlay [data-c-claim]') && !/claimed|reward/i.test(completeSheet ? completeSheet.textContent : ''));
    closeSheets();
    await sleep(140);

    /* ---- fusion charts stay probabilistic ---- */
    openConstellationSheet('fire-and-earth');
    const fusionSheet = await waitFor(() => (sheetEl() && /FUSION PAIR/.test(sheetEl().textContent) ? sheetEl() : null));
    add('fusion charts show a fusion pair block', !!fusionSheet);
    add('fusion odds are stated, not promised', /% roll/.test(fusionSheet.textContent) && /rolls?|rolled/i.test(fusionSheet.textContent));
    add('fusion pair opens the breeding entry', !!document.querySelector('.overlay [data-c-pair]'));
    const plan = ConstellationRoutes.planFor(state, 'fire-and-earth', {
      merges: (state.stats && state.stats.merges) || 0,
      now: Date.now(),
    });
    add('the fusion plan is marked probabilistic',
      plan.fusion.probability.deterministic === false,
      JSON.stringify({ kind: plan.fusion.probability.kind, deterministic: plan.fusion.probability.deterministic }));
    closeSheets();
    await sleep(140);

    /* ---- Codex entry ---- */
    App.go('codex');
    const tile = await waitFor(() => document.querySelector('[data-open-constellations]'));
    add('codex offers the constellation atlas', !!tile && /charts lit/.test(tile.textContent), tile ? tile.textContent.trim() : 'missing tile');
    tile.click();
    await waitFor(() => (document.querySelectorAll('.overlay .constellation-row').length === 19 ? true : null));
    add('the codex tile opens the atlas', document.querySelectorAll('.overlay .constellation-row').length === 19, String(document.querySelectorAll('.overlay .constellation-row').length));
    closeSheets();

    /* ---- empty and complete saves keep the strip and sheet usable ---- */
    const originalSprites = state.sprites;
    state.sprites = [];
    const emptyStrip = constellationStripBodyHTML();
    add('an empty save still shows three strip cards', (emptyStrip.match(/class="constellation-card/g) || []).length === 3);
    add('an empty save reports zero lit charts', /0 lit/.test(emptyStrip));
    openConstellationSheet('meadow-kin');
    const emptySheet = await waitFor(sheetEl);
    add('an empty save opens the chart at 0/5', !!emptySheet && /0\/5/.test(emptySheet.textContent));
    add('an empty chart still offers its missing egg', !!document.querySelector('.overlay [data-c-buy]'));
    closeSheets();
    await sleep(140);

    state.sprites = Constellations.SEEDS.flatMap((seed) => seed.members.map((member) => ({
      element: member.kind === 'species' ? member.key : 'bunny',
      hybrid: member.kind === 'form' ? member.key : undefined,
      special: member.kind === 'combo' ? member.key : undefined,
    })));
    const fullStrip = constellationStripBodyHTML();
    add('a complete collection still shows three strip cards', (fullStrip.match(/class="constellation-card/g) || []).length === 3);
    add('a complete collection reports every tracked chart lit', /18 lit/.test(fullStrip), fullStrip.slice(0, 80));
    openConstellationSheet('meadow-kin');
    const fullSheet = await waitFor(sheetEl);
    add('a complete chart still opens its detail sheet', !!fullSheet && /Meadow Kin/.test(fullSheet.textContent));
    add('a complete chart shows no route controls',
      !document.querySelector('.overlay [data-c-buy]')
      && !document.querySelector('.overlay [data-c-travel]')
      && !document.querySelector('.overlay [data-c-pair]'));
    add('a complete chart says there is nothing left to route', !!fullSheet && /Nothing left to route/.test(fullSheet.textContent));
    closeSheets();
    await sleep(140);
    openConstellationSheet('secret-fusions');
    const secretSheet = await waitFor(sheetEl);
    add('Secret Fusions reports that it cannot be completed',
      !!secretSheet && /cannot be completed/i.test(secretSheet.textContent), secretSheet ? secretSheet.textContent.slice(0, 100) : 'missing sheet');
    add('Secret Fusions never shows a completion bar or percentage',
      !!secretSheet && !document.querySelector('.overlay .constellation-bar') && !/% charted/.test(secretSheet.textContent));
    add('Secret Fusions still shows its luck-tier forms',
      !!secretSheet && /forms seen/.test(secretSheet.textContent) && /Eclipse Puffle/.test(secretSheet.textContent));
    closeSheets();
    await sleep(140);
    state.sprites = originalSprites;

  } catch (err) {
    add('constellation ui test ran to completion', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.length > 0 && checks.every((check) => check.ok), checks };
}
