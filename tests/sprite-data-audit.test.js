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
    families.forEach((family) => {
      const members = (family.species || []).filter((key) => !!ELEMENTS[key]);
      if (!members.length) emptyFamilies.push(family.id);
      (family.species || []).forEach((key) => {
        if (!ELEMENTS[key]) ghostMembers.push(`${family.id}:${key}`);
        membership.set(key, (membership.get(key) || 0) + 1);
      });
    });
    add('every family member is a real species', ghostMembers.length === 0,
      `${ghostMembers.length} ghosts · ${list(ghostMembers)}`);
    add('no species family is empty', emptyFamilies.length === 0, list(emptyFamilies));

    const doubled = Array.from(membership.entries()).filter(([, count]) => count > 1).map(([key]) => key);
    add('no species belongs to two families', doubled.length === 0,
      `${doubled.length} doubled · ${list(doubled)}`);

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

  } catch (err) {
    add('sprite data audit completed', false, err && err.stack ? err.stack : String(err));
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
