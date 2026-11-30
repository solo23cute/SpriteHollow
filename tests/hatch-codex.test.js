/* Hatch Codex sheet. The sheet is built from data-hatch-system.js, so this
   suite opens it on a level-30 sprite and checks that the seven bands, the
   growth ladder, the mutation table and the live NOW markers all render. */

function runHatchCodexTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });

  try {
    const sprite = typeof activeSprite === 'function' ? activeSprite() : null;
    /* The pity table reads the saved streak, so it prints how far the next
       guarantee is instead of only the ceiling. */
    state.eggPity = { rare: 3, epic: 50, legendary: 0, mythic: 0 };
    openHatchCodex({ spriteId: sprite ? sprite.id : undefined });

    const sheet = document.querySelector('.sheet');
    const text = sheet ? sheet.textContent : '';
    const rows = sheet ? sheet.querySelectorAll('.bond-rank-row') : [];
    const has = (needle) => text.includes(needle);

    check('the Hatch Codex sheet opens', !!sheet && has('Hatch Codex'),
      sheet ? `${rows.length} rows` : 'no .sheet');
    check('all seven egg bands are listed with their drops',
      ['Common Egg', 'Uncommon Egg', 'Rare Egg', 'Epic Egg', 'Legendary Egg', 'Mythic Egg', 'Secret Egg']
        .every((name) => has(name)) && has('60%') && has('0.01%'),
      'Common … Secret');
    check('pity, stages, ranks, mutations, biomes, ascension and fusion all render',
      has('Pity protection') && has('Growth stages') && has('Evolution paths') && has('Ranks')
        && has('Mutations') && has('Biome eggs') && has('Ascension') && has('Egg fusion') && has('Endgame chases'),
      'nine sections');
    check('the pity table prints the live streak from the save',
      has('12 to go') && has('due now'),
      'rare 12 to go · epic due now');
    check('the live sprite marks its own stage, rank and mutation',
      has('Lv 25–35') && has('Mature Sprite') && has('D · Woodland Sprite') && has('Golden'),
      `level ${sprite ? sprite.level : 0}`);
    check('every band shows breeds that actually hatch from it',
      has('hatches ') && !has('🌱 undefined'),
      'band breed lists');

    const atlas = sheet ? sheet.querySelector('[data-hatch-tier-atlas]') : null;
    const atlasRows = atlas ? atlas.querySelectorAll('.bond-rank-row') : [];
    const ladder = typeof RARITY_TIER_ORDER !== 'undefined' ? RARITY_TIER_ORDER : [];
    check('every rung of the rarity ladder is listed', ladder.length > 100
      && atlasRows.length === ladder.length
      && !!atlas && atlas.textContent.includes(`1. ${RARITY_SPEC[ladder[0]].name}`)
      && atlas.textContent.includes(`${ladder.length}. ${RARITY_SPEC[ladder[ladder.length - 1]].name}`),
      `${atlasRows.length} rows · ${ladder.length} rungs`);
    check('the ladder names the puffle food and toy the band asks for',
      !!atlas && atlas.textContent.includes('🍽️') && atlas.textContent.includes('🧸')
        && !atlas.textContent.includes('🍽️ undefined') && !atlas.textContent.includes('🧸 undefined'),
      'care notes on the ladder');

    /* The codex reads every rung and every band through the same shared breed
       contract as the roster, so a duplicated name, gene or family claim is a
       codex failure too rather than a roster-only guard. */
    const contract = typeof breedContractReport === 'function' ? breedContractReport() : null;
    check('the codex breeds share one contract of unique names, genes and family claims',
      !!contract && contract.ok
        && !!contract.duplicateNames && contract.duplicateNames.length === 0
        && !!contract.duplicateGenes && contract.duplicateGenes.length === 0
        && !!contract.membershipDuplicates && contract.membershipDuplicates.length === 0
        && !!contract.unclaimed && contract.unclaimed.length === 0,
      contract
        ? (contract.ok
          ? `${contract.rows} breeds · ${contract.bands} bands · ${contract.families} families`
          : contract.problems.slice(0, 5).join(' · '))
        : 'breedContractReport is not loaded');

    const close = sheet ? sheet.querySelector('[data-close]') : null;
    if (close) close.click();
  } catch (err) {
    check('the Hatch Codex sheet ran without throwing', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
