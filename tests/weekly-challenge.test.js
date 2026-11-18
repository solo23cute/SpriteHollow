/* Runs inside the real game frame. The weekly challenge must score only its
   own game, keep the best locally for the current week, derive three medals,
   and expose a share line. */

async function runWeeklyChallengeTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  try {
    const now = Date.now();
    const week = WeeklyChallenge.weekKey(now);
    check('the week key is an ISO week', /^\d{4}-W\d{2}$/.test(week), week);
    check('the same day keeps the same week', WeeklyChallenge.weekKey(now + 3600 * 1000) === week);
    check('the next week is a different key', WeeklyChallenge.weekKey(now + 7 * 86400 * 1000) !== week,
      WeeklyChallenge.weekKey(now + 7 * 86400 * 1000));

    const medals = WeeklyChallenge.CHALLENGE.medals;
    check('three medal thresholds are defined', medals.length === 3, String(medals.length));
    check('thresholds rise bronze to gold',
      medals[0].score < medals[1].score && medals[1].score < medals[2].score,
      medals.map((medal) => medal.score).join(','));
    check('medals are derived from the score',
      WeeklyChallenge.medalFor(0) === null
      && WeeklyChallenge.medalFor(medals[0].score - 1) === null
      && WeeklyChallenge.medalFor(medals[0].score).id === 'bronze'
      && WeeklyChallenge.medalFor(medals[1].score).id === 'silver'
      && WeeklyChallenge.medalFor(medals[2].score).id === 'gold'
      && WeeklyChallenge.medalFor(999).id === 'gold');

    check('the featured game is an existing game', !!GAME_INFO[WeeklyChallenge.CHALLENGE.game]);

    Actions.finishGame({ game: 'catch', score: 26, coins: 20, xp: 20, joy: 4 });
    await sleep(350);
    const afterFirst = WeeklyChallenge.progressFromSave(state);
    check('a Treat Catch run records the weekly best', afterFirst.best === 26, String(afterFirst.best));
    check('the best earns the matching medal',
      afterFirst.medal && afterFirst.medal.id === 'silver',
      afterFirst.medal ? afterFirst.medal.id : 'none');
    check('the next medal is the one still to earn',
      afterFirst.nextMedal && afterFirst.nextMedal.id === 'gold',
      afterFirst.nextMedal ? afterFirst.nextMedal.id : 'none');
    const stored = JSON.parse(localStorage.getItem('sprite-hollow.save.v2'));
    check('the best is written to the save',
      !!stored && stored.challenge && stored.challenge.best === 26,
      stored && stored.challenge ? JSON.stringify(stored.challenge) : 'no challenge');

    Actions.finishGame({ game: 'catch', score: 9, coins: 10, xp: 10, joy: 4 });
    check('a lower run does not lower the best', WeeklyChallenge.progressFromSave(state).best === 26,
      String(WeeklyChallenge.progressFromSave(state).best));

    Actions.finishGame({ game: 'pulse', score: 999, coins: 10, xp: 10, joy: 4 });
    check('another game never touches the weekly best', WeeklyChallenge.progressFromSave(state).best === 26,
      String(WeeklyChallenge.progressFromSave(state).best));

    const text = WeeklyChallenge.shareText(WeeklyChallenge.progressFromSave(state));
    check('the result has a share line',
      text.includes('26') && text.includes('Silver') && text.toLowerCase().includes('sprite hollow'),
      text);

    App.go('play');
    for (let attempt = 0; attempt < 60 && !document.querySelector('[data-weekly-card]'); attempt += 1) await sleep(50);
    const card = document.querySelector('[data-weekly-card]');
    check('the Activities screen shows the weekly card', !!card);
    check('the card shows the personal best', !!card && card.textContent.includes('26'));
    check('the card shows three medals', !!card && card.querySelectorAll('.weekly-medal').length === 3);
    check('the card marks the earned medals', !!card && card.querySelectorAll('.weekly-medal.is-earned').length === 2,
      card ? String(card.querySelectorAll('.weekly-medal.is-earned').length) : 'no card');
    check('the share button is available after a run',
      !!document.querySelector('[data-weekly-share]') && !document.querySelector('[data-weekly-share]').disabled);
    check('the play button starts the featured game',
      !!document.querySelector('[data-weekly-play]')
      && document.querySelector('[data-weekly-play]').textContent.includes('Treat Catch'));

    state.challenge = { week: '1999-W01', best: 99 };
    check('an old week resets the local best', WeeklyChallenge.progressFromSave(state).best === 0,
      String(WeeklyChallenge.progressFromSave(state).best));
    Actions.finishGame({ game: 'catch', score: 5, coins: 5, xp: 5, joy: 2 });
    check('a new week scores from zero', WeeklyChallenge.progressFromSave(state).best === 5,
      String(WeeklyChallenge.progressFromSave(state).best));

    check('a junk record sanitizes to an empty week',
      JSON.stringify(WeeklyChallenge.sanitize({ week: 'nonsense', best: -4 })) === '{"week":"","best":0}',
      JSON.stringify(WeeklyChallenge.sanitize({ week: 'nonsense', best: -4 })));

    return { pass: checks.every((entry) => entry.ok), checks };
  } catch (err) {
    check('weekly challenge test ran', false, err && err.message ? err.message : String(err));
    return { pass: false, checks };
  }
}
