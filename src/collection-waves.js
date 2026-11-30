/* Collection wave registry. Every wave registers itself here, and the Tour, Wiki,
   and Codex read the registry live so new sprites appear the moment they load. */

const COLLECTION_WAVES = [];

/* A wave may name one species family instead of copying its label and roster
   size. The label and count are then read from the family record on every
   access, so the two can never hold different numbers: rename a family or add
   a species and its wave follows. A wave that omits `family` is unchanged and
   keeps its own label and count.

   A wave that names a family must not also declare either value, so the binds
   below leave a hand-written `label` or `count` alone instead of overwriting
   it: the roster guard can then see the copy and fail, rather than a second
   source of truth being silently replaced. */
function collectionWaveBindFamily(entry) {
  if (!entry || !entry.family) return entry;
  if (!('label' in entry)) {
    Object.defineProperty(entry, 'label', {
      enumerable: true,
      get() {
        const family = collectionWaveFamily(entry);
        return family ? family.label : entry.key;
      },
    });
  }
  if (typeof entry.count !== 'function') {
    Object.defineProperty(entry, 'count', {
      enumerable: true,
      value() {
        return collectionWaveSpeciesCount(collectionWaveFamily(entry));
      },
    });
  }
  return entry;
}

/* A wave counts species, not finishes: a gold, Fortune or Cursed shell copies a
   sprite and never stands in for it, so a family that lists the shells of its
   members still counts only the members. */
function collectionWaveSpeciesCount(family) {
  if (!family || !Array.isArray(family.species)) return 0;
  const elements = typeof ELEMENTS === 'object' && ELEMENTS ? ELEMENTS : {};
  return family.species.filter((key) => !(elements[key] && elements[key].variantOf)).length;
}

function registerCollectionWave(entry) {
  if (!entry || !entry.key) return;
  collectionWaveBindFamily(entry);
  const existing = COLLECTION_WAVES.findIndex((wave) => wave.key === entry.key);
  if (existing >= 0) COLLECTION_WAVES[existing] = entry;
  else COLLECTION_WAVES.push(entry);
}

