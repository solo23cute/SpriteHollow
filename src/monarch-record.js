/* The Hollowspike Infinity Monarch's printed spec, shared by the Hollowdex
   showcase and the game's optional Monarch trial.

   The Hollowdex prints the ultimate sheet as display strings ("999,999,999",
   "Infinite"); the duel needs numbers. Keeping the strings here means the page
   and the trial cannot disagree about what the Monarch's spec is, and the trial
   never mints sprite #10000000 to fight it. */
(function () {
  'use strict';

  var NUMBER = 10000000;
  var NAME = 'The Hollowspike Infinity Monarch';
  var TIER = 'Infinity Hollowborn';

  /* Same values hollowdex.html's monarchRecord().stats.core prints. */
  var CORE = {
    HP: '999,999,999',
    Attack: '999,999',
    Magic: '999,999',
    Defense: '999,999',
    Resistance: '999,999',
    Speed: '999,999',
    Energy: 'Infinite',
    Luck: 'Infinite',
    'Critical Chance': '100%',
    'Critical Damage': 'Infinite',
    Evasion: 'Infinite',
    Accuracy: 'Infinite',
    'Healing Power': 'Infinite',
    'Shield Power': 'Infinite'
  };

  var RELIC = {
    key: 'first-puffle',
    name: 'The First Puffle',
    icon: '🫧',
    note: 'Every other Puffle is a reflection of this one.'
  };

  /* `bounded` mirrors normalizeHollowdexStats: HP and the five combat stats
     stay under 1e9, luck under 9,999, so a trial sheet is always a legal one. */
  function bounded(value, cap) {
    if (value === null || value === undefined) return 0;
    var text = String(value);
    if (/infinite|∞/i.test(text)) return cap;
    var number = Number(text.replace(/[^0-9.]/g, ''));
    if (!Number.isFinite(number) || number <= 0) return 0;
    return Math.min(cap, Math.round(number));
  }

  /* The same shape the page prints, so a caller can read `stats.core` literally. */
  function monarchRecord() {
    return {
      id: NUMBER,
      monarch: true,
      name: NAME,
      tier: TIER,
      stats: { core: CORE },
      relic: RELIC
    };
  }

  function sheet() {
    var core = monarchRecord().stats.core;
    return {
      number: NUMBER,
      tier: TIER,
      level: 500,
      hp: bounded(core.HP, 1000000000),
      attack: bounded(core.Attack, 1000000000),
      magic: bounded(core.Magic, 1000000000),
      defense: bounded(core.Defense, 1000000000),
      resistance: bounded(core.Resistance, 1000000000),
      speed: bounded(core.Speed, 1000000000),
      luck: bounded(core.Luck, 9999)
    };
  }

  /* A PUFFLE_BRUTE_PROFILE-shaped combatant: no sprite, no id in the Hollow,
     just the printed sheet the duel reads. The family is neutral, because the
     Monarch belongs to every element at once. */
  function profile() {
    var printed = sheet();
    return {
      hp: printed.hp,
      atk: printed.attack,
      mag: printed.magic,
      def: printed.defense,
      res: printed.resistance,
      spd: printed.speed,
      luck: printed.luck,
      level: printed.level,
      tier: printed.tier,
      element: 'hollowspike',
      family: ['bloom'],
      source: 'hollowdex',
      recordClass: typeof window.hollowdexRecordClass === 'function'
        ? window.hollowdexRecordClass(printed) : null,
      crit: 0.5,
      dodge: 0.35,
      winChance: 0
    };
  }

  window.MonarchRecord = {
    NUMBER: NUMBER,
    NAME: NAME,
    TIER: TIER,
    CORE: CORE,
    RELIC: RELIC,
    monarchRecord: monarchRecord,
    sheet: sheet,
    profile: profile
  };
  window.monarchRecord = monarchRecord;
})();
