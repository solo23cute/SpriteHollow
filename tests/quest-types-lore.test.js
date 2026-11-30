/* Slice 20-21 checks. They boot the real game, exercise the eight type
   contracts and the six-field lore engine, then render the existing quest board
   and companion detail so the wiring is checked where players see it. */

async function runQuestTypesLoreTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });

  try {
    const expectedTypes = ['story', 'side', 'guild', 'faction', 'raid', 'creator', 'origin', 'firsthollow'];
    add('eight quest types ship with the requested keys',
      Array.isArray(QUEST_TYPES) && QUEST_TYPES.length === 8
      && expectedTypes.every((key) => QUEST_TYPE_BY_KEY[key]),
      QUEST_TYPES.map((type) => type.key).join(','));

    const audit = typeof questTypeDataAudit === 'function' ? questTypeDataAudit() : { ok: false, errors: ['missing audit'] };
    add('every authored quest has a valid id, tier, step and reward budget',
      audit.ok && QUEST_DEFS.length === 8
      && QUEST_DEFS.every((quest) => quest.id === `quest:${quest.type}:${quest.tier}:${quest.id.split(':')[3]}`),
      audit.errors.join(' · ') || `${QUEST_DEFS.length} quests`);

    const byType = Object.fromEntries(QUEST_DEFS.map((quest) => [quest.type, quest]));
    add('all eight types have an authored contract',
      expectedTypes.every((key) => byType[key] && byType[key].steps.length >= 1 && byType[key].steps.length <= 5),
      expectedTypes.map((key) => `${key}:${byType[key]?.steps.length}`).join(','));

    add('care gates are explicit and never grant a form',
      !!byType.side.careGate && !!byType.creator.careGate && !!byType.firsthollow.careGate
      && QUEST_DEFS.every((quest) => !quest.rewards.form && !quest.rewards.careForm),
      QUEST_DEFS.map((quest) => `${quest.type}:${quest.careGate ? 'gate' : 'open'}`).join(','));

    add('weekly caps and once-only repeats match the contract',
      QUEST_TYPE_BY_KEY.side.repeat === 'daily' && QUEST_TYPE_BY_KEY.guild.repeat === 'weekly'
      && QUEST_TYPE_BY_KEY.raid.repeat === 'weekly' && QUEST_TYPE_BY_KEY.story.repeat === 'once'
      && QUEST_TYPE_BY_KEY.creator.repeat === 'once' && QUEST_TYPE_BY_KEY.origin.repeat === 'once'
      && QUEST_TYPE_BY_KEY.firsthollow.repeat === 'once'
      && QUEST_TYPE_BY_KEY.guild.cap === 'week' && QUEST_TYPE_BY_KEY.raid.cap === 'week',
      `${QUEST_TYPE_BY_KEY.guild.repeat}/${QUEST_TYPE_BY_KEY.raid.repeat}/${QUEST_TYPE_BY_KEY.story.repeat}`);

    state.activeId = 'quest-fresh';
    const quests = questsFor(findSprite('quest-fresh'));
    add('the board lists all eight types without a second screen',
      quests.length === 8 && expectedTypes.every((type) => quests.some((quest) => quest.type === type)),
      quests.map((quest) => `${quest.type}:${quest.status.key}`).join(','));

    const loreRows = quests.map((quest) => quest.lore);
    add('every quest carries all six lore fields',
      loreRows.every((lore) => lore && LORE_FIELD_KEYS.every((key) => String(lore[key] || '').trim().length > 20)),
      loreRows.map((lore) => lore ? `${lore.origin.slice(0, 12)}…` : 'missing').join('|'));

    const validations = quests.map((quest) => validateLore(quest.lore, quest));
    add('every quest lore block is record-specific and passes validation',
      validations.every((row) => row.ok),
      validations.filter((row) => !row.ok).map((row) => row.errors.join(',')).join(' | '));

    const generic = { ...quests[0].lore, origin: 'An ancient evil waits somewhere for a chosen one.' };
    const genericCheck = validateLore(generic, quests[0]);
    add('generic lore fallback is refused',
      genericCheck.ok === false && genericCheck.errors.some((error) => error.includes('generic')),
      genericCheck.errors.join(','));

    const foreign = { ...quests[0].lore, origin: quests[1].lore.origin };
    add('a lore block cannot be pasted onto another quest',
      validateLore(foreign, quests[0]).ok === false,
      validateLore(foreign, quests[0]).errors.join(','));

    const codexAudit = typeof companionCodexAudit === 'function' ? companionCodexAudit() : { ok: false, errors: ['missing audit'] };
    const expectedFields = [
      'profile', 'age', 'tier', 'ascension', 'rarity', 'elements', 'personality',
      'appearance', 'stats', 'combat', 'abilities', 'evolution', 'care', 'routine',
      'social', 'housing', 'breeding', 'kingdom', 'market', 'collection',
      'worldImpact', 'lore', 'endgame',
    ];
    add('the companion codex has exactly 23 fields in order',
      codexAudit.ok && COMPANION_CODEX_FIELDS.length === 23
      && expectedFields.every((key, index) => COMPANION_CODEX_FIELD_KEYS[index] === key)
      && COMPANION_CODEX_FIELDS.map((field) => field.label).join('|')
        === 'Profile|Age|Tier|Ascension|Rarity|Elements|Personality|Appearance|Stats|Combat Data|Abilities|Evolution Path|Care Needs|Daily Routine|Social Relationships|Housing|Breeding Data|Kingdom Role|Market Value|Collection Value|World Impact|Lore|Endgame Potential',
      codexAudit.errors.join(' · ') || COMPANION_CODEX_FIELD_KEYS.join(','));

    add('the 23-field companion schema is separate from the 32-field world schema',
      typeof WORLD_CONTENT_FIELDS !== 'undefined' && WORLD_CONTENT_FIELDS.length === 32
      && WORLD_CONTENT_FIELDS !== COMPANION_CODEX_FIELDS
      && WORLD_CONTENT_FIELDS.length !== COMPANION_CODEX_FIELDS.length,
      `${WORLD_CONTENT_FIELDS?.length}/${COMPANION_CODEX_FIELDS.length}`);

    add('quest lifecycle is exposed through Actions',
      ['questStart', 'questStep', 'questComplete', 'questAbandon'].every((key) => typeof Actions[key] === 'function'),
      ['questStart', 'questStep', 'questComplete', 'questAbandon'].map((key) => `${key}:${typeof Actions[key]}`).join(','));

    const hydrated = hydrateSave({
      v: 2, started: true,
      questBoard: {
        active: byType.story.id,
        progress: { [byType.story.id]: { step: 1, have: 1, ready: false } },
        done: [],
        caps: { day: '2026-11-29', week: '2026-W48', dayCounts: { side: 1 }, weekCounts: { guild: 2 } },
        loreSeen: [byType.story.id],
      },
    });
    add('quest ids, steps, caps and lore-seen facts survive hydration',
      hydrated.questBoard.active === byType.story.id
      && hydrated.questBoard.progress[byType.story.id].step === 1
      && hydrated.questBoard.caps.weekCounts.guild === 2
      && hydrated.questBoard.loreSeen.includes(byType.story.id),
      JSON.stringify(hydrated.questBoard.caps));

    state.activeId = 'quest-fresh';
    const fresh = findSprite('quest-fresh');
    const started = questStart(byType.story.id);
    add('a story quest starts on the one existing board',
      started.ok && state.questBoard.active === byType.story.id,
      started.ok ? started.questId : started.reason);

    /* Exercise the public action wrapper, not only the internal global. The
       wiring check treats tests as callers, and this is the wrapper's live
       contract. */
    const wrongStep = Actions.questStep('game');
    add('a step only advances on its own verb',
      wrongStep.ok === false && wrongStep.reason === 'kind',
      wrongStep.reason || 'advanced');

    questStep('travel');
    questStep('care');
    questStep('game');
    const beforeClaim = questProgressFor(byType.story);
    add('story steps advance to the single claim state',
      beforeClaim.ready === true && beforeClaim.step === byType.story.steps.length - 1,
      JSON.stringify(beforeClaim));

    const keeperBeforeQuest = keeperProgress().totalXp;
    const claimed = questComplete(byType.story.id);
    const keeperQuestGain = keeperProgress().totalXp - keeperBeforeQuest;
    add('story pays its memory without deleting anything',
      claimed.ok && fresh.memories.includes('first-welcome')
      && fresh.lifeEvents.length === 0,
      claimed.ok ? `${claimed.rewards.coins} coins · ${claimed.granted.join(',')}` : claimed.reason);
    add('a typed quest pays its fixed Keeper share exactly once',
      claimed.ok && keeperQuestGain === Math.max(10, Math.round(claimed.rewards.xp * 0.25)),
      `+${keeperQuestGain} Keeper XP for a ${claimed.rewards ? claimed.rewards.xp : 0} XP quest`);

    const repeatedStory = questStart(byType.story.id);
    add('a once-only story cannot repeat',
      repeatedStory.ok === false && repeatedStory.reason === 'done',
      repeatedStory.reason || 'repeated');

    state.activeId = 'quest-test';
    const capBoard = ensureQuestBoard();
    capBoard.caps.week = weekKey();
    capBoard.caps.weekCounts = { guild: 3 };
    const capped = questStart(byType.guild.id);
    add('guild weekly cap holds on the same board',
      capped.ok === false && capped.reason === 'cap',
      capped.reason || 'started');

    capBoard.caps.weekCounts = {};
    const sideStarted = questStart(byType.side.id);
    const testSprite = findSprite('quest-test');
    const memoryBefore = testSprite.memories.slice();
    const abandoned = questAbandon(byType.side.id);
    add('abandoning a quest never deletes memories or companions',
      sideStarted.ok && abandoned.ok && JSON.stringify(testSprite.memories) === JSON.stringify(memoryBefore)
      && !!findSprite('quest-test') && state.questBoard.active === null,
      abandoned.reason || 'abandoned');

    const firstHollow = questStart(byType.firsthollow.id);
    add('First Hollow opens only at the one seat',
      firstHollow.ok && !state.questBoard.firstFriend,
      firstHollow.ok ? 'seat open' : `${firstHollow.reason}:${firstHollow.status?.label || ''}`);

    if (firstHollow.ok) {
      questStep('care', 3);
      questStep('game', 1);
      questStep('travel', 1);
      const finished = questComplete(byType.firsthollow.id);
      add('First Hollow pays one First Friend epilogue',
        finished.ok && state.questBoard.firstFriend
        && state.questBoard.firstFriend.title === 'First Friend'
        && state.questBoard.firstFriend.epilogue.length > 20,
        state.questBoard.firstFriend?.title || 'no seat');
      const secondSeat = questStart(byType.firsthollow.id);
      add('First Hollow refuses a second seat',
        secondSeat.ok === false,
        secondSeat.reason || 'second seat opened');
    } else {
      add('First Hollow pays one First Friend epilogue', false, 'seat did not open');
      add('First Hollow refuses a second seat', false, 'seat did not open');
    }

    const originStart = questStart(byType.origin.id);
    add('Origin opens on the Origin line and rewards every memory kind',
      originStart.ok && byType.origin.rewards.memoryKinds === 7,
      originStart.ok ? 'origin started' : `${originStart.reason}:${originStart.status?.label || ''}`);

    if (typeof closeAllOverlays === 'function') closeAllOverlays();
    openDistrictQuests();
    const cards = document.querySelectorAll('[data-quest-type-card]');
    const tabs = document.querySelectorAll('[data-quest-type-tab]');
    add('the existing district board renders eight type cards and nine tabs',
      cards.length === 8 && tabs.length === 9
      && document.querySelectorAll('[data-quest-cap]').length === 8
      && document.querySelectorAll('[data-quest-care-gate]').length === 7,
      `${cards.length} cards / ${tabs.length} tabs`);

    const raidTab = document.querySelector('[data-quest-type-filter="raid"]');
    if (raidTab) raidTab.click();
    add('the board type filter narrows without opening another screen',
      document.querySelectorAll('[data-quest-type-card]').length === 1
      && document.querySelector('[data-quest-type-card]')?.dataset.questType === 'raid',
      `${document.querySelectorAll('[data-quest-type-card]').length} visible`);

    if (typeof closeAllOverlays === 'function') closeAllOverlays();
    openSpriteDetail('quest-test');
    const codexFields = document.querySelectorAll('[data-codex-field]');
    const order = Array.from(codexFields).map((field) => field.dataset.codexOrder);
    add('the existing companion detail renders all 23 fields in order',
      codexFields.length === 23 && order.join(',') === Array.from({ length: 23 }, (_, i) => String(i + 1)).join(','),
      order.join(','));

    const codexLabels = Array.from(codexFields).map((field) => field.querySelector('b')?.textContent.replace(/^\d+\.\s*/, '').trim());
    add('the companion fields use the requested labels',
      codexLabels.join('|') === 'Profile|Age|Tier|Ascension|Rarity|Elements|Personality|Appearance|Stats|Combat Data|Abilities|Evolution Path|Care Needs|Daily Routine|Social Relationships|Housing|Breeding Data|Kingdom Role|Market Value|Collection Value|World Impact|Lore|Endgame Potential',
      codexLabels.join('|'));

    const codexLore = document.querySelectorAll('[data-codex-lore-field]');
    add('the companion codex carries the six-field lore block',
      codexLore.length === 6
      && Array.from(codexLore).map((row) => row.dataset.codexLoreField).join(',') === LORE_FIELD_KEYS.join(','),
      `${codexLore.length} fields`);

    const testLore = loreFor('companion', findSprite('quest-test'));
    const testLoreCheck = validateLore(testLore, findSprite('quest-test'));
    add('companion lore is record-specific and validates',
      testLoreCheck.ok && testLore.origin.includes('quest') === false && testLore.origin.includes(testSprite.name),
      testLoreCheck.errors.join(',') || testLore.origin.slice(0, 40));

    if (typeof closeAllOverlays === 'function') closeAllOverlays();
  } catch (err) {
    add('quest types and lore test crashed', false, err && err.stack ? err.stack : err);
  }

  return { pass: checks.length > 0 && checks.every((check) => check.ok), checks };
}
