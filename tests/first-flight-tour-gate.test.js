/* Runs inside the real game frame after boot. The card is derived from the
   same save as the model, but the tour gate lives in the panel: an unseen tour
   must leave the Hollow host empty until the tour is finished or skipped
   through its own controls. */

async function runFirstFlightTourGateTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const card = () => document.querySelector('[data-flight-card] .flight-card');

  try {
    /* Keep the real tour reachable for the control-driven checks below, then
       stop the normal post-boot tour timer so its overlay cannot appear over
       the card while the test is setting up. */
    const realStartTour = window.startTour;
    window.startTour = () => {};

    for (let attempt = 0; attempt < 120 && !document.querySelector('[data-flight-card]'); attempt += 1) {
      await sleep(100);
    }
    check('the Hollow has a First Flight host', !!document.querySelector('[data-flight-card]'));

    check('tour is unseen for the new save', state.seen.tour === false, String(state.seen.tour));
    check('the model considers the card visible', FirstFlight.progressFromSave(state).visible === true);
    check('the card stays hidden while the tour is unseen', !card());

    /* Open the real overlay on the unseen save and finish it the way a player
       does: Next through every step, then Start exploring on the last one. */
    realStartTour();
    for (let attempt = 0; attempt < 40 && !document.querySelector('.overlay .tour-card'); attempt += 1) await sleep(50);
    check('the first-run tour opens its overlay', !!document.querySelector('.overlay .tour-card'));
    check('the card hides while the first-run tour is open', !card());
    check('the open tour reports itself open', tourSheetVisible() === true);

    for (let step = 0; step < 60 && document.querySelector('.overlay .tour-card'); step += 1) {
      const next = document.querySelector('[data-tour-next]');
      if (!next) break;
      next.click();
      await sleep(50);
    }
    check('finishing through the tour controls closes the sheet',
      !document.querySelector('.overlay .tour-card'));
    check('finishing the tour marks it seen', state.seen.tour === true);
    check('finishing the tour unlocks the guide', state.secretUnlocks.includes('hollowguide'));
    check('the card shows immediately after finishing the tour', !!card());
    check('the sheet flag clears when the tour finishes', tourSheetVisible() === false);

    state.seen.tour = false;
    App.refresh();
    await sleep(80);
    check('clearing the tour flag hides the card again', !card());

    realStartTour();
    for (let attempt = 0; attempt < 40 && !document.querySelector('.overlay .tour-card'); attempt += 1) await sleep(50);
    check('the skip pass opens the tour overlay', !!document.querySelector('.overlay .tour-card'));
    check('the card hides while the skipped tour is open', !card());
    document.querySelector('[data-tour-skip]').click();
    await sleep(80);
    check('skipping through the tour control closes the sheet',
      !document.querySelector('.overlay .tour-card'));
    check('skipping the tour marks it seen', state.seen.tour === true);
    check('the card shows immediately after skipping the tour', !!card());
    check('the sheet flag clears when the tour is skipped', tourSheetVisible() === false);

    /* A Studio replay happens with the tour already seen, so the gate has to
       follow the open sheet rather than the save. */
    const replay = realStartTour({ fromStudio: true });
    await sleep(120);
    check('the Studio replay opens the tour sheet', !!document.querySelector('.overlay .tour-card'));
    check('the card hides while the replay tour is open', !card());
    replay.close();
    await sleep(120);
    check('the card comes back when the replay tour closes', !!card());
    check('closing the replay leaves the tour marked seen', state.seen.tour === true);

    /* Every close route runs the sheet's onClose: header X, backdrop, Escape,
       Android back, and a second tour replacing the first. Exercise the
       keyboard route and the replace route; the rest share the same close. */
    realStartTour({ fromStudio: true });
    await sleep(100);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await sleep(140);
    check('Escape closes the tour sheet', !document.querySelector('.overlay .tour-card'));
    check('Escape clears the sheet flag', tourSheetVisible() === false);
    check('Escape brings the First Flight card back', !!card());
    check('Escape leaves the tour marked seen', state.seen.tour === true);

    realStartTour({ fromStudio: true });
    await sleep(80);
    const replacing = realStartTour({ fromStudio: true });
    await sleep(120);
    check('a second tour opening replaces the first instead of stacking',
      document.querySelectorAll('.overlay .tour-card').length === 1,
      String(document.querySelectorAll('.overlay .tour-card').length));
    replacing.close();
    await sleep(120);
    check('the card returns after the replacing tour closes', !!card());

    /* Closing mid-tour keeps the page, and Studio can resume it or restart. */
    const midTour = realStartTour({ fromStudio: true, restart: true });
    await sleep(100);
    document.querySelector('[data-tour-next]').click();
    await sleep(70);
    document.querySelector('[data-tour-next]').click();
    await sleep(90);
    const stepCount = document.querySelector('.tour-count')?.textContent.trim() || '';
    check('the third tour step is showing before closing', /^3 \/ /.test(stepCount), stepCount);
    midTour.close();
    await sleep(160);
    check('closing mid-tour saves the current step', state.tourStep === 2, String(state.tourStep));
    check('closing mid-tour explains how to resume',
      [...document.querySelectorAll('.toast')].some((t) =>
        new RegExp(`step 3 of ${TOUR_STEPS.length}`).test(t.textContent)));

    const resumed = realStartTour({ fromStudio: true });
    await sleep(130);
    const resumedCount = document.querySelector('.tour-count')?.textContent.trim() || '';
    check('Studio resumes the saved step', resumedCount === stepCount, resumedCount + ' vs ' + stepCount);
    resumed.close();
    await sleep(130);

    App.openStudio();
    for (let attempt = 0; attempt < 120 && !document.querySelector('[data-tour-replay]'); attempt += 1) await sleep(50);
    const studioResume = document.querySelector('[data-tour-replay]')?.textContent || '';
    check('Studio offers to resume the saved step',
      studioResume.includes('Resume induction tour')
        && studioResume.includes(`3/${TOUR_STEPS.length}`), studioResume);
    check('Studio offers a restart when a step is saved', !!document.querySelector('[data-tour-restart]'));
    document.querySelector('.sheet [data-close]')?.click();
    await sleep(150);

    realStartTour({ fromStudio: true, restart: true });
    await sleep(120);
    const restartedCount = document.querySelector('.tour-count')?.textContent.trim() || '';
    check('restart begins at the first step', /^1 \/ /.test(restartedCount), restartedCount);
    document.querySelector('[data-tour-skip]').click();
    await sleep(100);
    check('skipping clears the saved step', state.tourStep === 0, String(state.tourStep));

    /* The newest steps are keyed translations, not English fallbacks. Start
       at each key directly: later steps have been inserted between extras and
       tutorial, so counting “next” presses would test the wrong card. */
    /* The growth card has to read the shipped cap and ladder, not the old
       "Sensei at level 1,000" ending. */
    const growthStep = TOUR_STEPS.find((step) => step.kicker === 'SPRITES & GROWTH');
    const growthCopy = growthStep ? `${growthStep.title} ${growthStep.text}` : '';
    check('the tour growth card quotes the live cap and ladder',
      !!growthStep && growthCopy.includes(MAX_LEVEL.toLocaleString())
        && growthCopy.includes(STAGE_LADDER_TOTAL.toLocaleString())
        && !/Sensei at level 1,000/.test(growthCopy),
      growthCopy.replace(/\s+/g, ' ').slice(0, 140));

    const extrasAt = TOUR_STEPS.findIndex((step) => step.key === 'dailyextras');
    const tutorialAt = TOUR_STEPS.findIndex((step) => step.key === 'tutorial');
    Actions.setTheme({ language: 'es' });
    applyLanguage();
    Actions.setTourStep(extrasAt);
    const esTour = realStartTour({ fromStudio: true });
    await sleep(140);
    const extrasTitle = document.querySelector('[data-tour-body] h3')?.textContent || '';
    check('the daily extras step is translated', /Ruleta, clínica, fotos y guardados seguros/.test(extrasTitle), extrasTitle);
    Actions.setTourStep(tutorialAt);
    const esTutorial = realStartTour({ fromStudio: true, startAt: tutorialAt });
    await sleep(140);
    const tutorialTitle = document.querySelector('[data-tour-body] h3')?.textContent || '';
    check('the tutorial step is translated', /Empieza el tutorial guiado/.test(tutorialTitle), tutorialTitle);
    esTutorial.close();
    await sleep(120);

    Actions.setTheme({ language: 'fr' });
    applyLanguage();
    Actions.setTourStep(extrasAt);
    const frTour = realStartTour({ fromStudio: true });
    await sleep(140);
    const extrasFr = document.querySelector('[data-tour-body] h3')?.textContent || '';
    check('the daily extras step is translated in French', /Roue, clinique, photos et sauvegardes/.test(extrasFr), extrasFr);
    Actions.setTourStep(tutorialAt);
    const frTutorial = realStartTour({ fromStudio: true, startAt: tutorialAt });
    await sleep(140);
    const tutorialFr = document.querySelector('[data-tour-body] h3')?.textContent || '';
    check('the tutorial step is translated in French', /Commencez le tutoriel guidé/.test(tutorialFr), tutorialFr);
    frTutorial.close();
    await sleep(120);

    Actions.setTheme({ language: 'en' });
    applyLanguage();
    Actions.clearTourStep();

    return { pass: checks.every((entry) => entry.ok), checks };
  } catch (err) {
    check('tour gate test ran', false, err && err.message ? err.message : String(err));
    return { pass: false, checks };
  }
}