registerCollectionWave({ key: 'ahs', label: 'American Horror Story', icon: '🎬', group: 'TV & film', note: 'Every season, from the Murder House to Provincetown.', count: () => (typeof AHS_KEYS !== 'undefined' ? AHS_KEYS.length : 0) });
registerCollectionWave({ key: 'memes', label: 'Internet memes', icon: '🌐', group: 'Internet', note: 'Forty-five legends with genes, Titans, and Meme Core homes.', count: () => (typeof MEME_KEYS !== 'undefined' ? MEME_KEYS.length : 0) });
registerCollectionWave({ key: 'themeshowcase', label: 'Games, TV & pets', icon: '🕹️', group: 'Crossover', note: 'Video-game icons, TV families, meme friends, and virtual pets with genes and Titan names.', count: () => (typeof SHOWCASE_THEME_KEYS !== 'undefined' ? SHOWCASE_THEME_KEYS.length : 0) });
registerCollectionWave({ key: 'retrowave', label: 'Retro, emotes & legendary pets', icon: '👾', group: 'Crossover', note: 'Arcade-era icons, Fortnite emotes, cartoon and anime archetypes, and six legendary pets.', count: () => (typeof RETRO_THEME_KEYS !== 'undefined' ? RETRO_THEME_KEYS.length : 0) });
registerCollectionWave({ key: 'event', label: 'Special event sprites', icon: '☄️', group: 'Events', note: 'Weekend-only visitors that arrive with an event egg.', count: () => (typeof EVENT_KEYS !== 'undefined' ? EVENT_KEYS.length : 0) });
registerCollectionWave({ key: 'admin', label: 'Admin sprites', icon: '🛠️', group: 'Events', note: 'The weekend Admin Event team, complete with root access.', count: () => (typeof ADMIN_KEYS !== 'undefined' ? ADMIN_KEYS.length : 0) });
registerCollectionWave({ key: 'seasonal', label: 'Seasonal gift sprites', icon: '🍂', group: 'Events', note: 'Holiday-only eggs from the seasonal gift pool.', count: () => (typeof SEASONAL_KEYS !== 'undefined' ? SEASONAL_KEYS.length : 0) });
registerCollectionWave({ key: 'heroes', label: 'Heroes & villains', icon: '🦸', group: 'Comics', note: 'Marvel, DC, and beyond, with publisher and role filters.', count: () => (typeof HERO_SPECIES !== 'undefined' ? HERO_SPECIES.length : 0) });
registerCollectionWave({ key: 'disney', label: 'Disney', icon: '🏰', group: 'Animation', note: 'Classics, princesses, Pixar, villains, and modern favorites.', count: () => (typeof DISNEY_TOTAL === 'number' ? DISNEY_TOTAL : 0) });
registerCollectionWave({ key: 'fairies', label: 'Pixie Hollow fairies', icon: '🧚', group: 'Animation', note: 'Every Tinker Bell film fairy, season minister, and fairy friend from other cartoons.', count: () => (typeof FAIRY_KEYS !== 'undefined' ? FAIRY_KEYS.length : 0) });
registerCollectionWave({ key: 'neverland', label: 'Neverland & Peter Pan', icon: '🏴‍☠️', group: 'Animation', note: 'Peter, Wendy, the Lost Boys, pirates, mermaids, and the crocodile.', count: () => (typeof NEVERLAND_KEYS !== 'undefined' ? NEVERLAND_KEYS.length : 0) });
registerCollectionWave({ key: 'adultswim', label: 'Adult Swim', icon: '📡', group: 'TV & film', note: 'Late-night cartoons, from Rick and Morty to Smiling Friends.', count: () => (typeof ADULTSWIM_KEYS !== 'undefined' ? ADULTSWIM_KEYS.length : 0) });
registerCollectionWave({ key: 'babylooney', label: 'Baby Looney Tunes', icon: '🍼', group: 'Animation', note: 'The nursery years: Bugs, Daffy, Tweety, Lola, Taz, and friends.', count: () => (typeof BABY_LOONEY_KEYS !== 'undefined' ? BABY_LOONEY_KEYS.length : 0) });
registerCollectionWave({ key: 'carebears', label: 'Care Bears & Cousins', icon: '🌈', group: 'Animation', note: 'Classic bears, Cousins, and extended family.', count: () => (typeof CARE_BEAR_TOTAL === 'number' ? CARE_BEAR_TOTAL : 0) });
registerCollectionWave({ key: 'netflix', label: 'Netflix Anime & Toons', icon: '📺', group: 'Animation', note: 'Twenty shows with three characters each.', count: () => (typeof NETFLIX_TOTAL === 'number' ? NETFLIX_TOTAL : 0) });
registerCollectionWave({ key: 'fortnite', label: 'Fortnite Legacy', icon: '🪂', group: 'Games', note: 'Headliners from every chapter and season.', count: () => (typeof FORTNITE_LEGACY_TOTAL === 'number' ? FORTNITE_LEGACY_TOTAL : 0) });
registerCollectionWave({ key: 'gta', label: 'Grand Theft Auto', icon: '🚗', group: 'Games', note: 'Every district, from Liberty City to Los Santos, with its own biome home.', count: () => (typeof GTA_TOTAL === 'number' ? GTA_TOTAL : 0) });
registerCollectionWave({ key: 'gamegenres', label: 'Video Game Genres', icon: '🎮', group: 'Games', note: '14 game genre sprites: Arcade, RPG, Shooter, Brawler, Racer, Jumper, Puzzle, Strategy, Sim, Voxel, Rhythm, Cards, Horror, and Sports.', count: () => (typeof GAME_SPRITE_SPECIES !== 'undefined' ? Object.keys(GAME_SPRITE_SPECIES).length : 0) });
registerCollectionWave({ key: 'petclassics', label: 'Virtual Pet Legends', icon: '🐾', group: 'Games', note: 'Talking Tom, Pou, Om Nom, Tamagotchi, OviPets Dragon, Talking Ginger, Subway Surfer, and My Boo.', count: () => (typeof PET_CLASSICS_SPECIES !== 'undefined' ? Object.keys(PET_CLASSICS_SPECIES).length : 0) });
registerCollectionWave({ key: 'mobileclassics', label: 'Mobile Game Classics', icon: '📱', group: 'Games', note: 'Temple Run 1&2, 8 Ball Pool, Mario Run, Jumanji, Tom Candy Run, Merge Dragons, Dragon City, Monster Legends, Snake.io, UNO, Angry Birds 2, PvZ, Fruit Ninja 2, Angry Gran.', count: () => (typeof MOBILE_CLASSICS_SPECIES !== 'undefined' ? Object.keys(MOBILE_CLASSICS_SPECIES).length : 0) });
registerCollectionWave({ key: 'simmusic', label: 'Sim & Rhythm Legends', icon: '🎶', group: 'Games', note: 'Family Life Sim 3D, Magic Tiles 1-3 Piano Maestro, Rolling Ball Balancer, and Tap Tiles Speedster.', count: () => (typeof SIM_MUSIC_SPECIES !== 'undefined' ? Object.keys(SIM_MUSIC_SPECIES).length : 0) });
registerCollectionWave({ key: 'wwe', label: 'WWE locker room', icon: '🤼', group: 'Sports', note: 'Golden, Attitude, Ruthless Aggression, PG, Women’s, Tag, and NXT eras.', count: () => (typeof WWE_TOTAL === 'number' ? WWE_TOTAL : 0) });
registerCollectionWave({ key: 'catalog', label: 'Cross-media catalog', icon: '🗂️', group: 'Animation', note: 'PBS Kids, Nickelodeon, Discovery, comics, and game genres.', count: () => (typeof CATALOG_TOTAL === 'number' ? CATALOG_TOTAL : 0) });
registerCollectionWave({ key: 'legends', label: 'Crossover legends', icon: '🌟', group: 'Crossover', note: 'FNAF, Mario, Zelda, horror, and video-game icons.', count: () => (typeof LEGEND_TOTAL === 'number' ? LEGEND_TOTAL : 0) });
registerCollectionWave({ key: 'vault', label: 'Secret Vault', icon: '🔐', group: 'Secrets', note: 'Not sold in the Nest; opened by milestones and codes.', count: () => (typeof SECRET_SPECIES !== 'undefined' ? SECRET_SPECIES.length : 0) });

