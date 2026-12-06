/* Runs inside the real game frame after boot with a disposable save.

   RPG breeding: the same two parents must always print the same heir, and that
   heir keeps a gene and a species talent from each line, a habit from each
   parent, both power lists, the higher mutation level, and a share of the
   pair's stats. The bloodline must survive a save round-trip and reach both the
   battle profile and the companion codex. */

async function runBreedInheritTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });

  try {
    const a = findSprite('breed-parent-a');
    const b = findSprite('breed-parent-b');
    if (!a || !b) throw new Error('breeding fixture is incomplete');

    /* Identity and birth time are the only things allowed to differ between two
       prints of the same pair; everything a player can see must match. */
    const shape = (sprite) => JSON.stringify({
      element: sprite.element, breed: sprite.breed, palette: sprite.palette,
      pattern: sprite.pattern, accessory: sprite.accessory, personality: sprite.personality,
      size: sprite.size, variant: sprite.variant, shiny: sprite.shiny, mutation: sprite.mutation,
      hybrid: sprite.hybrid, gen: sprite.gen, gender: sprite.gender, fur: sprite.fur,
      furCover: sprite.furCover, bloodline: sprite.bloodline,
    });

    const first = buildChild(a, b);
    const second = buildChild(a, b);
    check('the same two parents print the same heir', shape(first) === shape(second),
      `${first.element}/${first.breed} vs ${second.element}/${second.breed}`);

    const line = first.bloodline;
    check('the heir records both parents',
      !!line && line.parents.length === 2
        && line.parents.includes('breed-parent-a') && line.parents.includes('breed-parent-b'),
      line ? line.parents.join(' + ') : 'no bloodline');

    const geneA = GENE_POWERS[a.element] && GENE_POWERS[a.element].name;
    const geneB = GENE_POWERS[b.element] && GENE_POWERS[b.element].name;
    check('the heir inherits a gene from each line',
      !!line && !!geneA && !!geneB && line.genes.includes(geneA) && line.genes.includes(geneB),
      line ? line.genes.join(' · ') : 'no genes');

    const talentOf = (sprite) => String(ELEMENTS[sprite.element].trait || '').split(/[—–]/)[0].trim();
    check('the heir inherits a species talent from each line',
      !!line && line.talents.includes(talentOf(a)) && line.talents.includes(talentOf(b)),
      line ? line.talents.join(' · ') : 'no talents');

    const habitA = HABITS[a.breed] && HABITS[a.breed].name;
    const habitB = HABITS[b.breed] && HABITS[b.breed].name;
    check('the heir inherits a habit from each parent',
      !!line && !!habitA && !!habitB && line.abilities.includes(habitA) && line.abilities.includes(habitB),
      line ? line.abilities.join(' · ') : 'no habits');
    check('the heir carries inherited powers', !!line && line.powers.length > 0,
      line ? line.powers.join(' · ') : 'no powers');
    check('the pedigree snapshots both parents',
      !!line && line.parentInfo.length === 2
        && line.parentInfo.some((info) => /Cinder/.test(info.name)) && line.parentInfo.some((info) => /Brine/.test(info.name))
        && line.parentInfo.every((info) => info.level === 10),
      line && line.parentInfo.map((info) => `${info.name} Lv${info.level}`).join(' · '));

    check('the mutation level carries from the stronger parent',
      !!line && line.mutationLevel >= 4, line ? `Lv ${line.mutationLevel}` : 'no level');

    const inheritedStats = line ? Object.keys(line.stats).filter((key) => line.stats[key] > 0) : [];
    check('the heir keeps a share of both parents stat lines',
      inheritedStats.includes('hp') && inheritedStats.includes('atk') && inheritedStats.length >= 4,
      inheritedStats.join(' · '));

    const withLine = puffleBattleProfile(first);
    const withoutLine = puffleBattleProfile({ ...first, bloodline: null });
    check('inherited stats reach the battle profile',
      withLine.hp > withoutLine.hp && withLine.bloodlineLevel >= 4,
      `HP ${withoutLine.hp} -> ${withLine.hp} · Lv ${withLine.bloodlineLevel}`);
    check('inherited stats reach the resolve pool',
      puffleResolvePool(withLine) > puffleResolvePool(withoutLine),
      `${Math.round(puffleResolvePool(withoutLine))} -> ${Math.round(puffleResolvePool(withLine))}`);

    /* A mutation level has to do something, or it is only a label. */
    const muted = puffleBattleProfile({ ...first, mutationLevel: 0, bloodline: { ...first.bloodline, mutationLevel: 0 } });
    check('mutation levels lift the whole battle line',
      withLine.mutationLevel >= 4 && withLine.hp > muted.hp && withLine.atk > muted.atk,
      `Lv ${withLine.mutationLevel}: ${muted.hp}/${muted.atk} -> ${withLine.hp}/${withLine.atk}`);

    /* The real preview path must be as stable as buildChild itself. */
    const previewOne = Actions.previewMerge(a.id, b.id);
    const previewTwo = Actions.previewMerge(a.id, b.id);
    check('the merge preview is stable',
      !previewOne.error && !previewTwo.error && !!previewOne.child
        && shape(previewOne.child) === shape(previewTwo.child),
      previewOne.error || 'two previews agree');
    check('the preview shows the lineage the child will keep',
      !!previewOne.child && !!previewOne.child.bloodline
        && previewOne.child.bloodline.mutationLevel >= 4,
      previewOne.child && previewOne.child.bloodline
        ? `Lv ${previewOne.child.bloodline.mutationLevel} · ${previewOne.child.bloodline.genes.length} genes`
        : 'no bloodline');

    /* A save round-trip must not drop the lineage, or a reload would re-roll it. */
    const kept = normalizeSprite({ ...previewOne.child });
    check('a reload keeps the bloodline',
      !!kept.bloodline && kept.bloodline.genes.length > 0
        && kept.bloodline.talents.length > 0 && kept.bloodline.stats.hp > 0,
      kept.bloodline ? `${kept.bloodline.genes.join(' · ')} · HP +${kept.bloodline.stats.hp}` : 'no bloodline');
    check('a reload keeps the mutation level', kept.mutationLevel >= 4, `Lv ${kept.mutationLevel}`);
    check('a reload keeps the pedigree snapshots',
      !!kept.bloodline && kept.bloodline.parentInfo.length === 2,
      kept.bloodline ? kept.bloodline.parentInfo.map((info) => info.name).join(' · ') : 'none');

    const pedigree = typeof lineageCardHTML === 'function' ? lineageCardHTML(kept) : '';
    check('the pedigree card names both parents and the inherited line',
      /data-lineage/.test(pedigree) && /Cinder/.test(pedigree) && /Brine/.test(pedigree)
        && /Inherited genes/.test(pedigree),
      pedigree.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120));

    const codex = typeof companionCodexRowsFor === 'function' ? companionCodexRowsFor(kept) : [];
    const abilities = codex.find((row) => row.key === 'abilities');
    check('the codex names the inherited line',
      !!abilities && /Inherited genes/.test(abilities.value) && /Mutation Lv/.test(abilities.value),
      abilities ? abilities.value.slice(0, 160) : 'no abilities row');
  } catch (err) {
    check('breeding inheritance regression completed', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
