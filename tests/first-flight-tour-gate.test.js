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

    return { pass: checks.every((entry) => entry.ok), checks };
  } catch (err) {
    check('tour gate test ran', false, err && err.message ? err.message : String(err));
    return { pass: false, checks };
  }
}
