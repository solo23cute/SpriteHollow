/* Friendship calculations are pure over a sprite plus a small context bag.
   The runtime context reads the live save; tests can pass fixed values so a
   formula can be checked without building a whole room or guild. */

function friendshipClamp(value, min = 0, max = 100) {
  const number = Number(value);
  if (!Number.isFinite(number)) return min;
  return Math.max(min, Math.min(max, number));
}

function friendshipUnit(value) {
  return friendshipClamp(value, 0, 1);
}

function friendshipSocialGraphFor() {
  if (typeof state === 'undefined' || !state) return 0;
  const guild = state.guild;
  if (guild && typeof guild === 'object' && (guild.id || guild.name || Number(guild.level))) return 1;
  const faction = state.faction;
  if (faction && typeof faction === 'object'
      && (faction.id || faction.name || faction.active || Number(faction.rep) || Number(faction.standing))) return 0.5;
  return 0;
}

function friendshipChatsFor() {
  if (typeof state === 'undefined' || !state || !state.stats) return 0;
  return Math.max(0, Number(state.stats.chats) || 0);
}

function friendshipDecorCount() {
  if (typeof state === 'undefined' || !state || !state.roomLayout || typeof state.roomLayout !== 'object') return 0;
  return Object.keys(state.roomLayout).filter((id) => {
    const piece = state.roomLayout[id];
    return !!piece && !piece.hidden;
  }).length;
}

function friendshipHabitatMatchFor(s = null) {
  if (!s) return 0;
  const live = typeof habitatFor === 'function' ? habitatFor(s) : null;
  if (live && live.match) return 1;
  let homeScene = null;
  if (typeof state !== 'undefined' && state) {
    if (state.homes && state.homes[s.id]) homeScene = state.homes[s.id];
    if (!homeScene && state.houses && typeof state.houses === 'object') {
      const house = Object.values(state.houses).find((row) => row && Array.isArray(row.members) && row.members.includes(s.id));
      if (house && house.scene) homeScene = house.scene;
    }
  }
  return homeScene || s.atHome ? 0.3 : 0;
}

function friendshipProfileFor(s = null, context = {}) {
  if (!s || typeof careStatsFor !== 'function') return null;
  const stats = careStatsFor(s);
  if (!stats) return null;
  const opts = context && typeof context === 'object' ? context : {};
  const bond = friendshipClamp(s.bond);
  const joy = friendshipClamp(s.needs && s.needs.joy, 0, 100);
  const comfort = friendshipClamp(stats.comfort);
  const cleanliness = friendshipClamp(stats.cleanliness);
  const socialGraph = opts.socialGraph != null ? friendshipUnit(opts.socialGraph) : friendshipSocialGraphFor();
  const chats = Math.max(0, Number(opts.chats != null ? opts.chats : friendshipChatsFor()) || 0);
  const trainingPoints = Math.max(0, Number(opts.trainingPoints != null ? opts.trainingPoints : careTrainingPointsFor(s)) || 0);
  const habitatMatch = opts.habitatMatch != null ? friendshipUnit(opts.habitatMatch) : friendshipHabitatMatchFor(s);
  const decorCount = Math.max(0, Number(opts.decorCount != null ? opts.decorCount : friendshipDecorCount()) || 0);
  const decor = Math.min(1, decorCount / 20);

  const raw = {
    care: bond,
    trust: friendshipClamp(stats.trust),
    happiness: joy * 0.6 + comfort * 0.2 + cleanliness * 0.2,
    socialization: joy * 0.4 + bond * 0.2 + Math.min(1, chats / 50) * 20 + socialGraph * 20,
    training: Math.min(1, trainingPoints / 4400) * 100,
    housing: comfort * 0.5 + habitatMatch * 30 + decor * 20,
  };
  const meters = FRIENDSHIP_METERS.map((def) => ({
    ...def,
    value: Math.round(friendshipClamp(raw[def.key])),
  }));
  const overall = Math.round(FRIENDSHIP_METERS.reduce(
    (sum, def) => sum + friendshipClamp(raw[def.key]) * FRIENDSHIP_WEIGHTS[def.key],
    0,
  ));
  return {
    spriteId: s.id || null,
    meters,
    overall,
    inputs: { socialGraph, chats, trainingPoints, habitatMatch, decorCount },
  };
}

