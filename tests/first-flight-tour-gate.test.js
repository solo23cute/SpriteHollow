/* Runs inside the real game frame after boot. The card is derived from the
   same save as the model, but the tour gate lives in the panel: an unseen tour
   must leave the Hollow host empty until the tour's action commits. */

async function runFirstFlightTourGateTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const card = () => document.querySelector('[data-flight-card] .flight-card');

  try {
    /* This test drives the finish/skip actions directly. Keep the real tour
       reachable for the Studio replay check below, then stop the normal
       post-boot tour timer so its overlay cannot cover the card under test. */
    const realStartTour = window.startTour;
    window.startTour = () => {};

    for (let attempt = 0; attempt < 120 && !document.querySelector('[data-flight-card]'); attempt += 1) {
      await sleep(100);
    }
    check('the Hollow has a First Flight host', !!document.querySelector('[data-flight-card]'));

    check('tour is unseen for the new save', state.seen.tour === false, String(state.seen.tour));
    check('the model considers the card visible', FirstFlight.progressFromSave(state).visible === true);
    check('the card stays hidden while the tour is unseen', !card());

    const guide = Actions.completeTour();
    check('finishing the tour marks it seen', state.seen.tour === true);
    check('finishing the tour repaints the card immediately', !!card());
    check('finishing the tour still unlocks the guide', !!guide);

    state.seen.tour = false;
    App.refresh();
    await sleep(80);
    check('clearing the tour flag hides the card again', !card());

    Actions.markTourSeen();
    check('skipping the tour marks it seen', state.seen.tour === true);
    check('skipping the tour repaints the card immediately', !!card());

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

    return { pass: checks.every((entry) => entry.ok), checks };
  } catch (err) {
    check('tour gate test ran', false, err && err.message ? err.message : String(err));
    return { pass: false, checks };
  }
}
