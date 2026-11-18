/* Pure Nest egg-queue and batch-summary tests. No game, DOM or storage. */

function runNestQueueTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });

  try {
    const H = globalThis.NestBatch;
    add('the pure NestBatch helper is exported', !!H);
    add('the NestBatch helper is frozen', !!H && Object.isFrozen(H));
    if (!H) return { pass: false, checks };

    add('the queue ready threshold is 100', H.READY_AT === 100, H.READY_AT);
    add('only egg-stage sprites count as ready',
      H.isReady({ id: 'a', stage: 'egg', hatch: 100 })
        && !H.isReady({ id: 'b', stage: 'baby', hatch: 100 })
        && !H.isReady({ id: 'c', stage: 'egg', hatch: 99.9 }));
    add('waiting eggs are below the ready threshold',
      H.isWaiting({ id: 'a', stage: 'egg', hatch: 99 })
        && !H.isWaiting({ id: 'b', stage: 'egg', hatch: 100 })
        && !H.isWaiting({ id: 'c', stage: 'baby', hatch: 99 }));

    const eggs = [
      { id: 'egg-a', name: 'A', stage: 'egg', hatch: 100 },
      { id: 'grown', name: 'Grown', stage: 'baby', hatch: 100 },
      { id: 'egg-b', name: 'B', stage: 'egg', hatch: '99' },
      { id: 'egg-c', name: 'C', stage: 'egg', hatch: 100 },
      { id: 'egg-d', name: 'D', stage: 'egg', hatch: 0 },
    ];
    const queue = H.queueFor(eggs);
    add('the queue separates ready and waiting eggs',
      queue.readyCount === 2 && queue.waitingCount === 2 && queue.total === 4,
      `${queue.readyCount} ready · ${queue.waitingCount} waiting`);
    add('the queue keeps egg order in its ID lists',
      queue.readyIds.join(',') === 'egg-a,egg-c' && queue.waitingIds.join(',') === 'egg-b,egg-d',
      `${queue.readyIds.join(',')} | ${queue.waitingIds.join(',')}`);
    add('the queue ignores non-egg and missing sprites',
      !queue.ready.concat(queue.waiting).some((egg) => egg.id === 'grown')
        && H.queueFor([null, undefined, { id: 'bad', stage: 'baby' }]).total === 0);
    add('an empty queue has zero counts and no IDs',
      H.queueFor().total === 0 && H.queueFor([]).readyIds.length === 0);

    const hatched = [
      { id: 'h1', name: 'Meadow', label: 'Meadow', shiny: false },
      { id: 'h2', name: 'Meadow', label: 'Meadow', shiny: true },
      { id: 'h3', name: 'Bloom', label: 'Bloom', shiny: false },
    ];
    const labelFor = (sprite) => sprite.label;
    const groups = H.groupHatched(hatched, labelFor);
    add('hatchlings are grouped by their display label',
      groups.length === 2 && groups[0].label === 'Meadow' && groups[0].count === 2
        && groups[1].label === 'Bloom' && groups[1].count === 1,
      groups.map((group) => `${group.label}×${group.count}`).join(' · '));
    add('duplicate labelling keeps every hatchling in the group',
      groups[0].list.length === 2 && groups[0].list[0].id === 'h1' && groups[0].list[1].id === 'h2');
    add('grouping does not modify the hatch list', hatched.length === 3 && groups[0].list.length === 2);
    add('a missing label falls back to a stable hatchling label',
      H.groupHatched([{ id: 'h4', name: '' }], () => '')[0].label === 'Hatchling');

    const skipped = [{ id: 'egg-b', reason: 'not-ready' }];
    const summary = H.summarize(hatched, skipped, labelFor);
    add('the summary counts hatched and skipped eggs',
      summary.hatchedCount === 3 && summary.skippedCount === 1, `${summary.hatchedCount} / ${summary.skippedCount}`);
    add('the summary records one skipped reveal per hatchling',
      summary.skippedReveals === 3, summary.skippedReveals);
    add('the summary names the duplicate label and its count',
      summary.duplicateCount === 1 && summary.duplicateLabels[0] === 'Meadow'
        && summary.rows[0].count === 2,
      summary.duplicateLabels.join(', '));
    add('the summary counts shiny hatchlings', summary.shinyCount === 1, summary.shinyCount);
    add('the summary is empty for an empty batch',
      H.summarize([]).hatchedCount === 0 && H.summarize().rows.length === 0
        && H.summarize().duplicateLabels.length === 0);

    const single = H.summarize([{ id: 'h5', name: 'Bloom' }], [], (sprite) => sprite.name);
    add('a single hatchling has no duplicate label',
      single.rows.length === 1 && single.rows[0].count === 1 && single.duplicateCount === 0);
  } catch (err) {
    add('the pure Nest queue test ran to completion', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.every((check) => check.ok), checks };
}