function friendshipMeterFor(s = null, key = '', context = {}) {
  const profile = friendshipProfileFor(s, context);
  if (!profile) return null;
  return profile.meters.find((meter) => meter.key === key) || null;
}

function overallScoreFor(s = null, context = {}) {
  const profile = friendshipProfileFor(s, context);
  return profile ? profile.overall : 0;
}

function friendshipRewardsFor(s = null, context = {}) {
  const profile = friendshipProfileFor(s, context);
  if (!profile) return { overall: 0, rows: [], reached: [], next: null, toNext: 0 };
  const values = Object.fromEntries(profile.meters.map((meter) => [meter.key, meter.value]));
  const rows = FRIENDSHIP_REWARDS.map((reward) => {
    const value = friendshipClamp(values[reward.meter]);
    return {
      ...reward,
      meterName: FRIENDSHIP_METER_BY_KEY[reward.meter]?.name || reward.meter,
      value,
      reached: value >= reward.at,
      toNext: Math.max(0, reward.at - value),
    };
  });
  const reached = rows.filter((reward) => reward.reached);
  const next = rows.find((reward) => !reward.reached) || null;
  return {
    overall: profile.overall,
    rows,
    reached,
    next,
    toNext: next ? next.toNext : 0,
  };
}

function friendshipDashboardHTML(s = null) {
  const profile = friendshipProfileFor(s);
  if (!profile) {
    return `<div class="card" data-friendship-dashboard data-friendship-overall="0" style="margin-top:10px">
      <p class="tiny muted" style="margin:0">Pick an active sprite to see the Friendship dashboard.</p>
    </div>`;
  }
  const rewards = friendshipRewardsFor(s);
  const nextLine = rewards.next
    ? `${rewards.next.icon} ${rewards.next.name} at ${rewards.next.meterName} ${rewards.next.at}% · ${rewards.toNext} to go`
    : 'Every friendship reward reached';
  return `<div class="card friendship-dashboard" data-friendship-dashboard data-friendship-overall="${profile.overall}" data-friendship-next="${esc(rewards.next ? rewards.next.key : 'complete')}" style="margin-top:10px">
    <div class="between"><span class="tiny muted" style="font-weight:800;letter-spacing:.08em">FRIENDSHIP DASHBOARD</span><span class="chip" data-friendship-overall-chip>Overall ${profile.overall}/100</span></div>
    <div class="between" style="align-items:flex-end;margin-top:2px">
      <div><b>Overall ${profile.overall}%</b><span class="tiny muted" style="display:block">${esc(nextLine)}</span></div>
      <span class="tiny muted">6 meters · weighted</span>
    </div>
    <div class="bar bond" style="margin-top:8px" data-friendship-overall-bar><i style="width:${profile.overall}%"></i></div>
    <div class="care-stat-grid" style="margin-top:9px">${profile.meters.map((row) => `<div class="card" style="padding:9px 11px" data-friendship-meter="${row.key}" data-friendship-value="${row.value}">
      <div class="between"><span class="tiny"><span style="font-size:15px">${row.icon}</span> <b>${esc(row.name)}</b></span><span class="chip">${row.value}</span></div>
      <div class="bar bond" style="margin-top:6px"><i style="width:${row.value}%"></i></div>
    </div>`).join('')}</div>
    <div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:8px" data-friendship-rewards>${rewards.rows.map((row) => `<span class="chip" data-friendship-reward="${row.key}" data-friendship-reward-meter="${row.meter}" data-friendship-reward-at="${row.at}" title="${esc(row.blurb)}" style="${row.reached ? '' : 'opacity:.55'}">${row.reached ? '✅' : row.icon} ${esc(row.name)} · ${esc(row.meterName)} ${row.at}%</span>`).join('')}</div>
    <p class="tiny muted" style="margin:7px 0 0">Care is bond. Overall is 30% care, 20% trust, 15% happiness, 15% socialization, 10% training and 10% housing. It is derived; the 17 tier stats are unchanged.</p>
  </div>`;
}

window.friendshipProfileFor = friendshipProfileFor;
window.friendshipMeterFor = friendshipMeterFor;
window.overallScoreFor = overallScoreFor;
window.friendshipRewardsFor = friendshipRewardsFor;
window.friendshipDashboardHTML = friendshipDashboardHTML;
