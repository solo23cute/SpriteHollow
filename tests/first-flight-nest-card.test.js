/* Runs inside the real game frame. The completion card must live in the Nest
   too, because the first fusion navigates the player away from the Hollow. */

async function runFirstFlightNestCardTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const host = () => document.querySelector('[data-flight-card]');
  const card = () => document.querySelector('[data-flight-card] .flight-card');

  try {
    for (let attempt = 0; attempt < 120 && !host(); attempt += 1) await sleep(100);
    check('the game has a First Flight host', !!host());

    App.go('nest');
    for (let attempt = 0; attempt < 60 && !document.querySelector('#nest-merge'); attempt += 1) await sleep(100);
    check('the Nest is open', !!document.querySelector('#nest-merge'));
    check('the Nest has a First Flight host', !!host());
    check('the completion card is hidden before the first fusion', !card());

    const a = findSprite('nest-flight-a');
    const b = findSprite('nest-flight-b');
    const preview = Actions.previewMerge(a.id, b.id);
    check('the first-fusion preview succeeds', !preview.error, preview.error || '');
    const merged = Actions.completeMerge(a.id, b.id, preview.child, preview.child2);
    check('the first fusion succeeds', merged.ok, merged.reason || '');

    const afterMerge = FirstFlight.progressFromSave(state);
    check('the first fusion advances to the hatch step', afterMerge.next?.id === 'hatch_fusion', afterMerge.next?.id || 'done');
    check('the completion card waits for the fusion hatch', !card());
    check('the merge records the fusion child', state.flight.fusionId === merged.child.id);
    const afterMergeFunnel = FirstFlightFunnel.snapshot();
    check('the merge writes a local funnel step',
      afterMergeFunnel.events.some((event) => event.name === 'ff_step' && event.step === 'merge'),
      JSON.stringify(afterMergeFunnel.aggregate));

    merged.child.hatch = 100;
    const hatched = Actions.hatchEgg(merged.child.id);
    check('the fusion child hatches', hatched.ok && merged.child.stage !== 'egg', merged.child.stage);
    const afterHatch = FirstFlight.progressFromSave(state);
    check('the fusion hatch completes First Flight', afterHatch.done);
    check('the fusion hatch gets the First Flight celebration', firstFlightFusionHatch(merged.child));
    check('the hatch writes the final local funnel step',
      FirstFlightFunnel.snapshot().events.some((event) => event.name === 'ff_step' && event.step === 'hatch_fusion'));
    await sleep(100);
    check('the Nest shows the completion card after the hatch', !!card() && card().classList.contains('is-complete'));
    const debug = openFirstFlightFunnel();
    await sleep(40);
    const debugText = document.querySelector('.sheet')?.textContent || '';
    check('the funnel debug view shows steps and skip rate',
      debugText.includes('skip rate') && debugText.includes('Meet your fusion'), debugText.slice(0, 160));
    debug.close();
    await sleep(40);
    const claimButton = card()?.querySelector('[data-flight-claim-card]');
    check('the completion card offers the reward', !!claimButton);

    const coinsBefore = state.coins;
    claimButton?.click();
    await sleep(100);
    check('claiming records the reward', state.flight.claimed === true);
    check('claiming pays the reward', state.coins >= coinsBefore + 250, `${coinsBefore} -> ${state.coins}`);
    check('the card disappears after claiming', !card());
  } catch (err) {
    check('Nest completion card regression completed', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
