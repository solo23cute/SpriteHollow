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
  common: 90, uncommon: 150, rare: 240, epic: 390, legendary: 600, mythic: 940,
  ultra: 1165, secret: 1425, exotic: 2100, master: 3000, ancient: 4500,
  celestial: 4650, divine: 5625, eternal: 7500, creator: 15000, god: 16000,
};

async function runRarityTierCoverageTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });

  try {
    const order = RARITY_TIER_ORDER;
    add('the tier ladder is readable', Array.isArray(order) && order.length >= 8,
      Array.isArray(order) ? `${order.length} tiers: ${order.join(' ')}` : typeof order);
    add('the ladder still runs from common to god',
      order[0] === 'common' && order[order.length - 1] === 'god',
      `${order[0]} … ${order[order.length - 1]}`);

    const rankOf = Object.fromEntries((RARITY_TIER_RANKS || []).map((entry) => [entry.key, entry.rank]));
    const ranks = order.map((key) => rankOf[key]);
    const step = RARITY_RANK_STEP;
    /* Adding Ultra renumbered a hand-written ladder once; nothing stopped a
       duplicate or off-step rank from shipping with it. */
    const badRanks = order.filter((key, index) => {
      const rank = rankOf[key];
      if (!Number.isFinite(rank) || rank % step !== 0) return true;
      return index > 0 && rank <= rankOf[order[index - 1]];
    });
    add('every spec rank is unique, step-aligned and increasing',
      badRanks.length === 0 && new Set(ranks).size === ranks.length,
      badRanks.length ? `bad: ${badRanks.join(' ')}` : `${ranks.length} ranks step ${step} · ${ranks[0]} … ${ranks[ranks.length - 1]}`);

    /* Only the price half is frozen. Pool sizes still vary with how early the
       audit samples the roster (mythic reads 958 or 720 between boots), so the
       pool total is reported for the next pass rather than asserted here. */
    const bandDrift = [];
    const bandPools = [];
    const bandCosts = [];
    /* One egg can only promise a window, so a named species costs at most
       price x window no matter how deep the band is. */
    const featuredCap = typeof TIER_BAND_FEATURED !== 'undefined' ? TIER_BAND_FEATURED : 32;
    const namedBudget = typeof TIER_BAND_NAMED_BUDGET !== 'undefined' ? TIER_BAND_NAMED_BUDGET : 120000;
    Object.keys(BAND_PRICE_SNAPSHOT).forEach((key) => {
      const savedPrice = BAND_PRICE_SNAPSHOT[key];
      const pool = typeof tierEggBandPool === 'function' ? tierEggBandPool(key) : [];
      const price = Number(TIER_EGG_META[key] && TIER_EGG_META[key].price);
      bandPools.push(`${key} ${pool.length}`);
      const windowed = price * pool.length > namedBudget ? featuredCap : pool.length;
      bandCosts.push([key, price * Math.min(pool.length, windowed)]);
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
      return !(list > 0) || RARITY_SPEC[tier].price !== tierEggSalePrice(list, sale);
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
       rules read: the edge colour, the rail gradient and the glow. */
    const hollowStyles = order.filter((tier) => {
      const style = RARITY_TIER_STYLES && RARITY_TIER_STYLES[tier];
      if (!style) return true;
      const gradient = String(style.gradient || '');
      return !String(style.color || '').trim()
        || !/gradient\(|#[0-9a-f]{3,8}/i.test(gradient)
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
    const BOOST_SNAPSHOT = {
      step: 10,
      order: [
        'common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic', 'ultra',
        'secret', 'exotic', 'master', 'ancient', 'celestial', 'divine', 'eternal', 'creator', 'god',
      ],
      ranks: {
        common: 0, uncommon: 10, rare: 20, epic: 30, legendary: 40, mythic: 50,
        ultra: 60, secret: 70, exotic: 80, master: 90, ancient: 100,
        celestial: 110, divine: 120, eternal: 130, creator: 140, god: 150,
      },
    };
    const snapshotName = (base, boost) => {
      const index = BOOST_SNAPSHOT.order.indexOf(base);
      if (index < 0) return null;
      const step = Math.max(0, Math.floor(Number(boost) || 0));
      return BOOST_SNAPSHOT.order[Math.min(BOOST_SNAPSHOT.order.length - 1, index + step)];
    };
    const drifted = [];
    BOOST_SNAPSHOT.order.forEach((base) => {
      for (let boost = 0; boost < BOOST_SNAPSHOT.order.length; boost += 1) {
        const live = typeof rarityResolveByRank === 'function' ? rarityResolveByRank(RARITY_TIER_RANKS, base, boost) : null;
        const saved = snapshotName(base, boost);
        if (live !== saved) drifted.push(`${base}+${boost}: ${saved} -> ${live}`);
      }
    });
    add('every boosted rank still matches the saved ladder snapshot', drifted.length === 0,
      drifted.slice(0, 6).join('; ')
        || `${BOOST_SNAPSHOT.order.length * BOOST_SNAPSHOT.order.length} base and boost pairs`);

    /* Inserting a tier at a fresh rank between mythic and ultra is how a new
       rung should be added. No existing base plus boost may move, and the
       probe must not capture a step that already had a destination. */
    const probe = { key: 'probe_rank', rank: (BOOST_SNAPSHOT.ranks.mythic + BOOST_SNAPSHOT.ranks.ultra) / 2 };
    const liveRanks = typeof RARITY_TIER_RANKS !== 'undefined' && Array.isArray(RARITY_TIER_RANKS) ? RARITY_TIER_RANKS : [];
    const withProbe = liveRanks.concat([probe]);
    const moved = [];
    BOOST_SNAPSHOT.order.forEach((base) => {
      for (let boost = 0; boost < BOOST_SNAPSHOT.order.length; boost += 1) {
        const before = rarityResolveByRank(RARITY_TIER_RANKS, base, boost);
        const after = typeof rarityResolveByRank === 'function' ? rarityResolveByRank(withProbe, base, boost) : null;
        if (before !== after) moved.push(`${base}+${boost}: ${before} -> ${after}`);
      }
    });
    add('inserting a tier leaves every boosted rank on the same tier',
      liveRanks.length === BOOST_SNAPSHOT.order.length && moved.length === 0,
      moved.slice(0, 6).join('; ')
        || `${withProbe.length} ranks including the inserted probe`);
  } catch (err) {
    add('the tier coverage test ran to completion', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.every((check) => check.ok), checks };
}