/* A wave that ships one species family names it, so the count and any source
   note come from the family record instead of a second hand-kept copy. */
function collectionWaveFamily(wave) {
  if (!wave || !wave.family) return null;
  if (typeof SPECIES_FAMILY_BY_ID !== 'undefined' && SPECIES_FAMILY_BY_ID.get) {
    return SPECIES_FAMILY_BY_ID.get(wave.family) || null;
  }
  if (typeof SPECIES_FAMILY_GROUPS === 'undefined') return null;
  return SPECIES_FAMILY_GROUPS.find((family) => family.id === wave.family) || null;
}

function collectionWaveSource(wave) {
  const family = collectionWaveFamily(wave);
  return family && family.source ? String(family.source) : '';
}

/* The link runs both ways. A family card asks which waves name its record, and
   a wave row names the family it reads its label and roster from, so a roster
   like Steal a Sprite reads as one mode on either screen. */
function collectionWavesForFamily(familyId) {
  if (!familyId) return [];
  return COLLECTION_WAVES.filter((wave) => wave.family === familyId);
}

/* What a wave looks like from the save rather than from the registry: which of
   its species are in the Hollow, which are still missing, and whether the
   lineup is finished. Ownership is deduped to species, so a gold or Fortune
   shell of a breed never fakes progress toward it. Pass an iterable to read a
   save other than the live one (a preview, a test), omit it to read state. */
function collectionWaveOwned(waveKey, elements = null) {
  const { family } = collectionWaveRoster(waveKey);
  const members = family && Array.isArray(family.species) ? family.species : [];
  const species = members.filter((key) => !(typeof ELEMENTS === 'object' && ELEMENTS && ELEMENTS[key] && ELEMENTS[key].variantOf));
  let owned = elements;
  if (!(owned instanceof Set)) {
    owned = new Set(Array.isArray(owned)
      ? owned.filter(Boolean)
      : (typeof state !== 'undefined' && Array.isArray(state.sprites)
        ? state.sprites.filter(Boolean).map((sprite) => sprite.element).filter(Boolean) : []));
  }
  const ownedKeys = species.filter((key) => owned.has(key));
  const missing = species.filter((key) => !owned.has(key));
  return {
    total: species.length,
    owned: ownedKeys.length,
    ownedKeys,
    missing,
    complete: species.length > 0 && missing.length === 0,
  };
}

