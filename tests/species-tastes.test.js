/* Species tastes and play parity.

   Ruffles name a dish they love, one they refuse, a favourite toy and a
   favourite minigame on every family. This suite proves those words reach the
   game: the hot path is a real food key, feeding it reports `loved`, feeding
   the refused dish reports `disliked` and costs Joy, and finishing the family's
   own minigame pays the same finishing bonus a Puffle gets from its comfort.
   It also proves the new species can be petted and hatched from their band, and
   that the Collection strip counts all three native species. */

async function runSpeciesTastesTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const short = (list) => (list.length ? list.slice(0, 6).join(' · ') : '');
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const families = typeof RUFFLE_FAMILIES !== 'undefined' ? RUFFLE_FAMILIES : [];
  const rows = typeof SPRITE_RUFFLE_FAMILY !== 'undefined' ? SPRITE_RUFFLE_FAMILY : [];
  const foods = typeof FOODS !== 'undefined' ? FOODS : {};

  /* A breed on its family's palette, awake and hungry, so a feed always lands. */
  const mount = (row, id, joy = 40) => {
    const sprite = {
      id, name: 'Taste Check', element: row.key, breed: 'puff', stage: 'baby',
      level: 1, xp: 0, bond: 20, hatch: 100, born: Date.now(),
      personality: 'sunny', needs: { hunger: 40, energy: 70, joy, clean: 80 },
    };
    state.sprites.push(sprite);
    state.activeId = state.activeId || id;
    return sprite;
  };
  const restoreNeeds = (sprite, joy) => {
    sprite.needs = { hunger: 40, energy: 70, joy, clean: 80 };
    sprite.asleep = false;
    return sprite;
  };

  try {
    state.coins = Math.max(Number(state.coins) || 0, 50000);

    const missingDish = families.filter((family) => !family.likedFood || !foods[family.likedFood]);
    const sameDish = families.filter((family) => family.dislikedFood && family.dislikedFood === family.likedFood);
    add('every Ruffle family loves a dish the kitchen actually sells',
      families.length === 42 && missingDish.length === 0 && sameDish.length === 0,
      short(missingDish.map((family) => family.id)) || `${families.length} liked, ${families.filter((family) => family.dislikedFood).length} refused`);

    const printedMismatch = rows.filter((row) => (row.likedFood && foods[row.likedFood].name !== row.likes)
      || (row.dislikedFood && foods[row.dislikedFood].name !== row.dislikes));
    add('the taste printed on the sheet is the dish the game feeds',
      printedMismatch.length === 0,
      short(printedMismatch.map((row) => row.key)) || 'sheet names match the catalogue');

    /* One breed of the first family that names both a favourite and a refusal. */
    const sample = rows.find((row) => row.likedFood && row.dislikedFood);
    const tasted = sample ? mount(sample, 'taste-main', 40) : null;
    const comforts = tasted && typeof puffleComfortsFor === 'function' ? puffleComfortsFor(tasted) : null;
    const neutral = Object.keys(foods).find((key) => key !== sample?.likedFood
      && key !== sample?.dislikedFood && !foods[key].giftOnly && !foods[key].rebirth
      && !(comforts && comforts.food && comforts.food.id === key));

    restoreNeeds(tasted, 40);
    const likedFeed = Actions.feed(tasted.id, sample.likedFood);
    add('feeding the loved dish reports a favourite',
      likedFeed.ok && likedFeed.loved === true && !likedFeed.disliked,
      likedFeed.ok ? `${foods[sample.likedFood].name} · loved=${likedFeed.loved}` : likedFeed.reason);

    restoreNeeds(tasted, 40);
    const neutralFeed = neutral ? Actions.feed(tasted.id, neutral) : null;
    add('an ordinary dish is not a favourite',
      !!neutralFeed && neutralFeed.ok && neutralFeed.loved === false,
      neutralFeed && neutralFeed.ok ? `${foods[neutral].name} · loved=false` : 'no neutral dish found');

    /* A feed that levels the sprite pays +8 Joy and +12 coins, which would hide
       the refusal; keep it below the next level so only the taste moves Joy. */
    tasted.level = 20;
    tasted.xp = 0;
    restoreNeeds(tasted, 70);
    const beforeJoy = tasted.needs.joy;
    const dislikedFeed = Actions.feed(tasted.id, sample.dislikedFood);
    add('feeding the refused dish is felt: reported and costed',
      dislikedFeed.ok && dislikedFeed.disliked === true && !dislikedFeed.loved && tasted.needs.joy < beforeJoy,
      dislikedFeed.ok ? `${foods[sample.dislikedFood].name} · joy ${beforeJoy} → ${tasted.needs.joy}` : dislikedFeed.reason);

    /* Puffles keep the comfort table: no new refusal may reach them. */
    const puffle = (typeof SPRITE_PUFFLE_FAMILY !== 'undefined' ? SPRITE_PUFFLE_FAMILY : [])[0];
    const puffleSprite = puffle ? mount(puffle, 'taste-puffle', 40) : null;
    restoreNeeds(puffleSprite, 40);
    const puffleFeed = puffleSprite ? Actions.feed(puffleSprite.id, Object.keys(foods)[0]) : null;
    add('a Puffle never catches the new refusal',
      !!puffleFeed && (!puffleFeed.ok || puffleFeed.disliked !== true),
      puffleFeed && puffleFeed.ok ? `disliked=${!!puffleFeed.disliked}` : 'no puffle row');

    /* The finishing bonus: same game as the family's favourite vs another. */
    const game = sample.favoriteGame;
    const other = Object.keys(GAME_INFO).find((key) => key !== game);
    state.activeId = tasted.id;
    /* Park at the level cap for both measured games: a level-up pays +8 Joy,
       which would otherwise swamp the favourite game's own finishing bonus. */
    tasted.level = MAX_LEVEL;
    tasted.xp = 0;
    restoreNeeds(tasted, 20);
    const favBefore = tasted.needs.joy;
    Actions.finishGame({ game, score: 4, coins: 6, xp: 4 });
    const favGain = tasted.needs.joy - favBefore;
    tasted.level = MAX_LEVEL;
    tasted.xp = 0;
    restoreNeeds(tasted, 20);
    const otherBefore = tasted.needs.joy;
    Actions.finishGame({ game: other, score: 4, coins: 6, xp: 4 });
    const otherGain = tasted.needs.joy - otherBefore;
    add('the family’s favourite minigame pays more than another game',
      favGain > otherGain && GAME_INFO[game],
      `${GAME_INFO[game].title} +${favGain} vs ${GAME_INFO[other].title} +${otherGain}`);

    /* Petting is the smallest care action; both new species must accept it. */
    const muffle = (typeof SPRITE_MUFFLE_FAMILY !== 'undefined' ? SPRITE_MUFFLE_FAMILY : [])[0];
    const muffleSprite = muffle ? mount(muffle, 'taste-muffle', 40) : null;
    const before = { ruffle: tasted.bond, muffle: muffleSprite ? muffleSprite.bond : 0 };
    const petRuffle = Actions.pet(tasted.id);
    const petMuffle = muffleSprite ? Actions.pet(muffleSprite.id) : null;
    add('a Ruffle and a Muffle both accept care',
      petRuffle.ok && tasted.bond > before.ruffle && (!petMuffle || (petMuffle.ok && muffleSprite.bond > before.muffle)),
      `ruffle ${before.ruffle} → ${tasted.bond}`);

    /* Band hatching is how a keeper actually gets one. */
    const unhatchable = rows.filter((row) => {
      if (typeof tierEggBandPool !== 'function' || typeof typeEggRarity !== 'function') return true;
      const band = tierEggBandPool(typeEggRarity(row.key));
      return !Array.isArray(band) || !band.includes(row.key);
    });
    add('every Ruffle has a band egg to hatch from', unhatchable.length === 0,
      short(unhatchable.map((row) => row.key)) || `${rows.length} breeds in a band`);

    /* Every species a band can hatch must also have a spawn weight, or a walk
       in the Hollow can never turn one up. */
    const noWeight = (typeof ELEMENT_KEYS !== 'undefined' ? ELEMENT_KEYS : []).filter((key) => {
      if (typeof typeEggRarity !== 'function' || !ELEMENTS[key]) return false;
      const weight = RARITY_SPAWN_WEIGHT[typeEggRarity(key)];
      return !Number.isFinite(weight) || weight <= 0;
    });
    add('every species has a spawn weight in its own tier', noWeight.length === 0,
      short(noWeight) || `${ELEMENT_KEYS.length} species weighted`);

    const rolls = [];
    for (let i = 0; i < 400; i += 1) rolls.push(window.wildSpeciesRoll());
    const badRolls = [...new Set(rolls.filter((key) => !key || !ELEMENTS[key]))];
    add('a wild encounter always lands on a live species', badRolls.length === 0,
      short(badRolls) || `400 rolls · ${new Set(rolls).size} distinct`);

    /* The Collection strip is the one place all three species sit together. */
    /* The harness resolves as soon as the globals exist, which is while the
       boot screen is still leaving; a route change made then is swallowed. */
    for (let i = 0; i < 80 && document.querySelector('.boot-screen'); i += 1) await sleep(100);
    await App.go('collection');
    await sleep(400);
    const cards = [...document.querySelectorAll('[data-species-sheet]')].map((node) => node.textContent.replace(/\s+/g, ' ').trim());
    add('the Collection counts all three native species',
      cards.length === 3 && cards.some((text) => text.includes('Ruffles')) && cards.some((text) => text.includes('Muffles')),
      cards.join(' | ') || 'strip not found');
  } catch (error) {
    add('suite ran without throwing', false, error && error.message ? error.message : String(error));
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}

if (typeof window !== 'undefined') window.runSpeciesTastesTest = runSpeciesTastesTest;
