/* Free Treat Week: alternating weeks, seven daily categories, puffle favorite
   selection, one free pantry food per day, and the weekly-challenge card. */

async function runWeeklyTreatEventTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  async function waitFor(test, budget = 8000) {
    const deadline = Date.now() + budget;
    while (Date.now() < deadline) {
      if (test()) return true;
      await sleep(50);
    }
    return false;
  }

  function findDay(predicate) {
    for (let offset = 0; offset < 800; offset += 1) {
      const date = new Date(2026, 0, 1 + offset, 12, 0, 0, 0);
      const now = date.getTime();
      if (predicate(date, now)) return now;
    }
    return null;
  }

  function addDays(now, days) {
    const date = new Date(now);
    date.setDate(date.getDate() + days);
    return date.getTime();
  }

  function snapshotFoods() {
    return JSON.stringify(state.inventory?.foods || {});
  }

  try {
    const activeMonday = findDay((date, now) => date.getDay() === 1 && WeeklyChallenge.treatWeekFor(now).active);
    const restMonday = findDay((date, now) => date.getDay() === 1 && !WeeklyChallenge.treatWeekFor(now).active);
    check('an active treat week exists', !!activeMonday, String(activeMonday));
    check('a rest week exists', !!restMonday, String(restMonday));

    const activeWeek = WeeklyChallenge.treatWeekFor(activeMonday);
    const nextWeek = WeeklyChallenge.treatWeekFor(addDays(activeMonday, 7));
    const followingWeek = WeeklyChallenge.treatWeekFor(addDays(activeMonday, 14));
    check('Free Treat Week alternates every other week',
      activeWeek.active && !nextWeek.active && followingWeek.active,
      [activeWeek.active, nextWeek.active, followingWeek.active].join(' / '));
    check('the rest-week return date is the next Monday',
      new Date(WeeklyChallenge.treatWeekFor(restMonday).nextStartsAt).getDay() === 1,
      WeeklyChallenge.treatWeekFor(restMonday).nextStartsAt);

    const expectedCategories = ['produce', 'drink', 'dessert', 'treat', 'meal', 'meat', 'veg'];
    const weekDays = [];
    for (let index = 0; index < 7; index += 1) {
      const now = addDays(activeMonday, index);
      const progress = WeeklyChallenge.treatProgressFromSave(state, now);
      weekDays.push(progress);
      check('day ' + (index + 1) + ' gives a ' + expectedCategories[index] + ' treat',
        progress.day.key === expectedCategories[index]
        && progress.food && progress.food.cat === expectedCategories[index]
        && progress.days.length === 7
        && progress.days.some((entry) => entry.today),
        progress.day.key + ' / ' + (progress.food ? progress.food.key : 'missing'));
    }
    check('the week covers all seven treat categories',
      new Set(weekDays.map((entry) => entry.day.key)).size === 7
      && expectedCategories.every((key) => weekDays.some((entry) => entry.day.key === key)),
      weekDays.map((entry) => entry.day.key).join(', '));

    const activeThursday = addDays(activeMonday, 3);
    const favorite = WeeklyChallenge.treatProgressFromSave(state, activeThursday);
    check('the active puffle favorite wins on its category day',
      favorite.day.key === 'treat' && favorite.food && favorite.food.key === 'pop'
      && favorite.favorite === true && favorite.spriteName === 'Mallow',
      JSON.stringify({ day: favorite.day.key, food: favorite.food?.key, favorite: favorite.favorite, sprite: favorite.spriteName }));

    const produceDay = WeeklyChallenge.treatProgressFromSave(state, activeMonday);
    check('a non-favorite category still gives that category',
      produceDay.day.key === 'produce' && produceDay.food?.cat === 'produce' && produceDay.favorite === false,
      produceDay.food?.key + ' / favorite ' + produceDay.favorite);

    /* Rest weeks grant nothing. */
    const restBefore = snapshotFoods();
    const restClaim = Actions.claimWeeklyTreat(restMonday);
    check('a rest week refuses the free treat',
      !restClaim.ok && restClaim.reason === 'inactive', JSON.stringify(restClaim));
    check('a rest week leaves the pantry untouched', snapshotFoods() === restBefore);

    /* Active weeks grant one food for the day, once. */
    const before = foodCount(favorite.key);
    const claim = Actions.claimWeeklyTreat(activeThursday);
    check('the active-week treat claims successfully',
      claim.ok && claim.food?.key === favorite.key && claim.favorite === true && claim.spriteName === 'Mallow',
      JSON.stringify({ ok: claim.ok, key: claim.key, favorite: claim.favorite }));
    check('the free treat enters the pantry', foodCount(favorite.key) === before + 1,
      before + ' -> ' + foodCount(favorite.key));
    check('the claim records the treat week and day',
      state.weeklyTreats.week === activeWeek.key
      && state.weeklyTreats.claimed.includes(dayKey(new Date(activeThursday))),
      JSON.stringify(state.weeklyTreats));
    check('the same day cannot be claimed twice', Actions.claimWeeklyTreat(activeThursday).reason === 'claimed');

    const nextDay = addDays(activeThursday, 1);
    const nextClaim = Actions.claimWeeklyTreat(nextDay);
    check('the next day gives the next treat category',
      nextClaim.ok && nextClaim.day.key === 'meal',
      JSON.stringify({ ok: nextClaim.ok, day: nextClaim.day?.key }));

    /* The card lives inside the weekly challenge and always shows all 7 days. */
    App.go('hollow');
    App.go('play');
    const cardReady = await waitFor(() => document.querySelector('[data-weekly-card] [data-treat-week]'));
    check('the weekly challenge shows the Free Treat Week card', cardReady);
    check('the card shows all seven treat days',
      document.querySelectorAll('.treat-day').length === 7,
      String(document.querySelectorAll('.treat-day').length));
    check('the card names every category',
      expectedCategories.every((key) => {
        const entry = WeeklyChallenge.TREAT_DAYS.find((item) => item.key === key);
        return entry && [...document.querySelectorAll('.treat-day b')].some((node) => node.textContent === entry.short);
      }));

    const current = WeeklyChallenge.treatProgressFromSave(state);
    const button = document.querySelector('[data-weekly-treat]');
    if (!current.week.active) {
      check('a rest-week card disables the treat button', !!button && button.disabled);
      check('a rest-week card explains when treats return',
        /resting|return/i.test(document.querySelector('[data-treat-week]')?.textContent || ''));
    } else if (current.claimed) {
      check('a claimed treat card disables the button', !!button && button.disabled);
    } else {
      check('an active unclaimed treat card enables the button', !!button && !button.disabled);
      const key = current.key;
      const countBefore = foodCount(key);
      button.click();
      await sleep(500);
      check('clicking the card grants the free treat', foodCount(key) === countBefore + 1,
        countBefore + ' -> ' + foodCount(key));
      check('the card disables after the click', document.querySelector('[data-weekly-treat]')?.disabled === true);
    }

    return { pass: checks.every((entry) => entry.ok), checks };
  } catch (err) {
    check('weekly treat event test ran', false, err && err.message ? err.message : String(err));
    return { pass: false, checks };
  }
}