/* A species sheet in the Codex shows the same wave chip the family card does,
   so a species found in the archive is one tap from its lineup instead of only
   naming the mode it belongs to. */
function collectionWaveSpeciesChipsHTML(speciesKey) {
  if (!speciesKey || typeof speciesFamiliesFor !== 'function') return '';
  return [...new Set((speciesFamiliesFor(speciesKey) || []).map((family) => family.id))]
    .map((id) => collectionWaveFamilyChipsHTML(id)).filter(Boolean).join(' ');
}

/* The breed card states its membership first, then the link: "Part of the
   Steal a Sprite wave · 9" opens that wave's roster, which opens the family
   card back, so the two never read as unrelated lists. */
function collectionWaveFamilyChipsHTML(familyId) {
  return collectionWavesForFamily(familyId).map((wave) => {
    /* The chip states the roster size and the save's progress: "4/9 collected"
       is what makes a wave a target, and ✓ closes it without opening a sheet. */
    const progress = typeof collectionWaveOwned === 'function' ? collectionWaveOwned(wave.key) : null;
    const collected = progress ? ` · ${progress.owned}/${progress.total} collected` : '';
    const done = progress && progress.complete ? ' ✓' : '';
    return `<button type="button" class="chip" data-family-wave="${esc(wave.key)}" title="${esc(wave.note)}${esc(collected)}" aria-label="Part of the ${esc(wave.label)} wave, ${wave.count()} species${progress ? `, ${progress.owned} collected` : ''}. Open the roster">${wave.icon} Part of the ${esc(wave.label)} wave · ${wave.count()}${done}</button>`;
  }).join(' ');
}

/* Waves that ship as element entries rather than breed rows (a type-egg wave)
   still have to render a lineup: the element record carries the name, tier,
   dish and shelf price a row shows, so the roster reads from it when no breed
   row exists. */
function collectionWaveElementRow(key) {
  const elements = typeof ELEMENTS === 'object' && ELEMENTS ? ELEMENTS : null;
  const meta = elements ? elements[key] : null;
  if (!meta) return null;
  const icon = Array.from(String(meta.trait || '').trim())[0] || '🥚';
  const tier = meta.eggRarity || 'common';
  const ladder = typeof RARITY_LADDER !== 'undefined' && Array.isArray(RARITY_LADDER) ? RARITY_LADDER : [];
  const stars = ladder.length ? Math.max(1, Math.min(8, ladder.indexOf(tier) + 1)) : 3;
  return {
    key,
    name: meta.name || key,
    icon,
    stars,
    rarity: tier,
    rarityLabel: tier,
    price: (typeof TYPE_EGG_PRICE === 'object' && TYPE_EGG_PRICE ? TYPE_EGG_PRICE[key] : 0) || 0,
    likes: meta.likes || '',
  };
}

/* The roster behind a wave, resolved from the family it names: the nine Steal a
   Sprite breeds read as one mode's lineup on their own sheet. */
function collectionWaveRoster(waveKey) {
  const wave = COLLECTION_WAVES.find((entry) => entry.key === waveKey) || null;
  const family = wave ? collectionWaveFamily(wave) : null;
  const native = typeof SPRITE_PUFFLE_FAMILY !== 'undefined' ? SPRITE_PUFFLE_FAMILY : [];
  /* The roster and the count read the same members: a finish or Fortune shell
     is a copy of a species, so it never adds a second row. */
  const elements = typeof ELEMENTS === 'object' && ELEMENTS ? ELEMENTS : null;
  const counted = family && Array.isArray(family.species)
    ? family.species.filter((key) => !(elements && elements[key] && elements[key].variantOf))
    : [];
  const rows = counted.map((key) => native.find((row) => row.key === key) || collectionWaveElementRow(key)).filter(Boolean);
  const missingRows = counted.filter((key) => !rows.some((row) => row.key === key));
  return { wave, family, rows, missingRows };
}

/* Every row is a species, so a row opens that species' sheet: the roster, the
   family card and the breed sheet are one lineup reached three ways. */
