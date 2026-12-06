/* Runs inside the real game frame after boot with a disposable save.

   The Vault gate: the Nest mints the next unminted Everything Vault record as
   an egg for coins, using the same roll as codex.html. The same number must mint
   the same puffle and its printed sheet every time — checked by minting #00001
   twice, hatching both, reloading through normalizeSprite, and comparing the
   sheet with codex.html's live __everything.VAULT. */

async function runVaultGateTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const SHEET_KEYS = ['hp', 'attack', 'magic', 'defense', 'resistance', 'speed', 'luck'];

  /* Everything that makes the puffle itself, in save order. born is the only
     field allowed to differ between two mints of the same number. */
  const identity = (sprite) => ({
    name: sprite.name,
    eggLabel: sprite.eggLabel,
    element: sprite.element,
    breed: sprite.breed,
    pattern: sprite.pattern,
    accessory: sprite.accessory,
    personality: sprite.personality,
    variant: sprite.variant,
    fur: sprite.fur,
    furCover: sprite.furCover,
    gender: sprite.gender,
    size: sprite.size,
    shiny: sprite.shiny,
    needs: sprite.needs,
    hollowdex: sprite.hollowdex,
    vaultNumber: sprite.vaultNumber,
  });

  const diff = (a, b) => Object.keys(a)
    .filter((key) => JSON.stringify(a[key]) !== JSON.stringify(b[key]))
    .join(',');

  try {
    check('the shared vault roll is loaded',
      !!window.VaultRecords && typeof VaultRecords.record === 'function');

    const number = nextUnmintedVaultNumber();
    check('the gate starts at record #00001', number === 1, `#${number}`);

    const record = vaultRecordFor(number);
    const again = vaultRecordFor(number);
    check('a number always rolls the same name', record.name === again.name, record.name);
    check('a number always rolls the same sheet',
      JSON.stringify(record.sheet) === JSON.stringify(again.sheet),
      `${record.sheet.hp} vs ${again.sheet.hp}`);
    check('the record prints a complete sheet',
      SHEET_KEYS.every((key) => Number(record.sheet[key]) > 0)
        && record.sheet.number === number && record.sheet.tier === record.tier,
      `${record.sheet.tier} · Lv ${record.sheet.level}`);

    state.coins = 4000;
    const wallet = state.coins;
    const first = Actions.mintVaultEgg();
    check('the gate mints the next record as an egg',
      first.ok && first.number === number && first.egg && first.egg.stage === 'egg',
      first.ok ? `#${first.number}` : first.reason);
    check('the mint charges its cost',
      state.coins === wallet - first.cost, `${wallet} -> ${state.coins} (cost ${first.cost})`);
    check('the egg carries the printed sheet',
      JSON.stringify(first.egg.hollowdex) === JSON.stringify(record.sheet),
      `${first.egg.hollowdex && first.egg.hollowdex.hp}`);
    check('the egg is labelled with its vault number',
      first.egg.eggLabel === 'Vault #00001' && first.egg.vaultNumber === 1,
      `${first.egg.eggLabel} · ${first.egg.vaultNumber}`);
    check('the next unminted number moves on',
      nextUnmintedVaultNumber() === 2, `#${nextUnmintedVaultNumber()}`);

    /* The same number again: pull the egg back out and mint a fresh one. */
    const minted = identity(first.egg);
    state.sprites = state.sprites.filter((sprite) => sprite.id !== first.egg.id);
    state.coins = wallet;
    const second = Actions.mintVaultEgg();
    const reminted = identity(second.egg);
    check('the same number mints the same egg',
      diff(minted, reminted) === '', diff(minted, reminted) || 'identical');
    check('the same number mints the same id', second.egg.id === first.egg.id);

    /* Hatch both: the puffle and its sheet must still agree. */
    first.egg.hatch = 100;
    second.egg.hatch = 100;
    const hatchedFirst = hatchEggRaw(first.egg);
    const hatchedSecond = hatchEggRaw(second.egg);
    check('both vault eggs hatch', hatchedFirst.ok && hatchedSecond.ok);
    const hatchedA = identity(first.egg);
    const hatchedB = identity(second.egg);
    check('the hatched puffles are identical', diff(hatchedA, hatchedB) === '', diff(hatchedA, hatchedB));
    check('the hatchling keeps the printed sheet',
      SHEET_KEYS.every((key) => first.egg.hollowdex[key] === record.sheet[key]),
      SHEET_KEYS.map((key) => `${key}:${first.egg.hollowdex[key]}`).join(' '));
    check('the battle profile reads the printed sheet',
      puffleBattleProfile(first.egg).total === puffleBattleProfile(second.egg).total,
      `${puffleBattleProfile(first.egg).total}`);

    /* A reload runs normalizeSprite; the record stamp and sheet must survive. */
    const reloaded = normalizeSprite(JSON.parse(JSON.stringify(first.egg)));
    check('the record survives a reload',
      reloaded.vaultNumber === 1 && reloaded.hollowdex
        && SHEET_KEYS.every((key) => reloaded.hollowdex[key] === record.sheet[key]),
      reloaded.vaultNumber ? `#${reloaded.vaultNumber}` : 'lost');

    /* The same roll as codex.html: read the page's own generated record. */
    const frame = document.createElement('iframe');
    frame.style.cssText = 'position:absolute;width:1px;height:1px;left:-9999px;top:-9999px';
    frame.src = '/codex.html';
    document.body.appendChild(frame);
    /* codex.html is a full page boot. Neighbouring suites on a parallel gate
       starve the CPU, so a healthy boot can take far longer than it does alone;
       the budget below is generous on purpose and still well inside the
       runner's own timeout. The check is the content that arrives, not speed. */
    const started = Date.now();
    let codexWindow = null;
    while (Date.now() - started < 90000) {
      codexWindow = frame.contentWindow;
      if (codexWindow && codexWindow.__everything
        && Array.isArray(codexWindow.__everything.VAULT) && codexWindow.__everything.VAULT.length) break;
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    const codex = codexWindow && codexWindow.__everything
      ? codexWindow.__everything.VAULT[number - 1] : null;
    check('codex.html exposes its vault record', !!codex, codex ? 'loaded' : 'timed out');
    if (codex) {
      check('codex prints the same name', codex.name === record.name, `${codex.name} vs ${record.name}`);
      check('codex prints the same sheet',
        SHEET_KEYS.every((key) => codex.stats.numbers[key] === record.sheet[key]),
        `codex hp ${codex.stats.numbers.hp} vs ${record.sheet.hp}`);
      check('codex prints the same level', codex.level === record.level,
        `${codex.level} vs ${record.level}`);
      check('codex prints the same needs',
        codex.needs.food === record.needs.food && codex.needs.rest === record.needs.rest
          && codex.needs.joy === record.needs.joy && codex.needs.clean === record.needs.clean,
        JSON.stringify(codex.needs));

      /* Sample the far end of the roster too: every tier must agree, not only
         the first record. */
      [3358, 10000].forEach((sample) => {
        const mine = vaultRecordFor(sample);
        const theirs = codexWindow.__everything.VAULT[sample - 1];
        const agrees = theirs && theirs.name === mine.name && theirs.level === mine.level
          && theirs.tier.name === mine.tier
          && SHEET_KEYS.every((key) => theirs.stats.numbers[key] === mine.sheet[key]);
        check(`codex agrees on record #${sample}`, agrees,
          theirs ? `${theirs.name} · ${theirs.tier.name} · hp ${theirs.stats.numbers.hp} vs ${mine.sheet.hp}` : 'missing');
      });
    }
    frame.remove();

    /* The card itself: the Nest must show the next record and its price. */
    state.coins = 500;
    App.go('nest');
    let mount = null;
    const opened = Date.now();
    while (Date.now() - opened < 20000) {
      mount = document.querySelector('#nest-vault-gate');
      if (mount && mount.querySelector('[data-vault-mint]')) break;
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    const mintButton = mount && mount.querySelector('[data-vault-mint]');
    check('the Nest renders the Vault gate card', !!mintButton && /record #00002/.test(mount.textContent),
      mount ? mount.textContent.replace(/\s+/g, ' ').slice(0, 90) : 'missing');
    check('the gate names the next record and its cost',
      !!mintButton && /Mint Vault #00002/.test(mintButton.textContent) && /coins/.test(mintButton.textContent),
      mintButton ? mintButton.textContent.replace(/\s+/g, ' ').trim() : 'missing');

    state.coins = 0;
    const short = Actions.mintVaultEgg();
    check('a short wallet mints nothing',
      short.ok === false && short.reason === 'coins' && short.number === 2,
      `${short.reason} · #${short.number}`);
  } catch (err) {
    check('vault gate regression completed', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
