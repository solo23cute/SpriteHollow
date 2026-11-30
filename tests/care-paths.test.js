/* Slice 17 checks. They boot the real game and exercise the same care-path
   helpers and Actions.evolve writer the UI uses, including a high-level sprite
   with a missing memory and a Secret path below Trust 80. */

async function runCarePathsTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });

  try {
    add('four care-locked paths ship',
      Array.isArray(CARE_PATHS) && CARE_PATHS.length === 4
      && CARE_PATHS.every((path) => path.formId && CARE_PATH_FORMS[path.formId]?.careLocked),
      CARE_PATHS.map((path) => path.key).join(','));

    add('six reusable care gates ship',
      Array.isArray(CARE_GATES) && CARE_GATES.length === 6
      && ['high-happiness', 'maximum-trust', 'perfect-care', 'soul-bond', 'specific-memories', 'specific-life-events']
        .every((key) => CARE_GATES.some((gate) => gate.key === key)),
      CARE_GATES.map((gate) => gate.key).join(','));

    add('the memory catalogue covers every care memory kind',
      Array.isArray(CARE_MEMORY_CATALOG)
      && new Set(CARE_MEMORY_CATALOG.map((memory) => memory.kind)).size === CARE_MEMORY_KINDS.length
      && CARE_MEMORY_KINDS.every((kind) => CARE_MEMORY_CATALOG.some((memory) => memory.kind === kind)),
      CARE_MEMORY_CATALOG.map((memory) => memory.kind).join(' · '));

    add('life events include the two named in the path gates',
      Array.isArray(CARE_LIFE_EVENTS)
      && CARE_LIFE_EVENTS.some((event) => event.id === 'waited')
      && CARE_LIFE_EVENTS.some((event) => event.id === 'first-name'));

    add('every care-locked form has a unique quest hook',
      new Set(CARE_PATHS.map((path) => path.quest?.name)).size === 4
      && CARE_PATHS.every((path) => path.quest?.name && path.quest?.gate),
      CARE_PATHS.map((path) => path.quest?.name).join(' · '));

    add('no care requirement is a combat fact',
      CARE_PATHS.every((path) => path.requirements.every((requirement) =>
        !['level', 'tier', 'rarity', 'market', 'power', 'wins', 'combat'].includes(requirement.kind))),
      CARE_PATHS.flatMap((path) => path.requirements.map((requirement) => requirement.kind)).join(','));

    const missing = findSprite('care-missing');
    const beforeMemories = missing ? missing.memories.slice() : [];
    const beforeEvents = missing ? missing.lifeEvents.slice() : [];
    const missingProgress = carePathProgressFor(missing, 'ancient');
    add('a missing memory blocks Ancient even at level 1000',
      !!missing && missing.level === 1000 && missingProgress?.ready === false
      && missingProgress.requirements.some((row) => row.key === 'memory-first-home' && !row.met),
      missing ? `level ${missing.level} · ready ${missingProgress?.ready}` : 'no sprite');

    const refused = Actions.evolve('care-missing', 'care_ancient');
    add('the real evolution writer refuses the care gate',
      refused?.ok === false && refused.reason === 'care'
      && refused.path === 'ancient'
      && Array.isArray(refused.missing) && refused.missing.includes('Memory: First Home')
      && missing.form == null,
      refused ? `${refused.reason}:${(refused.missing || []).join(',')}` : 'no result');

    add('a failed care evolution never deletes memories or life events',
      JSON.stringify(missing.memories) === JSON.stringify(beforeMemories)
      && JSON.stringify(missing.lifeEvents) === JSON.stringify(beforeEvents),
      missing ? `${missing.memories.length}/${missing.lifeEvents.length}` : 'no sprite');

    const ancient = findSprite('care-ancient');
    const ancientProgress = carePathProgressFor(ancient, 'ancient');
    add('Ancient is ready on care facts at level 1',
      !!ancient && ancient.level === 1 && ancientProgress?.ready === true
      && ancientProgress.requirements.every((row) => row.met),
      ancient ? `level ${ancient.level} · ${ancientProgress?.requirements.map((row) => `${row.key}:${row.met}`).join(',')}` : 'no sprite');

    const ancientEvolved = Actions.evolve('care-ancient', 'care_ancient');
    add('Ancient commits through the normal form slot',
      ancientEvolved?.ok === true && ancientEvolved.carePath === 'ancient'
      && ancient.form === 'care_ancient' && formOf(ancient)?.id === 'care_ancient',
      ancient ? `${ancient.form} · ${formOf(ancient)?.label || 'no form'}` : 'no sprite');

    const secret = findSprite('care-secret');
    const secretProgress = carePathProgressFor(secret, 'secret');
    add('Secret is ready from two hidden memories and one life event',
      !!secret && secretProgress?.ready === true
      && secretProgress.requirements.some((row) => row.key === 'hidden-memories' && row.met)
      && secretProgress.requirements.some((row) => row.key === 'life-event-waited' && row.met)
      && secretProgress.quest?.name === 'The Unburned',
      secretProgress ? secretProgress.requirements.map((row) => `${row.key}:${row.met}`).join(',') : 'no progress');

    const low = findSprite('care-low');
    const lowSecret = carePathProgressFor(low, 'secret');
    add('Secret stays hidden from a keeper below Trust 80',
      !!low && lowSecret?.hidden === true && lowSecret.ready === false
      && lowSecret.requirements.length === 0,
      lowSecret ? `trust ${careStatsFor(low)?.trust ?? '?'} · hidden ${lowSecret.hidden}` : 'no progress');

    const creator = findSprite('care-creator');
    const creatorProgress = carePathProgressFor(creator, 'creator');
    add('Creator requires the Creator ascension, Soul Bond and First Craft',
      !!creator && creatorProgress?.ready === true
      && creatorProgress.requirements.every((row) => row.met)
      && creatorProgress.quest?.name === 'The First Craft',
      creatorProgress ? creatorProgress.requirements.map((row) => `${row.key}:${row.met}`).join(',') : 'no progress');

    const origin = findSprite('care-origin');
    const originProgress = carePathProgressFor(origin, 'origin');
    add('Origin requires all seven memory kinds and The First Name',
      !!origin && originProgress?.ready === true
      && originProgress.requirements.some((row) => row.key === 'all-memory-kinds' && row.met)
      && originProgress.requirements.some((row) => row.key === 'life-event-first-name' && row.met)
      && originProgress.quest?.name === 'The First Name',
      originProgress ? originProgress.requirements.map((row) => `${row.key}:${row.met}`).join(',') : 'no progress');

    const noFirstName = { ...origin, lifeEvents: [] };
    const noFirstNameProgress = carePathProgressFor(noFirstName, 'origin');
    add('a missing life event blocks Origin even with every memory kind',
      noFirstNameProgress?.ready === false
      && noFirstNameProgress.requirements.some((row) => row.key === 'life-event-first-name' && !row.met),
      noFirstNameProgress ? noFirstNameProgress.requirements.map((row) => `${row.key}:${row.met}`).join(',') : 'no progress');

    const gates = careGateRowsFor(origin);
    add('the care gate ledger reports all six gates',
      gates.length === 6 && gates.every((gate) => gate.name && gate.requirement && gate.detail),
      gates.map((gate) => `${gate.key}:${gate.met}`).join(','));

    add('memories and life events are readable by name and kind',
      careMemoryListFor(origin).length === 7
      && careMemoryKindsFor(origin).size === CARE_MEMORY_KINDS.length
      && careLifeEventListFor(origin)[0]?.id === 'first-name',
      origin ? `${careMemoryListFor(origin).length} memories · ${careLifeEventListFor(origin).length} events` : 'no sprite');

    const granted = { ...origin, memories: [], lifeEvents: [] };
    const firstGrant = grantMemory(granted, 'shared-dream');
    const duplicateGrant = grantMemory(granted, 'shared-dream');
    const badGrant = grantMemory(granted, 'not-a-memory');
    const eventGrant = grantLifeEvent(granted, 'first-name');
    add('granting memories and life events is validated and de-duplicated',
      firstGrant.ok && firstGrant.added && duplicateGrant.ok && !duplicateGrant.added
      && badGrant.ok === false && eventGrant.ok && eventGrant.added
      && granted.memories.length === 1 && granted.lifeEvents.length === 1,
      `${firstGrant.added}/${duplicateGrant.added}/${badGrant.ok}/${eventGrant.added}`);

    const hydrated = hydrateSave({
      v: 2,
      started: true,
      sprites: [{
        id: 'care-hydrated',
        name: 'Hydrated',
        element: 'bloom',
        level: 1,
        bond: 0,
        needs: { hunger: 70, energy: 70, joy: 70, clean: 70 },
        form: 'care_ancient',
      }],
    });
    const hydratedSprite = hydrated.sprites.find((sprite) => sprite.id === 'care-hydrated');
    add('a care form survives save hydration',
      !!hydratedSprite && hydratedSprite.form === 'care_ancient',
      hydratedSprite?.form || 'no form');

    if (typeof closeAllOverlays === 'function') closeAllOverlays();
    openEvolutionForecast('care-secret');
    const secretCard = document.querySelector('[data-care-path="secret"]');
    const secretButton = secretCard?.querySelector('[data-care-path-evolve="care_secret"]');
    add('the evolution sheet shows a ready care path and its action',
      !!secretCard && secretCard.dataset.carePathReady === '1' && !!secretButton,
      secretCard ? `${secretCard.dataset.carePathReady}/${!!secretButton}` : 'no card');

    if (secretButton) secretButton.click();
    const clickedSecret = findSprite('care-secret');
    add('the ready care button commits through the same writer',
      clickedSecret?.form === 'care_secret',
      clickedSecret?.form || 'no form');

    if (typeof closeAllOverlays === 'function') closeAllOverlays();
    openEvolutionForecast('care-low');
    const hiddenCard = document.querySelector('[data-care-path-hidden]');
    const hiddenText = hiddenCard?.textContent || '';
    add('the evolution sheet hides the Secret name and quest before Trust 80',
      !!hiddenCard && !/secret/i.test(hiddenText) && !hiddenText.includes('Trust 80')
      && !hiddenText.includes('The Unburned'),
      hiddenCard ? hiddenText.trim() : 'no hidden card');

    if (typeof closeAllOverlays === 'function') closeAllOverlays();
    openCareCodex({ spriteId: 'care-origin' });
    const memoryCard = document.querySelector('[data-care-memory-card]');
    const memoryChips = memoryCard ? Array.from(memoryCard.querySelectorAll('[data-care-memory]')) : [];
    const eventChips = memoryCard ? Array.from(memoryCard.querySelectorAll('[data-care-life-event]')) : [];
    add('the care codex lists memories, life events and the six gates',
      !!memoryCard && memoryChips.length === 7 && eventChips.length === 1
      && document.body.textContent.includes('Care gates'),
      memoryCard ? `${memoryChips.length} memories / ${eventChips.length} events` : 'no memory card');

    if (typeof closeAllOverlays === 'function') closeAllOverlays();
  } catch (err) {
    add('care paths test crashed', false, err && err.stack ? err.stack : err);
  }

  return { pass: checks.length > 0 && checks.every((check) => check.ok), checks };
}
