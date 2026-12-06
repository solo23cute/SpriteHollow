/* Sprite data reference audit.

   The creature database is built at load time from dozens of tables, and almost
   none of it cross-checks itself: a species can ship with no ability, a hybrid
   couple can name a parent that no longer exists, and a species family can list
   a key that nothing ever registered. None of those throw. They show up as a
   blank panel, a hybrid that never breeds, or a family card that counts one
   ghost. This suite walks the live registries and reports every dangling
   reference in one pass, so a fix pass has a list instead of a hunch. */

/* Lives outside the audit body: the body declares its own `state` for a care
   read later on, which would shadow the save for anything above it. */
function probeGearUpgrade() {
  const before = state.gear;
  state.gear = { gear_1: 3 };
  const hasAction = typeof Actions !== 'undefined' && typeof Actions.upgradeGear === 'function';
  const result = hasAction ? Actions.upgradeGear('gear_1') : null;
  const after = Object.assign({}, state.gear);
  state.gear = before;
  return { hasAction, result, after };
}

async function runSpriteDataAuditTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const list = (items, limit = 24) => {
    const unique = Array.from(new Set(items));
    return unique.slice(0, limit).join(', ') + (unique.length > limit ? ` … +${unique.length - limit} more` : '');
  };
  const keysOf = (table) => (table && typeof table === 'object' ? Object.keys(table) : []);

  try {
    const elements = keysOf(typeof ELEMENTS !== 'undefined' ? ELEMENTS : null);
    add('the species table is loaded', elements.length > 100, `${elements.length} species`);

    /* 1. Abilities. The engine reads GENE_POWERS[s.element] only, so a species
       with no entry there has no passive at all — not a default one. */
    const genes = keysOf(typeof GENE_POWERS !== 'undefined' ? GENE_POWERS : null);
    const noAbility = elements.filter((key) => !GENE_POWERS[key]);
    add('every species has an ability', noAbility.length === 0,
      `${noAbility.length} without GENE_POWERS · ${list(noAbility)}`);

    const orphanGenes = genes.filter((key) => !ELEMENTS[key]);
    add('every ability belongs to a species', orphanGenes.length === 0,
      `${orphanGenes.length} orphans · ${list(orphanGenes)}`);

    /* 2. Ability shape. A gene with no name/desc/effect renders an empty chip
       and contributes nothing to care or duels. */
    const badGenes = genes.filter((key) => {
      const gene = GENE_POWERS[key];
      if (!gene || typeof gene !== 'object') return true;
      const effectOk = gene.effect && typeof gene.effect === 'object'
        && Object.keys(gene.effect).length > 0
        && Object.values(gene.effect).every((value) => Number.isFinite(Number(value)));
      return !gene.name || !gene.desc || !effectOk;
    });
    add('every ability has a name, a description and numeric effect', badGenes.length === 0,
      `${badGenes.length} incomplete · ${list(badGenes)}`);

    /* 2b. Ability paths. Every species' ability tree is looked up by its frame
       element, so a species whose element resolves no path has an empty
       ability panel and no branch to spend points on. */
    /* Ability paths only exist for the twelve elements, so the promise is not
       "every species" — it is every species whose own family is an element
       family. Those are the ones that announce an element and must get one. */
    const elementalFamilies = new Set(['fire', 'water', 'electric', 'nature', 'ice', 'poison', 'metal', 'crystal', 'light', 'shadow', 'wind', 'earth']);
    const elementalSpecies = elements.filter((key) => {
      const family = typeof speciesFamilyFor === 'function' ? speciesFamilyFor(key) : null;
      return !!(family && elementalFamilies.has(family.id));
    });
    const noPath = elementalSpecies.filter((key) => !(typeof abilityPathTree === 'function' && abilityPathTree({ element: key })));
    add('every elemental-family species resolves an ability path', noPath.length === 0,
      `${elementalSpecies.length} elemental species · ${noPath.length} without a path · ${list(noPath)}`);

    /* A species may be grouped in one element family and still carry a different
       element of its own (a Void Crystal Puffle lives with the crystals but
       fights as shadow), so the promise is a canonical element, not the family
       id. Resolving none is the broken case. */
    const frameElements = ['fire', 'water', 'electric', 'nature', 'ice', 'poison', 'metal', 'crystal', 'light', 'shadow', 'wind', 'earth'];
    const noFrame = elementalSpecies.filter((key) => {
      const frame = typeof elementFrameKey === 'function' ? elementFrameKey(key) : null;
      return !frame || !frameElements.includes(frame);
    });
    add('every elemental-family species resolves a canonical element frame', noFrame.length === 0,
      `${noFrame.length} unresolved · ${list(noFrame)}`);

    const pathElements = keysOf(typeof ABILITY_PATHS !== 'undefined' ? ABILITY_PATHS : null);
    const badBranches = [];
    pathElements.forEach((key) => {
      const tree = ABILITY_PATHS[key];
      (tree.branches || []).forEach((branch) => {
        ['t1', 't2'].forEach((tier) => {
          const form = branch[tier];
          if (!form || !form.name || !form.mods || !Object.keys(form.mods).length) badBranches.push(`${key}/${branch.key}/${tier}`);
        });
      });
    });
    add('every ability path branch has a tier 1 and tier 2', badBranches.length === 0,
      `${pathElements.length} element paths · ${badBranches.length} broken branches · ${list(badBranches)}`);

    /* The rarity extras are per element too. A path element with no mastery or
       no secret mutation silently drops the reward for every Legendary and
       Secret creature of that element. */
    const noMastery = pathElements.filter((key) => !ABILITY_MASTERIES[key]);
    add('every ability path element has a mastery', noMastery.length === 0, list(noMastery));
    const noMutation = pathElements.filter((key) => !SECRET_MUTATIONS[key]);
    add('every ability path element has a secret mutation', noMutation.length === 0, list(noMutation));

    /* 3. Hybrid couples. HYBRID_NAMES keys are `a+b` over breed or species
       keys; a parent that is neither can never be bred into the pair. */
    const hybrids = keysOf(typeof HYBRID_NAMES !== 'undefined' ? HYBRID_NAMES : null);
    const knownParents = new Set([...elements, ...keysOf(typeof BREEDS !== 'undefined' ? BREEDS : null)]);
    const badCouples = [];
    hybrids.forEach((pair) => {
      const parts = String(pair).split('+');
      if (parts.length !== 2) { badCouples.push(`${pair} (not a pair)`); return; }
      parts.forEach((part) => {
        if (!knownParents.has(part)) badCouples.push(`${pair} (${part})`);
      });
    });
    add('every hybrid couple names two real parents', badCouples.length === 0,
      `${hybrids.length} couples · ${badCouples.length} broken · ${list(badCouples)}`);

    const unnamedHybrids = hybrids.filter((pair) => !HYBRID_NAMES[pair]);
    add('every hybrid couple has a name', unnamedHybrids.length === 0, list(unnamedHybrids));

    /* 4. Families. Members must be real species, a species may sit in only one
       family, and no family may be empty. */
    const families = Array.isArray(typeof SPECIES_FAMILY_GROUPS !== 'undefined' ? SPECIES_FAMILY_GROUPS : null)
      ? SPECIES_FAMILY_GROUPS : [];
    add('the species family table is loaded', families.length > 50, `${families.length} families`);

    const ghostMembers = [];
    const membership = new Map();
    const emptyFamilies = [];
    const repeatedMembers = [];
    families.forEach((family) => {
      const members = (family.species || []).filter((key) => !!ELEMENTS[key]);
      if (!members.length) emptyFamilies.push(family.id);
      const seen = new Set();
      (family.species || []).forEach((key) => {
        if (!ELEMENTS[key]) ghostMembers.push(`${family.id}:${key}`);
        if (seen.has(key)) repeatedMembers.push(`${family.id}:${key}`);
        seen.add(key);
        membership.set(key, (membership.get(key) || 0) + 1);
      });
    });
    add('every family member is a real species', ghostMembers.length === 0,
      `${ghostMembers.length} ghosts · ${list(ghostMembers)}`);
    add('no species family is empty', emptyFamilies.length === 0, list(emptyFamilies));

    /* A sprite may sit on its habitat family and on a season roster at once - the
       five Treasure Hunters that were island Sprite Puffles read as both - so a
       second claim is not an error. A family repeating a species in its own list
       is, and every claim has to resolve through the family that makes it. */
    add('no family lists the same species twice', repeatedMembers.length === 0,
      `${repeatedMembers.length} repeats · ${list(repeatedMembers)}`);
    const doubled = Array.from(membership.entries()).filter(([, count]) => count > 1).map(([key]) => key);
    const brokenClaims = doubled.filter((key) => families.filter((family) => (family.species || []).includes(key)).length !== membership.get(key));
    add('a species in more than one family reads as a member of each', brokenClaims.length === 0,
      `${doubled.length} claimed twice · ${list(brokenClaims)}`);

    const unfamilied = elements.filter((key) => !membership.has(key));
    add('every species belongs to a family', unfamilied.length === 0,
      `${unfamilied.length} loose · ${list(unfamilied)}`);

    /* 5. Sprite records. A species with no name or palette draws as a blank
       card; every species needs the fields the collection and card read. */
    const thinRecords = elements.filter((key) => {
      const row = ELEMENTS[key] || {};
      return !row.name || !row.primary;
    });
    add('every species record has a name and a palette', thinRecords.length === 0,
      `${thinRecords.length} thin · ${list(thinRecords)}`);

    const titans = keysOf(typeof TITAN_NAMES !== 'undefined' ? TITAN_NAMES : null);
    const noTitan = elements.filter((key) => !TITAN_NAMES[key]);
    add('every species has a Titan name', noTitan.length === 0,
      `${noTitan.length} without · ${list(noTitan)} · ${titans.length} named`);

    /* 6. The two progression ladders. They are data, so nothing throws when a
       rung goes missing: the card just prints the wrong tier name, or the top
       of a ladder silently disappears. */
    const abilityLadder = typeof ABILITY_TIER_LADDER !== 'undefined' && Array.isArray(ABILITY_TIER_LADDER) ? ABILITY_TIER_LADDER : [];
    const gearLadder = typeof GEAR_TIER_LADDER !== 'undefined' && Array.isArray(GEAR_TIER_LADDER) ? GEAR_TIER_LADDER : [];
    add('the ability tier ladder has 125 rungs', abilityLadder.length === 125,
      `${abilityLadder.length} rungs · ${abilityLadder.length ? `${abilityLadder[0].name} … ${abilityLadder[abilityLadder.length - 1].name}` : 'missing'}`);
    add('the gear tier ladder has 125 rungs', gearLadder.length === 125,
      `${gearLadder.length} rungs · ${gearLadder.length ? `${gearLadder[0].name} … ${gearLadder[gearLadder.length - 1].name}` : 'missing'}`);

    const duplicateNames = (ladder) => {
      const seen = new Set();
      return ladder.filter((row) => {
        const name = String(row && row.name || '');
        if (!name || seen.has(name)) return true;
        seen.add(name);
        return false;
      }).map((row) => row.name || row.rank);
    };
    const dupAbilities = duplicateNames(abilityLadder);
    const dupGear = duplicateNames(gearLadder);
    add('every progression tier is named once', dupAbilities.length === 0 && dupGear.length === 0,
      `${dupAbilities.length} ability dupes · ${dupGear.length} gear dupes · ${list(dupAbilities.concat(dupGear))}`);

    const incomplete = (ladder) => ladder.filter((row) => !row
      || !Number.isFinite(Number(row.rank))
      || !Number.isFinite(Number(row.power)));
    const thinAbilities = incomplete(abilityLadder);
    const thinGear = incomplete(gearLadder);
    add('every progression tier carries a rank and a power',
      thinAbilities.length === 0 && thinGear.length === 0,
      `${thinAbilities.length} thin ability · ${thinGear.length} thin gear`);

    const risingPower = (ladder) => ladder.every((row, i) => i === 0
      || Number(row.power) > Number(ladder[i - 1].power));
    add('both progression ladders climb in power',
      abilityLadder.length > 1 && gearLadder.length > 1 && risingPower(abilityLadder) && risingPower(gearLadder),
      `ability ${abilityLadder[0] && abilityLadder[0].power} → ${abilityLadder[abilityLadder.length - 1] && abilityLadder[abilityLadder.length - 1].power} · gear ${gearLadder[0] && gearLadder[0].power} → ${gearLadder[gearLadder.length - 1] && gearLadder[gearLadder.length - 1].power}`);

    /* One clock: a rarity resolves one ability tier and one gear tier through
       the same two calls abilityTierClock makes, so the audit fails if the clock
       and the card ever take different routes to a rung. */
    const rarityOrder = typeof RARITY_TIER_ORDER !== 'undefined' ? RARITY_TIER_ORDER : [];
    const tierFor = (key) => (typeof abilityTierAt === 'function' && typeof progressionIndexForRarity === 'function'
      ? abilityTierAt(progressionIndexForRarity(key)) : null);
    const unresolved = rarityOrder.filter((key) => !tierFor(key)
      || !(typeof gearTierForRarity === 'function' ? gearTierForRarity(key) : null));
    const topAbility = rarityOrder.length ? tierFor(rarityOrder[rarityOrder.length - 1]) : null;
    const topGear = typeof gearTierForRarity === 'function' && rarityOrder.length
      ? gearTierForRarity(rarityOrder[rarityOrder.length - 1]) : null;
    add('every rarity resolves an ability tier and a gear tier', unresolved.length === 0,
      `${rarityOrder.length} rarities · top ${topAbility && topAbility.name} / ${topGear && topGear.name}`);

    add('the top rarity reaches the top of both ladders',
      !!topAbility && !!topGear && topAbility.rank === 125 && topGear.rank === 125,
      `${topAbility && topAbility.rank} / ${topGear && topGear.rank}`);

    /* One rung, one ability tier: the two ladders are the same length now, so
       every rarity must land on its own rung instead of sharing one with the
       next. A short ladder silently folds two tiers together here. */
    const abilityRanks = rarityOrder.map(tierFor).filter(Boolean).map((tier) => tier.rank);
    add('every rarity rung owns its own ability tier',
      rarityOrder.length > 0 && abilityRanks.length === rarityOrder.length
        && new Set(abilityRanks).size === abilityRanks.length
        && abilityRanks.length === abilityLadder.length,
      `${abilityRanks.length} rungs · ${new Set(abilityRanks).size} distinct tiers`);

    /* One clock, read from both ends. abilityTierClock was a second, shorter
       ladder once, and a creature could clock to one rung for its ability and a
       different one for gear. For every rarity the clock must report the gear
       rung itself, and a lucky care drop must land on it. */
    const speciesByRarity = {};
    (typeof ELEMENT_KEYS !== 'undefined' ? ELEMENT_KEYS : []).forEach((key) => {
      const band = typeof typeEggRarity === 'function' ? typeEggRarity(key) : null;
      if (band && !speciesByRarity[band]) speciesByRarity[band] = key;
    });
    const clockDrift = [];
    rarityOrder.forEach((key) => {
      const gearTier = typeof gearTierForRarity === 'function' ? gearTierForRarity(key) : null;
      const abilityTier = tierFor(key);
      if (!gearTier || !abilityTier || abilityTier.rank !== gearTier.rank) {
        clockDrift.push(`${key} (tiers ${abilityTier && abilityTier.rank}/${gearTier && gearTier.rank})`);
        return;
      }
      const species = speciesByRarity[key];
      if (!species) return;
      const probeSprite = { element: species, rarityBoost: 0 };
      const clock = typeof abilityTierClock === 'function' ? abilityTierClock(probeSprite) : null;
      const drop = typeof gearDropFor === 'function' ? gearDropFor(probeSprite, 0) : null;
      if (clock !== gearTier.rank || !drop || drop.rung !== gearTier.rank) {
        clockDrift.push(`${key} (clock ${clock} · gear ${gearTier.rank} · drop ${drop && drop.rung})`);
      }
    });
    const uncovered = rarityOrder.filter((key) => !speciesByRarity[key]);
    add('the ability clock and the gear rung are the same rung for every rarity',
      rarityOrder.length > 0 && clockDrift.length === 0 && uncovered.length === 0,
      `${rarityOrder.length} rarities · ${rarityOrder.length - uncovered.length} with a breed · drift ${list(clockDrift) || 'none'}`
        + (uncovered.length ? ` · no breed for ${list(uncovered)}` : ''));

    /* The two ladders are load-bearing now: a rung's power reaches a fight
       through the ability tier and through a worn gear piece, so a broken rung
       is a wrong number on a creature rather than a dead row in a table. */
    const gearItems = typeof GEAR_ITEMS !== 'undefined' && GEAR_ITEMS ? Object.values(GEAR_ITEMS) : [];
    const gearTitles = new Set(gearItems.map((item) => item.title));
    add('every gear rung builds a wearable item',
      gearItems.length === 125 && gearTitles.size === 125
        && gearItems.every((item) => item.icon
          && Number(item.stats.atk) > 1 && Number(item.stats.def) > 1),
      `${gearItems.length} items · ${gearTitles.size} titles · ${gearItems.length ? `${gearItems[0].title} … ${gearItems[gearItems.length - 1].title}` : 'missing'}`);

    const probeElement = elements[0] || 'bloom';
    const probe = typeof makeSprite === 'function'
      ? makeSprite({ element: probeElement, stage: 'adult', level: 40, personality: 'sunny' })
      : { element: probeElement, level: 40, personality: 'sunny' };
    const probeTree = typeof abilityPathTree === 'function' ? abilityPathTree(probe) : null;
    const probeBranch = probeTree && probeTree.branches[0] ? probeTree.branches[0] : null;
    const probePath = probeBranch ? { element: abilityPathElement(probe), branch: probeBranch.key } : null;
    const withPath = (boost) => ({ ...probe, rarityBoost: boost, abilityPath: probePath });
    const lowTier = typeof abilityTierFactor === 'function' ? abilityTierFactor(withPath(0)) : null;
    const highTier = typeof abilityTierFactor === 'function' ? abilityTierFactor(withPath(200)) : null;
    const lowMods = typeof abilityPathMods === 'function' && probePath ? abilityPathMods(withPath(0)) : null;
    const highMods = typeof abilityPathMods === 'function' && probePath ? abilityPathMods(withPath(200)) : null;
    add('the ability tier scales the chosen ability',
      !!probePath && !!lowTier && !!highTier && highTier > lowTier
        && !!lowMods && !!highMods && highMods.atk > lowMods.atk && highMods.def > lowMods.def,
      `factor ${lowTier} → ${highTier} · atk ${lowMods && lowMods.atk.toFixed(3)} → ${highMods && highMods.atk.toFixed(3)}`);
    add('the ability tier bonus stays bounded',
      !!lowTier && !!highTier && lowTier >= 1 && highTier <= 1.3 && highTier > lowTier,
      `top factor ${highTier}`);

    /* A species can pin its own egg band, so the "own rung" is computed from
       the same helper the drop reads rather than assumed to be #1. */
    const rungFor = (element, boost) => (typeof gearTierForRarity === 'function' && typeof spriteRarityKey === 'function'
      ? gearTierForRarity(spriteRarityKey({ element, rarityBoost: boost })).rank : null);
    const commonRung = rungFor(probeElement, 0);
    const topRung = rungFor(probeElement, 200);
    const commonDrop = typeof gearDropFor === 'function' ? gearDropFor({ element: probeElement, rarityBoost: 0 }, 0) : null;
    const topDrop = typeof gearDropFor === 'function' ? gearDropFor({ element: probeElement, rarityBoost: 200 }, 0) : null;
    const dullDrop = typeof gearDropFor === 'function' ? gearDropFor({ element: probeElement, rarityBoost: 200 }, 0.9) : null;
    add('gear drops never outrank the creature',
      !!commonDrop && !!topDrop && !!dullDrop && !!commonRung && !!topRung
        && commonDrop.rung === commonRung && topDrop.rung === topRung
        && topRung > commonRung && topRung > 100 && dullDrop.rung === topRung - 1,
      `common #${commonDrop && commonDrop.rung}/${commonRung} · top #${topDrop && topDrop.rung}/${topRung} · dull #${dullDrop && dullDrop.rung}`);

    /* A drop is capped at the creature's own rarity rung, so spare copies are
       the only way up the ladder. The combine must climb exactly one rung and
       never spend a partial stack. */
    const climbPlan = typeof gearUpgradeFor === 'function' ? gearUpgradeFor('gear_1', 3) : null;
    const shortPlan = typeof gearUpgradeFor === 'function' ? gearUpgradeFor('gear_1', 2) : null;
    const cappedPlan = typeof gearUpgradeFor === 'function' ? gearUpgradeFor('gear_125', 9) : null;
    const missingPlan = typeof gearUpgradeFor === 'function' ? gearUpgradeFor('gear_999', 9) : null;
    add('three spare copies climb exactly one gear rung',
      !!climbPlan && climbPlan.ok && climbPlan.need === 3 && climbPlan.copies === 3
        && climbPlan.from.key === 'gear_1' && climbPlan.to.key === 'gear_2' && climbPlan.to.rung === 2
        && !!shortPlan && shortPlan.ok === false && shortPlan.reason === 'copies'
        && !!cappedPlan && cappedPlan.ok === false && cappedPlan.reason === 'top'
        && missingPlan === null,
      `#${climbPlan && climbPlan.from && climbPlan.from.rung} → #${climbPlan && climbPlan.to && climbPlan.to.rung} for ${climbPlan && climbPlan.need} · short ${shortPlan && shortPlan.reason} · top ${cappedPlan && cappedPlan.reason}`);

    /* The helper is only half the loop: Actions.upgradeGear has to spend the
       stack and bank the next rung, or the chip on the card does nothing. */
    const gearClimb = probeGearUpgrade();
    add('combining spare gear spends three copies and banks the next rung',
      gearClimb.hasAction && !!gearClimb.result && gearClimb.result.ok === true
        && !gearClimb.after.gear_1 && gearClimb.after.gear_2 === 1,
      gearClimb.hasAction
        ? `gear_1 ×3 → ${Object.keys(gearClimb.after).join(', ') || 'nothing'}`
        : 'Actions.upgradeGear is missing');

    /* The card prints a position, not a name: a rung and the one above it, and
       the top rung has to say so instead of promising a next that is not there. */
    const rungHere = typeof progressionRungFor === 'function' ? progressionRungFor({ element: probeElement, rarityBoost: 0 }) : null;
    const rungTop = typeof progressionRungFor === 'function' ? progressionRungFor({ element: probeElement, rarityBoost: 200 }) : null;
    add('a sprite reads its gear rung and the rung above it',
      !!rungHere && rungHere.rank >= 1 && !!rungHere.gear && !!rungHere.ability
        && !!rungHere.next && rungHere.next.rank === rungHere.rank + 1 && !!rungHere.next.gear
        && !!rungTop && rungTop.rank === abilityLadder.length && rungTop.top === true && rungTop.next === null,
      `rung #${rungHere && rungHere.rank} ${rungHere && rungHere.gear} → #${rungHere && rungHere.next && rungHere.next.rank} · top #${rungTop && rungTop.rank}`);

    const bareProbe = typeof makeSprite === 'function'
      ? makeSprite({ element: probeElement, stage: 'adult', level: 40, personality: 'sunny' }) : null;
    const profileBare = bareProbe && typeof puffleBattleProfile === 'function' ? puffleBattleProfile(bareProbe) : null;
    if (bareProbe && gearItems.length) bareProbe.gear = gearItems[gearItems.length - 1].key;
    const profileGeared = bareProbe && typeof puffleBattleProfile === 'function' ? puffleBattleProfile(bareProbe) : null;
    add('worn gear lifts the battle profile',
      !!profileBare && !!profileGeared && profileGeared.atk > profileBare.atk && profileGeared.total > profileBare.total,
      `atk ${profileBare && profileBare.atk} → ${profileGeared && profileGeared.atk}`);


    const keptGear = typeof normalizeSprite === 'function' ? normalizeSprite({ element: probeElement, gear: 'gear_125' }).gear : null;
    const junkGear = typeof normalizeSprite === 'function' ? normalizeSprite({ element: probeElement, gear: 'gear_999' }).gear : null;
    const savedGear = typeof hydrateSave === 'function'
      ? hydrateSave({ gear: { gear_7: 2, gear_0: 1, junk: 4, gear_999: 1 } }).gear : null;
    add('gear survives a save and unknown rungs are dropped',
      keptGear === 'gear_125' && junkGear === null
        && !!savedGear && savedGear.gear_7 === 2 && !savedGear.gear_0 && !savedGear.junk && !savedGear.gear_999,
      `kept ${keptGear} · junk ${junkGear} · inventory ${savedGear && Object.keys(savedGear).join(',')}`);

    /* 7. The care system. Its ladders are data too: a dropped rung means a
       state, rank or habitat silently disappears from the codex. */
    const careTable = (name) => (typeof window[name] !== 'undefined' && Array.isArray(window[name]) ? window[name] : []);
    const stats = careTable('CARE_STAT_DEFS');
    const statKeys = stats.map((row) => row && row.key);
    add('the care system names all eighteen stats once', stats.length === 18 && new Set(statKeys).size === 18
      && stats.every((row) => row.name && row.icon && row.group && row.blurb),
      `${stats.length} stats · ${list(stats.map((row) => row.name))}`);

    const states = careTable('CARE_STATE_LADDER');
    const stateRising = states.every((row, i) => i === 0 || Number(row.min) > Number(states[i - 1].min));
    add('the care state ladder has fourteen rising rungs', states.length === 14 && stateRising
      && states.every((row) => row.name && row.icon && row.perks && row.perks.length),
      `${states.length} states · ${states.length ? `${states[0].name} … ${states[states.length - 1].name}` : 'missing'}`);

    const affection = careTable('CARE_AFFECTION_LEVELS');
    const affectionRising = affection.every((row, i) => i === 0 || Number(row.min) > Number(affection[i - 1].min));
    add('the affection ladder has twelve rising ranks with rewards', affection.length === 12 && affectionRising
      && affection.every((row, i) => row.rank === i + 1 && row.rewards && row.rewards.length),
      `${affection.length} ranks · ${affection.length ? affection[affection.length - 1].name : 'missing'}`);

    const foodGroups = careTable('CARE_FOOD_GROUPS');
    const rareFoods = careTable('CARE_RARE_FOODS');
    add('ten food groups and ten rare foods are named', foodGroups.length === 10 && rareFoods.length === 10
      && foodGroups.every((row) => row.icon && row.benefit && row.gain)
      && rareFoods.every((row) => row.icon && row.trait && row.effect),
      `${foodGroups.length} groups · ${rareFoods.length} rare`);

    const grooming = careTable('CARE_GROOMING_ACTIONS');
    const play = careTable('CARE_PLAY_ACTIVITIES');
    add('grooming and play lists are complete', grooming.length === 10 && play.length === 10
      && grooming.every((row) => row.icon && row.gains && row.gains.length)
      && play.every((row) => row.icon && row.gains && row.gains.length && Number(row.cost) > 0),
      `${grooming.length} grooming · ${play.length} play`);

    const sleepStates = careTable('CARE_SLEEP_STATES');
    const realms = careTable('CARE_DREAM_REALMS');
    add('the sleep ladder has ten states and six dream realms', sleepStates.length === 10 && realms.length === 6,
      `${sleepStates.length} states · ${realms.length} realms`);

    const personalities = careTable('CARE_PERSONALITIES');
    add('twenty care personalities each have a food, a bonus and two likes', personalities.length === 20
      && new Set(personalities.map((row) => row.key)).size === 20
      && personalities.every((row) => row.icon && row.food && row.bonus && row.likes && row.likes.length === 2),
      `${personalities.length} personalities`);

    const tracks = careTable('CARE_TRAINING_TRACKS');
    const ranks = careTable('CARE_TRAINING_RANKS');
    const ranksRising = ranks.every((row, i) => i === 0 || Number(row.min) > Number(ranks[i - 1].min));
    add('ten training tracks climb ten rising ranks', tracks.length === 10 && ranks.length === 10 && ranksRising
      && ranks.every((row, i) => row.rank === i + 1),
      `${tracks.length} tracks · ${ranks.length} ranks · top ${ranks.length ? ranks[ranks.length - 1].name : 'missing'}`);

    const habitats = careTable('CARE_HABITATS');
    add('all fifteen habitats carry an icon, matches and a bonus', habitats.length === 15
      && new Set(habitats.map((row) => row.key)).size === 15
      && habitats.every((row) => row.icon && row.matches && row.matches.length && row.bonus),
      `${habitats.length} habitats`);

    const streaks = careTable('CARE_STREAK_STEPS');
    const streakRising = streaks.every((row, i) => i === 0 || Number(row.days) > Number(streaks[i - 1].days));
    add('the streak milestones climb to a thousand days', streaks.length === 10 && streakRising
      && streaks[streaks.length - 1].days === 1000,
      `${streaks.length} milestones · last ${streaks.length ? streaks[streaks.length - 1].days : 0}`);

    /* A milestone has to be a payout, not a label: each rung names coins or a
       snack the pantry actually stocks, so the claim has something to hand over. */
    const unpaidRungs = streaks.filter((step) => !(Number(step.coins) > 0)
      && !(step.snack && typeof SNACKS !== 'undefined' && SNACKS[step.snack] && Number(step.snacks) > 0));
    add('every streak milestone grants coins or pantry snacks', unpaidRungs.length === 0,
      `${streaks.filter((step) => Number(step.coins) > 0).length} coin rungs · ${streaks.filter((step) => step.snack).length} snack rungs`);

    const skills = careTable('CARE_COMPANION_SKILLS');
    const aura = careTable('CARE_AURA_LADDER');
    add('companion skills and aura levels rise with bond and care', skills.length === 9 && aura.length === 10
      && skills.every((row, i) => i === 0 || Number(row.bond) > Number(skills[i - 1].bond))
      && aura.every((row, i) => row.level === i + 1 && (i === 0 || Number(row.min) > Number(aura[i - 1].min))),
      `${skills.length} skills · ${aura.length} aura levels`);

    const hollowRequirements = careTable('CARE_HOLLOWBOND_REQUIREMENTS');
    const hollowRewards = careTable('CARE_HOLLOWBOND_REWARDS');
    add('the Hollowbond asks ten gates and pays eight rewards',
      hollowRequirements.length === 10 && hollowRewards.length === 8,
      `${hollowRequirements.length} gates · ${hollowRewards.length} rewards`);

    /* The live half: a seeded sprite resolves a full profile, a state and its
       own habitat without a stored stat block. */
    const target = typeof activeSprite === 'function' ? activeSprite() : null;
    const profile = typeof careProfileFor === 'function' ? careProfileFor(target) : null;
    const profileOk = Array.isArray(profile) && profile.length === 18
      && profile.every((row) => Number.isFinite(row.value) && row.value >= 0 && row.value <= 100);
    const state = typeof careStateFor === 'function' ? careStateFor(target) : null;
    add('a live sprite resolves all eighteen care stats', !!target && profileOk && !!state && !!state.name,
      `${profile ? profile.length : 0} stats · ${state ? state.name : 'no state'}`);

    /* The loop half: a care action has to leave a record a card can read, not
       only move a meter. The probe is a throwaway object, so the save is not
       touched by a suite. */
    const careProbe = {
      id: 'care-probe', name: 'Care Probe', element: 'sp_sprite', stage: 'baby', level: 5, bond: 40,
      needs: { hunger: 60, energy: 60, joy: 60, clean: 20 },
    };
    const careBrush = typeof careRecordAction === 'function' ? careRecordAction(careProbe, 'brush') : null;
    const carePlay = typeof careRecordAction === 'function' ? careRecordAction(careProbe, 'play') : null;
    const careProbeLive = typeof careStateFor === 'function' ? careStateFor(careProbe) : null;
    add('a care action records a streak, a log entry and the care state it moved',
      !!careBrush && !!carePlay && careBrush.key === 'brush' && carePlay.key === 'play'
        && careProbe.careStreak === 1 && Number(careProbe.careCounts?.brush) === 1 && Number(careProbe.careCounts?.play) === 1
        && Array.isArray(careProbe.careLog) && careProbe.careLog.length === 2 && careProbe.careLog[0].key === 'play'
        && careProbe.careState === (careProbeLive && careProbeLive.key) && typeof careProbe.careScore === 'number'
        && Number.isFinite(careProbe.careAura) && careProbe.careAura >= 1,
      careBrush ? `${careProbe.careLog.length} logged · streak ${careProbe.careStreak} · ${careBrush.before.name} → ${careBrush.after.name}` : 'no recorder');

    /* The streak is daily, not hourly: a late-night care and an early-morning
       one are two days, a repeated day changes nothing, a skipped day starts
       again at one, and the day it last counted survives normalization. */
    const dayProbe = {
      id: 'streak-probe', name: 'Streak Probe', element: 'sp_sprite', stage: 'adult', level: 5, bond: 40,
      needs: { hunger: 60, energy: 60, joy: 60, clean: 60 },
    };
    const at = (day, hour) => new Date(2026, 2, day, hour, 0, 0).getTime();
    const tick = (day, hour) => (typeof careRecordAction === 'function'
      ? careRecordAction(dayProbe, 'pet', { at: at(day, hour) }) : null);
    tick(10, 23);
    tick(11, 0);
    const afterTwoDays = Number(dayProbe.careStreak);
    tick(11, 22);
    const afterSameDay = Number(dayProbe.careStreak);
    tick(12, 23);
    const afterThreeDays = Number(dayProbe.careStreak);
    tick(15, 12);
    const afterGap = Number(dayProbe.careStreak);
    const streakSaved = typeof normalizeSprite === 'function' ? normalizeSprite(dayProbe) : null;
    add('the care streak counts calendar days and survives the save',
      afterTwoDays === 2 && afterSameDay === 2 && afterThreeDays === 3 && afterGap === 1
        && !!streakSaved && streakSaved.careStreak === 1
        && streakSaved.careStreakDay === '2026-3-15' && streakSaved.careStreakBest === 3,
      `1 → ${afterTwoDays} → ${afterThreeDays} → gap ${afterGap} · saved day ${streakSaved && streakSaved.careStreakDay} · best ${streakSaved && streakSaved.careStreakBest}`);

    /* A rung pays once: the claim hands back what the streak has reached, never
       the same rung twice, and the ledger survives normalization so a streak
       that breaks and climbs again is not paid a second time. */
    const payProbe = { careStreak: 3 };
    const firstPay = typeof careStreakClaim === 'function' ? careStreakClaim(payProbe) : [];
    const repeatPay = typeof careStreakClaim === 'function' ? careStreakClaim(payProbe) : [];
    payProbe.careStreak = 7;
    const nextPay = typeof careStreakClaim === 'function' ? careStreakClaim(payProbe) : [];
    payProbe.careStreak = 1;
    const rebuiltPay = typeof careStreakClaim === 'function' ? careStreakClaim(payProbe) : [];
    const paidSaved = typeof normalizeSprite === 'function'
      ? normalizeSprite(Object.assign({}, dayProbe, { careStreakPaid: [1, 3, 3, -2, 'x', 7] })) : null;
    add('the streak ladder pays each rung once and keeps the ledger',
      firstPay.map((step) => step.days).join(',') === '1,3' && repeatPay.length === 0
        && nextPay.map((step) => step.days).join(',') === '7' && rebuiltPay.length === 0
        && !!paidSaved && paidSaved.careStreakPaid.join(',') === '1,3,7',
      `${firstPay.length} due · ${repeatPay.length} repeat · +${nextPay.length} at 7 · rebuilt ${rebuiltPay.length} · saved ${paidSaved && paidSaved.careStreakPaid.join(',')}`);

    const habitat = typeof careHabitatFor === 'function' ? careHabitatFor(target) : null;
    const persona = typeof carePersonalityFor === 'function' ? carePersonalityFor(target) : null;
    const bondSkills = typeof careCompanionSkillsFor === 'function' ? careCompanionSkillsFor(10) : [];
    add('habitat, personality and companion skills resolve for a sprite',
      !!habitat && !!habitat.name && !!persona && !!persona.name && bondSkills.length >= 1,
      `${habitat ? habitat.name : 'no habitat'} · ${persona ? persona.name : 'no personality'} · ${bondSkills.length} skills at 10 bond`);

    /* The care sheet used to name its own habitat while the scene paid XP on
       a different one. The live reading has to be the same number the merge
       and the sheet both use, so a sprite in the wrong scene reads 10%. */
    const liveHab = typeof careHabitatLiveFor === 'function' ? careHabitatLiveFor(target) : null;
    const sceneHab = typeof habitatFor === 'function' ? habitatFor(target) : null;
    add('the care sheet reads the habitat the game pays for',
      !!liveHab && !!sceneHab && liveHab.percent === sceneHab.percent
        && liveHab.match === sceneHab.match && !!liveHab.sceneName
        && liveHab.percent >= 10 && liveHab.percent <= 100,
      `${liveHab ? `${liveHab.sceneName} ${liveHab.percent}% ${liveHab.match ? 'match' : 'mismatch'}` : 'no reading'} · merge ${sceneHab ? `${sceneHab.percent}%` : '?'}`);

    /* The care ladder printed perks for fourteen rungs while nothing read
       them. Every rung now pays an effect bag, and the printed "+N% XP" is
       parsed back out of the perk text so the number and the promise cannot
       drift into two different ladders. */
    const rungs = Array.isArray(window.CARE_STATE_LADDER) ? window.CARE_STATE_LADDER : [];
    const rungEffects = typeof CARE_STATE_EFFECTS !== 'undefined' && CARE_STATE_EFFECTS ? CARE_STATE_EFFECTS : {};
    const rungDrift = rungs.filter((row) => {
      const text = (row.perks || []).join(' ');
      const printed = /\+(\d+)% XP/.exec(text);
      const want = printed ? Number(printed[1]) / 100 : 0;
      const have = Number((rungEffects[row.key] || {}).xp) || 0;
      return Math.abs(want - have) > 0.0001;
    });
    add('every care rung pays the XP its perk prints', rungs.length === 14 && rungDrift.length === 0,
      `${rungDrift.length} drifted · ${list(rungDrift.map((row) => row.key))}`);

    const decayRungs = rungs.filter((row) => Number((rungEffects[row.key] || {}).decay) > 1);
    add('neglect is the only rung that speeds need decay',
      decayRungs.length === 1 && decayRungs[0].key === 'uncomfortable',
      `${decayRungs.length} fast-decay rungs · ${list(decayRungs.map((row) => row.key))}`);

    const cleanSprite = (pct) => ({
      level: 1, bond: pct, needs: { hunger: pct, energy: pct, joy: pct, clean: pct },
      hygiene: { hair: pct, teeth: pct, breath: pct },
    });
    const careBag = (sprite) => (typeof careEffectsFor === 'function' ? careEffectsFor(sprite) : null);
    const sweep = [0, 25, 50, 75, 100].map((pct) => careBag(cleanSprite(pct)));
    const sweepOk = sweep.every(Boolean)
      && sweep.every((bag, i) => i === 0 || bag.xp >= sweep[i - 1].xp - 1e-9)
      && sweep[0].xp === 1 && sweep[4].xp > 1.3;
    add('care effects climb from a cold nest to a hollowbond', sweepOk,
      sweep.map((bag) => (bag ? `${Math.round((bag.xp - 1) * 100)}%` : '—')).join(' → '));

    const bare = careBag(cleanSprite(0));
    const richCare = careBag(cleanSprite(100));
    const allowedKeys = new Set([
      ...(typeof EFFECT_COIN_KEYS !== 'undefined' ? EFFECT_COIN_KEYS : []),
      ...(typeof EFFECT_MULTIPLIER_KEYS !== 'undefined' ? EFFECT_MULTIPLIER_KEYS : []),
    ]);
    const strayKeys = Object.keys(richCare || {}).filter((key) => !allowedKeys.has(key));
    add('the care bag only pays keys the effect merge understands',
      allowedKeys.size > 0 && strayKeys.length === 0 && bare.petCoins === 0 && bare.gameCoins === 0
        && richCare.petCoins >= 2 && richCare.gameCoins >= 4,
      `${strayKeys.length} stray · bare ${bare.petCoins}/${bare.gameCoins} · full ${richCare.petCoins}/${richCare.gameCoins}`);

    /* Merged for real: two sprites on the same bond line but different care
       scores must earn different XP, and the bond rank is held equal so only
       the care bag can be the difference. */
    const careXp = (needs) => {
      const sprite = Object.assign({}, target, { bond: 100, needs: Object.assign({}, target.needs, { hunger: needs, energy: needs, joy: needs, clean: needs }) });
      return typeof spriteEffects === 'function' ? spriteEffects(sprite).xp || 1 : 1;
    };
    const lowCareXp = careXp(5);
    const highCareXp = careXp(100);
    add('a cared-for sprite out-earns the same sprite left cold', highCareXp > lowCareXp + 0.05,
      `${lowCareXp.toFixed(2)}× → ${highCareXp.toFixed(2)}× XP at equal bond`);

    const gainAt = (bond) => (typeof careEffectsFor === 'function' ? careEffectsFor({ level: 1, bond, needs: { hunger: 100, energy: 100, joy: 100, clean: 100 } }) : null);
    const novice = gainAt(0);
    const veteran = gainAt(100);
    const skillCounts = [0, 25, 50, 75, 100].map((bond) => (typeof careCompanionSkillsFor === 'function' ? careCompanionSkillsFor(bond).length : -1));
    add('companion skills pay coins only once they are unlocked',
      !!novice && !!veteran && novice.gameCoins === 0 && novice.petCoins === 0
        && veteran.gameCoins >= 4 && veteran.petCoins >= 2
        && skillCounts.every((count, i) => i === 0 || count >= skillCounts[i - 1]) && skillCounts[4] === 9,
      `${skillCounts.join('/')} skills · coins ${novice ? novice.gameCoins : '?'} → ${veteran ? veteran.gameCoins : '?'}`);

    /* Hatch system. The bands are the shipped ladder read sideways, so every
       band must name a rarity that exists and every band must actually roll a
       family row; a band with no breed is an egg that hatches nothing. */
    const table = (name) => (typeof window[name] !== 'undefined' && Array.isArray(window[name]) ? window[name] : []);
    const bands = table('HATCH_EGG_BANDS');
    const bandsFall = bands.every((band, i) => i === 0 || Number(band.chance) < Number(bands[i - 1].chance));
    const bandsOk = bands.length === 7 && bandsFall && bands[0].chance === 60 && bands[6].chance === 0.01
      && bands.every((band) => band.icon && band.rarity && RARITY_SPEC[band.rarity]
        && band.bonuses.length && band.contents.length
        && Math.round(band.contents.reduce((sum, row) => sum + row.weight, 0)) === 100);
    add('seven egg bands fall 60% to 0.01% and each names a live rarity', bandsOk,
      `${bands.length} bands · ${bands[0] ? `${bands[0].chance}%` : '?'} → ${bands[6] ? `${bands[6].chance}%` : '?'}`);

    const emptyBands = bands.filter((band) => (typeof hatchBandBreeds === 'function' ? hatchBandBreeds(band.key).length : 0) === 0);
    add('every egg band hatches a real family row', bands.length === 7 && emptyBands.length === 0,
      `${emptyBands.length} empty · ${list(emptyBands.map((band) => band.name))}`);

    const pity = table('HATCH_PITY_RULES');
    add('pity climbs 15 / 50 / 150 / 500 and every rule names a band',
      pity.length === 4 && pity.map((rule) => rule.eggs).join(',') === '15,50,150,500'
        && pity.every((rule) => bands.some((band) => band.key === rule.key)),
      `${pity.map((rule) => `${rule.name} ${rule.eggs}`).join(' · ')}`);

    /* The codex prints "guaranteed within N eggs", so the rule has to count:
       one short is not ready, the threshold egg is, and the count cannot go
       negative after it. */
    const pityBefore = typeof hatchPityProgress === 'function' ? hatchPityProgress('rare', 14) : null;
    const pityAt = typeof hatchPityProgress === 'function' ? hatchPityProgress('rare', 15) : null;
    const pityFresh = typeof hatchPityProgress === 'function' ? hatchPityProgress('rare', 0) : null;
    const pityUnknown = typeof hatchPityProgress === 'function' ? hatchPityProgress('nope', 99) : null;
    add('egg pity counts down and guarantees exactly at its threshold',
      !!pityBefore && pityBefore.ready === false && pityBefore.remaining === 1
        && !!pityAt && pityAt.ready === true && pityAt.remaining === 0 && pityAt.eggs === 15
        && !!pityFresh && pityFresh.remaining === 15
        && pityUnknown === null,
      `14 eggs ${pityBefore && pityBefore.remaining} left · 15 eggs ready ${pityAt && pityAt.ready} · unknown ${pityUnknown === null ? 'none' : 'resolved'}`);

    /* The counters are the save's, so they are clamped on read and stepped by
       the band a shell actually hatched at: a hit clears its band and every
       band below it, each band above it moves one egg closer, and a counter
       stops at its own threshold instead of running past it. */
    const pityClean = typeof hatchPityClean === 'function'
      ? hatchPityClean({ rare: 99, epic: -4, legendary: 'x', mythic: 3.7, bogus: 12 }) : null;
    const pityStep = typeof hatchPityAfter === 'function'
      ? hatchPityAfter({ rare: 4, epic: 4, legendary: 4, mythic: 4 }, 'common') : null;
    const pityHit = typeof hatchPityAfter === 'function'
      ? hatchPityAfter({ rare: 9, epic: 20, legendary: 30, mythic: 40 }, 'epic') : null;
    const pityCap = typeof hatchPityAfter === 'function'
      ? hatchPityAfter({ rare: 15, epic: 0, legendary: 0, mythic: 0 }, 'common') : null;
    const pityDueHigh = typeof hatchPityDue === 'function'
      ? hatchPityDue({ rare: 15, epic: 50, legendary: 9, mythic: 0 }) : null;
    const pityDueNone = typeof hatchPityDue === 'function' ? hatchPityDue(null) : 'missing';
    add('egg pity counters clamp, step, cap and clear at their band',
      !!pityClean && pityClean.rare === 15 && pityClean.epic === 0 && pityClean.legendary === 0
        && pityClean.mythic === 3 && pityClean.bogus === undefined
        && !!pityStep && pityStep.rare === 5 && pityStep.epic === 5 && pityStep.mythic === 5
        && !!pityHit && pityHit.rare === 0 && pityHit.epic === 0
        && pityHit.legendary === 31 && pityHit.mythic === 41
        && !!pityCap && pityCap.rare === 15
        && pityDueHigh === 'epic' && pityDueNone === null,
      `clean ${JSON.stringify(pityClean)} · common ${JSON.stringify(pityStep)} · epic hit ${JSON.stringify(pityHit)} · capped ${pityCap && pityCap.rare} · due ${pityDueHigh}`);

    /* Worst-case luck must not inflate the ladder: a thousand dry band eggs
       leave every counter at its ceiling, so a guarantee stays a fixed price
       instead of a streak that runs past its rule and pays repeatedly. */
    let pityWalk = { rare: 0, epic: 0, legendary: 0, mythic: 0 };
    for (let i = 0; i < 1000; i += 1) pityWalk = hatchPityAfter(pityWalk, 'common');
    add('a thousand dry eggs cap every pity counter at its own rule',
      HATCH_PITY_RULES.every((rule) => pityWalk[rule.key] === rule.eggs)
        && hatchPityDue(pityWalk) === 'mythic',
      `${JSON.stringify(pityWalk)} · due ${hatchPityDue(pityWalk)}`);

    /* The care card's next rung is the first skill the bond has not reached, so
       the line cannot name a skill the ladder places somewhere else. */
    const nextSkillStart = typeof careNextSkillFor === 'function' ? careNextSkillFor({ bond: 0 }) : null;
    const nextSkillMid = typeof careNextSkillFor === 'function' ? careNextSkillFor({ bond: 25 }) : null;
    const nextSkillEnd = typeof careNextSkillFor === 'function' ? careNextSkillFor({ bond: 100 }) : null;
    add('the next companion rung is the next unearned skill',
      !!nextSkillStart && nextSkillStart.key === CARE_COMPANION_SKILLS[0].key && nextSkillStart.toGo === 10
        && !!nextSkillMid && nextSkillMid.bond === 40 && nextSkillMid.toGo === 15
        && nextSkillEnd === null,
      `${nextSkillStart && nextSkillStart.key} +${nextSkillStart && nextSkillStart.toGo} · ${nextSkillMid && nextSkillMid.key} · ${nextSkillEnd}`);

    /* A rank that is only a label is dead progression data: crossing one has to
       pay, and standing still on one must not pay again. */
    const rankCross = typeof hatchRankPayout === 'function' ? hatchRankPayout(9, 25) : null;
    const rankStay = typeof hatchRankPayout === 'function' ? hatchRankPayout(26, 26) : null;
    const rankStart = typeof hatchRankPayout === 'function' ? hatchRankPayout(0, 1) : null;
    add('each rank a level-up crosses pays once',
      Array.isArray(rankCross) && rankCross.map((row) => row.rank.rank).join(',') === 'E,D'
        && rankCross.every((row) => Number(row.coins) > 0)
        && Array.isArray(rankStay) && rankStay.length === 0
        && Array.isArray(rankStart) && rankStart.length === 1 && rankStart[0].rank.key === 'f'
        && rankStart[0].coins === 0,
      `${rankCross && rankCross.map((row) => `${row.rank.rank}+${row.coins}`).join(' · ')} · still ${rankStay && rankStay.length} · start ${rankStart && rankStart.length ? rankStart[0].rank.rank : '?'}`);

    /* One ladder, not two: the six growth tiers name the stages they cover, in
       stage order and without a repeat, so the codex is a reading of
       STAGE_ORDER rather than a second set of level bands beside it. */
    const stages = table('HATCH_GROWTH_STAGES');
    const covered = stages.flatMap((stage) => stage.stages || []);
    const stagesOk = stages.length === 6
      && stages.every((stage, i) => stage.tier === i + 1 && stage.icon && stage.unlocks.length
        && Array.isArray(stage.stages))
      && stages[0].stages.length === 0
      && covered.join(',') === STAGE_ORDER.join(',');
    add('the six growth tiers cover the one stage ladder in order', stagesOk,
      `${stages.length} tiers · ${covered.length}/${STAGE_ORDER.length} stages`);

    /* A tier and a level agree: the level picks the stage, the stage picks the
       tier, so no sprite reads as one stage on its card and another in the
       codex. */
    const stageTierDrift = STAGE_ORDER.filter((key) => {
      const byStage = typeof hatchGrowthStageFor === 'function' ? hatchGrowthStageFor(STAGE_LEVEL[key], key) : null;
      const byLevel = typeof hatchGrowthStageFor === 'function' ? hatchGrowthStageFor(STAGE_LEVEL[key]) : null;
      return !byStage || !byStage.stages.includes(key) || !byLevel || byLevel.tier !== byStage.tier;
    });
    const eggTier = typeof hatchGrowthStageFor === 'function' ? hatchGrowthStageFor(0, 'egg') : null;
    add('a stage and its level resolve the same growth tier', stageTierDrift.length === 0
      && !!eggTier && eggTier.tier === 1,
      `${STAGE_ORDER.length - stageTierDrift.length}/${STAGE_ORDER.length} stages · egg tier ${eggTier ? eggTier.tier : '?'}`);

    const paths = table('HATCH_EVOLUTION_PATHS');
    add('six evolution paths each carry traits and a final form', paths.length === 6
      && new Set(paths.map((path) => path.key)).size === 6
      && paths.every((path) => path.icon && path.traits.length >= 2 && path.form),
      `${paths.length} paths · forms ${list(paths.map((path) => path.form))}`);

    const hatchRanks = table('HATCH_RANKS');
    add('nine ranks climb F to SSS', hatchRanks.length === 9
      && hatchRanks[0].rank === 'F' && hatchRanks[8].rank === 'SSS'
      && hatchRanks.every((rank, i) => i === 0 || Number(rank.min) > Number(hatchRanks[i - 1].min)),
      `${hatchRanks.length} ranks · top ${hatchRanks.length ? hatchRanks[8].name : 'missing'}`);

    const mutations = table('HATCH_MUTATIONS');
    /* The table grows with new families, so the count is not the contract: the
       odds, uniqueness and the rarest-hit-wins rule are. */
    const mutationsOk = mutations.length > 0
      && new Set(mutations.map((row) => row.key)).size === mutations.length
      && mutations.every((row) => row.icon && row.effect && row.tier && Number(row.odds) > 1);
    const chanceOk = mutations.every((row) => Math.abs((typeof hatchMutationChance === 'function' ? hatchMutationChance(row.key) : 0) - 1 / row.odds) < 1e-9);
    const rarest = mutations.reduce((top, row) => (!top || row.odds > top.odds ? row : top), null);
    const rarestWins = !!rarest && typeof rollHatchMutation === 'function' && rollHatchMutation(() => 0)?.key === rarest.key;
    const noneOnHighRoll = typeof rollHatchMutation === 'function' && rollHatchMutation(() => 0.99) === null;
    add('hatch mutations roll with exact odds and the rarest hit wins', mutationsOk && chanceOk && rarestWins && noneOnHighRoll,
      `${mutations.length} mutations · top 1/${rarest ? rarest.odds.toLocaleString() : 0}`);

    const picked = typeof pickHatchMutation === 'function' ? pickHatchMutation(() => 0) : null;
    const fallback = typeof pickHatchMutation === 'function' ? pickHatchMutation(() => 0.99) : null;
    add('the hatch roll hands the egg a real MUTATIONS row',
      !!picked && !!rarest && picked.name === rarest.name && !!fallback && !!fallback.name && !!fallback.palette
        && (typeof MUTATIONS === 'undefined' || MUTATIONS.includes(fallback)),
      `${picked ? picked.name : 'none'} on a rare roll · ${fallback ? fallback.name : 'none'} otherwise`);

    const biomes = table('HATCH_BIOME_EGGS');
    add('five biome eggs each name a place and what they hold', biomes.length === 5
      && new Set(biomes.map((egg) => egg.key)).size === 5
      && biomes.every((egg) => egg.icon && egg.location && egg.contains.length),
      `${biomes.length} biomes · ${list(biomes.map((egg) => egg.location))}`);

    const ascension = table('HATCH_ASCENSION_TIERS');
    add('five ascension tiers rise in crystals', ascension.length === 5
      && ascension.every((tier, i) => i === 0 || Number(tier.crystals) > Number(ascension[i - 1].crystals))
      && (typeof hatchAscensionFor === 'function' ? hatchAscensionFor(24)?.name === ascension[4].name : false),
      `${ascension.length} tiers · ${ascension.length ? ascension[4].name : 'missing'} at 24 crystals`);

    const recipes = table('HATCH_FUSION_RECIPES');
    const recipesResolve = typeof hatchFusionFor === 'function'
      && recipes.every((recipe) => hatchFusionFor(recipe.parts)?.egg === recipe.egg)
      && hatchFusionFor(['nature', 'frost', 'storm']) === null;
    add('three fusion recipes resolve and an unknown trio does not', recipes.length === 3 && recipesResolve,
      `${recipes.length} recipes · ${list(recipes.map((recipe) => recipe.egg))}`);

    const liveStage = typeof hatchGrowthStageFor === 'function' ? hatchGrowthStageFor(target ? target.level : 0) : null;
    const liveRank = typeof hatchRankFor === 'function' ? hatchRankFor(target ? target.level : 0) : null;
    add('a live sprite resolves its growth stage and rank', !!liveStage && !!liveRank && !!liveStage.name && !!liveRank.rank,
      `${liveStage ? `tier ${liveStage.tier} ${liveStage.name}` : 'no stage'} · ${liveRank ? liveRank.rank : 'no rank'}`);

    /* Pity is the one hatch promise that is a guarantee rather than an odds
       table, so it is proved by simulation instead of inspected. A band egg is
       drawn, any due guarantee is paid exactly as Actions.buyTierEgg pays it, and
       the gap since the last hit at or above each band is asserted never to pass
       that band's stated threshold. The hopeless run is the worst case: every
       roll is the lowest band, so nothing but the counters can lift it. */
    const pityRules = Array.isArray(typeof HATCH_PITY_RULES !== 'undefined' ? HATCH_PITY_RULES : null)
      ? HATCH_PITY_RULES : [];
    const pityReady = typeof hatchPityDue === 'function' && typeof hatchPityAfter === 'function'
      && typeof hatchPityClean === 'function' && typeof hatchPityRank === 'function';
    add('the pity ladder counts four guarantees', pityReady && pityRules.length === 4
      && pityRules.every((rule, i) => i === 0 || rule.eggs > pityRules[i - 1].eggs)
      && pityRules.every((rule) => rule.name && hatchPityRank(rule.key) >= 0),
      pityRules.map((rule) => `${rule.name} ${rule.eggs}`).join(' · '));

    const pityBands = (typeof HATCH_EGG_BANDS !== 'undefined' ? HATCH_EGG_BANDS : []).map((band) => band.key);
    const pitySeed = (seed) => {
      let value = seed >>> 0;
      return () => {
        value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
        return value / 4294967296;
      };
    };
    const simulatePity = (rolls, nextBand) => {
      let pity = hatchPityClean(null);
      const gap = {};
      const paid = {};
      const worst = {};
      pityRules.forEach((rule) => { gap[rule.key] = 0; paid[rule.key] = 0; worst[rule.key] = 0; });
      const over = [];
      for (let i = 0; i < rolls; i += 1) {
        const due = hatchPityDue(pity);
        const band = due || nextBand(i);
        if (due) paid[due] = (paid[due] || 0) + 1;
        pityRules.forEach((rule) => {
          if (hatchPityRank(band) >= hatchPityRank(rule.key)) {
            gap[rule.key] = 0;
          } else {
            gap[rule.key] += 1;
            worst[rule.key] = Math.max(worst[rule.key], gap[rule.key]);
            if (gap[rule.key] > rule.eggs) over.push(`${rule.key} at egg ${i + 1}`);
          }
        });
        pity = hatchPityAfter(pity, band);
      }
      return { over, paid, worst };
    };

    const hopeless = simulatePity(1200, () => pityBands[0]);
    add('a hopeless streak pays every pity guarantee on time', pityReady
      && pityBands.length > 0 && hopeless.over.length === 0
      && pityRules.every((rule) => hopeless.paid[rule.key] > 0),
      `${hopeless.over.length} over threshold · paid ${pityRules.map((rule) => `${rule.name} ${hopeless.paid[rule.key]}`).join(' · ')}`);

    const random = pitySeed(20261127);
    const weights = (typeof HATCH_EGG_BANDS !== 'undefined' ? HATCH_EGG_BANDS : []).map((band) => Number(band.chance) || 0);
    const weightTotal = weights.reduce((sum, weight) => sum + weight, 0) || 1;
    const seeded = simulatePity(4000, () => {
      let point = random() * weightTotal;
      for (let i = 0; i < weights.length; i += 1) {
        point -= weights[i];
        if (point <= 0) return pityBands[i];
      }
      return pityBands[pityBands.length - 1];
    });
    add('a seeded streak never passes a pity threshold', pityReady && seeded.over.length === 0
      && pityRules.every((rule) => seeded.worst[rule.key] <= rule.eggs),
      seeded.over.length
        ? list(seeded.over)
        : pityRules.map((rule) => `${rule.name} longest ${seeded.worst[rule.key]}/${rule.eggs}`).join(' · '));

    const topped = hatchPityClean(null);
    pityRules.forEach((rule) => { topped[rule.key] = rule.eggs - 1; });
    const afterMythic = pityReady ? hatchPityAfter(topped, 'mythic') : {};
    const afterRare = pityReady ? hatchPityAfter(topped, 'rare') : {};
    add('a band hit resets exactly the counters it clears', pityReady
      && pityRules.every((rule) => afterMythic[rule.key] === 0)
      && afterRare.rare === 0 && afterRare.epic === topped.epic + 1,
      pityRules.map((rule) => `${rule.key} ${afterRare[rule.key]}`).join(' · '));

    const pityStrip = typeof hatchPityStripHTML === 'function' ? hatchPityStripHTML() : '';
    add('the hatch card prints every pity countdown', pityRules.length > 0
      && pityRules.every((rule) => pityStrip.includes(rule.name))
      && pityStrip.includes('guaranteed'),
      pityStrip ? pityStrip.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120) : 'no strip');

    /* Egg shells name what they hatch with one `pool` field: `wild` for the open
       roll, one of the three special tables, or a real element. A shell that
       forgets the field would silently roll wild, so it fails here instead. Two
       shells may share a pool at different prices, but never at one price — that
       is the same egg twice. */
    const eggShells = Object.entries(typeof EGG_TIERS !== 'undefined' ? EGG_TIERS : {})
      .map(([key, shell]) => ({ key, ...shell }));
    /* Tier eggs are a second real shop catalog: buyTierEgg charges their price
       and the Nest sells their shells. Their pool is the rank band they hatch
       from, so the same identity, pool and price gates read them too. */
    const tierEggs = Object.entries(typeof TIER_EGG_META !== 'undefined' ? TIER_EGG_META : {})
      .map(([key, egg]) => ({ key, ...egg }));

    /* The catalog key is what buyEgg looks up, and the stored id is the shell's
       own identity. A copy/paste shell can carry a duplicate id or an id that
       no longer matches its key without breaking the shop, so check both here. */
    const badIds = eggShells.filter((shell) => typeof shell.id !== 'string'
      || !shell.id || shell.id !== shell.key);
    const seenIds = new Set();
    const repeatedIds = new Set();
    eggShells.forEach((shell) => {
      if (seenIds.has(shell.id)) repeatedIds.add(shell.id);
      seenIds.add(shell.id);
    });
    const badTierIds = tierEggs.filter((egg) => typeof egg.id !== 'string'
      || !egg.id || egg.id !== egg.key);
    const seenTierIds = new Set();
    const repeatedTierIds = new Set();
    tierEggs.forEach((egg) => {
      if (seenTierIds.has(egg.id)) repeatedTierIds.add(egg.id);
      seenTierIds.add(egg.id);
    });
    add('every egg shell ID is unique and matches its key',
      eggShells.length > 0 && tierEggs.length > 0
      && badIds.length === 0 && badTierIds.length === 0
      && repeatedIds.size === 0 && repeatedTierIds.size === 0,
      [
        badIds.length ? `mismatched ${list(badIds.map((shell) => `${shell.key}:${shell.id === undefined ? 'no id' : shell.id}`))}` : '',
        repeatedIds.size ? `repeated ${list([...repeatedIds])}` : '',
        badTierIds.length ? `tier mismatched ${list(badTierIds.map((egg) => `${egg.key}:${egg.id === undefined ? 'no id' : egg.id}`))}` : '',
        repeatedTierIds.size ? `tier repeated ${list([...repeatedTierIds])}` : '',
      ].filter(Boolean).join(' · ') || `${eggShells.length} shells · ${tierEggs.length} tier eggs`);

    const specialPools = EGG_NAMED_POOLS;
    const badPools = eggShells.filter((shell) => typeof shell.pool !== 'string' || !shell.pool
      || (!specialPools.includes(shell.pool) && !ELEMENTS[shell.pool]));
    const badTierPools = tierEggs.filter((egg) => egg.pool !== egg.key
      || typeof tierEggBandPool !== 'function' || tierEggBandPool(egg.key).length === 0);
    add('every egg shell names a real hatch pool',
      eggShells.length > 0 && tierEggs.length > 0
      && badPools.length === 0 && badTierPools.length === 0,
      [
        badPools.length ? list(badPools.map((shell) => `${shell.key}:${typeof shell.pool === 'string' && shell.pool ? shell.pool : 'no pool'}`)) : '',
        badTierPools.length ? `tier ${list(badTierPools.map((egg) => `${egg.key}:${typeof egg.pool === 'string' && egg.pool ? egg.pool : 'no pool'}${typeof tierEggBandPool === 'function' && tierEggBandPool(egg.key).length ? '' : ' empty'}`))}` : '',
      ].filter(Boolean).join(' · ') || `${eggShells.length} shells · ${tierEggs.length} tier eggs`);

    /* Both shelves quote whole coins and the economy rounds to a 5-coin step:
       shell prices are hand-written, while type-egg prices are derived through
       discountedEggPrice. Check the values the shop actually charges. */
    const typeEggPrices = Object.entries(typeof TYPE_EGG_PRICE !== 'undefined' ? TYPE_EGG_PRICE : {})
      .map(([key, price]) => ({ key, price }));
    const badPrices = eggShells.concat(typeEggPrices)
      .filter((egg) => !Number.isInteger(egg.price) || egg.price <= 0 || egg.price % 5 !== 0);
    add('every shop egg price is a positive five-coin step',
      eggShells.length > 0 && typeEggPrices.length > 0 && badPrices.length === 0,
      list(badPrices.map((egg) => `${egg.key}:${egg.price}`))
        || `${eggShells.length} shells · ${typeEggPrices.length} type eggs`);

    /* Tier eggs are not all five-coin: the high Covenant ranks deliberately
       declare priceStep 1 so their exact ladder prices survive the sale. Gate
       each one against the step it declares instead of repricing it here. */
    const badTierPrices = tierEggs.filter((egg) => {
      const step = Number.isFinite(egg.priceStep) ? egg.priceStep : 5;
      return !Number.isInteger(step) || step <= 0
        || !Number.isInteger(egg.price) || egg.price <= 0 || egg.price % step !== 0;
    });
    add('every tier egg price follows its declared coin step',
      tierEggs.length > 0 && badTierPrices.length === 0,
      list(badTierPrices.map((egg) => `${egg.key}:${egg.price}/${egg.priceStep || 5}`))
        || `${tierEggs.length} tier eggs · ${new Set(tierEggs.map((egg) => egg.priceStep || 5)).size} steps`);

    /* The shop and buyEgg read this descriptor instead of keeping their own
       shelf lists. Every shell has to resolve to the shelf its pool names, and
       a shell with no usable pool must resolve to null so the purchase refuses
       rather than silently taking the open wild roll. */
    const badDraws = eggShells.filter((shell) => {
      const draw = typeof eggDrawFor === 'function' ? eggDrawFor(shell.key) : null;
      if (!draw || draw.shelf !== shell.pool) return true;
      if (shell.pool === 'wild') return draw.table !== null || draw.element !== null;
      if (draw.element) return draw.element !== shell.pool || draw.table !== null;
      return !Array.isArray(draw.table) || draw.table.length === 0;
    });
    add('every egg shell resolves to its declared shelf',
      typeof eggDrawFor === 'function' && badDraws.length === 0,
      list(badDraws.map((shell) => `${shell.key}:${shell.pool}`)) || `${eggShells.length} shells`);

    let noPoolDraw = 'not run';
    if (typeof eggDrawFor === 'function') {
      EGG_TIERS.__audit_no_pool = { ...EGG_TIERS.common };
      delete EGG_TIERS.__audit_no_pool.pool;
      try {
        noPoolDraw = eggDrawFor('__audit_no_pool');
      } finally {
        delete EGG_TIERS.__audit_no_pool;
      }
    }
    add('a shell with no pool cannot fall back to wild', noPoolDraw === null,
      noPoolDraw === null ? 'refused' : `resolved to ${noPoolDraw && noPoolDraw.shelf}`);

    const badRolls = eggShells.filter((shell) => {
      const draw = typeof eggDrawFor === 'function' ? eggDrawFor(shell.key) : null;
      if (!draw || typeof rollEggDraw !== 'function') return true;
      const roll = rollEggDraw(draw);
      if (!roll.element) return shell.pool !== 'wild';
      return draw.table ? !draw.table.includes(roll.element) : roll.element !== draw.element;
    });
    add('every non-wild shell rolls inside its declared pool',
      typeof rollEggDraw === 'function' && badRolls.length === 0,
      list(badRolls.map((shell) => `${shell.key}:${shell.pool}`)) || `${eggShells.length} shells`);

    /* Every rarity rung needs a second shell, or one band of the Nest is a
       single button. A shell's price is what puts it in a band, read through the
       same ladder the species eggs are priced against. */
    const shellsByRung = new Map();
    eggShells.forEach((shell) => {
      const rung = typeof eggRarityForPrice === 'function' ? eggRarityForPrice(shell.price) : 'unknown';
      shellsByRung.set(rung, (shellsByRung.get(rung) || 0) + 1);
    });
    const loneRungs = [...shellsByRung].filter(([, count]) => count < 2);
    add('each rarity rung sells more than one egg shell',
      typeof eggRarityForPrice === 'function' && shellsByRung.size > 0 && loneRungs.length === 0,
      loneRungs.map(([rung, count]) => `${rung}: ${count}`).join(' · ')
        || `${shellsByRung.size} rungs · ${eggShells.length} shells`);

    const poolPrices = new Map();
    eggShells.forEach((shell) => {
      const pool = specialPools.includes(shell.pool) ? shell.pool : `element:${shell.pool}`;
      const id = `${pool}|${shell.price}`;
      poolPrices.set(id, (poolPrices.get(id) || []).concat(shell.key));
    });
    const repeatedShells = [...poolPrices].filter(([, keys]) => keys.length > 1);
    add('no two egg shells sell one pool at one price',
      repeatedShells.length === 0,
      repeatedShells.map(([id, keys]) => `${id}: ${keys.join('/')}`).join(' · ')
        || `${poolPrices.size} pool-price pairs`);

    /* The care sheet's next-rung line has never been rendered by a test: the
       helper was checked, the markup was not. Open the real sheet on a sprite
       parked one point below a rung and read the line the player sees. */
    const careSkills = Array.isArray(typeof CARE_COMPANION_SKILLS !== 'undefined' ? CARE_COMPANION_SKILLS : null)
      ? CARE_COMPANION_SKILLS : [];
    let careLineOk = false;
    let careLineDetail = 'no sprite or no rungs';
    if (typeof openCareCodex === 'function' && target && careSkills.length > 1) {
      const anchor = careSkills[1];
      const parkedBond = Math.max(0, anchor.bond - 1);
      const firstUnearned = careSkills.find((skill) => parkedBond < skill.bond) || null;
      const originalBond = target.bond;
      target.bond = parkedBond;
      try {
        openCareCodex({ spriteId: target.id });
        const line = document.querySelector('[data-care-next-rung]');
        const text = line ? line.textContent.trim() : '';
        const expected = firstUnearned
          ? `Next rung: ${firstUnearned.icon} ${firstUnearned.name} at bond ${firstUnearned.bond} · ${firstUnearned.bond - parkedBond} to go`
          : 'Next rung: every companion skill is learned';
        careLineOk = !!line && text === expected;
        careLineDetail = text || 'no next-rung line in the sheet';
      } finally {
        if (typeof closeTopOverlay === 'function') closeTopOverlay();
        target.bond = originalBond;
      }
    }
    add('the care sheet names the first unearned rung with its countdown', careLineOk, careLineDetail);

  } catch (err) {
    add('sprite data audit completed', false, err && err.stack ? err.stack : String(err));
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
