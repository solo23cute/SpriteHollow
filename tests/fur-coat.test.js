/* Fur coats. Every puffle, at every stage and on every roster, wears fur: the
   old bare 'smooth' coat is gone, new pets roll a coat from the round ladder,
   and the six round coats added for the family roster all draw. */

async function runFurCoatTest() {
  const checks = [];
  const check = (name, ok, detail) => checks.push({ name, ok: !!ok, detail: detail || '' });
  const settle = () => new Promise((done) => setTimeout(done, 30));

  /* A plain, fully hatched sprite at each coat. */
  const base = () => ({
    id: 'fur-check', name: 'Fluff', element: 'normal', breed: 'puff', stage: 'baby',
    level: 5, xp: 0, hatch: 100, born: 1, personality: 'sunny',
    needs: { hunger: 80, energy: 80, joy: 80, clean: 80 },
  });

  const expected = ['puffle', 'cloud', 'tufty', 'silky', 'shaggy', 'curly', 'speckled',
    'plush', 'wavy', 'smooth', 'ultra', 'dream', 'round', 'pompom', 'sheep', 'downy',
    'bauble', 'moss'];
  const missing = expected.filter((key) => !FUR_STYLES[key]);
  check('every expected fur coat is registered', missing.length === 0, missing.join(', '));
  check('the coat ladder has at least eighteen styles', FUR_STYLE_KEYS.length >= 18, String(FUR_STYLE_KEYS.length));

  /* Each coat draws its fur layer, with several visible rings of fluff. */
  const drawn = FUR_STYLE_KEYS.map((fur) => {
    const markup = spriteSVG(Object.assign(base(), { id: 'fur-' + fur, fur }));
    return { fur, markup, rings: (markup.match(/starlit-fluff/g) || []).length };
  });
  const bare = drawn.filter((row) => !row.markup || row.rings === 0);
  check('every coat draws a fluff layer', bare.length === 0, bare.map((row) => row.fur).join(', '));
  const smooth = drawn.find((row) => row.fur === 'smooth');
  check('the smooth coat is furred too',
    !!smooth && /puff-tufts|starlit-fluff/.test(smooth.markup) && smooth.markup.length > 200,
    smooth ? String(smooth.markup.length) : 'missing');
  const thin = drawn.filter((row) => row.markup.length < 400);
  check('no coat renders a bare body', thin.length === 0, thin.map((row) => row.fur).join(', '));

  /* New puffle after new puffle rolls a coat, and the roster varies. */
  const rolled = [];
  for (let i = 0; i < 60; i += 1) rolled.push(makeSprite({ element: 'normal', breed: 'puff' }));
  const unknown = rolled.filter((sprite) => !FUR_STYLES[sprite.fur]);
  check('every new puffle has a real coat', unknown.length === 0, unknown.map((s) => s.fur).join(', '));
  const distinct = new Set(rolled.map((sprite) => sprite.fur));
  check('new puffles wear more than one coat', distinct.size >= 8, [...distinct].join(', '));
  const covered = rolled.every((sprite) => Number(sprite.furCover) >= 42 && Number(sprite.furCover) <= 100);
  check('every new coat has a coverage dial', covered,
    rolled.map((s) => s.furCover).slice(0, 8).join(', '));

  /* A save that predates coats still renders fur: the normalizer defaults it. */
  const legacy = normalizeSprite({ id: 'fur-legacy', element: 'normal', stage: 'baby', level: 2, hatch: 100, born: 1 });
  check('a save without a coat is defaulted to fur', !!FUR_STYLES[legacy.fur], legacy.fur);
  const legacyMarkup = spriteSVG(legacy);
  check('a legacy puffle still renders fur', /starlit-fluff/.test(legacyMarkup), String(legacyMarkup.length));

  /* The coats are visible in the roster render, not only on the stage. */
  const preview = document.createElement('div');
  preview.innerHTML = drawn.map((row) => row.markup).join('');
  document.body.appendChild(preview);
  await settle();
  const svgs = preview.querySelectorAll('svg');
  check('every coat renders an svg', svgs.length === drawn.length, `${svgs.length}/${drawn.length}`);
  preview.remove();

  return { pass: checks.every((c) => c.ok), checks };
}
