/* The smallest end-to-end proof of the care-to-evolution loop: one real care
   action advances the daily gates, grants the first-home memory, and the same
   care path then commits through the normal evolution writer. */

async function runCareEvolutionLoopTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });

  try {
    const home = findSprite('care-loop-home');
    const away = findSprite('care-loop-away');
    add('the loop starts with a care path that is not ready',
      !!home && carePathProgressFor(home, 'ancient')?.ready === false
      && !careHasMemory(home, 'first-home'),
      home ? `${carePathProgressFor(home, 'ancient')?.ready} / ${home.memories.length} memories` : 'no sprite');

    const pet = Actions.pet('care-loop-home');
    add('a real care action records first-home and advances both daily gates',
      pet?.ok === true
      && careHasMemory(home, 'first-home')
      && home.careHappyDays === 3
      && home.carePerfectDays === 7
      && home.careGateDay,
      `${pet?.ok} · ${home?.careHappyDays}/${home?.carePerfectDays}`);

    add('the daily gates appear as met in the care ledger',
      careGateRowsFor(home).some((gate) => gate.key === 'high-happiness' && gate.met)
      && careGateRowsFor(home).some((gate) => gate.key === 'perfect-care' && gate.met),
      careGateRowsFor(home).filter((gate) => gate.met).map((gate) => gate.key).join(','));

    add('the same care action is enough to make Ancient ready',
      carePathProgressFor(home, 'ancient')?.ready === true
      && carePathProgressFor(home, 'ancient').requirements.every((row) => row.met),
      carePathProgressFor(home, 'ancient')?.requirements.map((row) => `${row.key}:${row.met}`).join(','));

    const sameDay = recordCare(home, 'pet', { at: Date.now() });
    add('a second care action on the same day does not double-count the gate day',
      sameDay?.careGate?.changed === false
      && home.careHappyDays === 3 && home.carePerfectDays === 7,
      sameDay?.careGate ? `${sameDay.careGate.changed} · ${home.careHappyDays}/${home.carePerfectDays}` : 'no gate result');

    const awayBefore = careMemoryListFor(away).length;
    const awayPet = recordCare(away, 'pet', { at: Date.now() });
    add('care outside the home does not grant the first-home memory',
      awayPet && !careHasMemory(away, 'first-home') && careMemoryListFor(away).length === awayBefore,
      `${away?.memories.length} memories`);

    if (typeof closeAllOverlays === 'function') closeAllOverlays();
    openCareCodex({ spriteId: 'care-loop-home' });
    const pathCard = document.querySelector('[data-care-evolution-path="ancient"]');
    const pathButton = pathCard?.querySelector('[data-care-evolution]');
    add('the Care Codex exposes the Ancient care path and its evolution entry point',
      !!pathCard && pathCard.dataset.careEvolutionReady === '1' && !!pathButton,
      pathCard ? `${pathCard.dataset.careEvolutionReady}/${!!pathButton}` : 'no path card');

    if (typeof closeAllOverlays === 'function') closeAllOverlays();
    const evolved = Actions.evolve('care-loop-home', 'care_ancient');
    add('Ancient commits through the existing evolution writer after the care action',
      evolved?.ok === true && evolved.carePath === 'ancient'
      && home.form === 'care_ancient' && formOf(home)?.id === 'care_ancient',
      home ? `${home.form} · ${formOf(home)?.label || 'no form'}` : 'no sprite');

    const hydrated = hydrateSave({
      v: 2, started: true,
      sprites: [{
        ...home,
        memories: ['first-home'],
        form: 'care_ancient',
      }],
    });
    const saved = hydrated.sprites.find((sprite) => sprite.id === 'care-loop-home');
    add('the evolved care form and its gate facts survive save hydration',
      !!saved && saved.form === 'care_ancient'
      && saved.memories.includes('first-home')
      && saved.careHappyDays === 3 && saved.carePerfectDays === 7,
      saved ? `${saved.form} · ${saved.careHappyDays}/${saved.carePerfectDays}` : 'no saved sprite');

    if (typeof closeAllOverlays === 'function') closeAllOverlays();
  } catch (err) {
    add('care evolution loop test crashed', false, err && err.stack ? err.stack : err);
  }

  return { pass: checks.length > 0 && checks.every((check) => check.ok), checks };
}
