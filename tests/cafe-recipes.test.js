/* Runs inside the real game frame after boot with a disposable save.

   The first Club recipe loop is intentionally small: one recipe per game, one
   free serving, and the same normal reward payload on every completed run. */

async function runCafeRecipesTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const expected = {
    pizzaparlor: 'parlorslice',
    pufflepatrol: 'snowfortstew',
    jetpackjaunt: 'orangefizz',
  };

  try {
    check('three Club games have cafe recipes', Object.keys(CAFE_RECIPES).length === 3,
      Object.keys(CAFE_RECIPES).join(', '));

    Object.entries(expected).forEach(([game, food]) => {
      const recipe = cafeRecipeForGame(game);
      check(`${game} points at ${food}`, recipe && recipe.food === food, recipe ? recipe.title : 'missing');
      check(`${food} starts recipe-locked`, cafeFoodLocked(food));
      check(`${food} is absent from the random reward pool`, !unlockedFoodKeys().includes(food));
    });
    check('the game card advertises the recipe', waveGameCardInfo('pizzaparlor').includes('Pizza Parlor Slice'));
    check('the result screen advertises the pending recipe',
      waveRewardChips('pizzaparlor', 24).includes('Recipe: Pizza Parlor Slice'));
    const lockedBuy = Actions.buyFoodStock('parlorslice');
    check('a recipe-locked food cannot be bought yet',
      !lockedBuy.ok && lockedBuy.reason === 'recipe');

    const first = Actions.finishGame({ game: 'pizzaparlor', score: 24, coins: 24, xp: 10 });
    check('the normal game reward payload is still present',
      first && first.coins > 0 && first.feasts === 1 && first.foods.length >= 2 && first.snacks.length === 2,
      first ? `${first.coins} coins · ${first.foods.length} foods · ${first.snacks.length} snacks` : 'no result');
    check('finishing Pizza Parlor returns its recipe', first.recipe && first.recipe.food === 'parlorslice');
    check('the first clear stocks one free Pizza Parlor Slice', foodCount('parlorslice') === 1, `stock ${foodCount('parlorslice')}`);
    check('the recipe unlocks the food and reward pool',
      !cafeFoodLocked('parlorslice') && unlockedFoodKeys().includes('parlorslice'));
    const unlockedBuy = Actions.buyFoodStock('parlorslice');
    check('an unlocked recipe can be bought again',
      unlockedBuy.ok && foodCount('parlorslice') === 2, `stock ${foodCount('parlorslice')}`);

    const repeat = Actions.finishGame({ game: 'pizzaparlor', score: 24, coins: 24, xp: 10 });
    check('a repeat clear does not duplicate the permanent recipe',
      repeat.recipe === null && state.cafeRecipes.filter((key) => key === 'parlorslice').length === 1);
    check('a repeat clear still pays the normal reward payload',
      repeat.coins > 0 && repeat.feasts === 1 && repeat.foods.length >= 2 && repeat.snacks.length === 2);

    ['pufflepatrol', 'jetpackjaunt'].forEach((game) => {
      const result = Actions.finishGame({ game, score: 20, coins: 20, xp: 10 });
      const food = expected[game];
      check(`${game} awards its recipe`, result.recipe && result.recipe.food === food);
      check(`${game} stocks its free serving`, foodCount(food) === 1, `stock ${foodCount(food)}`);
    });

    saveState(true);
    const saved = JSON.parse(localStorage.getItem('sprite-hollow.save.v2') || '{}');
    check('all three recipes persist in the save',
      Array.isArray(saved.cafeRecipes)
        && Object.values(expected).every((food) => saved.cafeRecipes.includes(food)),
      (saved.cafeRecipes || []).join(', '));
    check('the recipe-aware game cards now show unlocked recipes',
      waveGameCardInfo('pizzaparlor').includes('Pizza Parlor Slice recipe'));

    const legacy = JSON.parse(JSON.stringify(state));
    delete legacy.cafeRecipes;
    legacy.started = true;
    legacy.inventory = { snacks: {}, foods: {} };
    const migrated = hydrateSave(legacy);
    check('older saves keep their existing cafe access',
      CAFE_RECIPE_FOODS.every((food) => migrated.cafeRecipes.includes(food)),
      migrated.cafeRecipes.join(', '));
  } catch (err) {
    check('cafe recipe regression completed', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
