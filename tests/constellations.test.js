/* Pure constellation checks. These run without booting the game: membership,
   save-derived ownership and the nearest-three ranking must all work from
   fixture JSON alone, with no DOM, storage, game globals or randomness. */

async function runConstellationsTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const loadFixture = async (name) => {
    /* The fixtures come from the suite's own local server under gate load, where
       a connection can drop without the fixture being wrong. One retry keeps a
       transport hiccup from failing a suite that never ran its checks; an HTTP
       error still fails immediately. */
    const url = `/tests/fixtures/constellations/${name}`;
    let response = null;
    for (let attempt = 0; attempt < 2 && !response; attempt += 1) {
      try {
        response = await fetch(url, { cache: 'no-store' });
      } catch (err) {
        if (attempt === 1) throw err;
      }
    }
    if (!response.ok) throw new Error(`could not load ${name}: HTTP ${response.status}`);
    return response.json();
  };
  const ids = (list) => list.map((entry) => entry.id).join(',');

  try {
    const C = globalThis.Constellations;
    add('Constellations module is exported', !!C);
    if (!C) return { pass: false, checks };

    add('module and public API stay minimal',
      Object.isFrozen(C)
      && Object.keys(C).sort().join(',') === 'SEEDS,analyze,ownershipFromSave,ownsMember,progressFor,seedById',
      Object.keys(C).sort().join(','));

    /* ---- membership ---- */
    add('19 seed constellations ship', C.SEEDS.length === 19, String(C.SEEDS.length));
    add('seed ids are unique', new Set(C.SEEDS.map((seed) => seed.id)).size === C.SEEDS.length);
    add('habitat and fusion segments hold 10 and 9 seeds',
      C.SEEDS.filter((seed) => seed.segment === 'habitat').length === 10
      && C.SEEDS.filter((seed) => seed.segment === 'fusion').length === 9);
    const memberTotal = C.SEEDS.reduce((sum, seed) => sum + seed.members.length, 0);
    add('101 members are declared', memberTotal === 101, String(memberTotal));
    add('every member has a known kind and a key', C.SEEDS.every((seed) => seed.members.every((member) => (
      ['species', 'form', 'combo'].includes(member.kind)
      && typeof member.key === 'string' && member.key.length > 0
    ))));
    add('no seed repeats a member', C.SEEDS.every((seed) => (
      new Set(seed.members.map((member) => `${member.kind}:${member.key}`)).size === seed.members.length
    )));
    add('habitat seeds name a scene and fusion seeds do not', C.SEEDS.every((seed) => (
      seed.segment === 'habitat' ? typeof seed.scene === 'string' && !!seed.scene : !seed.scene
    )));
    add('seed records do not duplicate route recipes', C.SEEDS.every((seed) => !('parents' in seed)));
    add('members are deeply frozen', Object.isFrozen(C.SEEDS) && Object.isFrozen(C.SEEDS[0].members[0]));
    add('seedById finds a seed', C.seedById('meadow-kin').name === 'Meadow Kin');
    add('seedById returns null for unknown ids', C.seedById('nope') === null && C.seedById(null) === null && C.seedById(42) === null);

    const secretSeed = C.seedById('secret-fusions');
    add('Secret Fusions is explicitly non-completable',
      secretSeed.completable === false && /2%/.test(secretSeed.completionNote),
      JSON.stringify({ completable: secretSeed.completable, note: secretSeed.completionNote }));
    add('only Secret Fusions is excluded from completion',
      C.SEEDS.filter((seed) => seed.completable === false).map((seed) => seed.id).join(',') === 'secret-fusions');

    /* ---- ownership from a save ---- */
    const [empty, partial, full, fusion, near, malformed, junk, secret] = await Promise.all([
      loadFixture('empty-hollow.json'),
      loadFixture('meadow-partial.json'),
      loadFixture('meadow-complete.json'),
      loadFixture('fusion-filtered.json'),
      loadFixture('near-miss.json'),
      loadFixture('malformed-sprites.json'),
      loadFixture('junk-sprites.json'),
      loadFixture('secret-filled.json'),
    ]);

    const emptyOwned = C.ownershipFromSave(empty);
    add('empty save has no owned members',
      emptyOwned.species.size === 0 && emptyOwned.forms.size === 0 && emptyOwned.combos.size === 0);

    const partialOwned = C.ownershipFromSave(partial);
    add('egg-stage and retired sprites count as owned', partialOwned.species.has('frog') && partialOwned.species.has('pig'));
    add('unknown element keys stay inert',
      partialOwned.species.has('pdx001') && C.SEEDS.every((seed) => seed.members.every((member) => member.key !== 'pdx001')));

    const fullOwned = C.ownershipFromSave(full);
    add('duplicate sprites collapse to one species', fullOwned.species.size === 5, String(fullOwned.species.size));

    const fusionOwned = C.ownershipFromSave(fusion);
    add('form and combo ownership are captured',
      fusionOwned.forms.has('Lava Puffle') && fusionOwned.forms.has('Origin Nexus Puffle')
      && fusionOwned.combos.has('steam-sovereign') && fusionOwned.combos.has('prismheart'));
    add('element keys are not trimmed', fusionOwned.species.has(' bloom ') && !fusionOwned.species.has('bloom'));

    const junkOwned = C.ownershipFromSave(junk);
    add('junk sprite entries are ignored',
      junkOwned.species.size === 1 && junkOwned.forms.size === 0 && junkOwned.combos.size === 0);
    add('a form without an element is not owned', !junkOwned.forms.has('Lava Puffle'));

    add('non-array, null and junk saves yield empty ownership',
      C.ownershipFromSave(malformed).species.size === 0
      && C.ownershipFromSave(null).species.size === 0
      && C.ownershipFromSave({ sprites: [null, {}, { element: {} }] }).species.size === 0);

    const before = JSON.stringify(partial);
    C.ownershipFromSave(partial);
    add('reading ownership does not mutate the save', JSON.stringify(partial) === before);

    /* ---- progress ---- */
    const meadow = C.progressFor('meadow-kin', partialOwned);
    add('progress counts owned members', meadow.owned === 3 && meadow.total === 5, JSON.stringify({ owned: meadow.owned, total: meadow.total }));
    add('progress reports an exact ratio', meadow.ratio === 0.6, String(meadow.ratio));
    add('partial progress is not complete', meadow.complete === false);
    add('progress rejects unknown seeds', C.progressFor('nope', partialOwned) === null);
    add('a full habitat seed completes', C.progressFor('meadow-kin', fullOwned).complete === true);

    const line = C.progressFor('fire-and-earth', fusionOwned);
    add('form membership drives a bloodline seed', line.owned === 1 && line.total === 6, JSON.stringify({ owned: line.owned, total: line.total }));
    add('combo membership drives a signature seed', C.progressFor('signature-classic', fusionOwned).owned === 1);
    add('a celestial form counts only for its own seed', C.progressFor('celestial-triads', fusionOwned).owned === 1);
    add('secret forms are not credited from unrelated sprites', C.progressFor('secret-fusions', fusionOwned).owned === 0);

    const secretProgress = C.progressFor('secret-fusions', C.ownershipFromSave(secret));
    add('Secret Fusions can own all five forms', secretProgress.owned === 5 && secretProgress.owned === secretProgress.total);
    add('Secret Fusions never reports completion',
      secretProgress.completable === false && secretProgress.complete === false && secretProgress.ratio === null,
      JSON.stringify({ complete: secretProgress.complete, ratio: secretProgress.ratio }));

    /* ---- deterministic nearest three ---- */
    const emptyRank = C.analyze(empty).nearest;
    add('empty save still ranks three seeds', emptyRank.length === 3, ids(emptyRank));
    add('empty ranking starts with the smallest unfinished seed',
      ids(emptyRank) === 'signature-franchise,aurora-ridge-wanderers,cavern-gleam', ids(emptyRank));

    const nearRank = C.analyze(near).nearest;
    add('nearest ranks fewest-missing first', ids(nearRank) === 'tidepool-shallows,meadow-kin,moonlit-haunt', ids(nearRank));
    add('equal-missing ties break by seed id', nearRank[1].id === 'meadow-kin' && nearRank[2].id === 'moonlit-haunt', ids(nearRank));

    const fullRank = C.analyze(full).nearest;
    add('completed seeds are not ranked', fullRank.every((progress) => progress.id !== 'meadow-kin'));
    const reversed = Object.assign({}, near, { sprites: near.sprites.slice().reverse() });
    add('sprite order does not change the ranking', ids(C.analyze(reversed).nearest) === ids(nearRank));

    /* ---- totals and the luck tier ---- */
    const secretReport = C.analyze(secret);
    add('Secret Fusions is outside completion totals',
      secretReport.totals.seeds === 18 && secretReport.totals.members === 96
      && secretReport.totals.owned === 0 && secretReport.totals.complete === 0,
      JSON.stringify(secretReport.totals));
    add('Secret Fusions is outside the nearest ranking',
      secretReport.nearest.every((progress) => progress.id !== 'secret-fusions'), ids(secretReport.nearest));

    const everything = { v: 2, sprites: [], theme: {} };
    C.SEEDS.forEach((seed) => {
      seed.members.forEach((member) => {
        if (member.kind === 'species') everything.sprites.push({ element: member.key, stage: 'baby' });
        else if (member.kind === 'form') everything.sprites.push({ element: 'bloom', hybrid: member.key, stage: 'baby' });
        else everything.sprites.push({ element: 'ember', special: member.key, stage: 'baby' });
      });
    });
    const completeReport = C.analyze(everything);
    add('a fully collected hollow completes every tracked seed', completeReport.totals.complete === 18, String(completeReport.totals.complete));
    const fullyOwnedSecret = completeReport.all.find((progress) => progress.id === 'secret-fusions');
    add('a fully owned luck tier is still not complete',
      fullyOwnedSecret.owned === 5 && fullyOwnedSecret.complete === false && fullyOwnedSecret.ratio === null);
    add('a fully collected hollow ranks nothing', completeReport.nearest.length === 0, ids(completeReport.nearest));
    add('analyze reports tracked member totals',
      C.analyze(partial).totals.members === 96 && C.analyze(partial).totals.owned === 3);
    add('analyze never throws on junk saves', (() => {
      const weird = C.analyze({ sprites: [null, {}, { element: {} }] });
      return weird.totals.owned === 0 && weird.nearest.length === 3;
    })());
  } catch (err) {
    add('constellation test ran to completion', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.length > 0 && checks.every((check) => check.ok), checks };
}
