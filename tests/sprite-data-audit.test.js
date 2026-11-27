/* Sprite data reference audit.

   The creature database is built at load time from dozens of tables, and almost
   none of it cross-checks itself: a species can ship with no ability, a hybrid
   couple can name a parent that no longer exists, and a species family can list
   a key that nothing ever registered. None of those throw. They show up as a
   blank panel, a hybrid that never breeds, or a family card that counts one
   ghost. This suite walks the live registries and reports every dangling
   reference in one pass, so a fix pass has a list instead of a hunch. */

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

    /* One clock: a rarity resolves one ability tier and one gear tier, and the
       top rarity has to reach the top of both ladders or the endgame is short. */
    const rarityOrder = typeof RARITY_TIER_ORDER !== 'undefined' ? RARITY_TIER_ORDER : [];
    const unresolved = rarityOrder.filter((key) => !(typeof abilityTierForRarity === 'function' ? abilityTierForRarity(key) : null)
      || !(typeof gearTierForRarity === 'function' ? gearTierForRarity(key) : null));
    const topAbility = typeof abilityTierForRarity === 'function' && rarityOrder.length
      ? abilityTierForRarity(rarityOrder[rarityOrder.length - 1]) : null;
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
    const abilityRanks = rarityOrder.map((key) => (typeof abilityTierForRarity === 'function' ? abilityTierForRarity(key) : null))
      .filter(Boolean).map((tier) => tier.rank);
    add('every rarity rung owns its own ability tier',
      rarityOrder.length > 0 && abilityRanks.length === rarityOrder.length
        && new Set(abilityRanks).size === abilityRanks.length
        && abilityRanks.length === abilityLadder.length,
      `${abilityRanks.length} rungs · ${new Set(abilityRanks).size} distinct tiers`);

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

    const stages = table('HATCH_GROWTH_STAGES');
    const stagesOk = stages.length === 6
      && stages.every((stage, i) => stage.tier === i + 1 && stage.icon && stage.unlocks.length
        && (i === 0 ? stage.max === 0 : Number(stage.min) === Number(stages[i - 1].max) + 1))
      && stages[stages.length - 1].max === 100;
    add('six growth stages tile levels 0 to 100 without a gap', stagesOk,
      `${stages.length} stages · ${stages.length ? `${stages[0].name} → ${stages[stages.length - 1].name}` : 'missing'}`);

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
    const mutationsOk = mutations.length === 8
      && new Set(mutations.map((row) => row.key)).size === 8
      && mutations.every((row) => row.icon && row.effect && row.tier && Number(row.odds) > 1);
    const chanceOk = mutations.every((row) => Math.abs((typeof hatchMutationChance === 'function' ? hatchMutationChance(row.key) : 0) - 1 / row.odds) < 1e-9);
    const rarestWins = typeof rollHatchMutation === 'function' && rollHatchMutation(() => 0)?.key === 'hollowborn';
    const noneOnHighRoll = typeof rollHatchMutation === 'function' && rollHatchMutation(() => 0.99) === null;
    add('eight mutations roll with exact odds and the rarest hit wins', mutationsOk && chanceOk && rarestWins && noneOnHighRoll,
      `${mutations.length} mutations · top 1/${mutations.length ? mutations[mutations.length - 1].odds.toLocaleString() : 0}`);

    const picked = typeof pickHatchMutation === 'function' ? pickHatchMutation(() => 0) : null;
    const fallback = typeof pickHatchMutation === 'function' ? pickHatchMutation(() => 0.99) : null;
    add('the hatch roll hands the egg a real MUTATIONS row',
      !!picked && picked.name === 'Hollowborn' && !!fallback && !!fallback.name && !!fallback.palette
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

  } catch (err) {
    add('sprite data audit completed', false, err && err.stack ? err.stack : String(err));
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
