/* Puffle Hotel room service and stays.

   The hotel serves every course the Hollow cooks, not only its own menu; a
   guest can check in and have every need met on site; and the service game
   pays the plates it actually carried. Runs inside the real game frame against
   the seeded save. */

async function runHotelServiceTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const coinCount = () => Math.round(Number(state.coins) || 0);
  /* Boot renders the shell behind its loading bar, so wait for it rather than
     racing the sprite load: the hotel route check below needs the real shell. */
  const waitFor = async (probe, label, timeout = 15000) => {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      const value = probe();
      if (value) return value;
      await sleep(50);
    }
    throw new Error(`timed out waiting for ${label}`);
  };

  try {
    const grown = state.sprites.filter((s) => s.stage !== 'egg');
    const first = grown[0];
    state.activeId = first.id;

    /* A saved floor came from an older build, so it can name a room twice, a
       room that is not on the floor, or a guest whose sprite is gone. Loading
       repairs the floor instead of trusting it. */
    const floorSave = JSON.parse(JSON.stringify(state));
    const baseSprite = floorSave.sprites[0];
    const roomSprite = (id, extra = {}) => ({ ...baseSprite, id, name: id, ...extra });
    floorSave.sprites = [
      roomSprite('room-a'), roomSprite('room-b'), roomSprite('room-c'), roomSprite('room-d'),
      roomSprite('room-egg', { stage: 'egg' }),
    ];
    floorSave.hotel = {
      careTokens: 0, careGifts: 0, lastStay: null,
      guests: [
        { id: 'room-a', since: 1, room: 0 },
        { id: 'room-b', since: 1, room: 7 },
        { id: 'room-c', since: 1, room: 3 },
        { id: 'room-d', since: 1, room: 3 },
        { id: 'room-egg', since: 1, room: 2 },
        { id: 'nobody', since: 1, room: 4 },
      ],
    };
    const loadedRows = hydrateSave(floorSave).hotel.guests;
    const loadedRooms = loadedRows.map((row) => row.room);
    add('a loaded save repairs rooms that collide or leave the floor',
      loadedRows.length === 4
        && loadedRooms.every((room) => room >= 1 && room <= 6)
        && new Set(loadedRooms).size === 4
        && loadedRows.find((row) => row.id === 'room-c')?.room === 3,
      loadedRows.map((row) => `${row.id}:${row.room}`).join(' · '));
    add('a loaded floor keeps only real guests and real rooms',
      !loadedRows.some((row) => row.id === 'room-egg' || row.id === 'nobody'),
      loadedRows.map((row) => row.id).join(' · '));

    /* Every course has dishes, and every dish on every course resolves. */
    const courses = typeof HOTEL_COURSES !== 'undefined' ? HOTEL_COURSES : [];
    const courseCounts = courses.map((course) => ({ key: course.key, keys: hotelCourseKeys(course.key) }));
    const badCourses = courseCounts.filter((row) => !row.keys.length || row.keys.some((key) => !hotelMenuEntry(key)));
    add('room service spans every course the Hollow cooks',
      courses.length >= 8 && badCourses.length === 0,
      courseCounts.map((row) => `${row.key} ${row.keys.length}`).join(' · '));

    const all = courses.flatMap((course) => hotelCourseKeys(course.key));
    const cats = new Set(all.map((key) => (FOODS[key] ? FOODS[key].cat : 'snack')));
    add('the menu carries meals, snacks, cafe food and specialist dishes',
      all.length > 300 && ['hotel', 'cafe', 'cp', 'snack', 'dessert', 'space'].every((cat) => cats.has(cat)),
      `${all.length} dishes · ${[...cats].sort().join(' ')}`);
    /* A rebirth feast rewrites the sprite itself, so the kitchen cannot send it. */
    add('a rebirth feast is not room service',
      hotelMenuEntry('rebirthmeal') === null && all.indexOf('rebirthmeal') < 0);

    /* A cafe meal ordered in is bought at shelf price plus the tray fee. */
    const cafeKey = Object.keys(FOODS).find((key) => FOODS[key].cat === 'cafe'
      && hotelMenuEntry(key) && FOODS[key].hunger > 0 && foodCount(key) === 0);
    const cafe = FOODS[cafeKey];
    first.needs.hunger = 40;
    const cafeBefore = coinCount();
    const cafeOrder = Actions.orderHotelFood(first.id, cafeKey);
    add('a cafe meal can be ordered into a room',
      cafeOrder.ok === true && coinCount() === cafeBefore - (cafe.price + 4)
        && first.needs.hunger > 40 && foodCount(cafeKey) === 0,
      cafeOrder.ok
        ? `${cafe.name} · ${cafeBefore} -> ${coinCount()} coins · hunger 40 -> ${Math.round(first.needs.hunger)}`
        : cafeOrder.reason);

    /* A dish already in the pantry is only carried up. */
    addFoodRaw(cafeKey, 1);
    first.needs.hunger = 30;
    const stockedBefore = coinCount();
    const stockedLevel = first.level;
    const stockedOrder = Actions.orderHotelFood(first.id, cafeKey);
    const stockedGift = stockedOrder.careGift ? stockedOrder.careGift.coins : 0;
    /* Room service pays XP, and every level it crosses pays its 12-coin
       reward, so the delta is the fee plus the care gift and level coins. */
    const stockedUps = first.level - stockedLevel;
    add('a stocked dish only pays the tray fee',
      stockedOrder.ok === true && stockedOrder.fromPantry === true && stockedOrder.price === 4
        && coinCount() === stockedBefore - 4 + stockedGift + 12 * stockedUps
        && foodCount(cafeKey) === 0,
      stockedOrder.ok
        ? `${stockedOrder.price} coins · ${stockedBefore} -> ${coinCount()} · gift ${stockedGift} · ${stockedUps} level`
        : stockedOrder.reason);

    /* Snacks come up from the snack shelf as well. */
    const snackKey = SNACK_KEYS.find((key) => !FOODS[key] && SNACKS[key].hunger > 0 && hotelMenuEntry(key));
    /* A stocked snack is only carried up for its tray fee, and the shelf can
       already hold this one from an earlier gift or reward. Empty it so the
       order is graded on the menu price the check below names. */
    while (snackCount(snackKey) > 0) addSnackRaw(snackKey, -1);
    first.needs.hunger = 20;
    const snackBefore = coinCount();
    const snackLevel = first.level;
    const snackOrder = Actions.orderHotelFood(first.id, snackKey);
    const snackGift = snackOrder.careGift ? snackOrder.careGift.coins : 0;
    /* Room service pays XP, and every level it crosses pays its 12-coin
       reward, so the delta is the fee, the care gift and those level coins. */
    const snackUps = first.level - snackLevel;
    add('a snack can be sent up as well',
      snackOrder.ok === true && snackOrder.entry.kind === 'snack'
        && first.needs.hunger > 20
        && snackOrder.price === hotelMenuEntry(snackKey).price + 4
        && coinCount() === snackBefore - snackOrder.price + snackGift + 12 * snackUps,
      snackOrder.ok
        ? `${SNACKS[snackKey].name} · ${snackOrder.price} coins · ${snackBefore} -> ${coinCount()} · gift ${snackGift} · ${snackUps} level`
        : snackOrder.reason);

    /* A full guest refuses the plate without being charged. */
    first.needs.hunger = 100;
    const fullBefore = coinCount();
    const fullOrder = Actions.orderHotelFood(first.id, cafeKey);
    add('a full guest refuses room service without charge',
      fullOrder.ok === false && fullOrder.reason === 'full' && coinCount() === fullBefore,
      `${fullOrder.reason || 'served'} · coins ${fullBefore} -> ${coinCount()}`);

    /* Checking in takes a room and meets every bar on the spot. The guest is
       parked at a level where the check-in XP cannot level them, so the coin
       delta is the stay price and nothing else. */
    first.level = 30;
    first.xp = 0;
    first.needs.hunger = 22;
    first.needs.energy = 18;
    first.needs.joy = 25;
    first.needs.clean = 12;
    const hyg = hygieneOf(first);
    hyg.hair = 30;
    hyg.teeth = 25;
    hyg.breath = 20;
    const stayBefore = coinCount();
    const checkIn = Actions.checkInHotel(first.id);
    add('a guest checks in with every need met',
      checkIn.ok === true && checkIn.room === 1 && isHotelGuest(first)
        && first.needs.hunger === 100 && first.needs.energy === 100
        && first.needs.joy === 100 && first.needs.clean === 100
        && hygieneOf(first).teeth === 100 && coinCount() === stayBefore - 30,
      checkIn.ok
        ? `room ${checkIn.room} · ${stayBefore} -> ${coinCount()} coins · meal ${checkIn.meal || 'none'}`
        : checkIn.reason);

    /* While the room is theirs the floor feeds and rests them, so the bars rise
       instead of draining even outside the Hollow. */
    first.needs.hunger = 40;
    first.needs.joy = 40;
    state.lastTick = Date.now() - 60000;
    tick(true);
    add('a checked-in guest is fed and rested by the floor',
      first.needs.hunger > 40 && first.needs.joy > 40,
      `hunger 40 -> ${Math.round(first.needs.hunger)} · joy 40 -> ${Math.round(first.needs.joy)}`);

    /* Check-out hands the guest back, still looked after, and frees the room. */
    const checkOut = Actions.checkOutHotel(first.id);
    add('check-out hands the guest back and frees the room',
      checkOut.ok === true && checkOut.room === 1 && !isHotelGuest(first)
        && first.needs.hunger === 100 && first.needs.joy === 100 && hotelGuests().length === 0,
      checkOut.ok ? `room ${checkOut.room} · ${checkOut.minutes} min` : checkOut.reason);

    /* The service mini-game pays the plates that were carried, and the dishes
       it served come home as pantry stock. */
    const tray = all.slice(0, 2);
    const tokenBefore = Math.max(0, Number(state.hotel.careTokens) || 0);
    const gameBefore = coinCount();
    const game = Actions.finishHotelService({ score: 40, served: 4, perfect: 3, dishes: tray });
    add('the service game pays the plates it carried',
      game.ok === true && game.plates === 4 && game.coins > 0
        && coinCount() >= gameBefore + game.coins
        && game.foodKeys.length === tray.length
        && tray.every((key) => (FOODS[key] ? foodCount(key) : snackCount(key)) > 0)
        && (Number(state.hotel.careTokens) || 0) > tokenBefore,
      game.ok ? `${game.plates} plates · +${game.coins} coins · ${game.foodKeys.join(' ')}` : game.reason);

    /* The route first: the Hollow's hotel chip goes through App.go('hotel'), so
       the hotel screen has to be the one the shell mounts for that tab. */
    await waitFor(() => document.querySelector('#screen'), 'the app shell');
    App.go('hotel');
    await sleep(350);
    const routed = document.querySelector('#screen [data-hotel-course]');
    add('the Hollow hotel chip opens the hotel screen',
      !!routed && !!document.querySelector('#screen [data-hotel-rush]'),
      routed ? `${document.querySelectorAll('#screen [data-hotel-course]').length} course tabs mounted`
        : `screen: ${(document.querySelector('#screen')?.className || 'missing')}`);

    /* Ordering a dish re-renders the screen, so the course being browsed has
       to survive that refresh instead of dropping back to the hotel menu. */
    const routedTabs = [...document.querySelectorAll('#screen [data-hotel-course]')];
    const browsed = routedTabs[3]?.dataset.hotelCourse;
    routedTabs[3]?.click();
    await sleep(60);
    App.refresh();
    await sleep(250);
    const keptTab = document.querySelector('#screen .hotel-course-tab.on');
    const routedDishes = document.querySelectorAll('#screen [data-hotel-order]').length;
    add('room service keeps the course you were browsing',
      !!browsed && keptTab?.dataset.hotelCourse === browsed && routedDishes === hotelCourseKeys(browsed).length,
      `browsed ${browsed || 'none'} · after refresh ${keptTab?.dataset.hotelCourse || 'none'} · ${routedDishes} dishes`);

    /* One tap on the mounted menu is one order: the re-render after an order
       must not leave a second listener on the list charging the same dish. */
    first.needs.hunger = 30;
    state.hotel.careTokens = 0;
    App.go('hollow');
    App.go('hotel');
    await sleep(250);
    const dishButton = document.querySelector('#screen [data-hotel-order]');
    const dishKey = dishButton?.dataset.hotelOrder;
    const orderPrice = dishKey ? hotelServePrice(dishKey) : 0;
    const beforeTap = coinCount();
    dishButton?.click();
    await sleep(350);
    const spent = beforeTap - coinCount();
    add('one tap on the hotel menu places one order',
      !!dishKey && spent === orderPrice,
      dishKey ? `tap ${dishKey} · ${beforeTap} -> ${coinCount()} coins (${spent} vs ${orderPrice})` : 'no dish button');

    /* The refresh after an order must not throw the player to the top of a
       long room-service list. */
    const screenEl = document.getElementById('screen');
    first.needs.hunger = 30;
    screenEl.scrollTop = 600;
    const scrollBefore = screenEl.scrollTop;
    document.querySelector('#screen [data-hotel-order]')?.click();
    await sleep(450);
    const scrollAfter = document.getElementById('screen')?.scrollTop ?? 0;
    add('ordering keeps the player where they were scrolled',
      scrollBefore > 400 && scrollAfter >= scrollBefore - 40,
      `${scrollBefore} -> ${scrollAfter}`);

    /* The screen itself, on the mounted tab: a tab per course that swaps the
       list, plus the rush banner and the stay desk. */
    const screenOf = () => document.getElementById('screen');
    App.go('hollow');
    App.go('hotel');
    await sleep(250);
    const tabs = [...document.querySelectorAll('#screen [data-hotel-course]')];
    const list = () => document.querySelector('#screen [data-hotel-menu-list]');
    const firstCount = list() ? list().querySelectorAll('[data-hotel-order]').length : 0;
    tabs[2]?.click();
    await sleep(120);
    const secondCount = list() ? list().querySelectorAll('[data-hotel-order]').length : 0;
    add('the hotel screen shows a course tab for every menu and swaps lists',
      tabs.length === courses.length && firstCount > 0
        && secondCount === hotelCourseKeys(tabs[2].dataset.hotelCourse).length,
      `${tabs.length} tabs · ${firstCount} then ${secondCount} dishes`);
    add('the hotel screen offers room service rush and the stay desk',
      !!document.querySelector('#screen [data-hotel-rush]')
        && (!!document.querySelector('#screen [data-hotel-checkin]') || !!document.querySelector('#screen [data-hotel-checkout]')),
      document.querySelector('#screen [data-hotel-rush]') ? 'rush banner · stay desk' : 'missing');

    /* The desk itself, end to end: the card's check-in button takes the room,
       the stay row carries the only check-out, and checking back out frees the
       room and brings the check-in button back. */
    document.querySelector('#screen [data-hotel-checkin]')?.click();
    await sleep(250);
    const deskIn = hotelGuests().length === 1 && isHotelGuest(first);
    const outButton = document.querySelector('#screen [data-hotel-checkout]');
    const roomShown = !!outButton && /Room 01/.test(screenOf().textContent)
      && document.querySelectorAll('#screen [data-hotel-checkout]').length === 1;
    outButton?.click();
    await sleep(250);
    add('the hotel desk checks a guest in and back out',
      deskIn && roomShown && hotelGuests().length === 0 && !!document.querySelector('#screen [data-hotel-checkin]'),
      `in ${deskIn ? 'yes' : 'no'} · room ${roomShown ? '01 with one check-out' : 'missing'} · guests ${hotelGuests().length}`);

    /* The hero names the room the guest actually holds. Pip takes room 01 and
       Mallow room 02; once Pip leaves, Mallow still holds 02 rather than the
       first slot of the roster. */
    const other = state.sprites.find((s) => s.id === 'hotel-other');
    Actions.checkInHotel(other.id);
    Actions.checkInHotel(first.id);
    const roomKept = hotelGuests().find((entry) => entry.id === first.id)?.room;
    Actions.checkOutHotel(other.id);
    state.activeId = first.id;
    App.go('hollow');
    App.go('hotel');
    await sleep(250);
    const heroText = (document.querySelector('#screen .hotel-guest-copy p')?.textContent || '').trim();
    add('the hotel hero names the room the guest actually holds',
      roomKept === 2 && heroText.includes('Room 02') && !/Room 0[7-9]/.test(heroText),
      `room ${roomKept} · hero: ${heroText || 'missing'}`);
    Actions.checkOutHotel(first.id);

    /* The stay itself never moves the guest: sending them home mid-stay is the
       keeper's call, and checking out must not undo it. */
    Actions.checkInHotel(other.id);
    other.atHome = true;
    const movedStay = Actions.checkOutHotel(other.id);
    add('check-out keeps a home move made during the stay',
      movedStay.ok === true && other.atHome === true && !isHotelGuest(other),
      `staying ${movedStay.ok ? 'yes' : 'no'} · atHome ${other.atHome}`);
    other.atHome = false;

    /* A stay is a night, not a free spa subscription. The floor serves a guest
       while the room is theirs, but a stay that runs past dawn ends on its own:
       the guest checks out, leaves a tip with a toast, and the room frees up.
       A stay still short of dawn is still served as before. */
    const stayHours = typeof HOTEL_STAY_HOURS === 'number' ? HOTEL_STAY_HOURS : 8;
    const tipFor = (hours) => (typeof hotelStayTip === 'function' ? hotelStayTip(hours) : 0);
    Actions.checkInHotel(first.id);
    const nightStay = hotelGuests().find((row) => row.id === first.id);
    nightStay.since = Date.now() - 3 * 3600 * 1000;
    first.needs.hunger = 40;
    first.needs.joy = 40;
    state.lastTick = Date.now() - 60000;
    tick(true);
    add('a stay before dawn is still served by the floor',
      isHotelGuest(first) && first.needs.hunger > 40 && first.needs.joy > 40,
      `hunger 40 -> ${Math.round(first.needs.hunger)} · joy 40 -> ${Math.round(first.needs.joy)}`);

    nightStay.since = Date.now() - 25 * 3600 * 1000;
    const dawnBefore = coinCount();
    state.lastTick = Date.now() - 60000;
    tick(true);
    const leftAtDawn = hotelGuests().length;
    const dawnToast = [...document.querySelectorAll('.toast')].map((el) => el.textContent || '').join(' | ');
    add('a stay past dawn checks itself out and frees the room',
      leftAtDawn === 0 && !isHotelGuest(first) && hotelFreeRoom() === 1,
      `${leftAtDawn} guest(s) still in residence · room 01 ${hotelFreeRoom() === 1 ? 'free' : 'held'}`);
    /* Checkout also grants XP, and a level-up pays its own coins, so compare
       the purse against the tip rather than expecting it to be the only
       movement; the toast names the exact tip. */
    const dawnTip = tipFor(stayHours);
    const dawnGain = coinCount() - dawnBefore;
    add('dawn checkout leaves a tip and a toast',
      dawnGain >= dawnTip && new RegExp(`tip of ${dawnTip} coins`).test(dawnToast),
      `${dawnBefore} -> ${coinCount()} coins · ${dawnGain} gained, ${dawnTip} tip · toast: ${dawnToast || 'none'}`);
    first.needs.hunger = 100;
    first.needs.energy = 100;
    first.needs.joy = 100;
    first.needs.clean = 100;
    state.lastTick = Date.now() - 90 * 60000;
    tick(true);
    add('an ended stay stops topping the bars up for free',
      first.needs.hunger < 100 && first.needs.energy < 100
        && first.needs.joy < 100 && first.needs.clean < 100,
      `hunger ${Math.round(first.needs.hunger)} · energy ${Math.round(first.needs.energy)} · joy ${Math.round(first.needs.joy)} · clean ${Math.round(first.needs.clean)}`);
  } catch (err) {
    add('hotel room service regression completed', false, err && err.stack ? err.stack : String(err));
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
