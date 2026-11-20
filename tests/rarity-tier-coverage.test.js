/* Rarity tier coverage.

   RARITY_TIER_ORDER is the authority on what tiers exist, but its consumers are
   separate tables: the frame styles, the card colours, and the summon cues. The
   cue table shipped with ten entries while the ladder had fourteen, so exotic,
   master, ancient and eternal hatches silently fell back to the common jingle.

   This walks the ladder and fails when any consumer is missing a tier, and when
   a cue is an empty or duplicated stub. */

async function runRarityTierCoverageTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });

  try {
    const order = RARITY_TIER_ORDER;
    add('the tier ladder is readable', Array.isArray(order) && order.length >= 8,
      Array.isArray(order) ? `${order.length} tiers: ${order.join(' ')}` : typeof order);
    add('the ladder still runs from common to creator',
      order[0] === 'common' && order[order.length - 1] === 'creator',
      `${order[0]} … ${order[order.length - 1]}`);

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
  } catch (err) {
    add('the tier coverage test ran to completion', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.every((check) => check.ok), checks };
}
