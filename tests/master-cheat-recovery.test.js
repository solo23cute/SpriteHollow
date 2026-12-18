/* Regression coverage for Master Cheat saves written before the recovery guard. */
async function runMasterCheatRecoveryTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const master = state.sprites.find((sprite) => sprite.element === MASTER_CHEAT_SPECIES);
  check('the legacy Master Cheat is restored to MAX level', !!master && master.level === MAX_LEVEL,
    master ? master.level : 'missing');
  check('the legacy Master Cheat is restored to the final age stage',
    !!master && master.stage === stageForLevel(MAX_LEVEL), master ? master.stage : 'missing');
  check('the legacy Master Cheat leaves the retired home',
    !!master && !master.retired && master.retiredAt === 0,
    master ? JSON.stringify({ retired: master.retired, retiredAt: master.retiredAt }) : 'missing');
  check('the legacy Master Cheat wakes up on load',
    !!master && !master.asleep && master.sleepUntil === 0 && master.sleepStart === 0
      && master.sleepCycles === 0 && master.restUntil === 0,
    master ? JSON.stringify({ asleep: master.asleep, sleepUntil: master.sleepUntil, restUntil: master.restUntil }) : 'missing');
  check('the legacy Master Cheat cannot be retired again',
    !!master && Actions.retire(master.id).ok === false && !master.retired,
    master ? String(master.retired) : 'missing');
  const repaired = normalizeSprite({
    id: 'master-direct-legacy', element: MASTER_CHEAT_SPECIES, stage: 'egg',
    level: 30, retired: true, retiredAt: 123, asleep: true,
    sleepUntil: 456, sleepStart: 123, sleepCycles: 2, restUntil: 456
  });
  check('direct legacy normalization cannot leave a Master egg or sleep state',
    repaired.level === MAX_LEVEL && repaired.stage === stageForLevel(MAX_LEVEL)
      && !repaired.retired && !repaired.asleep && repaired.restUntil === 0,
    JSON.stringify({ level: repaired.level, stage: repaired.stage, retired: repaired.retired, asleep: repaired.asleep }));
  return { pass: checks.every((entry) => entry.ok), checks };
}
