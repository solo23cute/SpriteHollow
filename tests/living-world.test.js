/* Living World checks: the layer that joins care, routine, memory, soul bond,
   family and the world record. Uses the active seeded companion and only public
   functions, so the test exercises the same values the screen prints. */

async function runLivingWorldTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });

  try {
    const sprite = activeSprite();
    add('the living-world module and its tables are available',
      typeof livingWorldFor === 'function'
      && Array.isArray(LIVING_AGE_STAGES) && LIVING_AGE_STAGES.length === 13
      && LIVING_AGE_STAGES.includes('Prime Ancient') && LIVING_AGE_STAGES.includes('Timeless')
      && Array.isArray(LIVING_SOUL_BOND_UNLOCKS) && LIVING_SOUL_BOND_UNLOCKS.length === 5,
      `${LIVING_AGE_STAGES.length} life stages · ${LIVING_SOUL_BOND_UNLOCKS.length} soul unlocks`);

    const world = livingWorldFor(sprite);
    add('a companion resolves all seven living sections',
      !!world && !!world.age && world.care.length === 11 && world.routine.blocks.length === 4
      && world.memories.milestones.length === 8 && !!world.family && !!world.soul
      && world.connections.length === 8,
      world ? `${world.care.length} needs · ${world.routine.blocks.length} cycles · ${world.connections.length} links` : 'no world');

    add('care needs include thirst, stress, friendship and soul bond',
      !!world && ['thirst', 'stress', 'friendship', 'loyalty', 'soulBond'].every((key) => world.care.some((row) => row.key === key)),
      world ? world.care.map((row) => row.key).join(',') : 'missing');

    add('the daily routine carries all four cycles and every action',
      !!world && world.routine.blocks.map((row) => row.key).join(',') === 'morning,afternoon,evening,night'
      && world.routine.blocks.reduce((sum, row) => sum + row.actions.length, 0) === 14,
      world ? world.routine.blocks.map((row) => `${row.name} ${row.done}/${row.total}`).join(' · ') : 'missing');

    add('the soul-bond gates match the brief exactly',
      !!world && world.soul.requirements.map((row) => `${row.key}:${row.target}`).join(',')
        === 'friendship:1000,trust:100,loyalty:100,perfectCare:100',
      world ? world.soul.requirements.map((row) => `${row.key} ${row.value}/${row.target}`).join(' · ') : 'missing');

    add('the soul bond is locked on an ordinary companion',
      !!world && world.soul.ready === false && world.soul.percent < 100,
      world ? `${world.soul.percent}%` : 'missing');

    const ready = {
      ...sprite,
      bond: 100,
      level: Math.max(10000, Number(sprite.level) || 1),
      form: sprite.form || 'test-form',
      needs: { ...(sprite.needs || {}), hunger: 100, energy: 100, joy: 100, clean: 100 },
    };
    const soul = livingSoulBondFor(ready);
    add('friendship 1000, trust 100, loyalty 100 and perfect care open the soul bond',
      soul.ready === true && soul.friendship === 1000 && soul.trust === 100 && soul.loyalty === 100
      && soul.perfectCare === true && soul.requirements.every((row) => row.met),
      `${soul.percent}% · friendship ${soul.friendship} · trust ${soul.trust} · loyalty ${soul.loyalty}`);

    add('the soul bond unlocks all five named paths',
      soul.unlocks.join(',') === 'Soul Fusion,Soul Forms,Soul Skills,Soul Titles,Creator Path',
      soul.unlocks.join(', '));

    add('Prime Ancient and Timeless sit above Ancient without changing the tier ladder',
      livingAgeStageFor({ ...ready, stage: 'ancient' }).name === 'Prime Ancient'
      && LIVING_AGE_STAGES.indexOf('Prime Ancient') === 11
      && LIVING_AGE_STAGES.indexOf('Timeless') === 12
      && typeof tierBandFor === 'function' && tierBandFor(1000).key === 'firsthollow',
      livingAgeStageFor({ ...ready, stage: 'ancient' }).name);

    const family = livingFamilyFor({ ...sprite, lineage: ['Ash', 'Moth'], gen: 2, hybrid: 'Emberling' });
    add('family, generation and bloodline resolve from the save',
      family.parents === 'Ash + Moth' && family.generation === 3 && family.ancestors >= 3
      && family.bloodline.includes('Emberling'),
      `${family.parents} · Gen ${family.generation} · ${family.bloodline}`);

    add('the memory ladder records birth and the named milestones',
      world && world.memories.milestones[0].label === 'Birth'
      && world.memories.milestones[0].done
      && world.memories.milestones.some((row) => row.key === 'first-battle'),
      world ? world.memories.milestones.map((row) => `${row.done ? '✅' : '⬜'}${row.label}`).join(' ') : 'missing');

    add('the connection chain runs combat to ascension in order',
      world && world.connections.map((row) => row.key).join(',') === 'combat,care,evolution,breeding,bloodline,kingdom,world,ascension',
      world ? world.connections.map((row) => row.label).join(' → ') : 'missing');

    add('the living card renders every living section',
      typeof livingWorldCardHTML === 'function'
      && livingWorldCardHTML(sprite).includes('data-living-world')
      && livingWorldCardHTML(sprite).includes('Soul Bond')
      && livingWorldCardHTML(sprite).includes('Daily routine'),
      typeof livingWorldCardHTML === 'function' ? 'card markup' : 'missing');

    add('the living record is deterministic for the same save',
      JSON.stringify(livingWorldFor(sprite)) === JSON.stringify(livingWorldFor(sprite)),
      sprite ? `sprite ${sprite.id}` : 'no sprite');
  } catch (err) {
    add('the living-world test crashed', false, err && err.stack ? err.stack : err);
  }

  return { pass: checks.every((check) => check.ok), checks };
}
