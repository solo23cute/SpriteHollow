/* Weekly challenge: one existing game, three medal thresholds, a personal best
   for the current week, and a share line. Scoring stays on this device — there
   is no network call anywhere in this file.

   The week key and every threshold are derived here; the save only stores the
   week and the best score, so an old or hand-edited record can never inflate a
   medal. */

(function (root) {
  'use strict';

  const CHALLENGE = Object.freeze({
    game: 'catch',
    title: 'Treat Catch',
    icon: '🍓',
    medals: Object.freeze([
      Object.freeze({ id: 'bronze', icon: '🥉', label: 'Bronze', score: 12 }),
      Object.freeze({ id: 'silver', icon: '🥈', label: 'Silver', score: 24 }),
      Object.freeze({ id: 'gold', icon: '🥇', label: 'Gold', score: 40 }),
    ]),
  });

  /* ISO week key in the player's local calendar: 2026-W47. */
  function weekKey(now = Date.now()) {
    const source = new Date(Number(now) || 0);
    const day = new Date(Date.UTC(source.getFullYear(), source.getMonth(), source.getDate()));
    const weekday = day.getUTCDay() || 7;
    day.setUTCDate(day.getUTCDate() + 4 - weekday);
    const yearStart = new Date(Date.UTC(day.getUTCFullYear(), 0, 1));
    const week = Math.ceil((((day - yearStart) / 86400000) + 1) / 7);
    return `${day.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
  }

  function cleanScore(value) {
    const score = Math.floor(Number(value));
    return Number.isFinite(score) && score > 0 ? score : 0;
  }

  function medalFor(score) {
    const value = cleanScore(score);
    let earned = null;
    CHALLENGE.medals.forEach((medal) => {
      if (value >= medal.score) earned = medal;
    });
    return earned;
  }

  function nextMedalFor(score) {
    const value = cleanScore(score);
    return CHALLENGE.medals.find((medal) => medal.score > value) || null;
  }

  function recordOf(save) {
    return save && typeof save.challenge === 'object' && save.challenge ? save.challenge : {};
  }

  function sanitize(raw) {
    const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    const week = typeof source.week === 'string' && /^\d{4}-W\d{2}$/.test(source.week) ? source.week : '';
    return { week, best: cleanScore(source.best) };
  }

  /* A best from an older week never carries into this one. */
  function progressFromSave(save, now = Date.now()) {
    const week = weekKey(now);
    const record = sanitize(recordOf(save));
    const best = record.week === week ? record.best : 0;
    return {
      game: CHALLENGE.game,
      title: CHALLENGE.title,
      icon: CHALLENGE.icon,
      week,
      medals: CHALLENGE.medals,
      best,
      medal: medalFor(best),
      nextMedal: nextMedalFor(best),
      played: best > 0,
    };
  }

  function recordFor(raw, score, now = Date.now()) {
    const week = weekKey(now);
    const current = sanitize(raw);
    const value = cleanScore(score);
    return { week, best: current.week === week ? Math.max(current.best, value) : value };
  }

  function shareText(progress) {
    if (!progress || !progress.best) return '';
    const medal = progress.medal ? `${progress.medal.icon} ${progress.medal.label}` : 'No medal yet';
    return `🧺 ${progress.title} weekly challenge: ${progress.best} points · ${medal}. Beat it in Sprite Hollow!`;
  }

  /* Clipboard or the system share sheet, whichever the device offers. Both are
     local: nothing is uploaded. */
  function copyShareText(text, done) {
    const fallback = () => {
      try {
        const area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.top = '-1000px';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        area.remove();
        done('Result copied.');
      } catch (err) {
        done('Could not copy the result.');
      }
    };
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => done('Result copied.')).catch(fallback);
      return text;
    }
    fallback();
    return text;
  }

  function shareWeeklyChallenge() {
    const text = shareText(progressFromSave(typeof state !== 'undefined' ? state : null));
    if (!text) return '';
    const done = (message) => { if (typeof toast === 'function') toast(message, '🧺'); };
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      navigator.share({ text }).then(() => done('Result shared.')).catch(() => copyShareText(text, done));
      return text;
    }
    return copyShareText(text, done);
  }

  root.WeeklyChallenge = Object.freeze({
    CHALLENGE,
    weekKey,
    medalFor,
    nextMedalFor,
    progressFromSave,
    recordFor,
    shareText,
    share: shareWeeklyChallenge,
    sanitize,
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
