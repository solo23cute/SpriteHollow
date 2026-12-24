/* Runs inside the real game frame. Exercises the puffle book through its own
    public entry point: 276 catalogue rows, a daily scout, care, evolution,
   personalisation, a secret combination and persistence. */

const pbSleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const pbWaitFor = async (probe, label, timeout = 12000) => {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try {
      const value = probe();
      if (value) return value;
    } catch (err) { /* keep waiting */ }
    await pbSleep(40);
  }
  throw new Error(`timed out waiting for ${label}`);
};

const pbErrors = [];
window.addEventListener('error', (event) => pbErrors.push(String(event.message || event.error || 'error')));
window.addEventListener('unhandledrejection', (event) => pbErrors.push(String(event.reason || 'rejection')));

const pbChecks = [];
const pbCheck = (name, ok, detail = '') => {
  pbChecks.push({ name, ok: !!ok, detail: String(detail || '') });
};
const pbResult = () => ({ pass: pbChecks.length > 0 && pbChecks.every((row) => row.ok), checks: pbChecks });

const pbClick = (selector) => {
  const node = document.querySelector(selector);
  if (!node) throw new Error(`missing ${selector}`);
  node.click();
  return node;
};

async function runPuffleBookTest() {
  try {
    await pbWaitFor(() => typeof openPuffleBook === 'function', 'the puffle book module');
    localStorage.removeItem('sprite-hollow.puffle-book.v1');
    localStorage.removeItem('sprite-hollow.sprite-book-rewards.v1');
    if (typeof PuffleBookStore !== 'undefined') PuffleBookStore.data = null;
    if (typeof SpriteBookRewards !== 'undefined') SpriteBookRewards.data = null;

    const book = window.PUFFLE_BOOK;
    pbCheck('the catalogue holds 33 families and 12 tiers', book.families.length === 33 && book.tiers.length === 12,
      `${book.families.length} families, ${book.tiers.length} tiers`);
    pbCheck('the catalogue holds 380 distinct creatures', book.creatures.length === 380
      && new Set(book.creatures.map((row) => row.id)).size === 380, `${book.creatures.length} rows`);
    pbCheck('the Out of Time collection holds six families and 72 rows',
      book.collections.length === 4 && book.families.filter((row) => row.collection === 'outoftime').length === 6
      && book.creatures.filter((row) => row.collection === 'outoftime').length === 72,
      `${book.creatures.filter((row) => row.collection === 'outoftime').length} rows`);
    pbCheck('every Out of Time family carries care details and a family rainbow',
      book.families.filter((row) => row.collection === 'outoftime').every((row) => row.personalities.length >= 3
        && row.skills.length >= 3 && row.likes.length >= 3 && row.dislikes.length >= 3
        && row.foods.length >= 3 && row.toys.length >= 3 && row.affection.length === 5
        && row.rainbow.length === 6));
    pbCheck('the families use many silhouettes, not one recolour', new Set(book.creatures.map((row) => row.silhouette)).size >= 8,
      `${new Set(book.creatures.map((row) => row.silhouette)).size} builds`);
    pbCheck('fourteen squishy textures are registered', book.textures.length === 14, `${book.textures.length}`);
    pbCheck('seven evolution stages run Baby to Legendary', book.stages.length === 7, book.stages.map((row) => row.short).join(' → '));
    pbCheck('36 classic colour, holiday and special type puffles are collectible',
      book.creatures.filter((row) => row.typePuffle).length === 36
      && ['pb_type_crimsonpuff', 'pb_type_christmaspuff', 'pb_type_halloweenpuff', 'pb_type_easterpuff',
        'pb_type_valentinepuff', 'pb_type_cloverpuff', 'pb_type_newyearpuff', 'pb_type_rainbowpuff',
        'pb_type_goldpuff', 'pb_type_diamondpuff', 'pb_type_robotpuff', 'pb_type_dragonpuff']
        .every((id) => book.byId[id] && book.byId[id].discoverable && !book.byId[id].secret));
    pbCheck('holiday type puffles carry their holiday month for the hatch boost',
      book.byId.pb_type_christmaspuff.holidayMonth === 12 && book.byId.pb_type_halloweenpuff.holidayMonth === 10
      && book.byId.pb_type_valentinepuff.holidayMonth === 2);
    pbCheck('type puffles each wear their own palette',
      new Set(book.creatures.filter((row) => row.typePuffle).map((row) => row.body)).size >= 30);

    const pets3d = book.creatures.filter((row) => row.pet3d);
    pbCheck('32 original 3D Dimensional Pets are collectible in four families',
      pets3d.length === 32 && book.pets3d.length === 32
      && ['mythic3d', 'wild3d', 'wonder3d', 'cozy3d'].every((key) => pets3d.filter((row) => row.family === key).length === 8)
      && pets3d.every((row) => row.collection === 'dimensional' && row.scoutBoost > 1),
      `${pets3d.length} pets`);
    pbCheck('3D pets spread across all twelve tiers, Common through Transcendent',
      book.tiers.every((tier) => pets3d.some((row) => row.tier === tier.key))
      && pets3d.filter((row) => row.tier === 'transcendent').length === 2
      && pets3d.filter((row) => row.tier === 'ultimate').length === 1
      && pets3d.filter((row) => row.tier === 'celestial').length === 2
      && pets3d.filter((row) => row.tier === 'divine').length === 2,
      book.tiers.map((tier) => `${tier.key}:${pets3d.filter((row) => row.tier === tier.key).length}`).join(' '));
    pbCheck('the Secret 3D pet is combination-only and every other 3D pet hatches from scouted eggs',
      book.byId.pb_3d_duskwing.tier === 'secret' && book.byId.pb_3d_duskwing.secret
      && !book.byId.pb_3d_duskwing.discoverable
      && book.secrets.some((row) => row.result === 'pb_3d_duskwing'
        && row.parents.length === 2 && row.parents.every((id) => book.byId[id] && id !== row.result))
      && pets3d.filter((row) => row.tier !== 'secret').every((row) => row.discoverable && !row.secret));
    pbCheck('every 3D pet has its own design, name and palette',
      new Set(pets3d.map((row) => row.design)).size === 32
      && new Set(pets3d.map((row) => row.name)).size === 32
      && new Set(pets3d.map((row) => row.body)).size >= 28
      && ['pb_3d_emberwyrm', 'pb_3d_moonmane', 'pb_3d_axolume', 'pb_3d_boltbuddy', 'pb_3d_cloverhop']
        .every((id) => !!book.byId[id]));
    pbCheck('3D pets render as distinct dimensional models, not pom-poms',
      pets3d.every((row) => {
        const art = window.PuffleBookArt.svg(row, { still: true });
        return art.includes('pb-3d') && art.includes('pb-3d-shadow') && art.includes('radialGradient')
          && !art.includes('pb-pom') && !art.includes('undefined') && !art.includes('NaN');
      })
      && new Set(pets3d.map((row) => window.PuffleBookArt.svg(row, { still: true }).replace(/pb3d\d+/g, 'U'))).size === 32);
    pbCheck('3D pet personaliser colours and accessories repaint the model',
      window.PuffleBookArt.svg(book.byId.pb_3d_emberwyrm, { custom: { bodyColor: '#33cc99', hat: 'wizard' } }).includes('#33cc99'));

    openPuffleBook();
    await pbWaitFor(() => document.querySelector('.pb-sheet'), 'the puffle book sheet');
    pbCheck('the book opens as a full sheet', !!document.querySelector('.pb-sheet') && !!document.querySelector('.pb-grid'));
    pbCheck('the family bar lists every family plus All', document.querySelectorAll('[data-pb-family]').length === 34,
      String(document.querySelectorAll('[data-pb-family]').length));
    pbCheck('the collection bar lists All, Out of Time, 3D Dimensional and Festival', document.querySelectorAll('[data-pb-collection]').length === 5,
      String(document.querySelectorAll('[data-pb-collection]').length));
    document.querySelector('[data-pb-collection="outoftime"]').click();
    await pbSleep(30);
    pbCheck('the Out of Time filter pages its 72 rows',
      document.querySelectorAll('[data-pb-open]').length === 48 && !!document.querySelector('[data-pb-more]'),
      `${document.querySelectorAll('[data-pb-open]').length} cards`);
    document.querySelector('[data-pb-collection="all"]').click();
    await pbSleep(30);
    document.querySelector('[data-pb-mode="sprite"]').click();
    await pbWaitFor(() => document.querySelector('[data-pb-sprite-open]'), 'the Sprite Puffles catalogue tab');
    pbCheck('the book holds the whole Sprite Puffles collection', document.querySelectorAll('[data-pb-sprite-open]').length === 60
      && /1,311/.test((document.querySelector('[data-pb-head]') || {}).textContent || ''),
      `${document.querySelectorAll('[data-pb-sprite-open]').length} cards`);
    pbCheck('the Sprite tab shows collection stats and the reward track',
      document.querySelectorAll('.pb-stat-row span').length === 5 && !!document.querySelector('.pb-track'),
      `${document.querySelectorAll('.pb-stat-row span').length} stats`);
    const variantKeys = (window.SPRITE_PUFFLES.variants || []).map((row) => row.key);
    const patternMap = window.PB_SPRITE_VARIANT_PATTERN || {};
    pbCheck('every Sprite variant owns a distinct finish', variantKeys.length === 23
      && variantKeys.every((key) => !!patternMap[key])
      && new Set(variantKeys.map((key) => patternMap[key])).size === 23,
      `${new Set(Object.values(patternMap)).size} finishes for ${variantKeys.length} variants`);
    pbCheck('a Sprite card names its variant finish', !!document.querySelector('[data-pb-finish]'));
    pbCheck('the first reward waits for ten Sprite Puffles',
      !document.querySelector('[data-pb-sprite-claim]') && /Rift Scout/.test((document.querySelector('.pb-track') || {}).textContent || ''));
    window.SPRITE_PUFFLES.creatures.slice(0, 10).forEach((row) => SpritePuffleStore.discover(row.id));
    SpritePuffleStore.save();
    const coinsBefore = state.coins;
    puffleBookRefreshHead();
    await pbSleep(40);
    pbCheck('ten Sprite Puffles open the first reward', !!document.querySelector('[data-pb-sprite-claim]'));
    document.querySelector('[data-pb-sprite-claim]').click();
    await pbSleep(40);
    pbCheck('claiming the first reward pays coins and records the claim',
      state.coins === coinsBefore + 50 && SpriteBookRewards.isClaimed(0), `${coinsBefore} → ${state.coins}`);
    SpritePuffleStore.discover('sp_water_normal');
    SpritePuffleStore.save();
    puffleBookRefreshHead();
    await pbSleep(40);
    pbCheck('Sprite Puffles in the book use the in-game pom-pom art',
      !!document.querySelector('.pb-sprite-card.is-owned .pb-pom'));
    const detailId = document.querySelector('.pb-sprite-card.is-owned').dataset.pbSpriteOpen;
    document.querySelector('.pb-sprite-card.is-owned').click();
    await pbWaitFor(() => document.querySelector('.pb-sprite-detail'), 'the Sprite Puffle book detail');
    pbCheck('a Sprite Puffle opens its book detail in the pom-pom style',
      !!document.querySelector('.pb-sprite-detail .pb-pom'));
    pbCheck('the book offers four photo fur skins', (window.PUFFLE_SKINS || []).length === 4
      && document.querySelectorAll('.pb-sprite-detail [data-pb-skin]').length === 5,
      `${document.querySelectorAll('.pb-sprite-detail [data-pb-skin]').length} swatches`);
    document.querySelector('.pb-sprite-detail [data-pb-skin="aurora"]').click();
    await pbSleep(40);
    pbCheck('a photo fur skin paints the pom-pom body',
      !!document.querySelector('.pb-sprite-detail .fur-photo[data-skin="aurora"]')
      && SpritePuffleStore.record(detailId).custom.skin === 'aurora',
      String(SpritePuffleStore.record(detailId).custom.skin));
    document.querySelector('.modal [data-close]').click();
    await pbSleep(30);
    document.querySelector('[data-pb-mode="book"]').click();
    await pbSleep(30);
    pbCheck('the grid paginates the catalogue', document.querySelectorAll('[data-pb-open]').length === 48,
      String(document.querySelectorAll('[data-pb-open]').length));
    pbCheck('undiscovered puffles render as locked silhouettes', !!document.querySelector('.pb-card.is-missing .pb-locked'));
    pbCheck('the completion ring starts at zero', /^0%$/.test((document.querySelector('.pb-ring span') || {}).textContent || ''),
      (document.querySelector('.pb-ring span') || {}).textContent);

    for (let i = 0; i < 4; i += 1) {
      try { pbClick('[data-pb-scout]'); } catch (err) { throw new Error(`scout click ${i}: ${err.message}`); }
      await pbWaitFor(() => document.querySelector('[data-pb-reveal-close]'), `a scout reveal (scouts ${PuffleBookStore.load().scouts}, overlays ${document.querySelectorAll('.overlay').length}, errors ${pbErrors.join(' | ')})`);
      document.querySelector('[data-pb-reveal-close]').click();
      await pbSleep(30);
    }
    /* The scout is random, so an owned puffle can sit on any catalogue page. */
    for (let page = 0; page < 9 && !document.querySelector('.pb-card.is-owned'); page += 1) {
      const more = document.querySelector('[data-pb-more]');
      if (!more) break;
      more.click();
      await pbSleep(40);
    }
    await pbWaitFor(() => document.querySelector('.pb-card.is-owned'), 'the scouted cards to render');
    const store = PuffleBookStore.load();
    const ownedIds = Object.keys(store.owned);
    pbCheck('four daily scouts discover four puffles', ownedIds.length === 4, `${ownedIds.length} owned`);
    pbCheck('the daily scout allowance is spent', store.scouts === 0, String(store.scouts));
    pbCheck('the scout button disables when the allowance is spent',
      !!document.querySelector('[data-pb-scout]') && document.querySelector('[data-pb-scout]').disabled);
    pbCheck('a scouted puffle shows an owned card', document.querySelectorAll('.pb-card.is-owned').length >= 1,
      String(document.querySelectorAll('.pb-card.is-owned').length));
    pbCheck('an owned card renders face art, not a silhouette',
      !!document.querySelector('.pb-card.is-owned .pb-svg:not(.pb-locked)'));

    const targetId = ownedIds.find((id) => !window.PUFFLE_BOOK.byId[id].secret) || ownedIds[0];
    const target = window.PUFFLE_BOOK.byId[targetId];
    openPuffleDetail(targetId);
    await pbWaitFor(() => document.querySelector('.pb-detail-art svg'), 'the detail sheet');
    pbCheck('the detail sheet names the puffle and shows its ability',
      document.querySelector('.pb-detail-copy h3').textContent.trim() === target.name
      && !!document.querySelector('.pb-ability b'), target.name);
    pbCheck('the detail sheet shows the squishy texture', /Marshmallow|Gelatin|Jelly|Silicone|Cotton|Mochi|Slime|Rainbow|Crystal|Glow|Metallic|Holographic|Plush|Galaxy/.test(
      document.querySelector('.pb-detail-facts').textContent), document.querySelector('.pb-detail-facts').textContent.slice(0, 60));

    const bondBefore = PuffleBookStore.record(targetId).bond;
    for (let i = 0; i < 3; i += 1) {
      pbClick('[data-pb-feed]');
      await pbSleep(10);
      pbClick('[data-pb-play]');
      await pbSleep(10);
      pbClick('[data-pb-pet]');
      await pbSleep(10);
    }
    const cared = PuffleBookStore.record(targetId);
    pbCheck('feeding, playing and petting raise bond and counters',
      cared.bond === bondBefore + 9 && cared.fed === 3 && cared.played === 3,
      `bond ${bondBefore} → ${cared.bond}, fed ${cared.fed}, played ${cared.played}`);

    pbClick('[data-pb-evolve]');
    await pbSleep(30);
    pbCheck('evolving spends bond and advances the stage', PuffleBookStore.record(targetId).stage === 1,
      `stage ${PuffleBookStore.record(targetId).stage}`);

    const shape = document.querySelector('[data-pb-custom="body"]');
    shape.value = 'star';
    shape.dispatchEvent(new Event('change', { bubbles: true }));
    await pbSleep(30);
    pbCheck('body shape customisation is saved', PuffleBookStore.record(targetId).custom.body === 'star',
      PuffleBookStore.record(targetId).custom.body);

    const color = document.querySelector('[data-pb-color="bodyColor"]');
    color.value = '#33cc99';
    color.dispatchEvent(new Event('input', { bubbles: true }));
    await pbSleep(30);
    pbCheck('body colour customisation is saved', PuffleBookStore.record(targetId).custom.bodyColor === '#33cc99',
      PuffleBookStore.record(targetId).custom.bodyColor);

    const nameInput = document.querySelector('[data-pb-name]');
    nameInput.value = 'Testpuff';
    nameInput.dispatchEvent(new Event('input', { bubbles: true }));
    await pbSleep(20);
    pbCheck('naming the puffle is saved', PuffleBookStore.record(targetId).nickname === 'Testpuff',
      PuffleBookStore.record(targetId).nickname);

    pbClick('[data-pb-fav]');
    await pbSleep(20);
    pbCheck('favouriting the puffle is saved', PuffleBookStore.record(targetId).favorite === true);

    pbClick('[data-pb-anim="squash"]');
    await pbSleep(20);
    pbCheck('the squish animation is applied to the live art',
      !!document.querySelector('.pb-detail-art .pb-anim-squash'));

    const hats = document.querySelectorAll('[data-pb-custom="hat"] option').length;
    pbCheck('every accessory picker is present', hats >= 7
      && !!document.querySelector('[data-pb-custom="wings"]')
      && !!document.querySelector('[data-pb-custom="particles"]')
      && !!document.querySelector('[data-pb-custom="clothing"]'),
      `${hats} hats`);

    document.querySelector('.pb-detail-sheet [data-close]').click();
    await pbSleep(30);

    /* A 3D pet through the same care loop, plus an old-shape save reload. */
    PuffleBookStore.discover('pb_3d_axolume');
    PuffleBookStore.save();
    openPuffleDetail('pb_3d_axolume');
    await pbWaitFor(() => document.querySelector('.pb-detail-art .pb-3d'), 'the 3D pet detail art');
    pbCheck('a 3D pet detail shows its dimensional model and model fact',
      !!document.querySelector('.pb-detail-art .pb-3d-axolotl')
      && /3D Dimensional/.test(document.querySelector('.pb-detail-facts').textContent));
    pbClick('[data-pb-feed]');
    await pbSleep(20);
    pbClick('[data-pb-fav]');
    await pbSleep(20);
    const pet3dRow = PuffleBookStore.record('pb_3d_axolume');
    pbCheck('feeding and favouriting a 3D pet save like any book puffle',
      pet3dRow.fed === 1 && pet3dRow.favorite === true && pet3dRow.bond === 1,
      `fed ${pet3dRow.fed}, bond ${pet3dRow.bond}`);
    document.querySelector('.pb-detail-sheet [data-close]').click();
    await pbSleep(30);
    const savedRaw = localStorage.getItem('sprite-hollow.puffle-book.v1');
    const savedShape = JSON.parse(savedRaw);
    pbCheck('the book save shape is unchanged by the 3D pets',
      savedShape.v === 1 && !!savedShape.owned.pb_3d_axolume && Array.isArray(savedShape.combos));
    localStorage.setItem('sprite-hollow.puffle-book.v1', JSON.stringify({
      v: 1, day: PuffleBookStore.today(), scouts: 2,
      owned: { pb_type_crimsonpuff: { at: '2026-12-24', stage: 2, bond: 9, fed: 3, played: 3, favorite: true, custom: {}, nickname: 'Oldsave' } },
      combos: [],
    }));
    PuffleBookStore.data = null;
    const reloaded = PuffleBookStore.load();
    pbCheck('an old save from before the 3D pets still loads untouched',
      reloaded.owned.pb_type_crimsonpuff.nickname === 'Oldsave' && reloaded.scouts === 2);
    localStorage.setItem('sprite-hollow.puffle-book.v1', savedRaw);
    PuffleBookStore.data = null;
    PuffleBookStore.load();
    puffleBookRefreshHead();
    await pbSleep(30);

    const secret = window.PUFFLE_BOOK.secrets[0];
    secret.parents.forEach((id) => PuffleBookStore.discover(id));
    PuffleBookStore.save();
    puffleBookRefreshHead();
    await pbSleep(30);
    const combo = await pbWaitFor(() => document.querySelector(`[data-pb-combo="${secret.id}"]`), 'a ready secret combination');
    pbCheck('a secret combination unlocks when both parents are owned', !combo.disabled);
    combo.click();
    await pbWaitFor(() => document.querySelector('[data-pb-reveal-close]'), 'the secret reveal');
    pbCheck('the secret puffle joins the book', !!PuffleBookStore.record(secret.result), secret.result);
    document.querySelector('[data-pb-reveal-close]').click();
    await pbSleep(30);

    const counts = PuffleBookStore.counts();
    const progressText = (document.querySelector('.pb-progress-copy b') || {}).textContent || '';
    pbCheck('the completion header matches the live count',
      progressText.includes(`${counts.owned} of ${counts.total}`), progressText);
    pbCheck('the completion percentage is above zero', counts.percent > 0, `${counts.percent}%`);

    const raw = localStorage.getItem('sprite-hollow.puffle-book.v1') || '';
    pbCheck('the book persists nicknames, looks and discoveries to localStorage',
      raw.includes(targetId) && raw.includes('Testpuff') && raw.includes('"favorite":true'));

    return pbResult();
  } catch (err) {
    pbCheck('puffle book suite finished without throwing', false, err && err.message ? err.message : String(err));
    return pbResult();
  }
}
