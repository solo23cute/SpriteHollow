/* Runs inside the real game frame after boot. Second Flight must appear only
   after First Flight is claimed, offer one inline action per path, and stay
   dismissible without opening a sheet or modal. */

async function runSecondFlightTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const host = () => document.querySelector('[data-flight2-card]');
  const card = () => document.querySelector('[data-flight2-card] .flight-card');
  const picks = () => document.querySelectorAll('[data-flight2-card] [data-flight2-pick]');

  try {
    for (let attempt = 0; attempt < 120 && !host(); attempt += 1) await sleep(100);
    check('the Hollow has a Second Flight host', !!host());

    check('the model is visible once First Flight is claimed',
      SecondFlight.progressFromSave(state).visible === true);
    check('the card renders in the Hollow', !!card());
    check('the picker offers four paths', picks().length === 4, String(picks().length));
    check('the picker names the four paths',
      Array.from(picks()).map((button) => button.dataset.flight2Pick).join(',') === 'collector,caretaker,challenger,decorator',
      Array.from(picks()).map((button) => button.dataset.flight2Pick).join(','));
    const openedSheetOrModal = () => [...document.querySelectorAll('.overlay')]
      .some((overlay) => overlay.querySelector('.sheet, .modal'));
    check('the picker opens no sheet or modal', !openedSheetOrModal());

    picks()[1].click();
    await sleep(80);
    check('picking a path is stored', state.flight2.picked === 'caretaker', String(state.flight2.picked));
    check('the card shows the caretaker action',
      !!document.querySelector('[data-flight2-card] [data-flight2-go]')
      && card().textContent.includes('Caretaker'),
      card() && card().textContent.slice(0, 80));
    check('the card shows the derived count',
      card().textContent.includes('0 of 25 care moments'),
      card() && card().textContent);

    Actions.bathe(state.activeId);
    await sleep(80);
    check('a care action advances the count in place',
      card().textContent.includes('1 of 25 care moments'),
      card() && card().textContent);

    document.querySelector('[data-flight2-card] [data-flight2-change]').click();
    await sleep(80);
    check('change path clears the pick', state.flight2.picked === null, String(state.flight2.picked));
    check('change path returns to the inline picker', picks().length === 4, String(picks().length));
    check('change path stays inside the card', !openedSheetOrModal());

    picks()[0].click();
    await sleep(80);
    check('a second pick is stored', state.flight2.picked === 'collector', String(state.flight2.picked));
    check('the collector action points at the collection',
      SecondFlight.progressFromSave(state).action.target === 'collection');

    document.querySelector('[data-flight2-card] [data-flight2-dismiss]').click();
    await sleep(350);
    check('dismissing hides the card', !card());
    check('dismissing is stored', state.flight2.dismissed === true);
    const stored = JSON.parse(localStorage.getItem('sprite-hollow.save.v2'));
    check('the dismissal is written to the save', !!stored && stored.flight2 && stored.flight2.dismissed === true,
      stored && stored.flight2 ? JSON.stringify(stored.flight2) : 'no flight2');
    check('a dismissed card stays hidden on the next paint', !SecondFlight.progressFromSave(stored).visible);

    state.flight.claimed = false;
    commit('test-unclaim');
    await sleep(80);
    check('the card stays hidden before First Flight is claimed', !card());
    state.flight.claimed = true;
    Actions.flight2Pick('collector');
    await sleep(80);
    check('picking again brings the card back', !!card());

    return { pass: checks.every((entry) => entry.ok), checks };
  } catch (err) {
    check('second flight test ran', false, err && err.message ? err.message : String(err));
    return { pass: false, checks };
  }
}
