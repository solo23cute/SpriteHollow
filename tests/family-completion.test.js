/* Pure checks for per-family completion: the counting rule, milestone math,
   claim sequencing, and claim sanitizing. No game boot is needed. */

async function runFamilyCompletionTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  try {
    const FC = window.FamilyCompletion;
    window.ELEMENTS = {
      a: { name: 'Alpha' }, b: { name: 'Beta' }, c: { name: 'Gamma' },
      d: { name: 'Delta' }, x: { name: 'Zed' }, y: { name: 'Abe' },
    };
    window.TYPE_EGG_PRICE = { a: 300, b: 120, c: 200, d: 400, x: 50, y: 50 };
    const family = { id: 'test-family', label: 'Test family', species: ['a', 'b', 'c', 'd'] };
    const sprite = (element, extra = {}) => ({
      id: `${element}-${Math.random().toString(36).slice(2)}`,
      element,
      stage: 'grown',
      level: 3,
      ...extra,
    });

    check('family completion model loads',
      !!FC && typeof FC.status === 'function' && typeof FC.claim === 'function'
        && typeof FC.countOwned === 'function');

    check('unhatched eggs do not count',
      FC.countOwned(family, [sprite('a', { stage: 'egg' }), sprite('b', { stage: 'egg' })]) === 0);
    check('hatched living sprites count',
      FC.countOwned(family, [sprite('a'), sprite('b')]) === 2);
    check('duplicates count once',
      FC.countOwned(family, [sprite('a'), sprite('a'), sprite('b')]) === 2);
    check('retired sprites do not count',
      FC.countOwned(family, [sprite('a', { retired: true }), sprite('b')]) === 1);
    check('species outside the family do not count',
      FC.countOwned(family, [sprite('z'), sprite('a')]) === 1);
    check('a missing sprite list counts zero', FC.countOwned(family, null) === 0);

    const four = FC.milestones(family);
    check('milestones use 25/50/75/100 percent',
      four.map((milestone) => milestone.percent).join(',') === '25,50,75,100',
      four.map((milestone) => milestone.percent).join(','));
    check('milestones need 1/2/3/4 of four species',
      four.map((milestone) => milestone.need).join(',') === '1,2,3,4',
      four.map((milestone) => milestone.need).join(','));
    check('milestone coins scale with the family',
      four.map((milestone) => milestone.coins).join(',') === '25,40,60,80',
      four.map((milestone) => milestone.coins).join(','));

    const one = { id: 'one', label: 'One', species: ['solo'] };
    check('a one-species family has a single 100% milestone',
      FC.milestones(one).length === 1 && FC.milestones(one)[0].percent === 100
        && FC.milestones(one)[0].coins === 25);
    const two = { id: 'two', label: 'Two', species: ['a', 'b'] };
    check('a two-species family collapses to 50% and 100%',
      FC.milestones(two).map((milestone) => `${milestone.percent}:${milestone.need}`).join(',') === '50:1,100:2',
      FC.milestones(two).map((milestone) => `${milestone.percent}:${milestone.need}`).join(','));

    const empty = FC.status(family, [], {});
    check('a new family starts locked with no claims',
      empty.owned === 0 && empty.claimed === 0 && empty.next === null && !empty.complete);

    const oneOwned = FC.status(family, [sprite('a')], {});
    check('the first milestone unlocks at its need',
      !!oneOwned.next && oneOwned.next.need === 1 && oneOwned.next.coins === 25);

    const firstClaim = FC.claim(family, [sprite('a')], {});
    check('claiming returns the next reward',
      firstClaim.ok && firstClaim.coins === 25 && firstClaim.index === 0);

    const claims = { 'test-family': 1 };
    const afterFirst = FC.status(family, [sprite('a')], claims);
    check('a claimed milestone does not repeat and the next stays locked',
      afterFirst.claimed === 1 && afterFirst.next === null
        && FC.claim(family, [sprite('a')], claims).reason === 'locked');

    const dropped = FC.status(family, [], claims);
    check('claims survive after the sprite leaves',
      dropped.claimed === 1 && dropped.owned === 0 && dropped.next === null);

    const done = FC.status(family, [sprite('a'), sprite('b'), sprite('c'), sprite('d')],
      { 'test-family': 4 });
    check('a fully claimed family reports complete',
      done.complete && done.claimed === 4 && done.next === null
        && FC.claim(family, [], { 'test-family': 4 }).reason === 'complete');

    const sanitized = FC.sanitizeClaims({ 'test-family': 99, ok: 2, neg: -1, weird: 'x', '': 1 });
    check('claim counts are capped and invalid entries dropped',
      sanitized['test-family'] === 4 && sanitized.ok === 2
        && sanitized.neg === undefined && sanitized.weird === undefined
        && sanitized[''] === undefined,
      JSON.stringify(sanitized));

    const gap = FC.missingEgg(family, []);
    check('the family shortcut picks the cheapest missing species',
      gap.key === 'b' && gap.price === 120 && gap.name === 'Beta' && !gap.overCap,
      JSON.stringify(gap));
    check('the family shortcut treats eggs and retired sprites as present',
      FC.missingEgg(family, [sprite('b', { stage: 'egg' }), sprite('c', { retired: true })]).key === 'a');
    check('the family shortcut finds nothing in a complete family',
      FC.missingEgg(family, ['a', 'b', 'c', 'd'].map((key) => sprite(key))) === null);
    check('the family shortcut enforces its budget cap',
      FC.missingEgg(family, [], 100).overCap === true
        && FC.missingEgg(family, [], 100).cap === 100
        && FC.missingEgg(family, [], 1000).overCap === false);
    check('equal prices break ties by name',
      FC.missingEgg({ id: 'tie', species: ['x', 'y'] }, []).key === 'y');

    check('a family with no species has no milestones',
      FC.milestones({ id: 'none', species: [] }).length === 0
        && FC.status({ id: 'none' }, [sprite('a')], {}).total === 0);
  } catch (err) {
    check('family completion tests completed', false, err && err.message ? err.message : String(err));
  }
  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
