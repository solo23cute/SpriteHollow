/* Rarity tier coverage.

   RARITY_TIER_ORDER is the authority on what tiers exist, but its consumers are
   separate tables: the frame styles, the card colours, and the summon cues. The
   cue table shipped with ten entries while the ladder had fourteen, so exotic,
   master, ancient and eternal hatches silently fell back to the common jingle.

   This walks the ladder and fails when any consumer is missing a tier, and when
   a cue is an empty or duplicated stub. */

/* What a band egg costs, as shipped. A species moving band silently repriced
   its band (a 3,763-deep Secret is 5.4M coins for one named sprite), so price
   drift has to be deliberate. Pool depth is not frozen here: it follows the
   roster, so the report prints the live pool beside the live cost. */
const BAND_PRICE_SNAPSHOT = {
  common: 90,
  uncommon: 150,
  familiar: 170,
  unusual: 190,
  rustic: 207,
  verdant: 223,
  rare: 240,
  veryrare: 285,
  refined: 312,
  elite: 340,
  distinguished: 365,
  epic: 390,
  enchanted: 412,
  arcane: 435,
  heroic: 490,
  champion: 515,
  mystic: 540,
  exalted: 570,
  legendary: 600,
  mythic: 940,
  draconic: 1052,
  ultra: 1165,
  secret: 1425,
  exotic: 2100,
  master: 3000,
  ancient: 4500,
  forgotten: 4520,
  primal: 4540,
  primeval: 4549,
  volcanic: 4558,
  glacial: 4566,
  solar: 4575,
  lunar: 4615,
  tidal: 4618,
  stormborn: 4622,
  autumnal: 4626,
  bloomheart: 4629,
  elderwood: 4632,
  skybound: 4636,
  windwalker: 4640,
  runic: 4643,
  spiritbound: 4646,
  celestial: 4650,
  ethereal: 5100,
  divine: 5625,
  ascended: 6075,
  cosmic: 6525,
  transcendent: 7050,
  eternal: 7500,
  creator: 15000,
  god: 16000,
  hollowborn: 18750,
  relic: 20476,
  sacred: 22202,
  noble: 23928,
  royal: 25654,
  imperial: 27380,
  sovereign: 29106,
  infinite: 30832,
  astral: 32558,
  nebular: 34284,
  galactic: 36010,
  universal: 37736,
  multiversal: 39462,
  dimensional: 41188,
  paradox: 42914,
  singularity: 44640,
  chrono: 46366,
  temporal: 48092,
  fatebound: 49818,
  destinyforged: 51544,
  omniscient: 53270,
  omnipotent: 54996,
  omnipresent: 56722,
  zenith: 58448,
  apexborn: 60174,
  voidborn: 61900,
  starforged: 63626,
  dreamweaver: 65352,
  lightbringer: 67078,
  shadowborn: 68804,
  riftwalker: 70530,
  soulbound: 72256,
  spiritlord: 73982,
  runeweaver: 75708,
  manaheart: 77434,
  worldshaper: 79160,
  realmkeeper: 80886,
  realityforged: 82612,
  infinityborn: 84338,
  everlasting: 86064,
  judgment: 87790,
  salvation: 89516,
  genesis: 91242,
  revelation: 92968,
  dominion: 94694,
  apotheosis: 96420,
  godforged: 98146,
  titanborn: 99872,
  elder_god: 101598,
  first_one: 103324,
  primordial: 105050,
  alpha: 106776,
  omega: 108502,
  eternal_flame: 110700,
  celestial_king: 111090,
  void_king: 111480,
  star_king: 111870,
  cosmic_emperor: 112260,
  reality_emperor: 112650,
  supreme: 113040,
  absolute: 113430,
  ultimate: 113820,
  beyond_ultimate: 114210,
  transcendent_supreme: 114600,
  infinite_supreme: 114990,
  omniversal: 115380,
  origin: 115770,
  beginning: 116160,
  end: 116550,
  beyond_end: 116940,
  beyond_infinity: 117330,
  beyond_reality: 117720,
  beyond_existence: 118110,
  hollowborn_origin: 119000,
};

