/* Runs inside the real game frame after boot with a disposable save.

   Record-class duels: a printed Hollowdex sheet outclasses an ordinary pet, so
   a lower-band opponent is lifted to the player's total budget before the fight
   (same band fights as printed), and the card table is printed at the pet's
   class band. The result card must name the band. */

async function runDuelClassTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });

  try {
    const mortalSprite = findSprite('duel-mortal');
    const recordSprite = findSprite('duel-record');
    const peerSprite = findSprite('duel-record-peer');
    if (!mortalSprite || !recordSprite || !peerSprite) throw new Error('duel class fixture is incomplete');

    const mortal = puffleBattleProfile(mortalSprite);
    const record = puffleBattleProfile(recordSprite);
    const peer = puffleBattleProfile(peerSprite);
    check('a printed sheet reads as its record class',
      puffleDuelClass(record).name === 'Candy Skull', puffleDuelClass(record).name);
    check('an ordinary pet reads as the lowest class',
      puffleDuelClass(mortal).name === 'Common', puffleDuelClass(mortal).name);

    /* 1. Mismatched bands: the lower band is lifted, so the fight is real. */
    const mismatch = puffleDuelMatchup(record, mortal);
    check('a record pet against an ordinary rival is a class mismatch',
      !!mismatch && mismatch.matched === false && mismatch.scale > 50,
      mismatch && `scale ×${mismatch.scale}`);
    check('the lifted rival matches the record resolve pool',
      Math.abs(puffleResolvePool(mismatch.profile) - puffleResolvePool(record)) <= puffleResolvePool(record) * 0.02,
      `${Math.round(puffleResolvePool(mismatch.profile))} vs ${Math.round(puffleResolvePool(record))}`);
    check('the lifted rival matches the record power',
      Math.abs(pufflePower(mismatch.profile) - pufflePower(record)) <= pufflePower(record) * 0.02,
      `${Math.round(pufflePower(mismatch.profile))} vs ${Math.round(pufflePower(record))}`);
    check('the lifted rival keeps its own build shape',
      mismatch.profile.atk > mortal.atk && mismatch.profile.hp > mortal.hp
        && mismatch.profile.family === mortal.family,
      `atk ${mortal.atk} -> ${mismatch.profile.atk}`);
    check('the mismatch is no longer a two-hit guaranteed win',
      puffleStrikePercent(record, mismatch.profile) < 45,
      `strike ${puffleStrikePercent(record, mismatch.profile)}% (raw ${puffleStrikePercent(record, mortal)}%)`);
    check('both sides need a comparable number of clean hits',
      Math.abs(puffleStrikePercent(record, mismatch.profile) - puffleStrikePercent(mismatch.profile, record)) <= 2,
      `${puffleStrikePercent(record, mismatch.profile)}% vs ${puffleStrikePercent(mismatch.profile, record)}%`);
    check('the win chance at the matched band is a real fight',
      puffleWinChance(record, mismatch.profile) > 5 && puffleWinChance(record, mismatch.profile) < 95,
      `${puffleWinChance(record, mismatch.profile)}%`);
    check('the mismatch note names both classes and the lift',
      /Candy Skull vs Common class/.test(mismatch.note) && /lifted/.test(mismatch.note),
      mismatch.note);
    const plain = { hp: 200, atk: 40, mag: 20, def: 20, res: 20, spd: 20, luck: 5, family: mortal.family };
    check('two ordinary pets get no class note',
      puffleDuelMatchup(mortal, plain).note === undefined,
      String(puffleDuelMatchup(mortal, plain).note));

    /* 2. The stronger side is never shrunk, so the underdog can still lose. */
    const underdog = puffleDuelMatchup(mortal, record);
    check('an underdog facing a stronger band is not inflated',
      underdog.scale === 1 && underdog.profile === record && /above your band/.test(underdog.note),
      `${underdog.scale} · ${underdog.note}`);

    /* 3. Same band: both sides fight as printed. */
    const sameBand = puffleDuelMatchup(record, peer);
    check('two sheets in the same band are matched with no scaling',
      sameBand.matched === true && sameBand.scale === 1 && sameBand.profile === peer,
      `${sameBand.note} · scale ${sameBand.scale}`);
    check('a matched band says so on the chip',
      /matched band/.test(sameBand.note), sameBand.note);

    /* 4. The quest guardian duel prints the band on its odds strip, because the
          strike and type chips alone cannot say that a Vault sheet outranks the
          guardian. This is the screen the chip belongs on. */
    if (typeof openGuardianDuel === 'function') {
      openGuardianDuel('grove');
      const oddsRow = document.querySelector('[data-duel-odds]');
      const bandChip = oddsRow ? oddsRow.querySelector('[data-duel-class]') : null;
      check('the guardian duel odds strip names the band',
        !!bandChip && /class/.test(bandChip.textContent), bandChip ? bandChip.textContent : 'no band chip');
      check('the band is named once on the odds strip',
        !!oddsRow && oddsRow.querySelectorAll('[data-duel-class]').length === 1,
        oddsRow ? `${oddsRow.querySelectorAll('[data-duel-class]').length} band chips` : 'no odds row');
      if (typeof closeAllOverlays === 'function') closeAllOverlays();
    } else {
      check('the guardian duel is available to print its band', false, 'openGuardianDuel missing');
    }

    /* 5. The card table is printed at the pet's band. */
    check('card hands scale with the class band',
      cardDuelBandPower(0) === 0 && cardDuelBandPower(11) === 22,
      `0 -> ${cardDuelBandPower(0)} · 11 -> ${cardDuelBandPower(11)}`);
    const bandDeck = cardDuelDeck(22);
    check('a band-scaled card hand keeps every element and the power offset',
      bandDeck.length === 5 && new Set(bandDeck.map((card) => card.element)).size === 3
        && bandDeck.every((card) => card.power >= 23 && card.power <= 31),
      bandDeck.map((card) => `${card.element}:${card.power}`).join(' '));
  } catch (err) {
    check('duel class regression completed', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