function collectionWaveRosterHTML(waveKey) {
  const { wave, rows } = collectionWaveRoster(waveKey);
  if (!wave) return '';
  if (!rows.length) return `<p class="tiny muted">${esc(wave.note)}</p>`;
  const progress = typeof collectionWaveOwned === 'function' ? collectionWaveOwned(waveKey) : null;
  const ownedKeys = new Set(progress ? progress.ownedKeys : []);
  return `<div>${rows.map((row) => {
    const held = ownedKeys.has(row.key);
    return `<button type="button" class="wiki-habitat-row wave-roster-row" data-wave-species="${esc(row.key)}"${held ? ' data-wave-owned' : ''} aria-label="${held ? 'Collected' : 'Not yet hatched'}: open ${esc(row.name)}">
      <span class="wh-emoji">${row.icon}</span>
      <span class="wh-copy"><b>${esc(row.name)}</b><span>${'★'.repeat(Math.min(8, row.stars))} · ${esc(row.rarityLabel || row.rarity)} · 🪙 ${Number(row.price).toLocaleString()} · ${esc(row.likes)} · ${held ? '✅ collected' : 'not yet hatched'}</span></span>
    </button>`;
  }).join('')}</div>`;
}

function collectionWaveRosterSheetHTML(waveKey) {
  const { wave, family, rows, missingRows } = collectionWaveRoster(waveKey);
  if (!wave) return '';
  const progress = typeof collectionWaveOwned === 'function' ? collectionWaveOwned(waveKey) : null;
  const progressLine = progress
    ? `<p class="tiny" data-wave-progress style="line-height:1.5;margin:6px 0"><b>${progress.owned} of ${progress.total} collected</b>${progress.complete ? ' · ✓ complete' : ` · ${progress.missing.length} to find`}</p>`
    : '';
  const gapLine = missingRows && missingRows.length
    ? `<p class="tiny" data-wave-gap style="line-height:1.5;margin:6px 0">⚠️ ${missingRows.length} counted species have no breed row yet: ${missingRows.map((key) => esc(key)).join(' · ')}</p>`
    : '';
  const sameFamily = family
    ? `<p class="tiny muted" data-wave-family-note style="line-height:1.5;margin:6px 0 7px">This roster is the ${esc(family.label)} family card: the same ${rows.length} species a breed's card names.</p>
      <button type="button" class="chip" data-wave-family-open aria-label="Open the ${esc(family.label)} family card">Open the ${esc(family.label)} family ›</button>`
    : '';
  return `<p class="tiny muted" style="line-height:1.5">${esc(wave.note)}</p>${progressLine}${gapLine}${sameFamily}${collectionWaveRosterHTML(waveKey)}`;
}

/* The link back. An owned sprite of the family opens the real family card; with
   none owned, the family's first breed sheet carries the same card and note. */
function openCollectionWaveFamily(waveKey) {
  const { family } = collectionWaveRoster(waveKey);
  if (!family) return false;
  if (typeof state !== 'undefined' && Array.isArray(state.sprites) && typeof openSpriteDetail === 'function') {
    const owned = state.sprites.find((sprite) => sprite && family.species.includes(sprite.element));
    if (owned) { openSpriteDetail(owned.id); return true; }
  }
  if (typeof openTypeDetail === 'function' && family.species.length) {
    openTypeDetail(family.species[0]);
    return true;
  }
  if (typeof toast === 'function') toast(`The ${family.label} family card opens from any breed of it.`, '🧬');
  return false;
}

function openCollectionWaveRoster(waveKey) {
  const { wave, family, rows } = collectionWaveRoster(waveKey);
  if (!wave || typeof openSheet !== 'function') return;
  /* Close what is open before opening the target: opening a sheet over a stale
     copy of the same sprite leaves an unreachable one underneath. */
  const closeRoster = (fn) => { typeof closeAllOverlays === 'function' && closeAllOverlays(); fn(); };
  openSheet({
    title: `${wave.icon} ${esc(wave.label)}`,
    sub: `${rows.length} species${family ? ' · one family' : ''}${typeof collectionWaveOwned === 'function' ? ` · ${collectionWaveOwned(waveKey).owned} collected` : ''}`,
    body: collectionWaveRosterSheetHTML(waveKey),
    onMount: (overlay) => {
      overlay.querySelectorAll('[data-wave-species]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (typeof openTypeDetail !== 'function') return;
          closeRoster(() => openTypeDetail(btn.dataset.waveSpecies));
        });
      });
      overlay.querySelectorAll('[data-wave-family-open]').forEach((btn) => {
        btn.addEventListener('click', () => closeRoster(() => openCollectionWaveFamily(waveKey)));
      });
    },
  });
}

