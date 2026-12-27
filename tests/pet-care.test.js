/* Runs inside the real game frame after boot with a disposable save.

   Pet systems: a bred child inherits part of its parents' bond, each pet asks
   for one small thing a day (deterministic per sprite id and day), completing it
   pays once, and the care card can forecast when each bar reaches the 25%
   attention line. */

async function runPetCareTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });

  try {
    const a = findSprite('care-parent-a');
    const b = findSprite('care-parent-b');
    const s = findSprite('care-pet');
    if (!a || !b || !s) throw new Error('pet care fixture is incomplete');

    /* 1. Bond is inherited, not reset. */
    const child = buildChild(a, b);
    check('a bred child inherits part of its parents bond',
      child.bond === 14 && !!child.bloodline && child.bloodline.bond === 14,
      `bond=${child.bond} · line=${child.bloodline && child.bloodline.bond}`);
    check('an inherited bond lifts a child above a wild egg',
      child.bond > 0 && child.bond <= 20, String(child.bond));

    /* 2. The daily wish is stable and specific to the sprite. */
    const wish = careDailyWishFor(s);
    const again = careDailyWishFor(s);
    check('the daily wish is stable for the day',
      !!wish && !!again && wish.key === again.key && wish.day === again.day,
      wish ? `${wish.day} · ${wish.key}` : 'missing');
    check('the daily wish starts unkept', !!wish && wish.done === false, wish && String(wish.done));
    check('the daily wish offers a real reward',
      !!wish && wish.coins > 0 && wish.bond > 0 && wish.xp > 0 && !!wish.label,
      wish && `${wish.label} · +${wish.coins} coins · +${wish.bond} bond`);

    /* 3. Performing the asked-for care verb satisfies it, once. */
    const before = { coins: state.coins, bond: s.bond };
    const runWish = {
      pet: () => Actions.pet(s.id),
      feed: () => Actions.feed(s.id, 'berry'),
      play: () => Actions.playCatch(s.id, 'throw', 3),
      sleep: () => Actions.nap(s.id),
    }[wish.key];
    const result = runWish ? runWish() : null;
    s.asleep = false;
    check('the wish names an action the game can perform',
      !!result && result.ok !== false, result ? 'ok' : 'no action');
    const after = careDailyWishFor(s);
    check('the wish completes when its care verb is used',
      !!after && after.done === true && s.wishDone === wish.key, `${after && after.done} · ${s.wishDone}`);
    check('the wish pays its coins',
      state.coins >= before.coins + wish.coins - 5, `${before.coins} -> ${state.coins}`);
    check('the wish pays its bond', s.bond >= before.bond + wish.bond - 0.001,
      `${before.bond} -> ${s.bond}`);
    const repeat = typeof careWishTick === 'function' ? careWishTick(s, wish.key) : null;
    check('a kept wish cannot pay twice', repeat === null, JSON.stringify(repeat));

    /* 4. The forecast predicts the next need to slip, at the tick's own rate. */
    const forecast = careForecastFor(s);
    check('the forecast covers every tracked need',
      forecast.length === 4, forecast.map((row) => row.key).join(' · '));
    check('the forecast is sorted by time to the attention line',
      forecast.every((row, index) => index === 0 || forecast[index - 1].minutes <= row.minutes),
      forecast.map((row) => `${row.key}:${row.minutes}m`).join(' · '));
    check('the forecast estimates in a believable range',
      forecast[0] && forecast[0].minutes > 20 && forecast[0].minutes < 900,
      forecast[0] && `${forecast[0].minutes}m`);
    check('the forecast writes a short eta',
      typeof careEtaLabel === 'function' && /^([0-9]+m|[0-9]+h( [0-9]+m)?)$/.test(careEtaLabel(forecast[0].minutes)),
      typeof careEtaLabel === 'function' ? careEtaLabel(forecast[0].minutes) : 'missing');
    check('the forecast names the needs in a readable line',
      /in ~/.test(careForecastLineFor(s)), careForecastLineFor(s));

    s.asleep = true;
    check('a sleeping pet has no forecast', careForecastFor(s).length === 0, 'asleep');
    s.asleep = false;
    const low = { ...s, needs: { ...s.needs, hunger: 20 } };
    check('a need already past the line is left out of the forecast',
      !careForecastFor(low).some((row) => row.key === 'hunger'), 'hunger 20');

    /* 5. The wish survives a reload, or it would reset on every boot. */
    const kept = normalizeSprite({ ...s });
    check('a reload keeps the kept wish',
      kept.wishDay === s.wishDay && kept.wishDone === s.wishDone,
      `${kept.wishDay} · ${kept.wishDone}`);

    /* 6. A retired elder can mentor one younger sprite for +10% XP. */
    const mentor = a;
    mentor.level = Math.max(STAGE_LEVEL.elder, s.level + 10);
    mentor.stage = 'elder';
    mentor.retired = true;
    mentor.retiredAt = Date.now();
    s.level = 1;
    s.stage = stageForLevel(s.level);
    s.retired = false;
    s.mentorId = null;
    b.level = 1;
    b.stage = stageForLevel(b.level);
    b.retired = false;
    b.mentorId = null;
    const baseMentorXp = careEffectsFor(s).xp || 1;
    const assigned = Actions.setMentor(s.id, mentor.id);
    const mentoredXp = careEffectsFor(s).xp || 1;
    check('a younger sprite can be assigned a retired elder mentor',
      assigned.ok && s.mentorId === mentor.id, assigned.reason || s.mentorId);
    check('a retired mentor grants exactly ten percent more XP',
      Math.abs(mentoredXp / baseMentorXp - 1.1) < 0.001,
      `${baseMentorXp.toFixed(3)} -> ${mentoredXp.toFixed(3)}`);
    check('mentor assignment survives save normalization',
      normalizeSprite({ ...s }).mentorId === mentor.id, normalizeSprite({ ...s }).mentorId);
    check('the mentee care card shows its retired mentor and XP bonus',
      careMentorSectionHTML(s).includes(displayName(mentor))
        && careMentorSectionHTML(s).includes('+10% XP active'),
      careMentorSectionHTML(s).replace(/<[^>]+>/g, ' ').slice(0, 180));
    check('the mentor care card shows its assigned mentee',
      careMentorSectionHTML(mentor).includes(displayName(s))
        && careMentorSectionHTML(mentor).includes('Mentoring'),
      careMentorSectionHTML(mentor).replace(/<[^>]+>/g, ' ').slice(0, 180));
    const occupied = Actions.setMentor(b.id, mentor.id);
    check('one retired elder cannot mentor two sprites',
      !occupied.ok && occupied.reason === 'occupied', occupied.reason);
    mentor.retired = false;
    const pausedXp = careEffectsFor(s).xp || 1;
    check('the bonus pauses when the mentor is unretired',
      Math.abs(pausedXp / baseMentorXp - 1) < 0.001,
      `${baseMentorXp.toFixed(3)} -> ${pausedXp.toFixed(3)}`);
    mentor.retired = true;
    const restoredXp = careEffectsFor(s).xp || 1;
    check('the bonus resumes when the mentor retires again',
      Math.abs(restoredXp / baseMentorXp - 1.1) < 0.001,
      `${baseMentorXp.toFixed(3)} -> ${restoredXp.toFixed(3)}`);
    const unassigned = Actions.setMentor(s.id, null);
    check('a keeper can remove a mentor assignment',
      unassigned.ok && s.mentorId === null, String(s.mentorId));
    check('removing the mentor removes the XP bonus',
      Math.abs((careEffectsFor(s).xp || 1) / baseMentorXp - 1) < 0.001,
      String(careEffectsFor(s).xp || 1));
  } catch (err) {
    check('pet care regression completed', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