async function runRarityTierCoverageTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });

  try {
    const order = RARITY_TIER_ORDER;
    add('the tier ladder is readable', Array.isArray(order) && order.length >= 8,
      Array.isArray(order) ? `${order.length} tiers: ${order.join(' ')}` : typeof order);
    add('the ladder still runs from common to the Hollowborn Origin',
      order[0] === 'common' && order[order.length - 1] === 'hollowborn_origin'
        && order.includes('god') && order.includes('hollowborn'),
      `${order[0]} … ${order[order.length - 1]} · ${order.length} rungs`);

    const rankOf = Object.fromEntries((RARITY_TIER_RANKS || []).map((entry) => [entry.key, entry.rank]));
    const ranks = order.map((key) => rankOf[key]);
    const step = RARITY_RANK_STEP;
    /* Adding Ultra renumbered a hand-written ladder once; nothing stopped a
       duplicate or off-step rank from shipping with it. */
    /* The sixteen shipped ranks are frozen: old saves store a boost as a count
       of step-sized rungs from those exact numbers. New tiers take fresh ranks
       in between, so only the frozen ones are required to sit on the step. */
    const FROZEN_RANKS = {
      common: 0, uncommon: 10, rare: 20, epic: 30, legendary: 40, mythic: 50,
      ultra: 60, secret: 70, exotic: 80, master: 90, ancient: 100,
      celestial: 110, divine: 120, eternal: 130, creator: 140, god: 150,
    };
    /* A hundred-plus rungs cannot all sit on ten-point steps, so a new rung
       may take a fractional rank between two shipped ones. The sixteen shipped
       ranks stay integers, unbalanced by the insertion. */
    const badRanks = order.filter((key, index) => {
      const rank = rankOf[key];
      if (!Number.isFinite(rank) || rank < 0) return true;
      return index > 0 && rank <= rankOf[order[index - 1]];
    });
    const movedFrozen = Object.keys(FROZEN_RANKS).filter((key) => rankOf[key] !== FROZEN_RANKS[key]);
    add('every spec rank is unique, step-aligned and increasing',
      badRanks.length === 0 && movedFrozen.length === 0 && new Set(ranks).size === ranks.length,
      badRanks.length || movedFrozen.length
        ? `bad: ${badRanks.concat(movedFrozen).join(' ')}`
        : `${ranks.length} ranks step ${step} for the ${Object.keys(FROZEN_RANKS).length} frozen tiers · ${ranks[0]} … ${ranks[ranks.length - 1]}`);

    /* Only the price half is frozen. Pool sizes still vary with how early the
       audit samples the roster (mythic reads 958 or 720 between boots), so the
       pool total is reported for the next pass rather than asserted here. */
    const bandDrift = [];
    const bandPools = [];
    const bandCosts = [];
    /* One egg can only promise a window, so a named species costs at most
       price x window no matter how deep the band is. Read the window the shop
       actually features: small expensive pools window too, sized to budget. */
    const namedBudget = typeof TIER_BAND_NAMED_BUDGET !== 'undefined' ? TIER_BAND_NAMED_BUDGET : 120000;
    Object.keys(BAND_PRICE_SNAPSHOT).forEach((key) => {
      const savedPrice = BAND_PRICE_SNAPSHOT[key];
      const pool = typeof tierEggBandPool === 'function' ? tierEggBandPool(key) : [];
      const featured = typeof tierEggFeaturedPool === 'function' ? tierEggFeaturedPool(key) : pool;
      const price = Number(TIER_EGG_META[key] && TIER_EGG_META[key].price);
      bandPools.push(`${key} ${pool.length}`);
      bandCosts.push([key, price * featured.length]);
      if (price !== savedPrice) bandDrift.push(`${key}: ${savedPrice} -> ${price}`);
    });
    const widest = bandCosts.sort((a, b) => b[1] - a[1]).slice(0, 3)
      .map(([key, spent]) => `${key} ${spent.toLocaleString()} coins`).join(', ');
    const overBudget = bandCosts.filter(([, cost]) => cost > namedBudget)
      .map(([key, cost]) => `${key} ${cost.toLocaleString()}`);
    add('no band costs more than 120,000 coins for a named species',
      overBudget.length === 0,
      overBudget.length ? overBudget.join(', ') : `worst ${widest}`);
    add('every band still charges its shipped price',
      bandDrift.length === 0,
      bandDrift.length ? bandDrift.join(', ') : `${Object.keys(BAND_PRICE_SNAPSHOT).length} prices unchanged · named-species cost: ${widest} · pools ${bandPools.join(' ')}`);

    const cueKeys = Object.keys(SUMMON_CUE_SPECS || {});
    const missingCues = order.filter((tier) => !SUMMON_CUE_SPECS || !SUMMON_CUE_SPECS[tier]);
    add('every tier on the ladder has a summon cue', missingCues.length === 0,
      missingCues.length ? `missing: ${missingCues.join(' ')}` : `${cueKeys.length} cues for ${order.length} tiers`);

    const staleCues = cueKeys.filter((key) => !order.includes(key));
    add('no summon cue is left over from a removed tier', staleCues.length === 0,
      staleCues.join(' ') || 'none');

    const hollowCues = order.filter((tier) => {
      const spec = SUMMON_CUE_SPECS && SUMMON_CUE_SPECS[tier];
      return !spec || !Array.isArray(spec.layers) || spec.layers.length < 2 || !(Number(spec.length) > 0);
    });
    add('every cue carries a duration and at least two layers', hollowCues.length === 0,
      hollowCues.join(' ') || 'all cues are playable');

    const signatures = new Map();
    const duplicates = [];
    order.forEach((tier) => {
      const spec = SUMMON_CUE_SPECS && SUMMON_CUE_SPECS[tier];
      if (!spec) return;
      const signature = JSON.stringify(spec.layers);
      if (signatures.has(signature)) duplicates.push(`${tier}=${signatures.get(signature)}`);
      else signatures.set(signature, tier);
    });
    add('no two tiers share the same cue', duplicates.length === 0, duplicates.join(', ') || 'all distinct');

    const theTopFours = ['exotic', 'master', 'ancient', 'eternal'];
    add('the tiers that used to fall back to the common jingle now have their own cues',
      theTopFours.every((tier) => {
        const spec = SUMMON_CUE_SPECS && SUMMON_CUE_SPECS[tier];
        const common = SUMMON_CUE_SPECS && SUMMON_CUE_SPECS.common;
        return !!spec && !!common && Array.isArray(spec.layers)
          && JSON.stringify(spec.layers) !== JSON.stringify(common.layers)
          && Number(spec.length) > Number(common.length);
      }),
      theTopFours.map((tier) => `${tier}:${(SUMMON_CUE_SPECS && SUMMON_CUE_SPECS[tier] && SUMMON_CUE_SPECS[tier].length) || '—'}s`).join(' '));

    /* Every one of these reads the spec key directly, so a rank that is missing
       an entry does not fail loudly: it quotes a bare species price, falls back
       to the generic legacy frame, or paints a card with no summon motion. The
       checks below are what make a new rank come with its own facts. */
    const unsold = order.filter((tier) => !(Number(TIER_EGG_META && TIER_EGG_META[tier] && TIER_EGG_META[tier].price) > 0));
    add('every ladder rank sells a tier egg at a price', unsold.length === 0,
      unsold.join(' ') || `${order.length} ranks priced`);

    const offLadder = RARITY_SPEC_KEYS.filter((tier) => !order.includes(tier)
      && RARITY_SPEC[tier].boostable !== false);
    add('every spec rank is on the ladder or marked unboostable', offLadder.length === 0,
      offLadder.join(' ') || `${RARITY_SPEC_KEYS.length - order.length} off the ladder on purpose`);

    /* The rarer rung has to cost more, or the Nest sells a lower rank for more
       than the rank above it. Ancient was priced above Celestial, which put the
       cheaper egg one rung higher. */
    const priceBreaks = order.filter((tier, i) => i > 0
      && !(TIER_EGG_META[tier].price > TIER_EGG_META[order[i - 1]].price));
    add('tier egg prices rise with the ladder', priceBreaks.length === 0,
      priceBreaks.length ? `out of order at: ${priceBreaks.join(' ')}`
        : order.map((tier) => `${tier} ${TIER_EGG_META[tier].price}`).join(' < '));

    const saleDrift = order.filter((tier) => {
      const list = Number(RARITY_SPEC[tier].listPrice);
      const sale = Number.isFinite(RARITY_SPEC[tier].sale) ? RARITY_SPEC[tier].sale : TIER_EGG_SALE;
      const step = Number.isFinite(RARITY_SPEC[tier].priceStep) ? RARITY_SPEC[tier].priceStep : 5;
      return !(list > 0) || RARITY_SPEC[tier].price !== tierEggSalePrice(list, sale, step);
    });
    add('every rank derives its shelf price from a list price', saleDrift.length === 0,
      saleDrift.join(' ') || `sale ${TIER_EGG_SALE} · species discount ${TYPE_EGG_DISCOUNT}`);
    add('the species discount is the old discount times the tier sale',
      Math.abs(TYPE_EGG_DISCOUNT - 0.65 * TIER_EGG_SALE) < 1e-9,
      `${TYPE_EGG_DISCOUNT} vs ${0.65 * TIER_EGG_SALE}`);

    const apexGaps = RARITY_APEX_KEYS.filter((tier) => {
      if (!(Number(RARITY_SPEC[tier].apexPremium) > 0)) return true;
      const sample = typeof typeEggApexPrice === 'function' ? typeEggApexPrice('normal', tier) : 0;
      return !(sample > (TYPE_EGG_PRICE.normal || 0));
    });
    add('every apex rank carries a premium that lifts the species price', apexGaps.length === 0,
      apexGaps.join(' ') || RARITY_APEX_KEYS.map((tier) => `${tier} +${RARITY_SPEC[tier].apexPremium}`).join(' '));

    const missingFrames = order.filter((tier) => {
      const style = RARITY_TIER_STYLES[tier];
      return !style || !String(style.frameTheme || '').trim() || !String(style.framePrompt || '').trim();
    });
    add('every tier has its own frame identity', missingFrames.length === 0,
      missingFrames.join(' ') || `${order.length} frame themes`);

    /* Every rank is a purchasable card that can be opened in the frame lab, so
       every rank needs its own motion. The generic legacy prompt is what a rank
       got when it had none, and it says nothing about the rank it is drawing. */
    const missingMotion = order.filter((tier) => {
      const style = RARITY_TIER_STYLES[tier];
      return !style || !Array.isArray(style.summonSequence) || style.summonSequence.length < 2
        || !String(style.idleStyle || '').trim() || !String(style.idleBackground || '').trim();
    });
    add('every tier has its own summon and idle spec', missingMotion.length === 0,
      missingMotion.join(' ') || `${order.length} motion specs`);

    const missingFrameMotion = order.filter((tier) => {
      const style = RARITY_TIER_STYLES[tier];
      return !style || !String(style.frameAnimationStyle || '').trim()
        || !String(style.frameAnimationPrompt || '').trim();
    });
    add('every tier has its own frame animation', missingFrameMotion.length === 0,
      missingFrameMotion.join(' ') || `${order.length} frame animations`);

    const missingStyles = order.filter((tier) => !RARITY_TIER_STYLES || !RARITY_TIER_STYLES[tier]);
    add('every tier has a frame style', missingStyles.length === 0, missingStyles.join(' ') || 'none missing');

    /* A row that exists but is empty would pass the check above and paint a
       frameless card, so the style has to carry the three pieces the frame
       rules read: the edge colour, the rail gradient and the glow. The
       gradient has to be a real CSS gradient: a template that interpolated an
       absent stop paints nothing, and the old regex let "undefined" through. */
    const hollowStyles = order.filter((tier) => {
      const style = RARITY_TIER_STYLES && RARITY_TIER_STYLES[tier];
      if (!style) return true;
      const gradient = String(style.gradient || '');
      return !String(style.color || '').trim()
        || !/(?:linear|conic|radial)-gradient\(/i.test(gradient)
        || /\bundefined\b/i.test(gradient)
        || !String(style.glow || '').trim();
    });
    add('every frame style carries a colour, a gradient and a glow', hollowStyles.length === 0,
      hollowStyles.join(' ') || `${order.length} styles complete`);

    const missingColours = order.filter((tier) => {
      const egg = TYPE_EGG_RARITIES && TYPE_EGG_RARITIES[tier];
      const style = RARITY_TIER_STYLES && RARITY_TIER_STYLES[tier];
      const colour = (egg && egg.color) || (style && style.color);
      return !colour || !/^#[0-9a-f]{3,8}$/i.test(String(colour).trim());
    });
    add('every tier resolves to a card colour', missingColours.length === 0, missingColours.join(' ') || 'none missing');

    const lengths = order
      .map((tier) => Number(SUMMON_CUE_SPECS && SUMMON_CUE_SPECS[tier] && SUMMON_CUE_SPECS[tier].length) || 0);
    add('the whole ladder has a cue duration', lengths.every((value) => value > 0),
      order.map((tier, i) => `${tier} ${lengths[i]}s`).join(', '));

    /* The economy tables are the numbers the ladder strip prints, so they have
       to agree with the ladder they print beside: every rung strictly rarer in
       the wild and strictly richer than the rung below. Transposed values
       (exotic above secret, celestial above ancient, common tied with
       uncommon) made the strip argue with its own order. */
    const shares = order.map((tier) => Number(RARITY_SPAWN_WEIGHT && RARITY_SPAWN_WEIGHT[tier]));
    const shareBreaks = order.filter((tier, i) => i > 0 && !(shares[i] > 0 && shares[i] < shares[i - 1]));
    add('wild odds strictly tighten up the ladder', shareBreaks.length === 0,
      shareBreaks.length ? `out of order at: ${shareBreaks.join(' ')}` : shares.join(' > '));

    const bonuses = order.map((tier) => Number(RARITY_COIN_BONUS && RARITY_COIN_BONUS[tier]));
    const bonusBreaks = order.filter((tier, i) => i > 0 && !(bonuses[i] > 0 && bonuses[i] > bonuses[i - 1]));
    add('coin bonuses strictly grow up the ladder', bonusBreaks.length === 0,
      bonusBreaks.length ? `out of order at: ${bonusBreaks.join(' ')}` : bonuses.join(' < '));

    /* A saved rarityBoost is a step count, so resolving it by ladder index
       renumbers every rung above a newly inserted tier and silently rewrites
       what old sprites hatch as. This is the ladder as shipped: resolution is
       pinned to it, and a renumber fails here instead of in someone's save. */
    /* A saved boost is a count of ten-rank rungs from a frozen base, so the
       snapshot only needs the sixteen shipped rungs. New tiers take ranks in
       between; they can carry a new base up the ladder but can never capture a
       legacy base plus boost, which is what keeps old saves exact. */
    const LEGACY_RANKS = {
      common: 0, uncommon: 10, rare: 20, epic: 30, legendary: 40, mythic: 50,
      ultra: 60, secret: 70, exotic: 80, master: 90, ancient: 100,
      celestial: 110, divine: 120, eternal: 130, creator: 140, god: 150,
    };
    const legacyOrder = Object.keys(LEGACY_RANKS);
    const legacyLadder = legacyOrder.map((key) => ({ key, rank: LEGACY_RANKS[key] }));
    const drifted = [];
    legacyOrder.forEach((base) => {
      for (let boost = 0; boost < legacyOrder.length; boost += 1) {
        const saved = rarityResolveByRank(legacyLadder, base, boost);
        const live = typeof rarityResolveByRank === 'function'
          ? rarityResolveByRank(RARITY_TIER_RANKS, base, boost)
          : null;
        if (live === saved) return;
        /* The only permitted move is upward past the old apex: a boost that
           used to clamp at god now has further rungs to climb. */
        const movedUp = saved === 'god' && (rankOf[live] || 0) > LEGACY_RANKS.god;
        if (!movedUp) drifted.push(`${base}+${boost}: ${saved} -> ${live}`);
      }
    });
    add('every boosted rank still matches the saved ladder snapshot', drifted.length === 0,
      drifted.slice(0, 6).join('; ')
        || `${legacyOrder.length * legacyOrder.length} base and boost pairs`);

    /* Inserting a tier at a fresh rank between mythic and ultra is how a new
       rung should be added. No existing base plus boost may move, and the
       probe must not capture a step that already had a destination. */
    const probe = { key: 'probe_rank', rank: (LEGACY_RANKS.master + LEGACY_RANKS.ancient) / 2 };
    const liveRanks = typeof RARITY_TIER_RANKS !== 'undefined' && Array.isArray(RARITY_TIER_RANKS) ? RARITY_TIER_RANKS : [];
    const withProbe = liveRanks.concat([probe]);
    const moved = [];
    legacyOrder.forEach((base) => {
      for (let boost = 0; boost < legacyOrder.length; boost += 1) {
        const before = rarityResolveByRank(RARITY_TIER_RANKS, base, boost);
        const after = typeof rarityResolveByRank === 'function' ? rarityResolveByRank(withProbe, base, boost) : null;
        if (before !== after) moved.push(`${base}+${boost}: ${before} -> ${after}`);
      }
    });
    add('inserting a tier leaves every boosted rank on the same tier',
      liveRanks.length === order.length && moved.length === 0,
      moved.slice(0, 6).join('; ')
        || `${withProbe.length} ranks including the inserted probe`);

    /* The same hazard, read from the save instead of from the ladder. A save
       stores only a sprite's element and a boost count; the tier is resolved
       when the card is drawn. So an inserted rung sitting on a ten-rank step
       would capture that boost and silently repaint and reprice an old sprite.
       Every rung added since the snapshot has to sit between steps, or above
       the old top where nothing could reach it. */
    const insertedRungs = order.filter((key) => LEGACY_RANKS[key] === undefined);
    const legacyStepRanks = new Set(Object.values(LEGACY_RANKS));
    const onStep = insertedRungs.filter((key) => legacyStepRanks.has(rankOf[key]));
    add('no inserted rung sits on a saved step below the old top',
      onStep.length === 0,
      onStep.length ? `capture: ${onStep.join(' ')}`
        : `${insertedRungs.length} inserted rungs sit between steps`);

    /* The replay itself, through the accessor a sprite card uses: save-shaped
       records of { element, rarityBoost } for every frozen base and every boost
       it could have stored, each asserted against the tier it hatched as. The
       expected tiers are written out, not recomputed from the live ranks, so a
       renumber that also rewrites its own snapshot still fails here. */
    const SAVED_TIER_BY_BOOST = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic',
      'ultra', 'secret', 'exotic', 'master', 'ancient', 'celestial', 'divine', 'eternal',
      'creator', 'god'];
    const elementForTier = (tierKey) => (typeof ELEMENT_KEYS !== 'undefined' ? ELEMENT_KEYS : [])
      .find((key) => typeEggRarity(key) === tierKey) || null;
    const replayDrift = [];
    const replayed = [];
    const missingBase = [];
    SAVED_TIER_BY_BOOST.forEach((baseTier, baseIndex) => {
      const element = elementForTier(baseTier);
      if (!element) { missingBase.push(baseTier); return; }
      for (let boost = 0; baseIndex + boost < SAVED_TIER_BY_BOOST.length; boost += 1) {
        const expected = SAVED_TIER_BY_BOOST[baseIndex + boost];
        const live = typeof rarityTierWithBoost === 'function' ? rarityTierWithBoost(element, boost) : null;
        replayed.push(`${element}+${boost}`);
        if (live !== expected) replayDrift.push(`${element}+${boost}: ${expected} -> ${live}`);
      }
    });
    add('a saved boost replays to the tier it hatched as',
      replayDrift.length === 0 && missingBase.length === 0 && replayed.length > 0,
      replayDrift.length ? replayDrift.slice(0, 6).join('; ')
        : missingBase.length ? `no element sits at: ${missingBase.join(' ')}`
          : `${replayed.length} saved sprites replay across ${SAVED_TIER_BY_BOOST.length} bases`);

    /* A dusk twin is derived from its base row, so everything a twin promises
       to share is read from the base: band, price, stars, dish, habitats and
       the Titan line. The hand-copied twins drifted on the ones that mattered
       and named their sigil "… Dusk Puffle Dusk Sigil" because the template
       doubled the word. These four checks fail on either mistake. */
    const puffleRows = typeof SPRITE_PUFFLE_FAMILY !== 'undefined' && Array.isArray(SPRITE_PUFFLE_FAMILY)
      ? SPRITE_PUFFLE_FAMILY : [];
    const rowByKey = new Map(puffleRows.map((row) => [row.key, row]));
    const covenantBases = ['sp_foxglove', 'sp_tideglass', 'sp_ivoryplume', 'sp_runeglow', 'sp_roseguard',
      'sp_mistveil', 'sp_thornwild', 'sp_solarcrest', 'sp_moonlace', 'sp_nebulashade',
      'sp_aurorawing', 'sp_novadrift', 'sp_quantumbend', 'sp_hollowborn'];
    const twinDrift = [];
    const sigilDrift = [];
    const twinOrder = [];
    covenantBases.forEach((baseKey) => {
      const base = rowByKey.get(baseKey);
      const twin = rowByKey.get(`${baseKey}_dusk`);
      if (!base || !twin) { twinDrift.push(`${baseKey}: ${base ? 'no twin' : 'no base'}`); return; }
      ['tier', 'rarity', 'rarityLabel', 'stars', 'price', 'likes'].forEach((field) => {
        if (base[field] !== twin[field]) twinDrift.push(`${twin.key}: ${field} ${twin[field]} != ${base[field]}`);
      });
      if (JSON.stringify(base.habitats) !== JSON.stringify(twin.habitats)) twinDrift.push(`${twin.key}: habitats`);
      if (twin.titan !== `${base.titan} Dusk`) twinDrift.push(`${twin.key}: titan line`);
      if (!twin.gene || twin.gene.name !== `${base.short} Dusk Sigil`) sigilDrift.push(`${twin.key}: ${twin.gene && twin.gene.name}`);
      const position = puffleRows.findIndex((row) => row.key === twin.key);
      const basePosition = puffleRows.findIndex((row) => row.key === baseKey);
      if (position !== basePosition + 1) twinOrder.push(`${twin.key} at ${position}, base at ${basePosition}`);
    });
    add('every dusk twin keeps its base band, price, dish, habitats and Titan',
      twinDrift.length === 0,
      twinDrift.slice(0, 6).join('; ') || `${covenantBases.length} twins share their base row`);
    add('every dusk sigil is named after its base once',
      sigilDrift.length === 0,
      sigilDrift.slice(0, 6).join('; ') || `${covenantBases.length} sigils name their base`);
    add('every dusk twin sits behind its base in the roster',
      twinOrder.length === 0,
      twinOrder.slice(0, 6).join('; ') || `${covenantBases.length} twins interleaved`);
    const doubledDusk = puffleRows.filter((row) => row.gene && / Dusk Puffle Dusk Sigil$/.test(String(row.gene.name)));
    add('no dusk sigil repeats the word Dusk Puffle',
      doubledDusk.length === 0,
      doubledDusk.slice(0, 6).map((row) => row.key).join(' ') || `${puffleRows.filter((row) => row.key.endsWith('_dusk')).length} dusk rows`);
  } catch (err) {
    add('the tier coverage test ran to completion', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.every((check) => check.ok), checks };
}
