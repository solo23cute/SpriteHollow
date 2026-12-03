/* Nest egg queue and batch hatch regression. */

async function runBatchHatchTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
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

  try {
    closeAllOverlays();
    App.go('nest');
    await waitFor(() => document.querySelector('#nest-eggs [data-egg-hatch-all]'), 'Nest egg queue');

    const warmButton = document.querySelector('[data-egg-warm-all]');
    const hatchButton = document.querySelector('[data-egg-hatch-all]');
    add('the egg queue exposes warm-all and hatch-all-ready', !!warmButton && !!hatchButton);
    add('hatch-all-ready reports the three ready eggs', hatchButton && hatchButton.textContent.includes('Hatch all ready · 3'), hatchButton ? hatchButton.textContent.trim() : 'missing');
    add('warm-all is enabled while one egg is still warming', warmButton && !warmButton.disabled);

    /* Tapping one card must still open the normal single-egg reveal flow. */
    document.querySelector('[data-hatch="batch-egg-a"]').click();
    await waitFor(() => document.querySelector('.modal .hatch-stage'), 'single-egg hatch modal');
    add('tapping one egg still opens the single-egg flow',
      !!document.querySelector('.modal .hatch-stage') && !document.querySelector('#hatch-name'));
    add('the single-egg flow still offers its own hatch button',
      (document.querySelector('.modal')?.textContent || '').includes('Hatch the egg'));
    closeAllOverlays();

    const warmEgg = findSprite('batch-egg-warm');
    const warmBefore = warmEgg.hatch;
    warmButton.click();
    await waitFor(() => findSprite('batch-egg-warm').hatch > warmBefore, 'warm-all update');
    add('warm-all warms the waiting egg once', findSprite('batch-egg-warm').hatch > warmBefore,
      `${warmBefore} → ${findSprite('batch-egg-warm').hatch}`);
    add('warm-all leaves the ready eggs ready',
      ['batch-egg-a', 'batch-egg-b', 'batch-egg-c'].every((id) => findSprite(id).hatch >= 100));

    const babiesBefore = state.sprites.filter((sprite) => sprite.id.startsWith('batch-egg-') && sprite.stage !== 'egg').length;
    const hatchesBefore = Number(state.stats.hatches) || 0;
    document.querySelector('[data-egg-hatch-all]').click();
    await waitFor(() => document.querySelector('[data-batch-summary]'), 'batch hatch summary');

    const summary = document.querySelector('[data-batch-summary]');
    add('batch hatch opens a result summary', !!summary);
    add('batch hatch skips the individual reveal controls', !document.querySelector('#hatch-name'));
    add('the summary records that all three reveals were skipped',
      summary?.dataset.batchSkippedReveals === '3', summary?.dataset.batchSkippedReveals);
    add('the summary groups the two same-species hatchlings',
      !!summary?.querySelector('[data-batch-count="2"]') && summary.textContent.includes('×2'));
    add('the summary shows one separate species group',
      !!summary?.querySelector('[data-batch-count="1"]') && summary.textContent.includes('Bloom'));
    add('batch hatch creates three independent babies',
      state.sprites.filter((sprite) => sprite.id.startsWith('batch-egg-') && sprite.stage !== 'egg').length === babiesBefore + 3);
    add('batch hatch increments the hatch counter by three',
      (Number(state.stats.hatches) || 0) === hatchesBefore + 3);
    add('batch hatch does not merge or remove any hatchlings', (Number(state.stats.merges) || 0) === 0);
    add('batch hatch keeps the remaining unready egg in the queue',
      !!findSprite('batch-egg-warm') && findSprite('batch-egg-warm').stage === 'egg');
    add('batch hatch leaves no extra reveal overlay', !document.querySelector('#hatch-name'));

    document.querySelector('[data-batch-done]').click();
    await waitFor(() => !document.querySelector('[data-batch-summary]'), 'summary close');
    add('closing the summary returns to the Nest queue', !!document.querySelector('#nest-eggs'));

    /* ---- a Sprite Puffle egg says what its hatchling will look like ------- */
    /* Built here rather than from the universe module, which is a lazy Kingdom
       route this screen must not need: the egg carries its own species stamp. */
    const universeEgg = universeEggFor({
      id: 1, name: 'Starflare', family: 'Star Nebula', element: 'bloom',
      rarity: 'mythic', rarityName: 'Mythic',
      eggName: 'Mythic Celestial Egg', eggTier: 'mythic', egg: 'celestial-mythic-0',
      eggColour: 'Gold Classic', eggMark: '✦', tier: 6,
    });
    state.sprites.push(universeEgg);
    App.go('hollow');
    App.go('nest');
    await waitFor(() => document.querySelector(`[data-hatch="${universeEgg.id}"]`), 'universe egg card');
    const universeCard = document.querySelector(`[data-hatch="${universeEgg.id}"]`);
    add('a universe egg card names the species it hatches',
      universeCard.textContent.includes('Starflare') && universeCard.textContent.includes('Mythic'),
      universeCard.textContent.replace(/\s+/g, ' ').trim().slice(0, 90));
    add('a universe egg card says the hatchling wears the family look',
      /Hatches Starflare · Mythic · Star Nebula look/.test(universeCard.textContent),
      (universeCard.querySelector('.ec-universe') || {}).textContent);

    universeCard.click();
    await waitFor(() => document.querySelector('.modal [data-universe-note]'), 'universe hatch note');
    const universeNote = document.querySelector('.modal [data-universe-note]').textContent.replace(/\s+/g, ' ').trim();
    add('the hatch sheet says the name and rarity stay but the family look is worn',
      /Starflare/.test(universeNote) && /Mythic/.test(universeNote)
      && /keeps that name and rarity/.test(universeNote) && /Star Nebula kit/.test(universeNote),
      universeNote.slice(0, 130));
    closeAllOverlays();
  } catch (err) {
    add('the batch hatch test ran to completion', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.every((check) => check.ok), checks };
}
