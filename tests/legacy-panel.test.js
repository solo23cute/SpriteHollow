/* Legacy panel booted integration.

   The Hollow's Legacy tracker is the player-facing door into District Quests.
   This runs the real screen, clicks that door, claims the ready mastery
   milestone and endless contract through their buttons, then tries both claims
   again. It also captures uncaught errors and rejected promises raised while
   the panel is open, so a broken listener cannot pass as a silent no-op. */

async function runLegacyPanelTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const runtimeErrors = [];
  const onError = (event) => runtimeErrors.push(event && (event.message || event.error) ? String(event.message || event.error) : 'window error');
  const onRejection = (event) => {
    const reason = event && event.reason;
    runtimeErrors.push(reason && reason.stack ? String(reason.stack) : String(reason || 'unhandled rejection'));
  };
  const originalConsoleError = console.error;
  console.error = (...args) => {
    runtimeErrors.push(args.map((value) => value && value.stack ? value.stack : String(value)).join(' '));
    originalConsoleError.apply(console, args);
  };
  window.addEventListener('error', onError);
  window.addEventListener('unhandledrejection', onRejection);

  const waitFor = async (selector, attempts = 300) => {
    for (let attempt = 0; attempt < attempts; attempt += 1) {
      const found = document.querySelector(selector);
      if (found) return found;
      await sleep(50);
    }
    return null;
  };
  const dropCount = (key) => Math.max(0, Number(state.longGame && state.longGame.drops && state.longGame.drops[key]) || 0);
  const contractSeq = () => state.longGame && state.longGame.contract ? state.longGame.contract.seq : 0;
  const keeperXp = () => keeperProgress().totalXp;

  try {
    if (typeof App === 'undefined' || typeof Actions === 'undefined') {
      throw new Error('the game did not expose App and Actions');
    }

    /* Boot paints its shell behind the loading card, so wait for the shell
       itself before routing; calling go() earlier mounts against no #screen. */
    const shell = await waitFor('#screen');
    if (!shell) throw new Error('the app shell did not render');
    App.go('hollow');
    const legacyTracker = await waitFor('[data-legacy-tracker]');
    check('the Hollow renders the Legacy panel trigger', !!legacyTracker,
      legacyTracker ? legacyTracker.textContent.trim() : `missing [data-legacy-tracker] · tab ${App.tab} · mounted ${App.mountedTab} · ready ${App.ready} · started ${state.started} · hollowScreen ${typeof hollowScreen} · legacyTrackHtml ${typeof legacyTrackHtml} · screen ${(document.getElementById('screen')?.innerHTML || '').slice(0, 240)} · body ${document.body.innerText.slice(0, 240)}`);
    if (!legacyTracker) throw new Error('Legacy panel trigger did not render');

    legacyTracker.click();
    const panel = await waitFor('[data-long-game]');
    const panelText = panel ? panel.textContent : '';
    check('the Legacy panel opens District Quests', !!panel
      && !!document.querySelector('[data-quest-grid]')
      && panelText.includes('Hollow Legacy')
      && panelText.includes('Endless contract #1'),
      panel ? `${panelText.length} chars · ${document.querySelectorAll('[data-quest-grid] .quest-card').length} district cards` : 'missing [data-long-game]');
    if (!panel) throw new Error('Legacy panel did not mount');

    const milestoneButton = document.querySelector('[data-long-claim]');
    const contractButton = document.querySelector('[data-long-contract]');
    check('the panel offers one ready milestone and one ready contract',
      !!milestoneButton && !!contractButton && !contractButton.disabled,
      `${milestoneButton ? milestoneButton.textContent.trim() : 'no milestone button'} · ${contractButton ? contractButton.textContent.trim() : 'no contract button'}`);

    const beforeMilestone = {
      coins: state.coins,
      moonpetal: dropCount('moonpetal'),
      claims: state.longGame.claims.length,
      seq: contractSeq(),
      keeper: keeperXp(),
    };
    milestoneButton.click();
    await sleep(100);

    const afterMilestone = {
      coins: state.coins,
      moonpetal: dropCount('moonpetal'),
      claims: state.longGame.claims.length,
      seq: contractSeq(),
      keeper: keeperXp(),
    };
    check('clicking the ready milestone pays its exact bundle once',
      afterMilestone.coins - beforeMilestone.coins === 75
        && afterMilestone.moonpetal - beforeMilestone.moonpetal === 1
        && afterMilestone.claims - beforeMilestone.claims === 1
        && afterMilestone.seq === beforeMilestone.seq
        && afterMilestone.keeper === beforeMilestone.keeper,
      `+${afterMilestone.coins - beforeMilestone.coins} coins · +${afterMilestone.moonpetal - beforeMilestone.moonpetal} moonpetal · ${beforeMilestone.claims}->${afterMilestone.claims} claims`);
    check('the claimed milestone button leaves the panel', !document.querySelector('[data-long-claim]'),
      document.querySelector('[data-long-claim]') ? 'button still present' : 'no milestone button left');

    const secondMilestone = Actions.claimLongGameMilestones();
    check('a second milestone claim pays nothing',
      secondMilestone.ok === false
        && state.coins === afterMilestone.coins
        && dropCount('moonpetal') === afterMilestone.moonpetal
        && state.longGame.claims.length === afterMilestone.claims
        && keeperXp() === afterMilestone.keeper,
      `${secondMilestone.reason || 'unexpected ok'} · coins ${state.coins} · claims ${state.longGame.claims.length}`);

    const refreshedContract = await waitFor('[data-long-contract]');
    check('the contract remains claimable after the milestone refresh',
      !!refreshedContract && !refreshedContract.disabled,
      refreshedContract ? refreshedContract.textContent.trim() : 'missing contract button');
    if (!refreshedContract) throw new Error('contract button disappeared after the milestone claim');

    const beforeContract = {
      coins: state.coins,
      moonpetal: dropCount('moonpetal'),
      claims: state.longGame.claims.length,
      seq: contractSeq(),
      keeper: keeperXp(),
    };
    refreshedContract.click();
    await sleep(100);

    const afterContract = {
      coins: state.coins,
      moonpetal: dropCount('moonpetal'),
      claims: state.longGame.claims.length,
      seq: contractSeq(),
      keeper: keeperXp(),
    };
    check('clicking the ready contract pays its exact bundle once',
      afterContract.coins - beforeContract.coins === 30
        && afterContract.moonpetal - beforeContract.moonpetal === 1
        && afterContract.claims === beforeContract.claims
        && afterContract.seq === beforeContract.seq + 1
        && afterContract.keeper - beforeContract.keeper === 50,
      `+${afterContract.coins - beforeContract.coins} coins · +${afterContract.moonpetal - beforeContract.moonpetal} moonpetal · contract #${beforeContract.seq + 1} · +${afterContract.keeper - beforeContract.keeper} Keeper XP`);

    const nextContractButton = document.querySelector('[data-long-contract]');
    const nextContract = longGameContractProgress(state.longGame.contract, state.stats);
    check('the panel moves to the next endless contract instead of replaying the old one',
      !!nextContractButton && nextContractButton.disabled
        && nextContractButton.textContent.includes('In progress')
        && nextContract && nextContract.seq === 1 && nextContract.stat === 'pets',
      nextContractButton ? `${nextContractButton.textContent.trim()} · #${nextContract.seq + 1} ${nextContract.stat}` : 'missing next contract button');

    const secondContract = Actions.claimLongGameContract();
    check('a second contract claim pays nothing',
      secondContract.ok === false
        && state.coins === afterContract.coins
        && dropCount('moonpetal') === afterContract.moonpetal
        && contractSeq() === afterContract.seq
        && keeperXp() === afterContract.keeper,
      `${secondContract.reason || 'unexpected ok'} · coins ${state.coins} · contract ${contractSeq()}`);

    if (typeof closeAllOverlays === 'function') closeAllOverlays();
    const reopenedTracker = await waitFor('[data-legacy-tracker]');
    if (reopenedTracker) {
      reopenedTracker.click();
      const reopenedPanel = await waitFor('[data-long-game]');
      const reopenedContract = document.querySelector('[data-long-contract]');
      check('reopening District Quests does not replay either claim',
        !!reopenedPanel
          && !document.querySelector('[data-long-claim]')
          && !!reopenedContract && reopenedContract.disabled
          && state.coins === afterContract.coins
          && state.longGame.claims.length === afterContract.claims
          && contractSeq() === afterContract.seq,
        reopenedPanel ? `coins ${state.coins} · claims ${state.longGame.claims.length} · contract ${contractSeq()}` : 'panel did not reopen');
    } else {
      check('reopening District Quests does not replay either claim', false, 'Legacy tracker missing after close');
    }

    check('the Legacy panel flow raises no runtime errors', runtimeErrors.length === 0,
      runtimeErrors.length ? runtimeErrors.join(' | ') : 'no errors or rejected promises');
  } catch (err) {
    check('Legacy panel integration completed', false, err && err.stack ? err.stack : String(err));
  } finally {
    window.removeEventListener('error', onError);
    window.removeEventListener('unhandledrejection', onRejection);
    console.error = originalConsoleError;
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
