/* Friday crate and every-other-day type quiz. Runs inside the real game frame
   after boot, so the Today cards, sheets, claims and language switching all use
   the same event wiring the player sees. */

async function runFridayCrateQuizTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const quizCard = () => document.querySelector('[data-random-quiz]');
  const quizButton = () => document.querySelector('[data-quiz-start]');
  const quizSheet = () => document.querySelector('.random-quiz');
  const fridayButton = () => document.querySelector('[data-weekly-claim]');
  const fridaySheet = () => document.querySelector('.friday-crate');
  const options = () => [...document.querySelectorAll('[data-quiz-answer]')].map((button) => button.dataset.quizAnswer);
  const picks = () => [...document.querySelectorAll('[data-secret-pick]')].map((button) => button.dataset.secretPick);
  const toastText = () => [...document.querySelectorAll('.toast')].map((toast) => toast.textContent).join(' | ');

  async function waitFor(test, budget = 8000) {
    const deadline = Date.now() + budget;
    while (Date.now() < deadline) {
      if (test()) return true;
      await sleep(50);
    }
    return false;
  }

  function closeSheet() {
    document.querySelector('.sheet [data-close]')?.click();
  }

  function answerFor(name) {
    const sprite = state.sprites.find((entry) => displayName(entry) === name);
    return sprite && ELEMENTS[sprite.element] ? typeLabel(sprite.element) : null;
  }

  function questionName() {
    const text = quizSheet().querySelector('b').textContent || '';
    const marker = '__NAME__';
    const template = t('quiz.question', { name: marker });
    const [before, after] = template.split(marker);
    return text.slice(before.length, text.length - after.length);
  }

  function setQuiz(ready = true, done = false) {
    state.quiz = {
      date: dayKey(),
      readyAt: ready ? Date.now() - 1000 : Date.now() + 60 * 60 * 1000,
      doneDate: done ? dayKey() : null,
    };
  }

  async function openToday() {
    App.go('hollow');
    App.go('today');
    return waitFor(() => quizCard() && fridayButton());
  }

  async function resetFriday(resetMonth = true) {
    state.weeklyEvents = { weekKey: weekKey(), claims: [] };
    if (resetMonth) state.checkin.monthCrateKey = null;
    if (!(await openToday())) return false;
    return waitFor(() => fridayButton() && !fridayButton().disabled);
  }

  async function openFridayPicker() {
    if (!(await resetFriday(true))) return false;
    fridayButton().click();
    return waitFor(() => fridaySheet());
  }

  function setLanguage(language) {
    Actions.setTheme({ language });
    applyLanguage();
  }

  try {
    /* Keep the test independent of the real weekday and the real alternating
       calendar parity. The production helpers remain the only schedule code. */
    const fridayEvent = WEEKLY_EVENT_BY_KEY['friday-treats'];
    weeklyEventForDate = () => fridayEvent;
    state.weeklyEvents = { weekKey: weekKey(), claims: [] };
    state.checkin.monthCrateKey = null;
    state.secretUnlocks = [];

    const dayA = new Date(2026, 10, 20);
    const dayB = new Date(2026, 10, 21);
    check('the type quiz alternates every other calendar day', isQuizDay(dayA) !== isQuizDay(dayB));
    isQuizDay = () => true;
    state.quiz = null;
    ensureQuizPeriods();
    const firstSchedule = { ...state.quiz };
    const secondSchedule = ensureQuizPeriods();
    const scheduleDate = new Date(firstSchedule.readyAt);
    check('the quiz ready time is saved instead of rerolled', firstSchedule.readyAt > 0 && secondSchedule.readyAt === firstSchedule.readyAt,
      firstSchedule.readyAt + ' / ' + secondSchedule.readyAt);
    check('the saved quiz time is a random morning-to-night hour',
      scheduleDate.getHours() >= 8 && scheduleDate.getHours() < 22,
      scheduleDate.toString());

    /* A rest day has no open quiz, and a quiz day stays closed until its random
       time. Neither state can start the sheet. */
    isQuizDay = () => false;
    setQuiz(true, false);
    await openToday();
    check('an off day shows a rest-day quiz card', !!quizCard() && quizButton()?.disabled === true,
      quizButton()?.textContent || 'missing');
    quizButton()?.click();
    await sleep(150);
    check('an off day cannot open the type quiz', !quizSheet());

    isQuizDay = () => true;
    setQuiz(false, false);
    await openToday();
    check('a quiz day before its random time keeps the quiz locked', !!quizCard() && quizButton()?.disabled === true,
      quizButton()?.textContent || 'missing');
    quizButton()?.click();
    await sleep(150);
    check('a locked quiz cannot open early', !quizSheet());
    check('a locked quiz cannot be marked done', !Actions.finishQuiz().ok && state.quiz.doneDate === null);

    /* Open six times: every question is fair, and closing never consumes it. */
    setQuiz(true, false);
    await openToday();
    check('a ready quiz unlocks its button', quizButton() && !quizButton().disabled, quizButton()?.textContent || 'missing');
    let badOptionSets = 0;
    let askedBloom = false;
    for (let run = 0; run < 6; run += 1) {
      quizButton().click();
      if (!(await waitFor(() => quizSheet()))) {
        check('the every-other-day quiz opens', false, 'run ' + run);
        break;
      }
      const name = questionName();
      const answer = answerFor(name);
      const opts = options();
      if (name === 'Bloom') askedBloom = true;
      if (opts.length !== 3 || new Set(opts).size !== 3 || !opts.includes(answer) || opts.includes(name)) {
        badOptionSets += 1;
      }
      closeSheet();
      await waitFor(() => !quizSheet(), 3000);
    }
    check('the quiz never asks about a sprite named after its type', askedBloom === false, 'asked Bloom: ' + askedBloom);
    check('every quiz question has three distinct options, the answer, and no subject-name decoy',
      badOptionSets === 0, badOptionSets + ' bad set(s)');

    /* Wrong answer: no completion, no crate or secret, retryable options. */
    quizButton().click();
    await waitFor(() => quizSheet());
    const answer = answerFor(questionName());
    const wrong = options().find((name) => name !== answer);
    document.querySelector('[data-quiz-answer="' + CSS.escape(wrong) + '"]').click();
    await sleep(200);
    check('a wrong quiz answer leaves the question open', !!quizSheet() && options().length === 3);
    check('a wrong quiz answer explains itself', new RegExp(t('quiz.wrong').slice(0, 8)).test(toastText()), toastText());
    check('a wrong quiz answer does not complete the quiz', state.quiz.doneDate === null);
    check('the quiz does not touch the Friday event or monthly secret',
      !ensureWeeklyEvents().claims.includes('friday-treats') && state.checkin.monthCrateKey === null);

    const weeklyBeforeQuiz = JSON.stringify(state.weeklyEvents);
    const monthBeforeQuiz = state.checkin.monthCrateKey;
    document.querySelector('[data-quiz-answer="' + CSS.escape(answer) + '"]').click();
    await sleep(400);
    check('a correct quiz answer removes the options', options().length === 0);
    check('a correct quiz answer completes only the quiz', state.quiz.doneDate === dayKey()
      && JSON.stringify(state.weeklyEvents) === weeklyBeforeQuiz && state.checkin.monthCrateKey === monthBeforeQuiz,
      state.quiz.doneDate + ' / ' + state.checkin.monthCrateKey);
    check('the quiz never opens the Vault picker', picks().length === 0);
    check('the solved quiz shows its result and closes', /Correct|Correcto/.test(quizSheet()?.textContent || '')
      && !!document.querySelector('[data-quiz-close]'));
    check('the solved quiz cannot be completed twice', Actions.finishQuiz().reason === 'done');
    document.querySelector('[data-quiz-close]').click();
    await waitFor(() => !quizSheet(), 3000);
    check('the Today card disables a solved quiz', quizButton()?.disabled === true, quizButton()?.textContent || 'missing');

    /* Friday's weekly event is the free crate. The first crate opened in the
       month carries one player-chosen locked Vault secret. */
    if (!(await resetFriday(true))) {
      check('the Friday crate opens', false, 'Friday button never enabled');
    } else {
      check('Friday active event is the free crate', fridayEvent.reward.kind === 'friday-crate',
        fridayEvent.name + ' / ' + fridayEvent.reward.kind);
      check('Friday offers the monthly secret choice', fridayButton().textContent.includes(t('friday.chooseSecret')),
        fridayButton().textContent);
      const coinsBeforeFriday = state.coins;
      fridayButton().click();
      if (!(await waitFor(() => fridaySheet()))) {
        check('the Friday picker opens', false, 'sheet missing');
      } else {
        check('the Friday picker is titled for the crate', (document.querySelector('.sheet h2')?.textContent || '') === t('friday.title'),
          document.querySelector('.sheet h2')?.textContent || '');
        const locked = SECRET_SPECIES.filter((key) => !(state.secretUnlocks || []).includes(key));
        const offered = picks();
        check('the Friday picker offers every locked Vault secret',
          offered.length === locked.length && locked.every((key) => offered.includes(key)),
          offered.length + ' offered / ' + locked.length + ' locked');
        check('the Friday picker scrolls the long Vault', (() => {
          const picker = document.querySelector('.secret-picker');
          return !!picker && picker.scrollHeight > picker.clientHeight;
        })());

        const chosen = offered[offered.length - 1];
        const chosenMeta = SECRET_SPECIES_META[chosen];
        const filter = document.querySelector('[data-secret-filter]');
        filter.value = chosenMeta.name;
        filter.dispatchEvent(new Event('input', { bubbles: true }));
        await sleep(80);
        const visible = [...document.querySelectorAll('[data-secret-pick]')]
          .filter((button) => button.dataset.secretPick && !button.hidden);
        check('the Friday filter narrows the picker',
          visible.length === 1 && visible[0].dataset.secretPick === chosen, visible.length + ' visible');
        check('the Friday filter count updates', /1 of 58/.test(document.querySelector('[data-secret-count]')?.textContent || ''),
          document.querySelector('[data-secret-count]')?.textContent || '');
        filter.value = '';
        filter.dispatchEvent(new Event('input', { bubbles: true }));
        await sleep(80);

        const beforeSprites = state.sprites.length;
        document.querySelector('[data-secret-pick="' + CSS.escape(chosen) + '"]').click();
        await sleep(250);
        const preview = document.querySelector('[data-secret-preview]');
        check('choosing a secret previews it without claiming',
          !!preview && !(state.secretUnlocks || []).includes(chosen) && state.checkin.monthCrateKey === null);
        check('the preview shows the trait and gene effect',
          !!preview && preview.textContent.includes(chosenMeta.trait) && preview.textContent.includes(chosenMeta.gene[2]));
        check('the preview renders sprite art', !!preview?.querySelector('svg'));
        check('the preview needs an explicit confirmation', !!document.querySelector('[data-secret-confirm]'));
        check('opening the picker has not granted the crate yet', state.coins === coinsBeforeFriday
          && state.checkin.monthCrateKey === null);

        document.querySelector('[data-secret-confirm]').click();
        await sleep(600);
        check('the chosen secret unlocks exactly that key', (state.secretUnlocks || []).includes(chosen), String(chosen));
        check('the chosen secret joins the Hollow',
          state.sprites.some((sprite) => sprite.element === chosen) && state.sprites.length === beforeSprites + 1);
        check('the Friday crate records the month', state.checkin.monthCrateKey === monthKey(), String(state.checkin.monthCrateKey));
        check('the Friday crate is claimed for the week', ensureWeeklyEvents().claims.includes('friday-treats'));
        check('the Friday crate pays coins', state.coins > coinsBeforeFriday, coinsBeforeFriday + ' -> ' + state.coins);
        check('the Friday sheet closes after the claim', !fridaySheet());
        check('the Friday button disables after the claim', !!fridayButton() && fridayButton().disabled === true);
      }
    }

    /* Model validation: a forged or already-owned key cannot spend the week or
       the month, and a rejected choice leaves both claimable. */
    state.weeklyEvents = { weekKey: weekKey(), claims: [] };
    state.checkin.monthCrateKey = null;
    await openToday();
    const coinsBeforeRejects = state.coins;
    const forged = Actions.claimFridayCrate('not-a-real-secret');
    check('claimFridayCrate rejects an unknown secret without claiming',
      !forged.ok && forged.reason === 'secret' && state.checkin.monthCrateKey === null
      && !ensureWeeklyEvents().claims.includes('friday-treats') && state.coins === coinsBeforeRejects,
      JSON.stringify(forged));
    const ownedKey = (state.secretUnlocks || [])[0];
    const repeatOwned = ownedKey ? Actions.claimFridayCrate(ownedKey) : { ok: false, reason: 'secret' };
    check('claimFridayCrate refuses an already-owned secret without claiming',
      !repeatOwned.ok && repeatOwned.reason === 'secret' && state.checkin.monthCrateKey === null
      && !ensureWeeklyEvents().claims.includes('friday-treats'), JSON.stringify(repeatOwned));

    const remaining = SECRET_SPECIES.find((key) => !(state.secretUnlocks || []).includes(key));
    const retry = Actions.claimFridayCrate(remaining);
    check('a rejected choice leaves the Friday crate claimable',
      retry.ok && retry.secret && retry.secret.element === remaining
      && state.checkin.monthCrateKey === monthKey()
      && ensureWeeklyEvents().claims.includes('friday-treats'), JSON.stringify(retry));
    check('a second Friday claim is refused', Actions.claimFridayCrate(remaining).reason === 'claimed');

    /* A later Friday in the same month gives a normal crate and no duplicate
       secret. */
    const spritesBeforeLater = state.sprites.length;
    const laterMonth = state.checkin.monthCrateKey;
    state.weeklyEvents = { weekKey: weekKey(), claims: [] };
    await openToday();
    check('a later Friday uses the ordinary crate label', fridayButton().textContent === t('friday.claim'),
      fridayButton().textContent);
    fridayButton().click();
    await sleep(500);
    check('a later Friday claims directly without the Vault picker', !fridaySheet());
    check('a later Friday does not duplicate the monthly secret',
      state.checkin.monthCrateKey === laterMonth && state.sprites.length === spritesBeforeLater,
      laterMonth + ' / sprites ' + spritesBeforeLater + ' -> ' + state.sprites.length);

    /* Every secret owned: the first Friday crate still opens and claims, with
       no picker and no extra sprite. */
    state.secretUnlocks = SECRET_SPECIES.slice();
    if (!(await resetFriday(true))) {
      check('the empty-Vault Friday crate opens', false, 'Friday button never enabled');
    } else {
      check('the empty Vault offers the ordinary Friday crate', fridayButton().textContent === t('friday.claim'),
        fridayButton().textContent);
      const ownedBefore = state.sprites.length;
      const coinsBeforeEmpty = state.coins;
      fridayButton().click();
      await sleep(500);
      check('an owned-out Vault claims directly without an empty picker', !fridaySheet() && picks().length === 0);
      check('the empty-Vault Friday crate records the month', state.checkin.monthCrateKey === monthKey(),
        String(state.checkin.monthCrateKey));
      check('the empty-Vault Friday crate pays coins and adds no sprite',
        state.coins > coinsBeforeEmpty && state.sprites.length === ownedBefore,
        coinsBeforeEmpty + ' -> ' + state.coins + ' / ' + ownedBefore + ' -> ' + state.sprites.length);
    }

    /* A new calendar month reopens the secret choice. */
    state.secretUnlocks = [];
    state.weeklyEvents = { weekKey: weekKey(), claims: [] };
    state.checkin.monthCrateKey = '1999-12';
    await openToday();
    check('the monthly secret reopens after the month rolls over',
      fridayButton().textContent === t('friday.chooseSecret'), fridayButton().textContent);
    fridayButton().click();
    check('the rolled-over month opens the Friday picker', await waitFor(() => fridaySheet()));
    closeSheet();
    await waitFor(() => !fridaySheet(), 3000);

    /* A stale open picker cannot unlock after another tab claims the crate. */
    if (await openFridayPicker()) {
      const staleOffered = picks();
      const staleKey = staleOffered[0];
      document.querySelector('[data-secret-pick="' + CSS.escape(staleKey) + '"]').click();
      await sleep(220);
      const otherKey = staleOffered.find((key) => key !== staleKey);
      const elsewhere = Actions.claimFridayCrate(otherKey);
      check('the Friday crate can be claimed elsewhere while the picker is open', elsewhere.ok, JSON.stringify(elsewhere));
      const afterElsewhere = state.sprites.length;
      document.querySelector('[data-secret-confirm="' + CSS.escape(staleKey) + '"]').click();
      await sleep(350);
      check('a stale Friday selection cannot unlock after the crate is claimed',
        !(state.secretUnlocks || []).includes(staleKey) && state.sprites.length === afterElsewhere,
        String(staleKey) + ' / sprites ' + afterElsewhere + ' -> ' + state.sprites.length);
      check('a stale Friday selection reports the crate as claimed',
        new RegExp(t('friday.alreadyClaimed').slice(0, 10)).test(toastText()), toastText());
    } else {
      check('the stale Friday picker opens', false);
    }

    /* Both languages: quiz chrome, type labels, every one of the 58 secret
       labels, and the Friday picker. */
    for (const language of ['es', 'fr']) {
      setLanguage(language);
      isQuizDay = () => true;
      setQuiz(true, false);
      await openToday();
      check('the quiz card follows the app language (' + language + ')',
        quizButton()?.textContent === t('quiz.take'), quizButton()?.textContent || 'missing');
      quizButton().click();
      if (!(await waitFor(() => quizSheet()))) {
        check('the quiz opens in ' + language, false, 'sheet missing');
      } else {
        const localizedQuestion = quizSheet().querySelector('b')?.textContent || '';
        check('the quiz sheet follows the app language (' + language + ')',
          (document.querySelector('.sheet h2')?.textContent || '') === t('quiz.title')
          && localizedQuestion === t('quiz.question', { name: questionName() }),
          localizedQuestion);
        const localizedOptions = options();
        const localizedAnswer = answerFor(questionName());
        check('the quiz uses localized type labels (' + language + ')',
          typeLabel('ember') === (language === 'es' ? 'Ascua' : 'Braise')
          && typeLabel('tide') === (language === 'es' ? 'Marea' : 'Marée')
          && localizedOptions.includes(localizedAnswer), localizedOptions.join(' / '));
        const untranslated = SECRET_SPECIES.filter((key) => secretName(key) === SECRET_SPECIES_META[key].name);
        check('all 58 Vault secret names have ' + language + ' labels',
          SECRET_SPECIES.length === 58 && untranslated.length === 0, untranslated.slice(0, 4).join(', '));
        const localizedWrong = localizedOptions.find((name) => name !== localizedAnswer);
        document.querySelector('[data-quiz-answer="' + CSS.escape(localizedWrong) + '"]').click();
        await sleep(200);
        check('the wrong-answer hint follows the app language (' + language + ')',
          new RegExp(t('quiz.wrong').slice(0, 8)).test(toastText()));
        document.querySelector('[data-quiz-answer="' + CSS.escape(localizedAnswer) + '"]').click();
        await sleep(300);
        check('the quiz result follows the app language (' + language + ')',
          (quizSheet()?.textContent || '').includes(t('quiz.correct', { answer: localizedAnswer }).slice(0, 12)));
        closeSheet();
        await waitFor(() => !quizSheet(), 3000);
      }

      state.secretUnlocks = [];
      if (await openFridayPicker()) {
        check('the Friday picker follows the app language (' + language + ')',
          (document.querySelector('.sheet h2')?.textContent || '') === t('friday.title')
          && (fridaySheet()?.textContent || '').includes(t('friday.pickerIntro')),
          document.querySelector('.sheet h2')?.textContent || '');
        const localizedPicks = picks();
        const badLabels = localizedPicks.filter((key) => {
          const button = document.querySelector('[data-secret-pick="' + CSS.escape(key) + '"]');
          return !button || button.textContent.trim() !== secretName(key);
        });
        check('every Friday secret name follows the app language (' + language + ')',
          localizedPicks.length > 0 && badLabels.length === 0
          && localizedPicks.some((key) => secretName(key) !== SECRET_SPECIES_META[key].name),
          badLabels.slice(0, 3).join(', '));
        closeSheet();
        await waitFor(() => !fridaySheet(), 3000);
      } else {
        check('the Friday picker opens in ' + language, false);
      }
      setLanguage('en');
    }

    /* If every owned sprite is named after its own type, no fair question
       exists. The quiz explains that instead of asking a self-answering one. */
    const originalNames = state.sprites.map((sprite) => sprite.name);
    state.sprites.forEach((sprite) => { sprite.name = (ELEMENTS[sprite.element] || ELEMENTS.bloom).name; });
    setQuiz(true, false);
    await openToday();
    quizButton()?.click();
    await sleep(300);
    check('all type-named sprites make the quiz explain instead of asking', !quizSheet());
    check('the quiz fallback explains why it cannot ask',
      /named after its own type|se llaman como su propio tipo|portent le nom de leur propre type/.test(toastText()), toastText());
    state.sprites.forEach((sprite, index) => { sprite.name = originalNames[index]; });
    await openToday();

    return { pass: checks.every((entry) => entry.ok), checks };
  } catch (err) {
    check('Friday crate quiz test ran', false, err && err.message ? err.message : String(err));
    return { pass: false, checks };
  }
}
