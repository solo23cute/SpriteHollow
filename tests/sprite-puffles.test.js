/* Runs inside the real game frame. Loads Sprite Puffles through the same lazy
   loader the Collection button uses, then exercises the 1,311-row catalogue,
   families, textures, customisation, rifts, evolution, secret combos and
   persistence. */

const spSleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const spWaitFor = async (probe, label, timeout = 20000) => {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try {
      const value = probe();
      if (value) return value;
    } catch (err) { /* keep waiting */ }
    await spSleep(50);
  }
  throw new Error(`timed out waiting for ${label}`);
};

const spErrors = [];
window.addEventListener('error', (event) => spErrors.push(String(event.message || event.error || 'error')));
window.addEventListener('unhandledrejection', (event) => spErrors.push(String(event.reason || 'rejection')));

const spChecks = [];
const spCheck = (name, ok, detail = '') => {
  spChecks.push({ name, ok: !!ok, detail: String(detail || '') });
};
const spResult = () => ({ pass: spChecks.length > 0 && spChecks.every((row) => row.ok), checks: spChecks });

const spClick = (selector, root = document) => {
  const node = root.querySelector(selector);
  if (!node) throw new Error(`missing ${selector}`);
  node.click();
  return node;
};

async function runSpritePufflesTest() {
  try {
    await spWaitFor(() => typeof loadSpritePuffles === 'function', 'the Sprite Puffles lazy loader');
    localStorage.removeItem('sprite-hollow.sprite-puffles.v1');
    if (typeof SpritePuffleStore !== 'undefined') SpritePuffleStore.data = null;

    await loadSpritePuffles();
    await spWaitFor(() => window.SPRITE_PUFFLES && typeof openSpritePuffles === 'function', 'the Sprite Puffles modules');
    spCheck('the lazy loader fetched all three modules', document.querySelectorAll('script[data-sprite-puffles]').length === 3,
      `${document.querySelectorAll('script[data-sprite-puffles]').length} scripts`);

    const book = window.SPRITE_PUFFLES;
    spCheck('fifty-seven named species are registered', book.species.length === 57, `${book.species.length} species`);
    spCheck('twenty-three variants are registered', book.variants.length === 23, `${book.variants.length} variants`);
    spCheck('twelve rarities and seven stages are registered', book.rarities.length === 12 && book.stages.length === 7,
      `${book.rarities.length} rarities, ${book.stages.length} stages`);
    spCheck('the requested rarity ladder is present',
      book.rarities.map((row) => row.name).join('|') === 'Common|Uncommon|Rare|Super Rare|Epic|Legendary|Mythical|Celestial|Divine|Secret|Ultimate|Transcendent');
    spCheck('seven named evolution stages are present',
      book.stages.map((row) => row.short).join('|') === 'Baby|Little|Teen|Adult|Mega|Ultra|Legendary');
    spCheck('twenty-six families each own at least one species',
      book.families.length === 26 && book.families.every((family) => book.creatures.some((row) => row.family === family.key)),
      `${book.families.length} families`);
    spCheck('fourteen squishy textures are registered',
      book.textures.length === 14 && new Set(book.creatures.map((row) => row.texture)).size === 14,
      `${book.textures.length} textures`);
    spCheck('twenty-one customisation groups are available',
      book.customize.length === 21 && book.customize.every((group) => group.options.length >= 4),
      `${book.customize.length} groups`);
    spCheck('fourteen kingdoms plus seven realms are registered', book.kingdoms.length === 21,
      `${book.kingdoms.filter((row) => row.group === 'kingdom').length} kingdoms, ${book.kingdoms.filter((row) => row.group === 'realm').length} realms`);
    spCheck('the catalogue holds 1,311 distinct rows', book.creatures.length === 1311
      && new Set(book.creatures.map((row) => row.id)).size === 1311, `${book.creatures.length} rows`);
    spCheck('every species offers all twenty-three variants', book.species.every((row) => book.creatures.filter((c) => c.species === row.key).length === 23));
    spCheck('the Out of Time collection holds six families and 345 rows',
      book.collections.length === 2
      && new Set(book.species.filter((row) => row.collection === 'outoftime').map((row) => row.family)).size === 6
      && book.creatures.filter((row) => row.collection === 'outoftime').length === 345,
      `${book.creatures.filter((row) => row.collection === 'outoftime').length} rows`);
    spCheck('every Out of Time species carries care details and a family rainbow',
      book.species.filter((row) => row.collection === 'outoftime').every((row) => row.personalities.length >= 3
        && row.skills.length >= 3 && row.likes.length >= 3 && row.dislikes.length >= 3
        && row.foods.length >= 3 && row.toys.length >= 3 && row.affection.length === 5
        && row.rainbow.length === 6));
    spCheck('each Out of Time family offers four colourways with their own power',
      ['blackhole', 'swampy', 'butterfly'].every((family) => {
        const rows = book.species.filter((row) => row.family === family);
        return rows.length === 4 && new Set(rows.map((row) => row.body)).size === 4
          && new Set(rows.map((row) => row.ability.name)).size === 4;
      }));
    spCheck('the rainbow families each bring a new build and their own power',
      ['nebula', 'lotus', 'glowmoth'].every((family) => {
        const rows = book.species.filter((row) => row.family === family);
        return rows.length === 1 && rows[0].collection === 'outoftime'
          && ['nebula', 'bloom', 'moth'].includes(rows[0].build) && !!rows[0].ability.name;
      }));
    spCheck('species use many silhouettes and unique trait sets',
      new Set(book.species.map((row) => row.build)).size >= 14
      && new Set(book.species.map((row) => row.traits.join('|'))).size === 57,
      `${new Set(book.species.map((row) => row.build)).size} builds, ${new Set(book.species.map((row) => row.traits.join('|'))).size} trait sets`);
    const artSamples = book.species.slice(0, 18).map((species) =>
      book.creatures.find((row) => row.species === species.key)).filter(Boolean)
      .map((creature) => SpritePufflesArt.svg(creature, { still: true }));
    const coatMotifs = new Set(artSamples.map((markup) =>
      (markup.match(/sp-coat-([a-z]+)/) || [])[1]).filter(Boolean));
    spCheck('Sprite Puffles render with the new soft plush fur fringe',
      artSamples.length >= 12 && artSamples.every((markup) => /class="sp-fur-rim"/.test(markup)),
      `${artSamples.filter((markup) => /class="sp-fur-rim"/.test(markup)).length}/${artSamples.length} samples`);
    spCheck('different species receive distinct stable coat markings',
      coatMotifs.size >= 4, `${coatMotifs.size} coat motifs`);
    spCheck('variant rates rise to the Nexus floor', book.byId.sp_water_normal.rarityIndex === 1
      && book.byId.sp_water_nexus.rarityIndex === 11,
      `${book.byId.sp_water_normal.rarity} → ${book.byId.sp_water_nexus.rarity}`);
    spCheck('the named abilities from the brief are present', [
      'Healing Waters', 'Bubble shields', 'Treasure Sensing', 'Flame Burst', 'Flight Boosts',
      'Happiness Aura', 'Invisibility', 'Life Steal', 'Leadership Buffs', 'Random Magic',
      'Chaos Powers', 'Rift Creation', 'Mythic Loot Finding', 'Lightning Speed',
      'Swim Mastery', 'Luck Bonuses', 'Massive Stat Scaling', 'Soul Collection',
      'Ancient Guardian Powers',
    ].every((name) => book.creatures.some((row) => row.ability.name.toLowerCase() === name.toLowerCase()
      || row.ability.desc.toLowerCase().includes(name.toLowerCase()))));
    spCheck('twelve collection tracks and seven rewards are defined', book.tracks.length === 12 && book.rewards.length === 7,
      `${book.tracks.length} tracks, ${book.rewards.length} rewards`);

    openSpritePuffles();
    await spWaitFor(() => document.querySelector('.sp-sheet'), 'the Sprite Puffles sheet');
    spCheck('the collection opens as a full sheet', !!document.querySelector('.sp-sheet') && !!document.querySelector('.sp-grid'));
    spCheck('the grid paginates sixty rows', document.querySelectorAll('[data-sp-open]').length === 60,
      String(document.querySelectorAll('[data-sp-open]').length));
    spCheck('undiscovered rows render locked silhouettes', !!document.querySelector('.sp-card.is-missing .sp-locked'));
    spCheck('the group bar offers all six slices', document.querySelectorAll('[data-sp-group]').length === 6,
      String(document.querySelectorAll('[data-sp-group]').length));
    spCheck('the family bar lists all twenty-six families plus All', document.querySelectorAll('[data-sp-family]').length === 27,
      String(document.querySelectorAll('[data-sp-family]').length));
    spCheck('the collection bar lists All and Out of Time', document.querySelectorAll('[data-sp-collection]').length === 3,
      String(document.querySelectorAll('[data-sp-collection]').length));
    document.querySelector('[data-sp-collection="outoftime"]').click();
    await spSleep(30);
    spCheck('the Out of Time filter narrows the grid to its 345 rows',
      /345 match/.test((document.querySelector('[data-sp-body]') || {}).textContent || ''),
      ((document.querySelector('[data-sp-body]') || {}).textContent || '').slice(0, 90));
    document.querySelector('[data-sp-collection="all"]').click();
    await spSleep(30);
    spCheck('the kingdom strip lists every kingdom and realm plus All', document.querySelectorAll('[data-sp-kingdom]').length === 22,
      String(document.querySelectorAll('[data-sp-kingdom]').length));
    spCheck('all twelve tracks and seven rewards are drawn', document.querySelectorAll('.sp-track').length === 12
      && document.querySelectorAll('.sp-reward').length === 7,
      `${document.querySelectorAll('.sp-track').length} tracks, ${document.querySelectorAll('.sp-reward').length} rewards`);
    spCheck('the completion ring starts at zero', (document.querySelector('.sp-ring span') || {}).textContent === '0%',
      (document.querySelector('.sp-ring span') || {}).textContent);

    for (let i = 0; i < 3; i += 1) {
      spClick('[data-sp-rift]');
      await spWaitFor(() => document.querySelector('[data-sp-reveal-close]'), `a rift reveal (${i}; errors ${spErrors.join(' | ')})`);
      spClick('[data-sp-reveal-close]');
      await spSleep(40);
    }
    const store = SpritePuffleStore.load();
    const ownedIds = Object.keys(store.owned);
    spCheck('three daily rifts discover three Sprite Puffles', ownedIds.length === 3, `${ownedIds.length} owned`);
    spCheck('the daily rift allowance is spent', store.rifts === 0, String(store.rifts));
    spCheck('the rift button disables when the allowance is spent',
      !!document.querySelector('[data-sp-rift]') && document.querySelector('[data-sp-rift]').disabled);

    spClick('[data-sp-group="chapter"]');
    await spSleep(50);
    spCheck('the Chapter 8 filter shows ten species of rows',
      /230 matches/.test((document.querySelector('.sp-section-head > span') || {}).textContent || ''),
      (document.querySelector('.sp-section-head > span') || {}).textContent);
    spClick('[data-sp-group="all"]');
    await spSleep(50);

    spClick('[data-sp-family="squishy"]');
    await spSleep(50);
    spCheck('the squishy family filter shows its twenty-three rows',
      /23 matches/.test((document.querySelector('.sp-section-head > span') || {}).textContent || ''),
      (document.querySelector('.sp-section-head > span') || {}).textContent);
    spClick('[data-sp-family="all"]');
    await spSleep(50);

    const search = document.querySelector('[data-sp-search]');
    search.value = 'Ironmouse';
    search.dispatchEvent(new Event('input', { bubbles: true }));
    await spSleep(50);
    spCheck('search narrows to one species across its variants',
      /23 matches/.test((document.querySelector('.sp-section-head > span') || {}).textContent || ''),
      (document.querySelector('.sp-section-head > span') || {}).textContent);
    search.value = '';
    search.dispatchEvent(new Event('input', { bubbles: true }));
    await spSleep(50);

    const targetId = ownedIds[0];
    const target = book.byId[targetId];
    openSpritePufflesDetail(targetId);
    await spWaitFor(() => document.querySelector('.sp-detail-sheet .sp-hero-art svg'), 'the Sprite Puffle detail sheet');
    spCheck('the detail sheet names the puffle and shows its ability',
      document.querySelector('.sp-detail-title h2').textContent.trim() === target.fullName
      && !!document.querySelector('.sp-ability b'), target.fullName);
    spCheck('the variant rail lists all twenty-three variants',
      document.querySelectorAll('[data-sp-variant-pick]').length === 23,
      String(document.querySelectorAll('[data-sp-variant-pick]').length));
    spCheck('the seven-stage evolution line is drawn', document.querySelectorAll('.sp-evo').length === 7,
      String(document.querySelectorAll('.sp-evo').length));

    const bondBefore = SpritePuffleStore.record(targetId).bond;
    const xpBefore = SpritePuffleStore.record(targetId).xp;
    for (let i = 0; i < 2; i += 1) {
      spClick('[data-sp-care="feed"]'); await spSleep(10);
      spClick('[data-sp-care="play"]'); await spSleep(10);
      spClick('[data-sp-care="pet"]'); await spSleep(10);
    }
    const cared = SpritePuffleStore.record(targetId);
    spCheck('feeding, playing and petting raise bond and mastery xp',
      cared.bond === bondBefore + 12 && cared.xp === xpBefore + 46,
      `bond ${bondBefore} → ${cared.bond}, xp ${xpBefore} → ${cared.xp}`);
    spCheck('care levels mastery to two', window.spMasteryOf(cared).level >= 2,
      `level ${window.spMasteryOf(cared).level}`);

    spClick('[data-sp-evolve]');
    await spSleep(40);
    spCheck('evolving advances the stage', SpritePuffleStore.record(targetId).stage === 1,
      `stage ${SpritePuffleStore.record(targetId).stage}`);
    spCheck('the final stage has no next evolution', window.spStageOf({ stage: 6 }).next === null);

    const colorSelect = document.querySelector('[data-sp-custom="color"]');
    colorSelect.value = 'mint';
    colorSelect.dispatchEvent(new Event('change', { bubbles: true }));
    await spSleep(30);
    spCheck('custom colours save and repaint', SpritePuffleStore.record(targetId).custom.color === 'mint',
      SpritePuffleStore.record(targetId).custom.color);
    const textureSelect = document.querySelector('[data-sp-custom="texture"]');
    textureSelect.value = 'mochi';
    textureSelect.dispatchEvent(new Event('change', { bubbles: true }));
    await spSleep(30);
    spCheck('a squishy texture is applied to the live sprite',
      SpritePuffleStore.record(targetId).custom.texture === 'mochi'
      && !!document.querySelector('.sp-hero-art .sp-texture-mochi'),
      SpritePuffleStore.record(targetId).custom.texture);
    const hatSelect = document.querySelector('[data-sp-custom="hats"]');
    hatSelect.value = 'wizard';
    hatSelect.dispatchEvent(new Event('change', { bubbles: true }));
    await spSleep(30);
    spCheck('accessories layer onto the species art', /wizard/.test(document.querySelector('[data-sp-detail]').innerHTML)
      && SpritePuffleStore.record(targetId).custom.hats === 'wizard');
    spClick('[data-sp-custom-reset]');
    await spSleep(30);
    spCheck('reset look clears every customisation', Object.keys(SpritePuffleStore.record(targetId).custom).length === 0,
      JSON.stringify(SpritePuffleStore.record(targetId).custom));

    spClick('[data-sp-fav]');
    spCheck('favouriting is saved', SpritePuffleStore.record(targetId).favorite === true);
    spClick('[data-sp-home]');
    spCheck('sending a puffle home is saved', SpritePuffleStore.record(targetId).display === true);
    const nameInput = document.querySelector('[data-sp-name]');
    nameInput.value = 'Nexusbuddy';
    nameInput.dispatchEvent(new Event('input', { bubbles: true }));
    await spSleep(20);
    spCheck('naming is saved', SpritePuffleStore.record(targetId).nickname === 'Nexusbuddy',
      SpritePuffleStore.record(targetId).nickname);

    spClick('[data-sp-anim="stretch"]');
    await spSleep(20);
    spCheck('the stretch animation is applied', !!document.querySelector('.sp-hero-art .sp-anim-stretch'));
    spClick('[data-sp-anim="recover"]');
    await spSleep(20);
    spCheck('the bounce-back animation is applied', !!document.querySelector('.sp-hero-art .sp-anim-recover'));
    spClick('[data-sp-view="side"]');
    await spSleep(20);
    spCheck('the side-facing view renders its own sprite', !!document.querySelector('.sp-hero-art .sp-view-side .sp-face-side'));
    spCheck('an individual SVG sprite can be downloaded', !!document.querySelector('[data-sp-download]'));
    spClick('[data-sp-view="front"]');
    await spSleep(20);

    const variantId = book.creatures.find((row) => row.species === target.species && row.id !== targetId).id;
    SpritePuffleStore.discover(variantId);
    SpritePuffleStore.save();
    openSpritePufflesDetail(targetId);
    await spWaitFor(() => document.querySelector(`[data-sp-variant-pick="${variantId}"]`), 'the second variant chip');
    spClick(`[data-sp-variant-pick="${variantId}"]`);
    await spSleep(40);
    spCheck('switching to an owned variant changes the detail',
      (document.querySelector('.sp-detail-title h2') || {}).textContent === book.byId[variantId].fullName,
      (document.querySelector('.sp-detail-title h2') || {}).textContent);

    spCheck('every voice has a playable motif', window.spVoiceMotif('water').length === 3
      && typeof window.spPlayVoice === 'function', window.spVoiceMotif('water').join(' → '));
    const muted = SpritePuffleStore.load().muted;
    SpritePuffleStore.load().muted = true;
    spCheck('a muted collection refuses to play a voice', window.spPlayVoice(book.byId[targetId]) === false);
    SpritePuffleStore.load().muted = muted;
    SpritePuffleStore.save();

    document.querySelector('.sp-detail-sheet [data-close]').click();
    await spSleep(40);
    spCheck('a puffle sent home appears in the home strip', !!document.querySelector('.sp-home-strip')
      && /Nexusbuddy/.test((document.querySelector('.sp-home-strip') || {}).textContent || ''));

    const combo = book.combos.find((row) => !SpritePuffleStore.record(row.targetId));
    combo.species.forEach((key) => SpritePuffleStore.discover(`sp_${key}_normal`));
    SpritePuffleStore.save();
    window.spRefresh();
    await spSleep(40);
    const comboButton = document.querySelector(`[data-sp-combo="${combo.key}"]`);
    spCheck('a secret combination becomes ready when both species are found',
      !!comboButton && !comboButton.disabled, combo.key);
    comboButton.click();
    await spSleep(40);
    spCheck('discovering a secret combination unlocks its hidden finish',
      !!SpritePuffleStore.record(combo.targetId) && SpritePuffleStore.load().combos[combo.key],
      combo.targetId);

    const tracks = SpritePuffleStore.allTracks();
    spCheck('all twelve tracks return progress', tracks.length === 12 && tracks.every((row) => row.total > 0),
      tracks.map((row) => `${row.name} ${row.owned}/${row.total}`).slice(0, 3).join(' · '));
    spCheck('variant and kingdom tracks move with discoveries',
      SpritePuffleStore.trackProgress('variant').owned >= 2 && SpritePuffleStore.trackProgress('kingdom').owned >= 1,
      `variants ${SpritePuffleStore.trackProgress('variant').owned}/23, kingdoms ${SpritePuffleStore.trackProgress('kingdom').owned}/21`);
    spCheck('family and texture tracks expose their totals',
      SpritePuffleStore.trackProgress('family').total === 26
      && SpritePuffleStore.trackProgress('texture').total === 14
      && SpritePuffleStore.trackProgress('family').owned >= 1,
      `families ${SpritePuffleStore.trackProgress('family').owned}/26, textures ${SpritePuffleStore.trackProgress('texture').owned}/14`);
    spCheck('evolution and event tracks expose their totals',
      SpritePuffleStore.trackProgress('evolution').total === 57
      && SpritePuffleStore.trackProgress('event').total === 5
      && SpritePuffleStore.trackProgress('evolution').owned === 0,
      `evolution ${SpritePuffleStore.trackProgress('evolution').owned}/57, event ${SpritePuffleStore.trackProgress('event').owned}/5`);

    const counts = SpritePuffleStore.counts();
    const progressText = (document.querySelector('.sp-progress-copy b') || {}).textContent || '';
    spCheck('the completion header matches the live count',
      progressText.includes(`${counts.owned} of ${counts.total}`), progressText);
    spCheck('the completion percentage is above zero', counts.percent > 0, `${counts.percent}%`);

    const raw = localStorage.getItem('sprite-hollow.sprite-puffles.v1') || '';
    spCheck('discoveries, names, favourites and stages persist to localStorage',
      raw.includes(targetId) && raw.includes('Nexusbuddy') && raw.includes('"favorite":true')
      && raw.includes('"display":true') && raw.includes('"stage":1'));

    return spResult();
  } catch (err) {
    spCheck('Sprite Puffles suite finished without throwing', false, err && err.message ? err.message : String(err));
    return spResult();
  }
}
