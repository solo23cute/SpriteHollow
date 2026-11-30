/* Favourite things regression.

   Every puffle carries a stable set of comforts: favourite food, drink, treat,
   toy and game plus a home biome, the scenes it thrives in and a favourite
   nook. Runs inside the real game frame against the seeded save. */

async function runPuffleComfortsTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  try {
    const rows = typeof SPRITE_PUFFLE_FAMILY !== 'undefined' ? SPRITE_PUFFLE_FAMILY : [];
    add('the Sprite Puffle family table is loaded', rows.length >= 40, `${rows.length} families`);

    const familySprites = rows.map((row) => ({ element: row.key, breed: 'puff', stage: 'baby', level: 1 }));
    const familyComforts = familySprites.map((sprite) => puffleComfortsFor(sprite));
    add('every Sprite Puffle family resolves favourite things',
      familyComforts.length === rows.length && familyComforts.every((set) => set && set.food && set.drink && set.treat && set.toy && set.game && set.biome && set.nook),
      `${familyComforts.filter(Boolean).length}/${rows.length}`);

    const pantryItem = (item) => !!item && typeof FOODS !== 'undefined' && !!FOODS[item.id] && FOODS[item.id].name === item.name;
    add('favourite foods, drinks and treats are real pantry items',
      familyComforts.every((set) => pantryItem(set.food) && pantryItem(set.drink) && pantryItem(set.treat)));
    add('favourite drinks come from the drinks shelf',
      familyComforts.every((set) => FOODS[set.drink.id].cat === 'drink'),
      familyComforts.map((set) => set.drink.name).filter((name, index, list) => list.indexOf(name) === index).slice(0, 4).join(', '));
    add('favourite treats come from the dessert and treat shelves',
      familyComforts.every((set) => ['dessert', 'treat'].includes(FOODS[set.treat.id].cat)));
    add('favourite toys and games come from the comfort tables',
      familyComforts.every((set) => PUFFLE_TOYS.some((toy) => toy.name === set.toy.name)
        && PUFFLE_GAMES.some((game) => game.name === set.game.name)));
    /* A family that names a favourite toy brings that one instead of the hash
       pick, and the sheet and fetch both read this list, so they cannot
       disagree about what a puffle throws. */
    const namedToyRows = rows.filter((row) => row.favoriteToy);
    const wrongToyRows = namedToyRows.filter((row) =>
      puffleComfortsFor({ element: row.key, breed: 'puff', stage: 'baby', level: 1 }).toy.name !== row.favoriteToy);
    add('a family that names a favourite toy always brings it',
      namedToyRows.length > 0 && wrongToyRows.length === 0,
      `${namedToyRows.length} named families · ${wrongToyRows.length ? wrongToyRows.map((row) => row.key).slice(0, 3).join(' ') : 'all match'}`);

    const namedGameRows = rows.filter((row) => row.favoriteGame);
    const wrongGameRows = namedGameRows.filter((row) =>
      puffleComfortsFor({ element: row.key, breed: 'puff', stage: 'baby', level: 1 }).game.name !== row.favoriteGame);
    add('a family that names a favourite game always plays it',
      namedGameRows.length > 0 && wrongGameRows.length === 0,
      `${namedGameRows.length} named families · ${wrongGameRows.length ? wrongGameRows.map((row) => row.key).slice(0, 3).join(' ') : 'all match'}`);

    /* Every family that names a game has to reach a listed minigame: a puffle
       names the comfort label, a Ruffle names the id outright, and both must
       land on a GAME_INFO entry the Play Together card can open. */
    const ruffleRows = typeof SPRITE_RUFFLE_FAMILY !== 'undefined' ? SPRITE_RUFFLE_FAMILY : [];
    const declaredGames = [
      ...rows.filter((row) => row.favoriteGame).map((row) => ({
        key: row.key,
        label: `${row.key}:${row.favoriteGame}`,
        kind: (PUFFLE_GAMES.find((game) => game.name === row.favoriteGame) || {}).game,
      })),
      ...ruffleRows.filter((row) => row.favoriteGame).map((row) => ({
        key: row.key,
        label: `${row.key}:${row.favoriteGame}`,
        kind: row.favoriteGame,
      })),
    ];
    const badDeclaredGames = declaredGames.filter((entry) => !entry.kind || typeof GAME_INFO === 'undefined' || !GAME_INFO[entry.kind]);
    add('every puffle and Ruffle named favourite game has a GAME_INFO entry',
      declaredGames.length > 0 && badDeclaredGames.length === 0,
      badDeclaredGames.length
        ? badDeclaredGames.map((entry) => entry.label).slice(0, 8).join(' · ')
        : `${declaredGames.length} named rows · ${new Set(declaredGames.map((entry) => entry.kind)).size} ids`);

    /* The Play Together card is a promise that the species named this game. A
       hash-picked comfort game is not enough, and an egg has no card at all. */
    const declaredPuffleRow = rows.find((row) => row.favoriteGame);
    const undeclaredPuffleRow = rows.find((row) => !row.favoriteGame);
    const cardFor = (row, stage = 'baby') => row && typeof pufflePlayCardHTML === 'function'
      ? pufflePlayCardHTML({ element: row.key, breed: 'puff', stage, level: 1 })
      : '';
    const missingPuffleCards = rows.filter((row) => row.favoriteGame)
      .filter((row) => !cardFor(row).includes('PLAY TOGETHER'));
    const missingRuffleCards = ruffleRows.filter((row) => row.favoriteGame)
      .filter((row) => !cardFor(row).includes('PLAY TOGETHER'));
    const undeclaredCard = cardFor(undeclaredPuffleRow);
    const normalCard = typeof pufflePlayCardHTML === 'function'
      ? pufflePlayCardHTML({ element: 'ember', breed: 'puff', stage: 'baby', level: 1 })
      : '';
    const eggCard = cardFor(declaredPuffleRow, 'egg');
    add('the Play Together card renders only for a declared favourite game',
      missingPuffleCards.length === 0 && missingRuffleCards.length === 0
        && (!undeclaredPuffleRow || !undeclaredCard) && !normalCard && !eggCard,
      missingPuffleCards.length || missingRuffleCards.length
        ? `${missingPuffleCards.length} puffle / ${missingRuffleCards.length} Ruffle cards missing`
        : normalCard ? 'normal species has a card'
          : undeclaredCard ? 'undeclared puffle has a card'
            : eggCard ? 'egg has a card' : 'declared only');
    add('favourite things are stable for one puffle',
      familyComforts.every((set, index) => {
        const again = puffleComfortsFor(familySprites[index]);
        return JSON.stringify(again) === JSON.stringify(set);
      }));
    add('two coats of one species want different things',
      (() => {
        const blue = puffleComfortsFor({ element: 'sp_frost', breed: 'puff', stage: 'baby', puffleVariant: 'pc_deer_blue' });
        const red = puffleComfortsFor({ element: 'sp_frost', breed: 'puff', stage: 'baby', puffleVariant: 'pc_deer_red' });
        return !!blue && !!red
          && (blue.food.id !== red.food.id || blue.toy.name !== red.toy.name || blue.nook !== red.nook);
      })());
    add('favourite things vary across the roster',
      new Set(familyComforts.map((set) => set.food.id)).size >= 6
        && new Set(familyComforts.map((set) => set.toy.name)).size >= 6
        && new Set(familyComforts.map((set) => set.nook)).size >= 6,
      `${new Set(familyComforts.map((set) => set.food.id)).size} foods · ${new Set(familyComforts.map((set) => set.toy.name)).size} toys`);

    /* Every family row names its habitat, so the biome is compared outright:
       no always-true fallback can hide a wrong label. */
    const wrongBiome = rows.filter((row, index) => !row.habitatLabel || familyComforts[index].biome !== row.habitatLabel);
    add('every family row names a habitat to check against', rows.every((row) => !!row.habitatLabel));
    add('each family keeps its own home biome',
      wrongBiome.length === 0 && rows.length === familyComforts.length,
      wrongBiome.map((row) => `${row.key}: ${familyComforts[rows.indexOf(row)].biome} != ${row.habitatLabel}`).join(' · ')
        || familyComforts.slice(0, 3).map((set) => set.biome).join(' · '));
    add('every home scene is a real Hollow scene',
      rows.every((row) => puffleHomeScenes({ element: row.key, breed: 'puff' }, row)
        .every((key) => !!SCENES[key] && typeof SCENES[key].name === 'string')));
    add('families with habitats list their thriving scenes',
      familyComforts.every((set, index) => !(rows[index].habitats || []).length || set.scenes.length > 0));

    const breedSprite = findSprite('comfort-breed');
    const coatSprite = findSprite('comfort-coat');
    const eggSprite = findSprite('comfort-egg');
    add('the seeded puffles exist', !!breedSprite && !!coatSprite && !!eggSprite);
    add('a breed puffle keeps its temperament favourite as its food',
      puffleComfortsFor(breedSprite).food.id === BREED_TRAITS[breedSprite.breed].favorite,
      `${puffleComfortsFor(breedSprite).food.name}`);
    add('a coated puffle still gets a full set',
      !!puffleComfortsFor(coatSprite) && puffleComfortsFor(coatSprite).food.id !== '');
    add('an egg has no favourites yet', puffleComfortsFor(eggSprite) === null);

    const comforts = puffleComfortsFor(breedSprite);
    add('a form favourite is the dish the sheet names',
      (() => {
        const formKey = Object.keys(EVOLUTION_FORMS).find((key) => EVOLUTION_FORMS[key].favorite);
        const favourite = EVOLUTION_FORMS[formKey].favorite;
        const sprite = { element: 'bloom', breed: 'puff', stage: 'baby', form: formKey };
        const set = puffleComfortsFor(sprite);
        return !!set && set.food.id === favourite && isFavoriteFood(sprite, favourite)
          && !isFavoriteFood(sprite, favourite === 'berry' ? 'soup' : 'berry');
      })());
    add('feeding an unrelated food is not a favourite',
      !isFavoriteFood(breedSprite, comforts.food.id === 'berry' ? 'soup' : 'berry'));

    /* Favourite toy and game are usable, not just labels: using one pays
       extra Joy and bond, a favourite game also pays coins, and the sheet
       button goes through the same action. */
    const playSprite = findSprite('comfort-breed');
    const ownToy = puffleComfortsFor(playSprite).toy;
    const ownGame = puffleComfortsFor(playSprite).game;
    playSprite.lastFavToy = 0;
    playSprite.lastFavGame = 0;
    playSprite.needs.joy = 35;
    playSprite.bond = 20;
    const toyStart = { joy: playSprite.needs.joy, bond: playSprite.bond };
    const toyUse = Actions.playFavourite(playSprite.id, 'toy');
    add('playing with the favourite toy restores extra Joy and bond',
      toyUse.ok && toyUse.item.name === ownToy.name
        && playSprite.needs.joy > toyStart.joy && playSprite.bond > toyStart.bond,
      `${toyUse.item?.name} · joy ${toyStart.joy}→${playSprite.needs.joy} · bond ${toyStart.bond.toFixed(1)}→${playSprite.bond.toFixed(1)}`);
    const toyAgain = Actions.playFavourite(playSprite.id, 'toy');
    add('a favourite toy is a once-a-minute treat',
      toyAgain.ok === false && toyAgain.reason === 'cooldown', toyAgain.reason || 'played twice');

    const coinsBeforeGame = state.coins;
    const gamesBefore = Number(state.stats.games) || 0;
    const joyBeforeGame = playSprite.needs.joy;
    const gameUse = Actions.playFavourite(playSprite.id, 'game');
    add('playing the favourite game pays Joy, bond and coins',
      gameUse.ok && gameUse.item.name === ownGame.name && gameUse.coins > 0
        && state.coins > coinsBeforeGame && playSprite.needs.joy > joyBeforeGame
        && (Number(state.stats.games) || 0) === gamesBefore + 1,
      `${gameUse.item?.name} · +${gameUse.coins} coins · games ${gamesBefore}→${state.stats.games}`);
    add('the favourite game is a once-a-minute treat',
      Actions.playFavourite(playSprite.id, 'game').reason === 'cooldown');
    add('an egg has no favourite to use',
      Actions.playFavourite(eggSprite.id, 'toy').ok === false
        && Actions.playFavourite(eggSprite.id, 'game').ok === false);

    /* Fetch is the loop outside the sheet: it throws the puffle's own toy and
       pays the favourite bonus there, and a plain ball proves it is the toy
       that pays rather than the action. */
    const fetchSprite = findSprite('comfort-coat');
    const fetchToy = puffleFetchToy(fetchSprite);
    add("the fetch game throws the puffle's own toy",
      fetchToy.name === puffleComfortsFor(fetchSprite).toy.name
        && fetchToy.icon === puffleComfortsFor(fetchSprite).toy.icon,
      fetchToy.name);
    /* A fetch pays 14 Joy and the favourite toy adds 6. A level-up also pays 8
       and the XP behind it moves with the weekly event, so the level is pinned
       out of level-up range and each run is compared with its documented Joy
       rather than against the other run's roll. */
    const fetchBaseline = 14;
    const pinnedFetchLevel = fetchSprite.level;
    fetchSprite.level = 200;
    fetchSprite.needs.joy = 30;
    fetchSprite.xp = 0;
    const ownFetch = Actions.playCatch(fetchSprite.id, 'throw', 4);
    const ownFetchJoy = fetchSprite.needs.joy - 30;
    fetchSprite.needs.joy = 30;
    fetchSprite.xp = 0;
    const plainFetch = Actions.playCatch(fetchSprite.id, 'throw', 4, { toy: { name: 'Plain Ball', icon: '🎾' } });
    const plainFetchJoy = fetchSprite.needs.joy - 30;
    fetchSprite.level = pinnedFetchLevel;
    add('throwing its favourite toy pays extra Joy in the fetch game',
      ownFetch.ok === true && ownFetch.favouriteToy === true
        && ownFetch.toy.name === fetchToy.name
        && plainFetchJoy === fetchBaseline && ownFetchJoy === fetchBaseline + 6,
      `${ownFetchJoy} vs ${plainFetchJoy} Joy (expected ${fetchBaseline + 6} vs ${fetchBaseline})`);
    add('a plain ball is not the favourite toy',
      plainFetch.ok === true && plainFetch.favouriteToy === false);
    add('the fetch result names the toy it used', ownFetch.toy.icon === fetchToy.icon,
      `${ownFetch.toy.icon} ${ownFetch.toy.name}`);

    add('every comfort game maps to a real minigame',
      PUFFLE_GAMES.every((game) => !!GAME_INFO[game.game]),
      PUFFLE_GAMES.map((game) => `${game.name}→${game.game}`).filter((pair) => !GAME_INFO[pair.split('→')[1]]).join(', ') || `${PUFFLE_GAMES.length} games`);

    /* A GAME_INFO entry is not enough if openGame has no branch for the id:
       the Play Together button would look alive and open nothing. Bypass the
       check-in lock and prove every declared id produces an overlay. */
    const declaredKinds = [...new Set(declaredGames.map((entry) => entry.kind).filter(Boolean))];
    const missingOpens = [];
    const previousCheckins = state.stats.checkins;
    const quitGames = () => {
      document.querySelectorAll('.game-overlay [data-quit]').forEach((button) => button.click());
    };
    if (typeof openGame === 'function') {
      state.stats.checkins = 99999;
      for (const kind of declaredKinds) {
        quitGames();
        let openError = '';
        try {
          openGame(kind);
        } catch (err) {
          openError = err && err.message ? err.message : String(err);
        }
        const overlay = document.querySelector('.game-overlay');
        if (!overlay) missingOpens.push(openError ? `${kind} (${openError})` : kind);
        quitGames();
      }
    }
    state.stats.checkins = previousCheckins;
    add('every declared favourite game opens through openGame',
      typeof openGame === 'function' && declaredKinds.length > 0 && missingOpens.length === 0,
      `${declaredKinds.length} ids${missingOpens.length ? ` · no overlay: ${missingOpens.join(', ')}` : ''}`);

    /* The comfort game names the real minigame it stands for, so finishing that
       minigame is the loop where the label pays out. */
    state.activeId = playSprite.id;
    const otherGame = Object.keys(GAME_INFO).find((key) => key !== ownGame.game && GAME_INFO[key]);
    add('the favourite game names a real minigame', !!GAME_INFO[ownGame.game], ownGame.game);
    /* A finished game pays its documented 12 + 8 Joy, and the favourite adds
       exactly 4. A level-up pays another 8 on top, and the XP that decides it
       moves with the weekly event and habitat, so a run can land on 20, 28 or
       36 Joy depending on the date — that is what made this check flake when
       it compared two runs. Pin the level out of level-up range and compare
       the favourite against the known non-favourite baseline instead. */
    const gameBaseline = 12 + 8;
    const pinnedLevel = playSprite.level;
    const pinnedXp = playSprite.xp;
    playSprite.level = 200;
    playSprite.xp = 0;
    playSprite.needs.joy = 30;
    const plainGame = Actions.finishGame({ game: otherGame, score: 5 });
    const plainJoy = playSprite.needs.joy - 30;
    playSprite.needs.joy = 30;
    const lovedGame = Actions.finishGame({ game: ownGame.game, score: 5 });
    const lovedJoy = playSprite.needs.joy - 30;
    playSprite.level = pinnedLevel;
    playSprite.xp = pinnedXp;
    add('finishing the favourite minigame pays extra Joy and says so',
      lovedGame.favouriteGame === true && lovedGame.favouriteGameName === ownGame.name
        && plainJoy === gameBaseline && lovedJoy === gameBaseline + 4,
      `${ownGame.name} via ${ownGame.game} · +${lovedJoy} vs baseline +${plainJoy} (expected +${gameBaseline + 4} vs +${gameBaseline})`);
    add('a minigame the puffle does not care about is not a favourite',
      plainGame.favouriteGame === false);

    add("chat answers with the puffle's own favourite game",
      chatReply(playSprite, 'What is your favourite game?').includes(ownGame.name));
    const toyReply = chatReply(playSprite, 'What is your favourite toy?');
    add("chat answers with the puffle's own favourite toy",
      String(toyReply).toLowerCase().includes(ownToy.name.toLowerCase()), `${ownToy.name} → ${toyReply}`);
    add("chat answers with the puffle's own favourite food",
      chatReply(playSprite, 'What is your favourite food?').includes(puffleComfortsFor(playSprite).food.name),
      puffleComfortsFor(playSprite).food.name);

    /* A cooldown belongs to the puffle that used it, not the whole Hollow. */
    const secondPuffle = findSprite('comfort-coat');
    secondPuffle.lastFavToy = 0;
    add('a second puffle can still use its own favourite toy',
      Actions.playFavourite(secondPuffle.id, 'toy').ok === true);
    add('the rest stamp is plain saved data',
      JSON.parse(JSON.stringify(playSprite)).lastFavToy === playSprite.lastFavToy
        && Number(playSprite.lastFavToy) > 0);

    /* Every canon colourway of every creature carries a full set of favourites,
       so the new variants are not a species the sheet cannot describe. */
    const coatKeys = Object.keys(CP_PUFFLE_CREATURES).flatMap((species) => cpCreatureCoats(species)
      .map((coat) => ({ species, key: `pc_${species}_${coat.key}` })));
    const coatComforts = coatKeys.map(({ species, key }) => puffleComfortsFor({
      element: 'sp_frost', breed: 'puff', stage: 'baby', form: `pc_${species}`, puffleVariant: key,
    }));
    add('every creature colourway keeps a full set of favourites',
      coatComforts.length === coatKeys.length
        && coatComforts.every((set) => set && set.toy && set.game && set.food && set.game.game),
      `${coatComforts.filter(Boolean).length}/${coatKeys.length}`);
    add('one species keeps a spread of favourite toys across its coats',
      (() => {
        const toys = cpCreatureCoats('trex').map((coat) => puffleComfortsFor({
          element: 'sp_frost', breed: 'puff', stage: 'baby', puffleVariant: `pc_trex_${coat.key}`,
        }).toy.name);
        return new Set(toys).size >= 3;
      })());
    add('the whole roster spans the comfort tables',
      (() => {
        const all = coatComforts.map((set) => set.toy.name);
        const games = coatComforts.map((set) => set.game.name);
        return new Set(all).size >= 8 && new Set(games).size >= 6;
      })());
    add('two coats of one species do not share every favourite',
      (() => {
        const coats = cpCreatureCoats('deer');
        const [a, b] = coats.slice(0, 2).map((coat) => puffleComfortsFor({
          element: 'sp_frost', breed: 'puff', stage: 'baby', puffleVariant: `pc_deer_${coat.key}`,
        }));
        return !!a && !!b && (a.toy.name !== b.toy.name || a.game.name !== b.game.name || a.food.id !== b.food.id);
      })());

    breedSprite.lastFavToy = 0;
    breedSprite.lastFavGame = 0;
    close();
    openSpriteDetail(breedSprite.id);
    await sleep(150);
    const sheet = document.body.innerText;
    add('the detail sheet lists the favourite things', sheet.includes('FAVOURITE THINGS')
      && sheet.includes(comforts.food.name) && sheet.includes(comforts.toy.name), sheet.slice(0, 120));
    add('the detail sheet names the home biome and nook',
      sheet.includes(comforts.biome) && sheet.includes(comforts.nook));
    /* The care sheet is no longer codex-only: the detail card carries the live
       state, its aura and the care score the dock moves. */
    add('the detail sheet shows the live care state and aura',
      (() => {
        const card = document.querySelector('.care-now-card');
        const live = typeof careStateFor === 'function' ? careStateFor(breedSprite) : null;
        const aura = live && typeof careAuraFor === 'function' ? careAuraFor(live.score) : null;
        return !!card && !!live && card.dataset.careState === live.key
          && card.textContent.includes(live.name)
          && (!aura || card.textContent.includes(aura.name))
          && /Care score [0-9]+\/100/.test(card.textContent);
      })(),
      (() => {
        const card = document.querySelector('.care-now-card');
        return card ? `${card.dataset.careState} · ${card.textContent.slice(0, 70).replace(/\s+/g, ' ')}` : 'no care card';
      })());
    /* The detail card and every care button say what the bond step is worth
       against the next companion rung, read from the same table the actions
       pay. */
    add('the detail card previews each care step against the next rung', (() => {
      const line = document.querySelector('[data-care-bond-steps]');
      const text = line ? line.textContent : '';
      const next = typeof careNextSkillFor === 'function' ? careNextSkillFor(breedSprite) : null;
      const steps = ['rub', 'bath', 'pet', 'feed'];
      const gainsShown = steps.every((key) => typeof careBondGainFor === 'function'
        && text.includes(`+${careBondAmount(careBondGainFor(key, breedSprite))}`));
      return !!line && gainsShown
        && (!next || (text.includes(next.name) && text.includes(`in ${next.toGo}`)));
    })(),
      (() => {
        const line = document.querySelector('[data-care-bond-steps]');
        return line ? line.textContent.trim().slice(0, 100) : 'no bond steps line';
      })());

    add('every home care button names its bond step and the next rung', (() => {
      const holder = document.createElement('div');
      holder.innerHTML = typeof homeCareHTML === 'function' ? homeCareHTML(breedSprite) : '';
      const kinds = ['rub', 'feed', 'bath', 'nap'];
      const ok = kinds.every((kind) => {
        const btn = holder.querySelector(`[data-home-care="${kind}"]`);
        const tag = btn ? btn.querySelector('.care-bond-tag') : null;
        const title = btn ? btn.getAttribute('title') || '' : '';
        const preview = typeof careBondPreviewFor === 'function' ? careBondPreviewFor(breedSprite, kind) : null;
        if (!btn || !tag || !preview) return false;
        const amount = `+${careBondAmount(preview.gain)}`;
        const tagText = `${amount}${preview.byDish ? '+' : ''}`;
        const rung = !preview.next
          ? 'every rung learned'
          : preview.crosses ? `reaches ${preview.next.name}` : `${preview.next.name} in ${preview.toGoAfter} more`;
        return tag.textContent.trim() === tagText && title.includes(amount) && title.includes(rung);
      });
      const nextLine = holder.querySelector('[data-home-care-next]');
      return ok && !!nextLine && nextLine.textContent.includes('in ');
    })(),
      (() => {
        const holder = document.createElement('div');
        holder.innerHTML = typeof homeCareHTML === 'function' ? homeCareHTML(breedSprite) : '';
        const bad = ['rub', 'feed', 'bath', 'nap'].map((kind) => {
          const btn = holder.querySelector(`[data-home-care="${kind}"]`);
          const tag = btn ? btn.querySelector('.care-bond-tag') : null;
          const preview = typeof careBondPreviewFor === 'function' ? careBondPreviewFor(breedSprite, kind) : null;
          const want = preview ? `+${careBondAmount(preview.gain)}${preview.byDish ? '+' : ''}` : 'none';
          const have = tag ? tag.textContent.trim() : 'no tag';
          return have === want ? '' : `${kind}: tag ${have} want ${want} · title ${btn ? btn.getAttribute('title') : 'none'}`;
        }).filter(Boolean);
        if (bad.length) return bad.join(' | ');
        const nextLine = holder.querySelector('[data-home-care-next]');
        const rub = holder.querySelector('[data-home-care="rub"]');
        return `${rub ? rub.getAttribute('title') : 'no rub'} · row ${nextLine ? nextLine.textContent.trim() : 'missing'}`;
      })());

    /* The temperament card owns the favourite dish and its feeding line; the
       comforts card must not say the same thing a second time. */
    add('the feeding line appears once on the sheet',
      (sheet.match(/extra Joy and bond/g) || []).length === 1,
      `${(sheet.match(/extra Joy and bond/g) || []).length} lines`);
    add('the sheet writes out which minigame the game plays like',
      (() => {
        const line = document.querySelector('[data-comfort-like]');
        const title = GAME_INFO[comforts.game.game].title;
        return !!line && line.textContent.includes(comforts.game.name) && line.textContent.includes(title);
      })(), GAME_INFO[comforts.game.game].title);
    add('the sheet offers the favourite toy and game to use',
      !!document.querySelector('[data-comfort-play="toy"]') && !!document.querySelector('[data-comfort-play="game"]'));
    add('the sheet says what a favourite is worth',
      sheet.includes('Its own toy and game are worth a little more Joy and bond.'));
    const toyButton = document.querySelector('[data-comfort-play="toy"]');
    if (toyButton) {
      breedSprite.lastFavToy = 0;
      breedSprite.needs.joy = 30;
      const joyBeforeClick = breedSprite.needs.joy;
      toyButton.click();
      await sleep(80);
      add('the sheet button really uses the favourite toy', breedSprite.needs.joy > joyBeforeClick,
        `joy ${joyBeforeClick}→${breedSprite.needs.joy}`);
      add('a used favourite rests on the sheet instead of only refusing later',
        toyButton.disabled === true && /ready in [0-9]+s/.test(toyButton.textContent),
        toyButton.textContent.trim());
    }
    add('the favourite dish is not chipped twice',
      (sheet.match(new RegExp(`Eats ${comforts.food.name}`, 'g')) || []).length === 0,
      `${(sheet.match(new RegExp(`Eats ${comforts.food.name}`, 'g')) || []).length} chips`);
    close();

    /* The family card's wave chip is a control, not a caption: tapping it hands
       the card back and opens that mode's roster. A family that ships a wave is
       seeded for this one check and removed again, so the rest of the suite
       still sees the save it was given. */
    const waveSprite = typeof normalizeSprite === 'function'
      ? normalizeSprite({
        id: 'wave-chip-sprite', name: 'Marlo', element: 'sp_honeymallow', breed: 'puff', stage: 'baby', level: 1,
        needs: { hunger: 80, energy: 80, joy: 80, clean: 80 },
      })
      : null;
    if (waveSprite) {
      state.sprites.push(waveSprite);
      openSpriteDetail(waveSprite.id);
      await sleep(160);
      const waveChip = document.querySelector('[data-family-wave="honey-marshmallow"]');
      waveChip?.click();
      await sleep(300);
      const waveSheet = waveChip
        ? [...document.querySelectorAll('.overlay .sheet')].find((node) => node.querySelector('[data-wave-species]'))
        : null;
      const waveRows = waveSheet ? waveSheet.querySelectorAll('[data-wave-species]').length : 0;
      add('a family card\u2019s wave chip opens the wave roster',
        !!waveChip && !!waveSheet && waveRows === 5
          && (waveSheet.textContent || '').includes('Honey Marshmallow'),
        waveChip ? `${waveRows} roster rows` : 'no wave chip');

      closeAllOverlays();
      const at = state.sprites.indexOf(waveSprite);
      if (at >= 0) state.sprites.splice(at, 1);
    }

    /* A Ruffle's family row names its minigame, and that pick wins over the
       comfort hash. The card already opens it; the result card has to name the
       same game and the same +4 Joy +2 bond it pays. */
    const tasteRow = typeof SPRITE_RUFFLE_FAMILY !== 'undefined'
      ? SPRITE_RUFFLE_FAMILY.find((row) => row.favoriteGame && row.key
        && puffleComfortsFor({ element: row.key, breed: 'puff', stage: 'baby', level: 1 }).game.game !== row.favoriteGame)
      : null;
    add('a Ruffle family names a favourite game the comfort hash does not',
      !!tasteRow, tasteRow ? `${tasteRow.key} → ${tasteRow.favoriteGame}` : 'none');
    if (tasteRow) {
      const previousActive = state.activeId;
      const tasteSprite = JSON.parse(JSON.stringify(breedSprite));
      tasteSprite.id = 'comfort-taste';
      tasteSprite.name = 'Tastepuff';
      tasteSprite.element = tasteRow.key;
      tasteSprite.breed = 'puff';
      tasteSprite.stage = 'baby';
      tasteSprite.level = 200;
      tasteSprite.xp = 0;
      tasteSprite.bond = 20;
      tasteSprite.needs = { ...tasteSprite.needs, joy: 30 };
      state.sprites.push(tasteSprite);
      state.activeId = tasteSprite.id;
      const gameKind = tasteRow.favoriteGame;
      const expectedName = GAME_INFO[gameKind].title;
      const resultShell = {
        wrap: document.createElement('div'),
        board: document.createElement('div'),
        scoreEl: document.createElement('span'),
        close() {},
        addCleanup() {},
      };
      resultShell.wrap.appendChild(resultShell.board);
      showGameResult(resultShell, { kind: gameKind, score: 5, coins: 20, xp: 10 });
      const resultText = resultShell.board.textContent;
      add('the result card names a taste-row favourite and its bonus',
        resultText.includes(expectedName) && resultText.includes('+4 Joy +2 bond'),
        resultText.replace(/\s+/g, ' ').slice(0, 140));
      const tasted = Actions.finishGame({ game: gameKind, score: 5, coins: 20, xp: 10, joy: 12 });
      add('finishing a taste-row favourite reports the game the card opened',
        tasted.favouriteGame === true && tasted.favouriteGameName === expectedName,
        `${tasted.favouriteGameName} vs ${expectedName}`);
      resultShell.wrap.remove();
      const tasteAt = state.sprites.indexOf(tasteSprite);
      if (tasteAt >= 0) state.sprites.splice(tasteAt, 1);
      state.activeId = previousActive;
    }

    /* Fetch Frenzy is the other place a toy is used, so the board has to draw
       the puffle's own toy rather than a generic ball. */
    if (typeof openGame === 'function') {
      const active = findSprite(state.activeId);
      openGame('petfetch');
      await sleep(240);
      const toyButton = document.querySelector('[data-toy]');
      const expected = active ? puffleFetchToy(active) : null;
      add("Fetch Frenzy draws the puffle's own toy",
        !!toyButton && !!expected && toyButton.textContent.trim() === expected.icon,
        `${toyButton ? toyButton.textContent.trim() : 'no board'} vs ${expected ? expected.icon + ' ' + expected.name : 'no sprite'}`);
      document.querySelector('[data-quit]')?.click();
      await sleep(120);
    }
  } catch (err) {
    add('favourite things regression completed', false, err && err.stack ? err.stack : String(err));
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
