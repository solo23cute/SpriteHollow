/* First Flight model and local funnel checks. This runs without booting the
   game; its only storage use is the temporary ff-funnel event key. */

async function runFirstFlightTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const FF = globalThis.FirstFlight;

  if (!FF) {
    return { pass: false, checks: [{ name: 'first-flight.js is loaded', ok: false, detail: 'global FirstFlight missing' }] };
  }

  const fixtureNames = [
    'fresh-save', 'starter-hatched', 'care-complete', 'gift-claimed',
    'second-hatched', 'level-pair-ready', 'fusion-egg', 'complete-unclaimed',
    'complete-claimed', 'veteran-migrated', 'settled-hollow',
  ];
  const fixtures = {};
  await Promise.all(fixtureNames.map(async (name) => {
    const response = await fetch(`/tests/fixtures/first-flight/${name}.json`, { cache: 'no-store' });
    if (!response.ok) throw new Error(`could not load ${name}: HTTP ${response.status}`);
    fixtures[name] = await response.json();
  }));

  const save = (over = {}) => {
    const base = {
      v: 2,
      started: true,
      createdAt: 1,
      coins: 215,
      sprites: [{ id: 'starter', element: 'bunny', stage: 'baby', level: 1, starter: true }],
      stats: { hatches: 0, merges: 0, pets: 0, feeds: 0, baths: 0, chats: 0, rubs: 0 },
      flight: { startedAt: 1000 },
    };
    return Object.assign({}, base, over, {
      stats: Object.assign({}, base.stats, over.stats || {}),
      flight: Object.assign({}, base.flight, over.flight || {}),
    });
  };
  const progress = (s) => FF.progressFromSave(s);
  const twoGrown = (levels = [3, 3]) => ([
    { id: 'a', element: 'fire', stage: 'baby', level: levels[0] },
    { id: 'b', element: 'water', stage: 'baby', level: levels[1] },
  ]);

  add('eleven First Flight fixtures load',
    Object.keys(fixtures).length === 11,
    Object.keys(fixtures).join(','));
  add('model exposes the step and progress API',
    !!FF.STEPS && !!FF.REWARD && typeof FF.progressFromSave === 'function'
    && typeof FF.mergePair === 'function' && typeof FF.revealedSteps === 'function'
    && typeof FF.sanitize === 'function');
  add('seven steps in order',
    FF.STEPS.length === 7 && FF.STEPS.map((s) => s.id).join(',') === 'hatch_starter,care_once,gift_egg,hatch_second,level_pair,merge,hatch_fusion',
    FF.STEPS.map((s) => s.id).join(','));
  add('step indexes are monotonic', FF.STEPS.every((s, i) => s.index === i));
  add('targets point at real surfaces', FF.STEPS.every((s) => ['nest', 'hollow', 'play', 'gift', 'hatch'].includes(s.target)));
  add('reward is 250 coins and a snack', FF.REWARD.coins === 250 && FF.REWARD.snacks === 1);

  const fresh = progress(fixtures['fresh-save']);
  add('fresh save is eligible, started, and visible', fresh.eligible && fresh.started && fresh.visible);
  add('fresh save starts on the starter hatch', fresh.next && fresh.next.id === 'hatch_starter', fresh.next && fresh.next.id);
  add('fresh save has progress 0 of 7', fresh.completed === 0 && fresh.total === 7, `${fresh.completed}/${fresh.total}`);

  add('fixture: starter hatch reveals care',
    progress(fixtures['starter-hatched']).next.id === 'care_once');
  add('fixture: care reveals the gift egg',
    progress(fixtures['care-complete']).next.id === 'gift_egg');
  add('fixture: gift advances to the second hatch',
    progress(fixtures['gift-claimed']).next.id === 'hatch_second');
  add('fixture: second hatch reveals the level pair',
    progress(fixtures['second-hatched']).next.id === 'level_pair');
  add('fixture: level pair reveals the first merge',
    progress(fixtures['level-pair-ready']).next.id === 'merge');
  add('fixture: first merge reveals the fusion hatch',
    progress(fixtures['fusion-egg']).next.id === 'hatch_fusion');

  const complete = progress(fixtures['complete-unclaimed']);
  add('fixture: complete save is done and visible',
    complete.done && complete.completed === 7 && complete.visible);
  add('fixture: claimed save is done but hidden',
    progress(fixtures['complete-claimed']).done && !progress(fixtures['complete-claimed']).visible);
  add('fixture: migrated veteran is hidden',
    !progress(fixtures['veteran-migrated']).eligible && !progress(fixtures['veteran-migrated']).visible);
  add('fixture: settled Hollow is hidden',
    !progress(fixtures['settled-hollow']).eligible && !progress(fixtures['settled-hollow']).visible);

  add('mergePair exposes the first eligible pair',
    FF.mergePair(fixtures['level-pair-ready'])?.map((s) => s.id).join(',') === 'starter,gift');
  add('mergePair requires two level-three sprites',
    FF.mergePair(save({ sprites: twoGrown([3, 2]) })) === null
    && FF.mergePair(save({ sprites: twoGrown([3, 3]) }))?.length === 2);

  add('hatch completes on hatches >= 1',
    progress(save({ stats: { hatches: 1 } })).steps[0].done);
  add('care needs a care action',
    !progress(save()).steps[1].done);
  add('care completes on one bath',
    progress(save({ stats: { baths: 1 } })).steps[1].done);
  add('care ignores warm taps',
    !progress(save({ stats: { warms: 9 } })).steps[1].done);
  add('care completes on a nap',
    progress(save({ stats: { naps: 1 } })).steps[1].done);

  add('gift step needs the claimed flag',
    !progress(save()).steps[2].done
    && progress(save({ flight: { giftClaimed: true } })).steps[2].done);
  add('old gift egg ids normalize to the claimed flag',
    FF.sanitize({ giftEggId: 'egg-1' }).giftClaimed === true);
  add('second hatch needs two hatches',
    !progress(save({ stats: { hatches: 1 } })).steps[3].done
    && progress(save({ stats: { hatches: 2 } })).steps[3].done);

  add('pair progress lists the closest two grown sprites',
    FF.pairProgress(save({ sprites: twoGrown([2, 1]) })).map((s) => s.level).join(',') === '2,1');
  add('pair progress ignores eggs and retired sprites',
    FF.pairProgress(save({ sprites: [{ id: 'egg', element: 'fire', stage: 'egg', level: 5 }] })).length === 0);

  add('level pair needs two sprites',
    !progress(save({ sprites: twoGrown([3, 3]).slice(0, 1) })).steps[4].done);
  add('level pair needs both at three',
    !progress(save({ sprites: twoGrown([3, 2]) })).steps[4].done
    && progress(save({ sprites: twoGrown([3, 3]) })).steps[4].done);
  add('eggs and retired sprites do not count',
    !progress(save({
      sprites: [
        { id: 'a', element: 'fire', stage: 'egg', level: 9 },
        { id: 'b', element: 'water', stage: 'baby', level: 5 },
        { id: 'c', element: 'fire', stage: 'baby', level: 5, retired: true },
      ],
    })).steps[4].done);

  const merged = progress(save({
    sprites: [...twoGrown(), { id: 'fusion', element: 'bloom', stage: 'baby', level: 1 }],
    stats: { hatches: 3, merges: 1, baths: 1 },
    flight: { giftClaimed: true, fusionId: 'fusion' },
  }));
  add('all seven steps complete', merged.done && merged.completed === 7, `${merged.completed}/7`);
  add('a completed flight stays visible for claiming', merged.visible === true);
  const claimed = progress(save({
    sprites: [...twoGrown(), { id: 'fusion', element: 'bloom', stage: 'baby', level: 1 }],
    stats: { hatches: 3, merges: 1, baths: 1 },
    flight: { giftClaimed: true, fusionId: 'fusion', claimed: true },
  }));
  add('claiming hides the card', claimed.visible === false);

  add('fusion hatch needs the matching child',
    !progress(fixtures['fusion-egg']).steps[6].done
    && progress(fixtures['complete-unclaimed']).steps[6].done);
  add('an old save can complete the fusion hatch by its third hatch',
    progress(save({ stats: { hatches: 3, merges: 1 } })).steps[6].done);

  add('skip hides the flight',
    !progress(save({ flight: { skipped: true } })).visible
    && !progress(save({ flight: { skipped: true } })).eligible);
  add('veteran migration is hidden',
    !progress(save({ flight: { migrated: true } })).eligible);
  add('a settled Hollow is not enrolled',
    !progress(save({ stats: { hatches: 2, merges: 2 } })).eligible);
  add('an unstarted save is not enrolled',
    !progress(save({ started: false })).eligible);

  const revealedEarly = FF.revealedSteps(progress(save({ stats: { hatches: 1, baths: 1 } })));
  add('progressive reveal shows completed plus current', revealedEarly.length === 3, String(revealedEarly.length));
  add('progressive reveal opens the tail when done',
    FF.revealedSteps(merged).length === 7);

  const junk = FF.sanitize({ startedAt: -5, claimed: true, giftEggId: 12, giftClaimed: false, fusionId: 'spark', skipped: 'yes', migrated: 1, waiverUsed: 1 });
  add('sanitize keeps the flags the model needs',
    junk.startedAt === 0 && junk.claimed === true && junk.giftClaimed === false
    && junk.fusionId === 'spark' && junk.skipped === true && junk.migrated === true && junk.waiverUsed === true,
    JSON.stringify(junk));
  add('sanitize of a non-object is safe',
    FF.sanitize('yes').startedAt === 0 && FF.sanitize(null).claimed === false);
  const bathPin = FF.sanitize({ bathTaskPinned: true, bathTaskPinPending: false });
  add('sanitize keeps the day-1 bath pin flags',
    bathPin.bathTaskPinned === true && bathPin.bathTaskPinPending === false,
    JSON.stringify(bathPin));

  const Funnel = window.FirstFlightFunnel;
  add('funnel exposes its local aggregate API',
    !!Funnel && typeof Funnel.aggregate === 'function' && typeof Funnel.sync === 'function'
    && typeof Funnel.exportJSON === 'function' && Funnel.KEY === 'sprite-hollow.ff-funnel.v1');
  const previousFunnelEvents = Funnel.read();
  const funnelEvents = [
    { name: 'ff_start', at: 1000, run: 'a' },
    { name: 'ff_step', at: 4000, run: 'a', step: 'hatch_starter' },
    { name: 'ff_step', at: 10000, run: 'a', step: 'care_once' },
    { name: 'ff_skip', at: 10000, run: 'a' },
    { name: 'ff_start', at: 20000, run: 'b' },
    { name: 'ff_step', at: 30000, run: 'b', step: 'hatch_starter' },
    { name: 'ff_claim', at: 31000, run: 'b' },
  ];
  const funnelAggregate = Funnel.aggregate(funnelEvents);
  add('funnel counts starts, skips, claims, and skip rate',
    funnelAggregate.starts === 2 && funnelAggregate.skips === 1 && funnelAggregate.claims === 1
    && funnelAggregate.skipRate === 0.5,
    JSON.stringify({ starts: funnelAggregate.starts, skips: funnelAggregate.skips, claims: funnelAggregate.claims, rate: funnelAggregate.skipRate }));
  const funnelStep = (id) => funnelAggregate.steps.find((step) => step.id === id);
  add('funnel counts per-step completions',
    funnelStep('hatch_starter').count === 2 && funnelStep('care_once').count === 1
    && funnelStep('hatch_second').count === 0);
  add('funnel measures time per step',
    funnelStep('hatch_starter').avgMs === 6500 && funnelStep('care_once').avgMs === 6000,
    JSON.stringify({ hatch: funnelStep('hatch_starter').avgMs, care: funnelStep('care_once').avgMs }));
  const exported = JSON.parse(Funnel.exportJSON(funnelEvents));
  add('funnel exports aggregate and raw local events',
    exported.kind === 'first-flight-funnel' && exported.events.length === 7
    && exported.aggregate.starts === 2);

  Funnel.clear();
  const syncSave = {
    started: true,
    flight: { startedAt: 5000 },
    stats: { hatches: 0, merges: 0, pets: 0, feeds: 0, baths: 0, chats: 0, rubs: 0 },
    sprites: [],
  };
  Funnel.sync(syncSave, 6000);
  let synced = Funnel.snapshot();
  add('funnel sync records a start', synced.aggregate.starts === 1 && synced.aggregate.events === 1,
    JSON.stringify(synced.aggregate));
  syncSave.stats.hatches = 1;
  Funnel.sync(syncSave, 9000);
  synced = Funnel.snapshot();
  add('funnel sync records a completed step',
    synced.aggregate.steps[0].count === 1 && synced.aggregate.steps[0].avgMs === 3000,
    JSON.stringify(synced.aggregate.steps[0]));
  syncSave.flight.skipped = true;
  Funnel.sync(syncSave, 10000);
  synced = Funnel.snapshot();
  add('funnel sync records a skip',
    synced.aggregate.skips === 1 && synced.aggregate.skipRate === 1);
  syncSave.flight.claimed = true;
  Funnel.sync(syncSave, 11000);
  synced = Funnel.snapshot();
  add('funnel sync records a claim', synced.aggregate.claims === 1,
    JSON.stringify({ claims: synced.aggregate.claims }));
  Funnel.clear();
  if (previousFunnelEvents.length) localStorage.setItem(Funnel.KEY, JSON.stringify(previousFunnelEvents));

  return { pass: checks.length > 0 && checks.every((check) => check.ok), checks };
}
