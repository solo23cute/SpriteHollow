/* Runs inside the real game frame after boot with a disposable save.

   Locks the one fact the Homes finder depends on: GTA 1 residents resolve to
   their own districts, and the biome filter and habitat label follow that
   resolution. */

function runResidentHomeTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const expectedHomes = {
    gta1_deever: 'gta-libertycity',
    gta1_bubba: 'gta-libertycity',
    gta1_unclefu: 'gta-libertycity',
    gta1_donpablo: 'gta-libertycity',
    gta1_marcus: 'gta-sanandreas',
    gta1_mauricaine: 'gta-london',
    gta1_harold: 'gta-london',
    gta1_zak: 'gta-london',
  };

  try {
    const wrong = Object.entries(expectedHomes)
      .filter(([key, scene]) => ELEMENTS[key]?.gtaHome !== scene)
      .map(([key, scene]) => `${key}:${ELEMENTS[key]?.gtaHome || 'missing'} != ${scene}`);
    check('every GTA 1 resident resolves to its own district',
      !wrong.length, wrong.join(' · '));

    const cases = [
      { id: 'resident-home-london', scene: 'gta-london', habitat: 'London' },
      { id: 'resident-home-liberty', scene: 'gta-libertycity', habitat: 'Liberty City' },
    ];
    for (const { id, scene, habitat } of cases) {
      const resident = state.sprites.find((sprite) => sprite.id === id);
      const view = homesView(scene);
      const chip = view.available.find((entry) => entry.key === scene);
      check(`the ${habitat} filter isolates its GTA 1 resident`,
        chip?.count === 1
          && view.total === 2
          && view.chosen === scene
          && view.viewLiving.length === 1
          && view.viewLiving[0] === resident
          && homeWindowHTML(resident).includes(`Visit ${habitat}`),
        `${chip?.count ?? 'missing'} of ${view.total} · ${view.viewLiving.map((sprite) => sprite.id).join(', ')}`);
    }
  } catch (err) {
    check('resident home resolution regression completed', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
