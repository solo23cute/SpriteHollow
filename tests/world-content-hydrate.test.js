/* Hydration checks for the world-content slice. This page boots the real game
   with a save that already contains a worldContent object and then exercises
   the same hydrateSave boundary an imported or old save uses. */

async function runWorldContentHydrateTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });

  try {
    add('the game boots with a world-content save',
      typeof state !== 'undefined' && state.worldContent && Array.isArray(state.worldContent.discovered));

    const discovered = state.worldContent.discovered.slice();
    add('hydrated world content keeps only valid discovered IDs',
      discovered.length === 2
      && discovered.includes('world:weapon:650')
      && discovered.includes('world:region:dream')
      && !discovered.includes('junk')
      && !discovered.includes('world:region:650'),
      discovered.join(','));

    add('hydrated world content stores IDs, not records',
      discovered.every((id) => typeof id === 'string')
      && !Object.prototype.hasOwnProperty.call(state.worldContent, 'profile')
      && !Object.prototype.hasOwnProperty.call(state.worldContent, 'lore'),
      JSON.stringify(state.worldContent));

    const bare = hydrateSave({ v: 2, started: true, sprites: [] });
    add('a save with no world content hydrates to an empty slice',
      bare.worldContent && bare.worldContent.v === WORLD_CONTENT_VERSION
      && bare.worldContent.discovered.length === 0,
      JSON.stringify(bare.worldContent));

    const malformed = hydrateSave({
      v: 2,
      started: true,
      sprites: [],
      worldContent: { discovered: 'not-an-array' },
    });
    add('a malformed world-content slice hydrates empty',
      malformed.worldContent && malformed.worldContent.discovered.length === 0,
      JSON.stringify(malformed.worldContent));

    add('fresh state carries an empty world-content slice',
      freshState().worldContent && freshState().worldContent.v === WORLD_CONTENT_VERSION
      && freshState().worldContent.discovered.length === 0);

    const stored = JSON.parse(saveStorageString(state));
    add('saving keeps the discovered IDs',
      stored.worldContent && stored.worldContent.discovered.length === 2
      && stored.worldContent.discovered.includes('world:weapon:650'),
      JSON.stringify(stored.worldContent));

    add('the world-content slice has no record copy in the save',
      !Object.prototype.hasOwnProperty.call(stored.worldContent, 'records')
      && !Object.prototype.hasOwnProperty.call(stored.worldContent, 'profile'),
      Object.keys(stored.worldContent || {}).join(','));
  } catch (err) {
    add('world-content hydrate test crashed', false, err && err.stack ? err.stack : err);
  }

  return { pass: checks.every((check) => check.ok), checks };
}