/* The Steal a Sprite roster is its own wave and its own species family, so the
   nine island puffles read as one mode's lineup instead of borrowing the
   Meadow, Water, Arcade and Aurora families they visit. The mode publishes no
   rarities or abilities, so the family record says which parts are ours. */
const STEAL_A_SPRITE_WAVE = {
  key: 'steal-a-sprite', icon: '👾', group: 'Games', family: 'steal-a-sprite',
  note: 'Puggie, Llamito, Jelly, Chicko, Burnie, Bell, Kitsu, Toily and Token: the nine Sprite Puffles from the island, each with its own tier, dish, toy and game.',
};
registerCollectionWave(STEAL_A_SPRITE_WAVE);

/* The Treasure Hunters season is its own wave bound to its own family, so the
   label and the count are read from the family record and cannot disagree with
   the roster the two secret keepers count. */
const TREASURE_HUNTERS_WAVE = {
  key: 'treasure-hunters', icon: '🗺️', group: 'Games', family: 'treasure-hunters',
  note: "The seventeen Sprite Puffles of the Treasure Hunters season, from Halfpeel'd to Burnie, each with its own tier, dish, toy and game.",
};
registerCollectionWave(TREASURE_HUNTERS_WAVE);

/* The marshmallow and classic Club Penguin families each get their own wave,
   so a new lineup reads as one collection instead of borrowing the Sugar,
   Crystal or Grove families its members visit. */
registerCollectionWave({
  key: 'honey-marshmallow', icon: '🍯', group: 'Animation', family: 'honey-marshmallow',
  note: 'Honey Marshmallow Puffles: warm honey fluff, wax cellars, and a mallow that never cools.',
});
registerCollectionWave({
  key: 'squishy-marshmallow', icon: '🫧', group: 'Animation', family: 'squishy-marshmallow',
  note: 'Squishy Marshmallow Puffles: clouds told they are puffles, from Squishy to Wobble.',
});
registerCollectionWave({
  key: 'honey-ice-cube', icon: '🧊', group: 'Animation', family: 'honey-ice-cube',
  note: 'Honey Ice Cube Marshmallow Puffles: frozen nectar, amber glass, and one very old frozen hive.',
});
registerCollectionWave({
  key: 'cp-classics', icon: '🐧', group: 'Games', family: 'cp-classics',
  note: 'The original Club Penguin puffles: red, blue, pink, black, green and purple, each in its own den.',
});

function collectionWaves() {
  return COLLECTION_WAVES.filter((wave) => wave.count() > 0);
}

function collectionWaveTotal(label) {
  return collectionWaves().reduce((sum, wave) => sum + wave.count(), 0);
}

function collectionWaveRowsHTML() {
  return collectionWaves().map((wave) => {
    const source = collectionWaveSource(wave);
    const family = collectionWaveFamily(wave);
    return `<div class="wiki-habitat-row">
      <span class="wh-emoji">${wave.icon}</span>
      <span class="wh-copy"><b>${esc(wave.label)} · ${wave.count()}</b><span>${esc(wave.note)}</span>${family ? `<span data-wave-family="${esc(family.id)}">= the ${esc(family.label)} family · ${wave.count()} species</span><button type="button" class="wh-link" data-wave-family-open data-wave-family-wave="${esc(wave.key)}" aria-label="Open the ${esc(family.label)} family card">Open the family ›</button>` : ''}${source ? `<span data-wave-source>⚑ ${esc(source)}</span>` : ''}</span>
    </div>`;
  }).join('');
}

function collectionWaveChipsHTML() {
  return collectionWaves().map((wave) => {
    const source = collectionWaveSource(wave);
    const family = collectionWaveFamily(wave);
    const badge = source ? ' · ⚑ our tiers' : '';
    const familyName = family ? ` · ${esc(family.label)} family` : '';
    return `<button type="button" class="chip" data-wave-key="${esc(wave.key)}"${source ? ` title="${esc(source)}"` : ''}${family ? ` data-wave-family="${esc(family.id)}"` : ''} aria-label="Open the ${esc(wave.label)} roster">${wave.icon} ${esc(wave.label)} · ${wave.count()}${familyName}${badge}</button>`;
  }).join('');
}
