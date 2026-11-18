/* Runs inside the real game frame after boot with a disposable save.

   The cafe is part of the ordinary food market, so its prices and effects have
   to hold up against every other food as well as against one another. This
   audit also pins the stable ids and verifies that stocked cafe food survives a
   save round-trip; old inventories are counts keyed by those ids. */

async function runCafeEconomyTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const expectedCafeKeys = [
    'parlorslice', 'fishdog', 'pufflepasta', 'snowfortstew', 'coveburger', 'mountainchili',
    'creamsoda', 'berrytea', 'mintcocoa', 'orangefizz', 'pufflelatte',
    'pufflepop', 'snowcone', 'chocolatecoin', 'marshmallowpuff', 'candycanecrunch', 'frosteddonut',
  ];
  const effects = [
    ['hunger', 'food'],
    ['energy', 'rest'],
    ['joy', 'joy'],
  ];

  const strictlyDominates = (winner, loser) => {
    if (!winner || !loser || winner === loser) return false;
    let strict = false;
    const compare = (key, higherIsBetter) => {
      const a = Number(winner[key]) || 0;
      const b = Number(loser[key]) || 0;
      if (higherIsBetter ? a < b : a > b) return false;
      if (a !== b) strict = true;
      return true;
    };
    if (!compare('price', false)) return false;
    if (!compare('hunger', true)) return false;
    if (!compare('energy', true)) return false;
    if (!compare('joy', true)) return false;
    if (!compare('clean', true)) return false;
    if (!compare('bond', true)) return false;
    if (!compare('xp', true)) return false;
    /* Candy adds sugar and can morph the sprite, so a candy does not strictly
       dominate a non-candy even when its raw stat line is better. */
    if (winner.candy && !loser.candy) return false;
    return strict;
  };

  try {
    const cafeKeys = Object.keys(CAFE_FOODS);
    check('the cafe keeps its stable food ids',
      cafeKeys.length === expectedCafeKeys.length
        && expectedCafeKeys.every((key) => cafeKeys.includes(key) && FOODS[key] === CAFE_FOODS[key]),
      cafeKeys.join(', '));

    const marketKeys = FOOD_KEYS.filter((key) => FOODS[key] && !FOODS[key].giftOnly);
    const dominated = [];
    cafeKeys.forEach((loserKey) => {
      marketKeys.forEach((winnerKey) => {
        if (winnerKey === loserKey) return;
        if (strictlyDominates(FOODS[winnerKey], FOODS[loserKey])) {
          dominated.push(`${FOODS[loserKey].name} < ${FOODS[winnerKey].name}`);
        }
      });
    });
    check('no cafe food is strictly dominated by another food',
      dominated.length === 0,
      dominated.slice(0, 8).join(' · '));

    const cafeDominated = [];
    cafeKeys.forEach((loserKey) => {
      cafeKeys.forEach((winnerKey) => {
        if (winnerKey === loserKey) return;
        if (strictlyDominates(FOODS[winnerKey], FOODS[loserKey])) {
          cafeDominated.push(`${FOODS[loserKey].name} < ${FOODS[winnerKey].name}`);
        }
      });
    });
    check('no cafe food is strictly dominated by another cafe food',
      cafeDominated.length === 0,
      cafeDominated.slice(0, 8).join(' · '));

    const descriptionIssues = [];
    cafeKeys.forEach((key) => {
      const item = CAFE_FOODS[key];
      effects.forEach(([field, label]) => {
        const value = Number(item[field]) || 0;
        if (!value) return;
        const token = `${value > 0 ? '+' : ''}${value} ${label}`;
        if (!String(item.desc || '').includes(token)) descriptionIssues.push(`${key}: ${token}`);
      });
      const clean = Number(item.clean) || 0;
      if (clean) {
        const token = `${clean > 0 ? '+' : ''}${clean} clean`;
        if (!String(item.desc || '').includes(token)) descriptionIssues.push(`${key}: ${token}`);
      }
      const bond = Number(item.bond) || 0;
      if (bond) {
        const token = bond === 1 ? '+bond' : `+${bond} bond`;
        if (!String(item.desc || '').includes(token)) descriptionIssues.push(`${key}: ${token}`);
      }
    });
    check('cafe descriptions list every non-XP effect',
      descriptionIssues.length === 0,
      descriptionIssues.slice(0, 8).join(' · '));

    check('cafe candy prices match their small, high-joy portions',
      CAFE_CANDY_KEYS.every((key) => Number(CAFE_FOODS[key].price) >= 7)
        && CAFE_CANDY_KEYS.every((key) => Number(CAFE_FOODS[key].price) <= 9),
      CAFE_CANDY_KEYS.map((key) => `${key}=${CAFE_FOODS[key].price}`).join(', '));

    const allCafeKeys = Object.keys(CAFE_FOODS);
    const saved = JSON.parse(JSON.stringify(state));
    saved.started = true;
    saved.inventory = {
      snacks: { water: 2 },
      foods: Object.fromEntries(allCafeKeys.map((key, index) => [key, index + 1])),
    };
    const hydrated = hydrateSave(saved);
    check('existing cafe stock survives save hydration',
      allCafeKeys.every((key) => hydrated.inventory.foods[key] === saved.inventory.foods[key]),
      allCafeKeys.slice(0, 6).join(', '));

    check('a Club run still buys several cafe meals',
      typeof gameCoinBase === 'function'
        && gameCoinBase(0) >= 100
        && Math.max(...allCafeKeys.map((key) => CAFE_FOODS[key].price)) <= 18,
      `game base ${typeof gameCoinBase === 'function' ? gameCoinBase(0) : '?'} · top meal ${Math.max(...allCafeKeys.map((key) => CAFE_FOODS[key].price))}`);
  } catch (err) {
    check('cafe economy regression completed', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
