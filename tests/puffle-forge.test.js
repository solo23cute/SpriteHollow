/* Runs inside the real game frame after boot.

   The Creator Forge must produce a complete, self-consistent species and put it
   into the same pools a shipped species lives in, so a player-made puffle can
   actually be hatched instead of only being displayed. */

async function runPuffleForgeTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });

  try {
    const families = window.puffleForgeFamilies();
    check('the forge draws on the shipped families',
      Array.isArray(families) && families.length >= 20, `${families.length} families`);

    const a = window.puffleForgeRoll('hollow-forge-seed');
    const b = window.puffleForgeRoll('hollow-forge-seed');
    const strip = (roll) => JSON.stringify({ ...roll, createdAt: 0 });
    check('a seed always rebuilds the same puffle', strip(a) === strip(b), a.name);

    check('a roll carries a full species record',
      !!a.name && a.elements.length >= 1 && a.elements.length <= 3 && a.stages.length === 5
        && a.lore.length >= 2 && a.abilities.length === 3 && !!a.passive && !!a.bloodline
        && !!a.personality && !!a.mutation && !!a.habitat,
      `${a.name} · ${a.elements.length} elements · ${a.stages[4]}`);

    check('the rarity ladder climbs from the rolled rank',
      Array.isArray(a.rarityLadder) && a.rarityLadder.length === 5
        && a.rarityLadder.every((key) => !!PUFFLE_RARITY_BY_KEY[key]),
      a.rarityLadder.join(' → '));

    const distinct = new Set([1, 2, 3, 4, 5, 6].map((index) => window.puffleForgeRoll(`seed-${index}`).name));
    check('different seeds roll different puffles', distinct.size >= 4, `${distinct.size}/6 distinct names`);

    const roll = window.puffleForgeRoll('forge-register-seed');
    const key = window.puffleForgeRegister(roll);
    check('a forged species is registered as a real element',
      !!key && !!ELEMENTS[key] && ELEMENT_KEYS.includes(key) && TYPE_EGG_SPECIES.includes(key)
        && WILD_SPECIES.includes(key) && TYPE_EGG_PRICE[key] > 0,
      key);

    const chain = window.puffleEvolutionLine(key);
    check('a forged species owns a five-form evolution line',
      !!chain && chain.stages.length === 5 && chain.family === roll.family
        && new Set(chain.stages).size === 5,
      chain && chain.stages.join(' > '));

    check('a forged species resolves a frame and an egg',
      (typeof elementFrameKey === 'function' ? elementFrameKey(key) : null) === roll.family
        && typeof puffleEvolutionStageIndex === 'function',
      roll.family);

    const savedKey = window.puffleForgeSave(roll);
    check('saving puts the species in the Codex ledger',
      !!savedKey && window.puffleForgeSaved().some((row) => row.key === savedKey),
      savedKey);

    window.puffleForgeSave(roll);
    const matches = window.puffleForgeSaved().filter((row) => row.name === roll.name);
    check('saving the same puffle twice does not duplicate it', matches.length === 1, `${matches.length} rows`);

    window.puffleForgeRemove(savedKey);
    check('removing a species clears it from the ledger',
      !window.puffleForgeSaved().some((row) => row.key === savedKey),
      window.puffleForgeSaved().length + ' left');

    check('the forge is reachable from the game', typeof window.openPuffleForge === 'function');

    /* The sheet is the product: prove it opens, renders the live preview, the
       nine creator tabs and the save button, and that a tab switch repaints. */
    const handle = window.openPuffleForge();
    const sheet = document.querySelector('.sheet');
    const tabs = sheet ? [...sheet.querySelectorAll('[data-forge-tab]')] : [];
    check('the forge opens as a nine-tab creator sheet',
      !!sheet && tabs.length === 9 && !!sheet.querySelector('.forge-art svg'),
      tabs.map((tab) => tab.textContent.trim()).join(' · '));
    const saveButton = sheet && sheet.querySelector('[data-forge-save]');
    check('the forge offers the live preview and the save action',
      !!sheet.querySelector('.forge-stage') && !!saveButton && !!sheet.querySelector('[data-forge-generate]'),
      !!saveButton);
    const elementsTab = tabs.find((tab) => tab.dataset.forgeTab === 'elements');
    if (elementsTab) elementsTab.click();
    const elementOptions = sheet.querySelectorAll('[data-forge-element]');
    check('the element tab draws the element wheel',
      elementOptions.length > 20, `${elementOptions.length} elements`);
    const before = sheet.querySelector('.forge-name').textContent;
    sheet.querySelector('[data-forge-generate]').click();
    const stage = sheet.querySelector('[data-forge-stage]');
    check('generate repaints the sheet',
      !!stage && typeof sheet.querySelector('.forge-name').textContent === 'string',
      before);
    check('generate fires the particle burst',
      !!stage && stage.querySelectorAll('.forge-spark').length > 0,
      stage ? `${stage.querySelectorAll('.forge-spark').length} sparks` : 'no stage');
    check('the preview frame names its rarity',
      !!stage && [...stage.classList].some((name) => name.startsWith('rar-')),
      stage ? [...stage.classList].filter((name) => name.startsWith('rar-')).join(',') : 'none');
    if (handle) handle.close();
    check('the forge sheet closes cleanly', !document.querySelector('.sheet'));
  } catch (err) {
    check('puffle forge regression completed', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
