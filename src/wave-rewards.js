/* Daily first-play bonuses and achievements for the newest game types.
   Older games pay through the shared finishGame path; these three get the
   same base payout plus a once-a-day bonus and their own milestone shelf. */

const WAVE_GAME_DAILY_BONUS = 1200;

const WAVE_GAME_ACHIEVEMENTS = {
  beatlane: [
    { id: 'beat-20', at: 20, label: 'On the Beat', icon: '🥁', coins: 600, desc: 'Score 20 in Beat Lane.' },
    { id: 'beat-45', at: 45, label: 'Full Chorus', icon: '🎶', coins: 1400, desc: 'Score 45 in Beat Lane.' },
    { id: 'beat-5', plays: 5, label: 'Lane Regular', icon: '🎹', coins: 900, desc: 'Play Beat Lane five times.' },
  ],
  brickbash: [
    { id: 'brick-24', at: 24, label: 'First Wall', icon: '🧱', coins: 700, desc: 'Score 24 in Brick Bash.' },
    { id: 'brick-60', at: 60, label: 'Clean Sweep', icon: '🏗️', coins: 1600, desc: 'Score 60 in Brick Bash.' },
    { id: 'brick-5', plays: 5, label: 'Paddle Pro', icon: '🏓', coins: 900, desc: 'Play Brick Bash five times.' },
  ],
  coincliff: [
    { id: 'cliff-40', at: 40, label: 'Steady Nerve', icon: '🪙', coins: 700, desc: 'Bank 40 coins in one run.' },
    { id: 'cliff-90', at: 90, label: 'Cliffhanger', icon: '⛰️', coins: 1800, desc: 'Bank 90 coins in one run.' },
    { id: 'cliff-5', plays: 5, label: 'Miner’s Habit', icon: '⛏️', coins: 900, desc: 'Play Coin Cliff five times.' },
  ],
};

function waveGameRecord(kind) {
  if (!state.waveGames || typeof state.waveGames !== 'object') state.waveGames = {};
  const rec = state.waveGames[kind];
  if (!rec || typeof rec !== 'object') {
    state.waveGames[kind] = { plays: 0, best: 0 };
  } else {
    rec.plays = Number(rec.plays) || 0;
    rec.best = Number(rec.best) || 0;
  }
  return state.waveGames[kind];
}

function waveGameDaily(kind) {
  const day = typeof dayKey === 'function' ? dayKey() : new Date().toISOString().slice(0, 10);
  if (!state.waveDaily || typeof state.waveDaily !== 'object' || state.waveDaily.day !== day) {
    state.waveDaily = { day, games: [] };
  }
  if (!Array.isArray(state.waveDaily.games)) state.waveDaily.games = [];
  return { day, claimed: state.waveDaily.games.includes(kind) };
}

function waveAchievementsFor(kind) {
  if (!state.waveAchievements || typeof state.waveAchievements !== 'object') state.waveAchievements = {};
  if (!Array.isArray(state.waveAchievements[kind])) state.waveAchievements[kind] = [];
  return state.waveAchievements[kind];
}

function waveRecordResult(kind, score) {
  if (!WAVE_GAME_ACHIEVEMENTS[kind]) return null;
  const rec = waveGameRecord(kind);
  rec.plays += 1;
  rec.best = Math.max(rec.best, Number(score) || 0);
  const earned = waveAchievementsFor(kind);
  const unlocked = [];
  WAVE_GAME_ACHIEVEMENTS[kind].forEach((a) => {
    const met = a.plays ? rec.plays >= a.plays : rec.best >= a.at;
    if (!met || earned.includes(a.id)) return;
    earned.push(a.id);
    if (typeof addCoinsRaw === 'function') addCoinsRaw(a.coins);
    unlocked.push(a);
  });
  let dailyBonus = 0;
  const daily = waveGameDaily(kind);
  if (!daily.claimed) {
    state.waveDaily.games.push(kind);
    dailyBonus = WAVE_GAME_DAILY_BONUS;
    if (typeof addCoinsRaw === 'function') addCoinsRaw(dailyBonus);
  }
  if (typeof saveState === 'function') saveState();
  return { dailyBonus, unlocked, best: rec.best, plays: rec.plays };
}

function waveRewardChips(kind, score) {
  if (!WAVE_GAME_ACHIEVEMENTS[kind]) return '';
  const daily = waveGameDaily(kind);
  const rec = waveGameRecord(kind);
  const best = Math.max(rec.best, Number(score) || 0);
  const earned = waveAchievementsFor(kind);
  const next = WAVE_GAME_ACHIEVEMENTS[kind].find((a) => !earned.includes(a.id) && (a.plays ? true : best < a.at));
  const nextChip = next
    ? `<span class="chip">${next.icon} ${next.label} · ${next.plays ? `${rec.plays + 1}/${next.plays} plays` : `${best}/${next.at}`}</span>`
    : '<span class="chip">🏅 Every milestone earned</span>';
  return `<span class="chip">🎁 ${daily.claimed ? 'Daily bonus claimed' : `+${WAVE_GAME_DAILY_BONUS.toLocaleString()} first game today`}</span><span class="chip">🏅 best ${best}</span>${nextChip}`;
}

function waveGameCardInfo(kind) {
  if (!WAVE_GAME_ACHIEVEMENTS[kind]) return '';
  const daily = waveGameDaily(kind);
  const rec = state.waveGames && state.waveGames[kind];
  const bits = [];
  if (rec && rec.best) bits.push(`🏅 best ${rec.best}`);
  bits.push(daily.claimed ? '🎁 daily claimed' : `🎁 +${WAVE_GAME_DAILY_BONUS.toLocaleString()} today`);
  return bits.join(' · ');
}

/* Award the bonus and milestones at collect time, alongside the normal payout. */
if (typeof Actions !== 'undefined' && typeof Actions.finishGame === 'function') {
  const baseFinishGame = Actions.finishGame.bind(Actions);
  Actions.finishGame = function (opts = {}) {
    const result = baseFinishGame(opts);
    if (!WAVE_GAME_ACHIEVEMENTS[opts.game]) return result;
    const extra = waveRecordResult(opts.game, opts.score);
    if (extra && extra.unlocked.length && typeof toast === 'function') {
      extra.unlocked.forEach((a, i) => {
        setTimeout(() => toast(`🏅 ${a.label} — +${a.coins.toLocaleString()} coins`, a.icon), 240 + i * 280);
      });
    }
    return result && typeof result === 'object' ? { ...result, wave: extra } : result;
  };
}
