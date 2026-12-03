/* Spritepedia: a searchable wiki for every species and every Hollow system. */

/* Every rarity cue, read straight from the engine that plays it, so the wiki
   cannot drift from the audio. */
/* Every rarity cue, read straight from the engine that plays it, so the wiki
   cannot drift from the audio. Each card can audition its tier in place. */
function wikiCueCards() {
  if (typeof SUMMON_CUE_SPECS === 'undefined') return '';
  return Object.keys(SUMMON_CUE_SPECS).map((key) => {
    const spec = SUMMON_CUE_SPECS[key];
    const tier = typeof TYPE_EGG_RARITIES !== 'undefined' && TYPE_EGG_RARITIES[key] ? TYPE_EGG_RARITIES[key] : null;
    const layers = spec.layers.map(([type, at, raw]) => {
      const opts = raw || {};
      const bits = [`starts ${Number(at).toFixed(2)}s`];
      if (Number.isFinite(opts.dur)) bits.push(`${Number(opts.dur).toFixed(2)}s long`);
      if (Number.isFinite(opts.freq)) bits.push(`${opts.freq} Hz`);
      if (Number.isFinite(opts.count)) bits.push(`${opts.count} pings`);
      if (Number.isFinite(opts.vol)) bits.push(`vol ${Math.round(opts.vol * 1000) / 10}%`);
      return `<li><b>${type}</b> \u00b7 ${bits.join(' \u00b7 ')}</li>`;
    }).join('');
    return `<div class="wiki-cue-card" data-cue-tier="${key}" style="--rarity:${tier && tier.color ? tier.color : '#c9cdd2'}">
      <div class="wc-head">
        <span class="wc-icon">${tier && tier.icon ? tier.icon : '\u{1F3B5}'}</span>
        <span class="wc-copy"><b>${esc(tier && tier.name ? tier.name : key)}</b><small>${spec.length}s \u00b7 ${spec.layers.length} layers \u00b7 ${esc(spec.theme)}</small></span>
        <button class="wc-play" type="button" data-wiki-cue="${key}">\u25b6 Play</button>
      </div>
      <details><summary>Layers \u00b7 ${spec.layers.length}</summary><ul class="wiki-list">${layers}</ul></details>
    </div>`;
  }).join('');
}

function wikiHabitats(key) {
  return SCENE_KEYS.filter((sceneKey) => !SCENES[sceneKey].custom && (SCENES[sceneKey].species || []).includes(key));
}

function wikiHabitatRows(key) {
  return wikiHabitats(key).map((sceneKey) => {
    const scene = SCENES[sceneKey];
    return `<div class="wiki-habitat-row">
      <span class="wh-emoji">${scene.emoji}</span>
      <span class="wh-copy"><b>${scene.name}</b><span>${scene.habitat} · +${Math.round((scene.bonus || 0.4) * 100)}% XP</span></span>
    </div>`;
  }).join('');
}

function wikiHabitatTable() {
  return SCENE_KEYS.filter((sceneKey) => !SCENES[sceneKey].custom).map((sceneKey) => {
    const scene = SCENES[sceneKey];
    return `<div class="wiki-habitat-row">
      <span class="wh-emoji">${scene.emoji}</span>
      <span class="wh-copy"><b>${scene.name}</b><span>${scene.habitat} · +${Math.round((scene.bonus || 0.4) * 100)}% XP · ${scene.species.length} species</span></span>
    </div>`;
  }).join('');
}

function wikiFinishList() {
  return FINISH_KEYS.map((key) => {
    const finish = FINISHES[key];
    return `<span class="chip">${finish.icon} ${finish.name}</span>`;
  }).join('');
}

function worldKitchenBody() {
  return `<p class="wiki-lede">The market now carries <b>${WORLD_FOOD_KEYS.length} World Kitchen dishes</b> from eight regions. Each one is a normal market food: it stocks in the pantry, raises needs, builds a diet affinity, and adds a point to its regional cuisine for World Kitchen evolutions.</p>` +
    Object.entries(WORLD_FOOD_REGIONS).map(([region, meta]) => {
      const dishes = WORLD_FOOD_KEYS.filter((key) => WORLD_FOODS[key].region === region);
      return `<h3>${meta.icon} ${meta.name}</h3>
        <p>${meta.blurb}</p>
        <div class="wiki-hybrid-list">${dishes.map((key) => `<button class="wiki-link" data-world-food="${key}"><b>${WORLD_FOODS[key].emoji} ${WORLD_FOODS[key].name}</b><span>${WORLD_FOODS[key].desc}</span></button>`).join('')}</div>`;
    }).join('') +
    `<p>Every dish is available from the market at its listed price. Tap any card to see its full effects and diet affinity, then buy it from the Hollow feed sheet.</p>`;
}

function animeKitchenBody() {
  const animeFoods = ANIME_KITCHEN_KEYS;
  const trainerFoods = TRAINER_KITCHEN_KEYS;
  const animeSnacks = SNACK_KEYS.filter((key) => SNACKS[key].anime);
  const trainerSnacks = SNACK_KEYS.filter((key) => SNACKS[key].trainer);
  const dish = (key) => `<button class="wiki-link" data-world-food="${key}"><b>${FOODS[key].emoji} ${esc(FOODS[key].name)}</b><span>${esc(FOODS[key].desc)}</span></button>`;
  const snack = (key) => `<button class="wiki-link" data-world-food="${key}"><b>${SNACKS[key].emoji} ${esc(SNACKS[key].name)}</b><span>${esc(SNACKS[key].desc)}</span></button>`;
  return `<p class="wiki-lede">Two new kitchens stocked the pantry: <b>${animeFoods.length} anime dishes</b> and <b>${trainerFoods.length} Trainer foods</b>, plus <b>${animeSnacks.length + trainerSnacks.length} free snacks</b>.</p>
    <p>Every item is a normal food or snack. Dishes are sold in the market and build a diet affinity; snacks are free and can drop from check-ins and gifts. Use the <b>🍥 Anime</b> and <b>⚡ Trainer</b> chips in the Food &amp; snacks guide to browse each kitchen.</p>
    <h3>🍥 Anime kitchen</h3>
    <p>Noodles, rice bowls, festival treats, cafés, and impossible desserts.</p>
    <div class="wiki-hybrid-list">${animeFoods.map(dish).join('')}</div>
    <h3>🍥 Anime snacks</h3>
    <div class="wiki-hybrid-list">${animeSnacks.map((key) => snack(key)).join('')}</div>
    <h3>⚡ Trainer pantry</h3>
    <p>Puffs, poffins, regional sweets, restoring drinks, and the classic Trainer staples.</p>
    <div class="wiki-hybrid-list">${trainerFoods.map(dish).join('')}</div>
    <h3>⚡ Trainer snacks</h3>
    <p>Berries, beans, blocks, and a couple of sweet finds for the road.</p>
    <div class="wiki-hybrid-list">${trainerSnacks.map((key) => snack(key)).join('')}</div>`;
}

function heroWaveBody() {
  const notes = {
    marvel: 'Street-level defenders, Avengers, cosmic guardians, and the villains who keep crashing the team-up.',
    dc: 'The Gotham night shift, the League, and the stranger corners of the DC roster.',
    other: 'Invincible, Hellboy, Zorro, and the rest of the capes outside the big two.',
  };
  const byPublisher = { marvel: [], dc: [], other: [] };
  HERO_SPECIES.forEach((key) => byPublisher[ELEMENTS[key].heroPublisher].push(key));
  const classicMarvel = ['spiderman'].filter((key) => ELEMENTS[key] && ELEMENTS[key].heroPublisher === 'marvel');
  const link = (key) => {
    const el = ELEMENTS[key];
    return `<button class="wiki-link" data-wiki-type="${key}"><b>${esc(el.name)}</b><span>${HERO_ROLE_META[el.heroRole].label} · ${GENE_POWERS[key].icon} ${esc(GENE_POWERS[key].name)}</span></button>`;
  };
  return `<p class="wiki-lede">A <b>${HERO_SPECIES.length}-character hero wave</b> landed in the Hollow: <b>${HERO_BY_ROLE.hero.length} heroes</b>, <b>${HERO_BY_ROLE.villain.length} villains</b>, and <b>${HERO_BY_ROLE.anti.length} anti-heroes</b>. Every one is a full collectible with a gene, Titan, type egg, home habitat, named hybrid, and original procedural silhouette.</p>
    <p>They are sorted by publisher: <b>${byPublisher.marvel.length} Marvel</b>, <b>${byPublisher.dc.length} DC</b>, and <b>${byPublisher.other.length} Beyond Marvel &amp; DC</b>. Each publisher section keeps the hero, villain, and anti-hero roles together, so you can browse a universe end to end.</p>
    <p>The art is original vector work rather than imported character sprites. Names are used for identification in this offline fan project; each silhouette is built from the Hollow's own body plans, palettes, symbols, and masks.</p>
    ${['marvel', 'dc', 'other'].map((publisher) => `<h3>${HERO_PUBLISHER_META[publisher].icon} ${HERO_PUBLISHER_META[publisher].label} · ${byPublisher[publisher].length}</h3><p>${notes[publisher]}</p><div class="wiki-hybrid-list">${byPublisher[publisher].map(link).join('')}</div>`).join('')}
    ${classicMarvel.length ? `<h3>🕸️ Classic Marvel</h3><p>Spider-Man was already in the Hollow before this wave. He keeps his Web Swing gene, Titan, type egg, and habitat, and now sits in the same Marvel roster as Deadpool and Gwenpool.</p><div class="wiki-hybrid-list">${classicMarvel.map(link).join('')}</div>` : ''}
    <h3>How they play</h3>
    <p>Hero genes lean toward day games, gifts, and team-ready bond. Villains favor night payouts, hunger control, and dramatic game coins. Anti-heroes split the difference with masks, chains, flames, and sturdy needs. Every character has at least one thriving habitat and a signature hybrid with a classic element.</p>
    <p>Type search understands the publisher too: type <b>Marvel</b> or <b>DC</b> into the Wiki search to filter the roster, and open any species file to see its publisher and role in the infobox.</p>`;
}

function disneyWaveBody() {
  const link = (key) => {
    const el = ELEMENTS[key];
    const classic = el.disneyClassic ? ' · classic' : '';
    return `<button class="wiki-link" data-wiki-type="${key}"><b>${esc(el.name)}</b><span>${GENE_POWERS[key].icon} ${esc(GENE_POWERS[key].name)}${classic}</span></button>`;
  };
  return `<p class="wiki-lede">A <b>${DISNEY_TOTAL}-character Disney collection</b> now lives in the Hollow: <b>${DISNEY_SPECIES.length} new arrivals</b> plus classic Mickey, Simba, and Stitch. Each one has a gene, Titan, type egg, habitat, named hybrid, and original procedural silhouette.</p>
    <p>The collection is grouped by story family rather than publisher: Mickey and friends, storybook classics, princesses and heroes, wild adventures, Pixar pals, villains, and modern favorites. Art is original vector work built from the Hollow's own body plans, palettes, and symbols.</p>
    ${DISNEY_GROUP_ORDER.map((group) => {
      const meta = DISNEY_GROUPS[group];
      return `<h3>${meta.icon} ${esc(meta.label)} · ${DISNEY_BY_GROUP[group].length}</h3><p>${meta.note}</p><div class="wiki-hybrid-list">${DISNEY_BY_GROUP[group].map(link).join('')}</div>`;
    }).join('')}
    <h3>How they play</h3>
    <p>Disney genes lean into gifts, songs, day games, bond, and cozy needs. Villains favor night payouts, while the Pixar set is the most gift-happy group in the collection. Every character has at least one thriving habitat and a signature hybrid with a classic element.</p>`;
}

function careBearWaveBody() {
  const link = (key) => {
    const el = ELEMENTS[key];
    return `<button class="wiki-link" data-wiki-type="${key}"><b>${esc(el.name)}</b><span>${GENE_POWERS[key].icon} ${esc(GENE_POWERS[key].name)}${el.careBearCousin ? ' · Cousin' : ''}</span></button>`;
  };
  return `<p class="wiki-lede">A <b>${CARE_BEAR_TOTAL}-character Care Bears &amp; Cousins collection</b> now brings together <b>${CARE_BEAR_BY_GROUP.bears.length} classic Care Bears</b>, <b>${CARE_BEAR_BY_GROUP.cousins.length} Care Bear Cousins</b>, and <b>${CARE_BEAR_BY_GROUP.extended.length} extended-family favourites</b>. Each one is a full collectible with a Care gene, Titan, type egg, habitats, a named hybrid, and original procedural badge art.</p>
    <p>Their genes all add <b>game coins</b> and make <b>gifts arrive sooner</b>, with a little extra care for joy, bond, snacks, or rest. They are built to play as generously as they look.</p>
    ${CARE_BEAR_GROUP_ORDER.map((group) => {
      const meta = CARE_BEAR_GROUPS[group];
      return `<h3>${meta.icon} ${esc(meta.label)} · ${CARE_BEAR_BY_GROUP[group].length}</h3><p>${meta.note}</p><div class="wiki-hybrid-list">${CARE_BEAR_BY_GROUP[group].map(link).join('')}</div>`;
    }).join('')}
    <h3>Care Packages</h3>
    <p>When a Care Bear or Cousin is active, every completed <b>game, Arcade challenge, trail walk, or sport</b> fills a shared Care Package meter. Every <b>${CARE_PACKAGE_EVERY} activities</b> wraps bonus coins, XP, a pantry food, and a snack. The meter is saved with your Hollow and does not reset when you switch friends.</p>
    <p>Care Bears and Cousins live in the Nest as type eggs, can appear in the wild, and can breed with any classic type for their signature hybrids. Their art is original vector work built from the Hollow's own body plans, palettes, and badge symbols.</p>`;
}

function wweWaveBody() {
  const link = (key) => {
    const el = ELEMENTS[key];
    return `<button class="wiki-link" data-wiki-type="${key}"><b>${esc(el.name)}</b><span>${GENE_POWERS[key].icon} ${esc(GENE_POWERS[key].name)} · ${esc(el.wweNickname)}</span></button>`;
  };
  return `<p class="wiki-lede">A <b>${WWE_TOTAL}-superstar WWE collection</b> now fills a multi-era locker room, from the Golden and Attitude eras through Ruthless Aggression, the PG Era, Women’s Legends, Tag Teams, and NXT. Each one has a gene, Titan, type egg, habitats, a named hybrid, and original procedural ring gear.</p>
    <p>The collection is built around entrances, title belts, masks, and main-event swagger. No imported photos, renders, or WWE assets are used; every silhouette is drawn from the Hollow’s own body plans, palettes, and symbols.</p>
    ${WWE_GROUP_ORDER.map((group) => {
      const meta = WWE_GROUPS[group];
      return `<h3>${meta.icon} ${esc(meta.label)} · ${WWE_BY_GROUP[group].length}</h3><p>${esc(meta.note)}</p><div class="wiki-hybrid-list">${WWE_BY_GROUP[group].map(link).join('')}</div>`;
    }).join('')}
    <h3>Collection secrets</h3>
    <p>Collect <b>${SECRET_SPECIES_META.ringkeeper.collectionSecret.count} WWE species</b> to open the <b>Ring Keeper</b> secret. Collect <b>${SECRET_SPECIES_META.grandslam.collectionSecret.count}</b> to earn the exotic <b>Grand Slam</b>, a champion who carries every belt at once. Progress is counted from distinct hatched WWE species in your Hollow.</p>
    <h3>How they play</h3>
    <p>Legends lean into big game-coin payouts and fast gifts. Current superstars favor night games and XP. The women’s division stacks XP and gift speed, with a little extra bond for the whole locker room. Every superstar has at least one thriving habitat and a signature hybrid in the breeding codex.</p>`;
}

function ponyWaveBody() {
  const link = (key) => {
    const el = ELEMENTS[key];
    return `<button class="wiki-link" data-wiki-type="${key}"><b>${esc(el.name)}</b><span>${GENE_POWERS[key].icon} ${esc(GENE_POWERS[key].name)} · ${esc(el.ponyType)}</span></button>`;
  };
  return `<p class="wiki-lede">A <b>${PONY_TOTAL}-pony My Little Pony collection</b> now spans the Mane Six, Cutie Mark Crusaders, royal alicorns and leaders, Ponyville friends, <b>50 background favourites</b>, sweethearts, and ponyvillains. Every pony has a gene, Titan, type egg, habitats, a cutie mark, a named hybrid, and original procedural art.</p>
    <p><b>Friendship pays.</b> While a pony is active, its gene adds <b>bonus coins to every check-in</b> and <b>bonus coins to every completed daily, weekly, or monthly task</b>. The bonuses stack with the pony’s XP, gift, joy, and chat effects. Open Today to see the check-in payout, then claim tasks with a pony beside you.</p>
    ${PONY_GROUP_ORDER.map((group) => {
      const meta = PONY_GROUPS[group];
      return `<h3>${meta.icon} ${esc(meta.label)} · ${PONY_BY_GROUP[group].length}</h3><p>${esc(meta.blurb)}</p><div class="wiki-hybrid-list">${PONY_BY_GROUP[group].map(link).join('')}</div>`;
    }).join('')}
    <h3>Care-dock play</h3>
    <p><b>Rub Belly</b>, <b>Throw Ball</b>, and <b>Play Catch</b> join Feed, Play, Walk, Bath, Nap, and Talk in the Hollow. Belly rubs raise Joy and bond; Throw Ball and Play Catch open a five-catch fetch game that pays coins, XP, bond, and counts toward games and Care Packages. Walk is still the trail button for Jog, Run, and every unlocked route.</p>`;
}

function tvLegacyWaveBody() {
  const link = (key) => {
    const el = ELEMENTS[key];
    return `<button class="wiki-link" data-wiki-type="${key}"><b>${esc(el.name)}</b><span>${GENE_POWERS[key].icon} ${esc(GENE_POWERS[key].name)} · ${esc(el.tvShow)}</span></button>`;
  };
  return `<p class="wiki-lede">A <b>${TV_LEGACY_TOTAL}-character TV Legends collection</b> builds full-show casts across five television eras: prestige drama, sitcom ensembles, science fiction, fantasy sagas, and animated classics. Each character is a full collectible with a show label, gene, Titan, type egg, habitat, and named hybrid.</p>
    <p>The expanded rosters go deeper into <b>Breaking Bad</b>, <b>Better Call Saul</b>, <b>Stranger Things</b>, <b>The Walking Dead</b>, <b>Dexter</b>, <b>House</b>, <b>Sherlock</b>, <b>The Office</b>, <b>Friends</b>, <b>The Big Bang Theory</b>, <b>Star Trek</b>, <b>The X-Files</b>, <b>Battlestar Galactica</b>, <b>Game of Thrones</b>, <b>Wednesday</b>, <b>The Addams Family</b>, <b>Futurama</b>, and <b>Pokémon</b>. The focus is full-show ensembles and recurring favourites rather than every series ever aired.</p>
    ${TV_LEGACY_GROUP_ORDER.map((group) => {
      const meta = TV_LEGACY_GROUPS[group];
      return `<h3>${meta.icon} ${esc(meta.label)} · ${TV_LEGACY_BY_GROUP[group].length}</h3><p>${esc(meta.blurb)}</p><div class="wiki-hybrid-list">${TV_LEGACY_BY_GROUP[group].map(link).join('')}</div>`;
    }).join('')}
    <p>Prestige genes favor night play and slow needs; sitcoms add chat and pet coins; sci-fi raises game coins and XP; fantasy blends night payouts with XP; animated shows brighten day games and slow Joy decay.</p>
    <p><b>Netflix animation wing.</b> A further <b>${NETFLIX_TOTAL} characters</b> now sit under TV Legends in <b>Netflix Anime</b> and <b>Netflix Toons</b>, three per show across 20 shows. <button class="wiki-link" data-wiki-guide="netflix" style="display:inline-flex;margin:0 2px;padding:2px 6px;vertical-align:baseline"><b>Open the Netflix wing guide</b></button></p>`;
}

function netflixWaveBody() {
  const link = (key) => {
    const el = ELEMENTS[key];
    return `<button class="wiki-link" data-wiki-type="${key}"><b>${esc(el.name)}</b><span>${GENE_POWERS[key].icon} ${esc(GENE_POWERS[key].name)} · ${esc(el.netflixShow)}</span></button>`;
  };
  const owned = typeof state !== 'undefined' ? new Set(state.sprites.map((sprite) => sprite.element)) : new Set();
  return `<p class="wiki-lede">The <b>${NETFLIX_TOTAL}-character Netflix animation wing</b> sits under TV Legends and is split into <b>${NETFLIX_WING_COUNTS.anime} Netflix Anime</b> and <b>${NETFLIX_WING_COUNTS.toons} Netflix Toons</b> signatures. There are <b>20 shows</b> and <b>three characters per show</b>, each with a show gene, Titan, type egg, habitat, named hybrid, and an original procedural silhouette.</p>
    <p>You own <b>${NETFLIX_SPECIES.filter((key) => owned.has(key)).length} of ${NETFLIX_TOTAL}</b> Netflix signatures. Open the <button class="wiki-link" data-wiki-guide="tvlegends" style="display:inline-flex;margin:0 2px;padding:2px 6px;vertical-align:baseline"><b>TV Legends guide</b></button> for the original 100-character television roster, or use the Roster browser to filter by wing and show.</p>
    <p>Every design is original vector work built from the Hollow’s own body plan, palettes, and motifs. The shows are inspiration only: no frames, screenshots, or traced character art are used.</p>
    ${NETFLIX_WING_ORDER.map((wing) => {
      const meta = NETFLIX_WINGS[wing];
      const showKeys = NETFLIX_SHOW_ORDER.filter((show) => NETFLIX_SHOWS[show].wing === wing);
      return `<h3>${meta.icon} ${esc(meta.label)} · ${NETFLIX_BY_WING[wing].length}</h3><p>${esc(meta.note)}</p>` +
        showKeys.map((show) => {
          const info = NETFLIX_SHOWS[show];
          return `<div class="wiki-show-block"><h4>${info.icon} ${esc(info.label)} · ${info.gene[1]} ${esc(info.gene[0])}</h4><p>${esc(info.note)}</p><div class="wiki-hybrid-list">${NETFLIX_BY_SHOW[show].map(link).join('')}</div></div>`;
        }).join('');
    }).join('')}
    <h3>How they play</h3>
    <p>Anime genes lean into night games, XP, and fast gifts. Toons favour day games, bond, and cozy needs. Every show has its own small bonus so a full cast still has a reason to rotate. All 60 are normal type eggs, can appear in the wild, and breed with any classic element for their named hybrids.</p>
    <p>Search the Wiki or the Roster browser for a show name — Castlevania, Arcane, Hilda, Pluto, Cuphead, Sonic Prime — to surface its three signatures.</p>`;
}

function realmWaveBody() {
  const link = (key) => {
    const el = ELEMENTS[key];
    return `<button class="wiki-link" data-wiki-type="${key}"><b>${esc(el.name)}</b><span>${GENE_POWERS[key].icon} ${esc(GENE_POWERS[key].name)} · ${esc(el.realmRole)}</span></button>`;
  };
  return `<p class="wiki-lede">The Hollow now has <b>${REALM_TOTAL} realm sprites</b> across four aligned families: <b>${HORROR_SPECIES.length} Horror</b>, <b>${DARK_HORROR_SPECIES.length} Dark Horror</b>, <b>${LIGHT_SPECIES.length} Light</b>, and <b>${DARKNESS_SPECIES.length} Darkness</b>. Each has its own aura, gene, Titan, egg, habitat, and named hybrid.</p>
    ${REALM_WAVE_ORDER.map((group) => {
      const meta = REALM_WAVE_GROUPS[group];
      return `<h3>${meta.icon} ${esc(meta.label)} · ${REALM_BY_GROUP[group].length}</h3><p>${esc(meta.blurb)}</p><div class="wiki-hybrid-list">${REALM_BY_GROUP[group].map(link).join('')}</div>`;
    }).join('')}
    <h3>How the four realms play</h3>
    <p>Horror leans into night coins and faster gifts. Dark Horror is the high-risk night specialist with the biggest XP boost. Light favors day games, bond, and small check-in bonuses. Darkness slows every need while paying night coins. All four realms are normal type eggs and can breed with any species.</p>`;
}

function kingdomHeartsWaveBody() {
  const link = (key) => {
    const el = ELEMENTS[key];
    return `<button class="wiki-link" data-wiki-type="${key}"><b>${esc(el.name)}</b><span>${GENE_POWERS[key].icon} ${esc(GENE_POWERS[key].name)} · ${esc(el.khWorld)}</span></button>`;
  };
  return `<p class="wiki-lede">A <b>${KH_TOTAL}-character Kingdom Hearts collection</b> opens the door: Destiny Islands, the full Organization XIII, the Sea-Salt trio, the Wayfinder trio, the Seekers of Darkness, the Keyblade legacy, and <b>${KH_BY_GROUP.disneyworlds.length} Disney-world characters</b>. Every character has a world label, Keyblade-era gene, Titan, type egg, habitat, and named hybrid.</p>
    ${KH_GROUP_ORDER.map((group) => {
      const meta = KH_GROUPS[group];
      return `<h3>${meta.icon} ${esc(meta.label)} · ${KH_BY_GROUP[group].length}</h3><p>${esc(meta.blurb)}</p><div class="wiki-hybrid-list">${KH_BY_GROUP[group].map(link).join('')}</div>`;
    }).join('')}
    <p>The collection covers Sora, Riku, Kairi, Donald, Goofy, King Mickey, Roxas, Xion, Axel, Naminé, Terra, Aqua, Ventus, every Organization XIII seat, Ansem, Xemnas, both Xehanorts, Maleficent, Pete, Ephemer, Skuld, Strelitzia, Chirithy, Yozora, the Master of Masters, and Luxu. The Disney-world wing adds Mickey’s castle, the princess worlds, Agrabah, Atlantica, Olympus, Wonderland, Neverland, Halloween Town, the Pride Lands, Hawaii, Andy’s room, Monstropolis, Arendelle, San Fransokyo, and the Grid. All art is original vector work using crowns, Keyblades, heart emblems, hoods, and realm symbols.</p>`;
}

function legendWaveBody() {
  const link = (key) => {
    const el = ELEMENTS[key];
    const classic = el.legendClassic ? ' · classic' : '';
    return `<button class="wiki-link" data-wiki-type="${key}"><b>${esc(el.name)}</b><span>${GENE_POWERS[key]?.icon || '✨'} ${esc(GENE_POWERS[key]?.name || 'Classic gene')}${classic}</span></button>`;
  };
  return `<p class="wiki-lede">A <b>${LEGEND_TOTAL}-character crossover legends collection</b> brings <b>${LEGEND_SPECIES.length} new arrivals</b> and ${LEGEND_CLASSIC_KEYS.length} existing Hollow icons into nine family rosters. Each new character has a gene, Titan, type egg, habitat, named hybrid, and original procedural silhouette.</p>
    <p>The pack is curated rather than exhaustive: the biggest universes contain hundreds of characters, so each family focuses on its most recognizable heroes, villains, sidekicks, and mascots. The art is original vector work built from the Hollow's own body plans, palettes, and symbols; no imported character sprites, screenshots, or film assets are used.</p>
    ${LEGEND_GROUP_ORDER.map((group) => {
      const meta = LEGEND_GROUPS[group];
      return `<h3>${meta.icon} ${esc(meta.label)} · ${LEGEND_BY_GROUP[group].length}</h3><p>${meta.note}</p><div class="wiki-hybrid-list">${LEGEND_BY_GROUP[group].map(link).join('')}</div>`;
    }).join('')}
    <h3>How they play</h3>
    <p>The pack covers stage lights, power jumps, spore evolution, slapstick chases, cartoon chaos, Hyrulian courage, survival, late-night horror, and save-file heroics. Families lean into gifts, night games, hunger control, bond, XP, and day payouts. Every new character has at least one thriving habitat and a signature hybrid with a classic element.</p>
    <p>Search the Wiki by family name — Mario, Zelda, FNAF, Looney, Walking Dead, horror, or video game — to filter the roster. Classic entries keep their original genes and art and are marked <b>classic</b>.</p>`;
}

const VIDEO_GAME_LEGEND_GROUPS = ['fnaf', 'mario', 'spore', 'zelda', 'videogame'];

/* Rarity frames: one live gallery built from the same tables the UI paints
   from, so the wiki cannot show a tier the game no longer uses. */
function wikiFrameCards() {
  if (typeof RARITY_TIER_STYLES === 'undefined') return '';
  return Object.keys(RARITY_TIER_STYLES).map((key) => {
    const tier = RARITY_TIER_STYLES[key];
    const effects = Array.isArray(tier.effects) ? tier.effects : [];
    return `<div class="wiki-frame-card" data-frame-tier="${key}" style="--frame:${tier.color || '#C9CDD2'};--frame-glow:${tier.glow || 'transparent'};--frame-gradient:${tier.gradient || 'linear-gradient(135deg, #fff, #999)'}">
      <span class="wf-chip" aria-hidden="true">${tier.icon || '⚪'}</span>
      <span class="wf-copy"><b>${esc(tier.name)}</b><small>${esc(tier.eggName || 'Egg shell')}${effects.length ? ` · ${effects.length} layered effects` : ''}</small></span>
      ${effects.length ? `<ul class="wf-effects">${effects.map((effect) => `<li>${esc(effect)}</li>`).join('')}</ul>` : ''}
    </div>`;
  }).join('');
}

function wikiElementFrameCards() {
  if (typeof ELEMENT_FRAME_ANIMATIONS === 'undefined') return '';
  return Object.entries(ELEMENT_FRAME_ANIMATIONS).map(([key, frame]) => `<div class="wiki-frame-card wf-element" data-frame-element="${key}" style="--frame:#8fd9ff;--frame-gradient:linear-gradient(135deg, var(--accent), #6FD6FF)">
    <span class="wf-chip" aria-hidden="true">${frame.icon || '✨'}</span>
    <span class="wf-copy"><b>${esc(frame.name || key)} frame</b><small>${esc(frame.effect || 'Elemental overlay')}</small></span>
  </div>`).join('');
}

const WIKI_GUIDES = [
  {
    id: 'breedindex',
    icon: '📚',
    title: 'Native breed index',
    summary: `${typeof spriteBreedIndexRows === 'function' ? spriteBreedIndexRows().length : 0} Puffles, Muffles and Ruffles, A–Z — the same rows the atlas groups by tier and egg band.`,
    body: () => wikiNativeBreedIndexMarkup(),
  },
  {
    id: 'nativefamilies',
    icon: '🌙',
    title: 'Muffle clans & Ruffle kingdoms',
    summary: 'Nine Muffle clans, forty-one Ruffle families, their homes, tastes and ladders, plus the Lanternmere hearth all three lineages share.',
    body: () => wikiNativeFamiliesMarkup(),
  },
  {
    id: 'animalpuffles',
    icon: '🐾',
    title: 'Animal Puffle Encyclopedia',
    summary: '43 families, 129 stages, eight rarity auras.',
    body: () => wikiAnimalPufflesMarkup(),
  },
  {
    id: 'mythpuffles',
    icon: '🌟',
    title: 'Mythical Sprite Puffle Roster',
    summary: 'Twelve wings and 44 mythic creatures, every one rewritten as a round Sprite Puffle with habitat, powers and design notes.',
    body: () => wikiMythicalPufflesMarkup(),
  },
  {
    id: 'turtles',
    icon: '🐢',
    title: 'Sprite Puffle Turtle Collection',
    summary: 'Eight elements, every evolution stage, all four tiers, eight mythic forms, two fusion Guardians — Eternal Harmony Guardian and Omniverse Guardian — the Legendary Fusion card, and hatchable Dark and Light turtles.',
    body: () => wikiSpritePuffleTurtlesMarkup(),
  },
  {
    id: 'fashion',
    icon: '👗',
    title: 'Matching Fashion Collection',
    summary: '16 sets that dress a Sprite and its Puffle alike.',
    body: () => wikiFashionMarkup(),
  },
  {
    id: 'raritycues',
    icon: '🎵',
    title: 'Rarity sound cues',
    summary: 'All ten summon stings: length, theme, and every layer that plays.',
    body: () => `<p class="wiki-lede">Every summon rarity has its own synthesized sting, built from bell, pad, sparkle, noise, thump and glide layers. The whole arrangement is written in one place, so this page is read straight from the same data the game plays.</p>
      <p>The <b>opening hit</b> is the earliest layer of a tier, trimmed to under a second. It is what a cue-lab row tap plays; the <b>Full</b> button plays the arrangement below. Times are seconds from the start of the cue, and volume is the layer's share of the master cue volume.</p>
      <div class="wiki-cue-list">${wikiCueCards()}</div>
      <h3>How to audition them</h3>
      <p>Open <b>Studio → Rarity sound cues</b>. Every tier is free to preview, nothing is pulled, and no coins are spent. Tap a row for the opening hit, press <b>▶ Full</b> for the whole arrangement, and use <b>⏹ Stop the cue</b> to silence it. The <b>Summon cue volume</b> slider in Game feel sets the master level for real summons and previews alike.</p>
      <div class="wiki-hybrid-list">
        <button class="wiki-link" data-wiki-action="studio"><b>🎵 Open Studio</b><span>Audition any rarity cue for free.</span></button>
      </div>`,
  },
  {
    id: 'rarityframes',
    icon: '💠',
    title: 'Rarity frames',
    summary: 'Every tier border, egg shell and elemental overlay, previewed live.',
    body: () => `<p class="wiki-lede">A sprite's rarity decides its card border, its egg shell and the effects that move around it. Every frame below is drawn from the same tables the collection, homes, summon banners and battle portraits read, so what you see here is what the game paints.</p>
      <div class="wiki-shortcuts" data-frame-filters aria-label="Jump to a rarity frame family">
        <button class="chip" type="button" data-frame-filter="tier">💠 Tier frames</button>
        <button class="chip" type="button" data-frame-filter="elemental">✨ Elemental</button>
        <button class="chip" type="button" data-frame-filter="hybrid">🧬 Hybrid split</button>
        <button class="chip" type="button" data-frame-filter="ascended">👑 Ascended</button>
      </div>
      <h3 data-frame-section="tier" style="scroll-margin-top:14px">Tier frames</h3>
      <p>Each tier carries a colour, a gradient border, an egg shell and a short list of effects. The breathing outline previews the loop; reduced motion freezes it into a static border.</p>
      <div class="wiki-frame-grid">${wikiFrameCards()}</div>
      <h3 data-frame-section="elemental" style="scroll-margin-top:14px">Elemental frames</h3>
      <p>Elements add a second overlay on top of the tier: crystals orbit, light pulses, shadows drift. They layer over any tier frame rather than replacing it.</p>
      <div class="wiki-frame-grid">${wikiElementFrameCards()}</div>
      <h3 data-frame-section="hybrid" style="scroll-margin-top:14px">Hybrid split</h3>
      <p>A fused species keeps both parents' frames as a split border, so the two halves of its lineage stay readable at a glance.</p>
      <div class="wiki-frame-grid"><div class="wiki-frame-card is-hybrid" style="--frame:#b69cff;--frame-gradient:linear-gradient(120deg, #C9CDD2 0 50%, var(--accent) 50% 100%)"><span class="wf-chip" aria-hidden="true">🧬</span><span class="wf-copy"><b>Hybrid split border</b><small>Common × Crystal · both halves kept</small></span></div></div>
      <h3 data-frame-section="ascended" style="scroll-margin-top:14px">Ascended showcase</h3>
      <p>The Ascended frame is the top of the ladder: an ornate celestial border with a rainbow conic gradient and a slower breath.</p>
      <div class="wiki-frame-grid"><div class="wiki-frame-card is-ascended" style="--frame:var(--gold);--frame-gradient:${typeof ASCENDED_FRAME_STYLE !== 'undefined' ? ASCENDED_FRAME_STYLE.gradient : 'linear-gradient(135deg, #FFF4C4, #FF8FD6)'}"><span class="wf-chip" aria-hidden="true">👑</span><span class="wf-copy"><b>${typeof ASCENDED_FRAME_STYLE !== 'undefined' ? esc(ASCENDED_FRAME_STYLE.theme) : 'Ascended Evolution'}</b><small>Celestial wings · rotating crown · constellation particles</small></span></div></div>
      <p>The same frame follows a sprite into its card, home window, summon banner, hatch sequence, battle portrait and inventory slot, so rarity styling never changes between screens.</p>`,
  },
  {
    id: 'pufffamilies',
    icon: '🫧',
    title: 'Puff families',
    summary: 'Thirteen round puff breeds with temperament and favorite food, one-tap Studio presets, cold hatching, the free Gene Lab, and the six saved dragon types.',
    body: () => {
      const puffs = ['floof', 'ragfluff', 'werewolfpuff', 'zombiepuff', 'vampirepuff', 'demonpuff', 'angelpuff', 'frozenpuff', 'firedemonpuff', 'frozenangelpuff', 'pufflet', 'mudpuff', 'sparkpuff']
        .filter((key) => typeof BREEDS !== 'undefined' && BREEDS[key]);
      const cold = typeof COLD_HATCH_BREEDS !== 'undefined'
        ? COLD_HATCH_BREEDS.filter((key) => BREEDS[key]).map((key) => BREEDS[key].name).join(' and ')
        : 'Frozen Puff and Frost Angel Puff';
      const rows = puffs.map((key) => {
        const breed = BREEDS[key];
        const traits = typeof BREED_TRAITS !== 'undefined' ? BREED_TRAITS[key] : null;
        const fav = traits && typeof FOODS !== 'undefined' && FOODS[traits.favorite] ? FOODS[traits.favorite].name : null;
        return `<li><b>${breed.icon || '🫧'} ${esc(breed.name)}</b> — ${esc(breed.perk || '')}${traits ? `. ${esc(traits.behavior)} Likes ${esc(traits.likes)}; avoids ${esc(traits.dislikes)}.${fav ? ` Favorite food: ${esc(fav)}.` : ''}` : ''}</li>`;
      }).join('');
      const types = typeof DRAGON_NEST_TYPES !== 'undefined' ? DRAGON_NEST_TYPES.map((t) => `${t.icon} ${t.name}`).join(', ') : '';
      return `<p class="wiki-lede"><b>${puffs.length} puff breeds</b> share one deliberately round silhouette and are told apart by fur, horns, halos and markings. Every puff also has a temperament: a favorite food, likes, dislikes and its own behavior.</p>
        <h3>One-tap presets</h3>
        <p>Studio lists puff family presets above the body picker. One press applies the round body, the breed, a matching fur style and a dye together; every slider stays editable afterwards.</p>
        <h3>Favorite food, likes and dislikes</h3>
        <p>Open any sprite to read its temperament card. Feeding the favorite food of its breed restores extra Joy, bond and XP.</p>
        <ul>${rows}</ul>
        <h3>Cold hatching</h3>
        <p>${esc(cold)} eggs only warm under the <b>❄️ Chill Stone</b> or the stronger <b>🧊 Frost Chill</b> in the Nest. Any heat source stalls them, so switch the Nest to a cooling mode before warming. A <b>lava-frozen egg</b> is an Ember egg in a frozen breed shell; it follows the same cooling rule and gets the biggest boost from Frost Chill. <b>🌋 Lava Mode</b> is the heat-side specialty for Ember and lava eggs. The Nest also has a free <b>⭕ Heat off</b> button that stops warmth entirely for eggs you would rather keep slow. To remove the cooling rule entirely, turn off <b>Cold hatching</b> in Studio → Game feel; every incubator will warm them.</p>
        <h3>Free Gene Lab</h3>
        <p>Splicing in the Gene Lab costs nothing now. A saved species still appears in Collection, the Nest and breeding like any other.</p>
        <h3>Dragon types</h3>
        <p>The Dragon Nest forms six types — ${esc(types)}. Each formed type is saved in <b>Collection → Dragon types</b> permanently, even after the mini game closes.</p>
        <div class="wiki-hybrid-list">
          <button class="wiki-link" data-wiki-action="studio"><b>🎨 Open Studio</b><span>Apply a puff family preset.</span></button>
        </div>`;
    },
  },
  {
    id: 'makeityours',
    icon: '🎨',
    title: 'Make it yours',
    summary: 'Body types, head shapes, ears, eyes, five-colour dyes, clothes, fonts and UI colours.',
    body: () => {
      const breeds = typeof BREED_KEYS !== 'undefined' ? BREED_KEYS.length : 20;
      const breedNames = BREED_KEYS.slice(0, -1).map((k) => BREEDS[k].name).join(', ') + ' and ' + BREEDS[BREED_KEYS[BREED_KEYS.length - 1]].name;
      const heads = typeof HEAD_SHAPE_KEYS !== 'undefined' ? HEAD_SHAPE_KEYS.length : 6;
      const earStyles = typeof EAR_STYLE_KEYS !== 'undefined' ? EAR_STYLE_KEYS.length : 7;
      const eyeStyles = typeof EYE_STYLE_KEYS !== 'undefined' ? EYE_STYLE_KEYS.length : 6;
      const clothStyles = typeof CUSTOM_CLOTH_STYLE_KEYS !== 'undefined' ? CUSTOM_CLOTH_STYLE_KEYS.length : 14;
      const noseStyles = typeof NOSE_STYLE_KEYS !== 'undefined' ? NOSE_STYLE_KEYS.length : 8;
      const clothPatterns = typeof CUSTOM_CLOTH_PATTERN_KEYS !== 'undefined' ? CUSTOM_CLOTH_PATTERN_KEYS.length : 8;
      const headNames = typeof HEAD_SHAPE_KEYS !== 'undefined' ? HEAD_SHAPE_KEYS.map((k) => HEAD_SHAPES[k].name).join(', ') : 'Breed, Round, Wide, Tall, Pointed, Blocky';
      const earNames = typeof EAR_STYLE_KEYS !== 'undefined' ? EAR_STYLE_KEYS.map((k) => EAR_STYLES[k].name).join(', ') : 'Breed, Pointy, Tall, Round, Floppy, Fin, Antennae';
      const eyeNames = typeof EYE_STYLE_KEYS !== 'undefined' ? EYE_STYLE_KEYS.map((k) => EYE_STYLES[k].name).join(', ') : 'Classic, Sparkle, Sleepy, Wide, Star, Heart';
      const noseNames = typeof NOSE_STYLE_KEYS !== 'undefined' ? NOSE_STYLE_KEYS.map((k) => NOSE_STYLES[k].name).join(', ') : 'Button, Heart, Star, Snout, Beak, Whiskers';
      return `<p class="wiki-lede">Studio is the personaliser. It paints a single sprite, or the whole app, and every option is free and saved on this device. Open it from the Hollow's paint button, or from <b>Wiki → Make it yours</b>.</p>
        <h3>Body types</h3>
        <p><b>${breeds} breeds</b> set the base silhouette and a small passive perk: ${breedNames}. Breed also decides the built-in ears, feet, and extra markings.</p>
        <h3>Head shape, ears, eyes, arms and noses</h3>
        <p>Head shape reshapes the body outline without moving the face: <b>${headNames}</b> (${heads} options). Ears add a second set on top of the breed's own: <b>${earNames}</b> (${earStyles}). Eyes swap the neutral and happy expressions: <b>${eyeNames}</b> (${eyeStyles}). Arms choose the little limbs — nubs, paws, reaching, waving, fins, wings, mittens, claws, tentacles or hooves. Noses sit between the eyes and the mouth: <b>${noseNames}</b> (${noseStyles} options).</p>
        <h3>Five-colour dye</h3>
        <p>Every sprite has five live colours — <b>body, light, deep, accent, belly</b>. Pick each one with the colour fields, or tap a dye preset to fill all five from one hue. Choosing a dye switches the palette to <b>Custom</b>; <b>Use natural colours</b> returns to the element or finish palette. Custom colours survive reloads and follow the sprite into homes, hangouts, the loading screen, and every list.</p>
        <h3>Clothes</h3>
        <p>Studio's wardrobe makes unlimited named outfits in <b>${clothStyles} styles</b>: cape, scarf, hoodie, vest, dress, armour, hat, boots, crown, bow tie, glasses, overalls, kimono, and backpack. Each outfit takes a main colour, a trim colour, one of <b>${clothPatterns} stitch patterns</b> — plain, stripes, dots, checks, stars, hearts, zigzag or trim — and a <b>fine, medium or bold stitch size</b>, so a check still reads on a small sprite instead of covering it. Worn clothes sway, billow and flutter with the sprite, so an outfit reads as fabric instead of paint. Any grown sprite can wear any outfit, and any outfit can be reopened in the maker to be restyled in place — which updates every sprite wearing it — copied to start a variation, or deleted.</p>
        <h3>Homes and rooms</h3>
        <p>Room decor is placed per house. Each shared house can be tinted with the colour wheel or one of eight swatches, and the <b>Stage</b> slider sets how strongly that colour reads on its hangout and one-on-one visits. Decor pieces can be moved Left, Centre, or Right, or hidden.</p>
        <h3>The app itself</h3>
        <p>The personaliser also restyles the UI: six font stacks (Rounded, Clean, Storybook, Terminal, Soft, Loud and so on) and your own <b>accent, second accent, backdrop, and panel</b> colours. Those colours feed buttons, cards, the loading screen, bath bubbles, and the Hollow glow, and they persist with the theme.</p>
        <div class="wiki-hybrid-list"><button class="wiki-link" data-wiki-action="studio"><b>🎨 Open Studio</b><span>Paint a sprite, dye it, dress it, and restyle the app.</span></button></div>
        <p class="wiki-footnote">Everything here is cosmetic. Custom colours and clothes never change XP, bond, rarity, or merge results.</p>`;
    },
  },
  {
    id: 'hollowexotics',
    icon: '✦',
    title: 'Hollow exotics',
    summary: 'Six exotic signatures: four type-egg legends and two collection-reward champions.',
    body: () => {
      const notes = {
        yeallingzebra81: 'The stage-ready original: neon-pink bob, purple headphones, green-lit cups, and a backstage pass in creature form.',
        supernora: 'The cosmic headliner: star crown, golden comet trail, and a cape lined with the night sky.',
        wildtrickyjokerwolf: 'The grinning wildcard: split purple-and-green ears, jester bells, a playing-card grin, and a bushy tail.',
        litladybear: 'The type-egg headliner: scarlet fur under black tiger stripes, glowing gold eyes, a white-and-pink hood, and a teal LIT-LADYBEAR plaque.',
        riftchampion: 'The Fortnite Legacy reward: a storm-lit crown, a victory-rift halo, and a cape made from sixteen old seasons.',
        grandslam: 'The WWE collection reward: two unified title belts, a gold crown, and the calm of someone who has main-evented everything.',
      };
      return `<p class="wiki-lede">The Hollow keeps <b>${HOLLOW_EXOTIC_SPECIES.length} one-of-one exotic signatures</b>: <b>${SPECIAL_EXOTIC_SPECIES.length} type-egg exotics</b> and <b>${SECRET_EXOTIC_SPECIES.length} collection-reward exotics</b>. Each is a standalone Mythic species with its own portrait, gene, Titan, and three homes.</p>
        <p>Search <b>exotic</b> in the Wiki or Sprites to surface all of them. The Biome Atlas keeps the type-egg cards above the guardian roster; the two collection exotics live in the Secret Vault until their milestones are met.</p>
        <h3>✦ LIT-LadyBear</h3>
        <p>${notes.litladybear} <b>LIT Roar</b> pays <b>+6 game coins</b> and makes gifts arrive <b>20% sooner</b>. Its <b>LadyBear Titan</b> grows from a <b>260-coin Mythic type egg</b>, or <b>170 coins</b> with the standard discount.</p>
        <p>LIT-LadyBear is the fourth type-egg Hollow exotic, added alongside the existing <b>ThatLadyBear</b> legend rather than replacing her. Find it in <b>Ember Forge, Moon Hollow, and Neon Den</b>, and breed with a Werewolf for the <b>LIT Ladywolf</b> hybrid.</p>
        <h3>✦ Collection-reward exotics</h3>
        <p><b>Rift Champion</b> opens after collecting <b>${SECRET_SPECIES_META.riftchampion.collectionSecret.count} Fortnite Legacy species</b>. <b>Grand Slam</b> opens after collecting <b>${SECRET_SPECIES_META.grandslam.collectionSecret.count} WWE species</b>. Both are claimed in the Secret Vault and arrive as fully grown exotics.</p>
        <div class="wiki-hybrid-list">${HOLLOW_EXOTIC_SPECIES.map((key) => `<button class="wiki-link" data-wiki-type="${key}"><b>${esc(ELEMENTS[key].name)}</b><span>${GENE_POWERS[key].icon} ${esc(GENE_POWERS[key].name)} · ${esc(notes[key] || ELEMENTS[key].trait)}</span></button>`).join('')}</div>
        <h3>What makes them exotic</h3>
        <ul class="wiki-list">
          <li>Every signature has original procedural art layered over the normal sprite body, not an imported image.</li>
          <li>They keep a permanent exotic class. The four classic signatures use the Mythic type-egg band; Rift Champion and Grand Slam are earned through collection milestones.</li>
          <li>Their genes, habitats, hybrids, and Titan names are live values shared with the Nest and Biome Atlas.</li>
        </ul>`;
    },
  },
  {
    id: 'videogames',
    icon: '🎮',
    title: 'Video games & FNAF',
    summary: 'All 103 video-game signatures, including every Five Nights at Freddy’s character.',
    body: () => {
      const groupKeys = VIDEO_GAME_LEGEND_GROUPS;
      const gameCount = groupKeys.reduce((total, group) => total + LEGEND_BY_GROUP[group].length, 0);
      const link = (key) => {
        const el = ELEMENTS[key];
        const classic = el.legendClassic ? ' · classic' : '';
        return `<button class="wiki-link" data-wiki-type="${key}"><b>${esc(el.name)}</b><span>${GENE_POWERS[key]?.icon || '✨'} ${esc(GENE_POWERS[key]?.name || 'Classic gene')}${classic}</span></button>`;
      };
      return `<p class="wiki-lede">The Hollow now keeps <b>${gameCount} video-game signatures</b> in one place, including the complete <b>Five Nights at Freddy’s</b> crew. Every card below opens a live species file with its gene, Titan, type egg, habitats, and hybrids.</p>
        <p><b>16 FNAF</b> animatronics and rabbit-masked visitors, <b>20 Super Mario Bros.</b> characters, <b>12 Spore</b> creature archetypes, <b>24 Legend of Zelda</b> heroes and villains, and <b>31 Video game icons</b> — the last roster includes seven existing Hollow classics.</p>
        ${groupKeys.map((group) => {
          const meta = LEGEND_GROUPS[group];
          const keys = LEGEND_BY_GROUP[group];
          return `<h3>${meta.icon} ${esc(meta.label)} · ${keys.length}</h3><p>${meta.note}</p><div class="wiki-hybrid-list">${keys.map(link).join('')}</div>`;
        }).join('')}
        <h3>More game worlds</h3>
        <p>The video-game catalog continues beyond this crossover roster. All <b>${POKEDEX_SPECIES.length} Pokémon</b> have their own type-grouped guide, while the <b>Fortnite</b> pass roster and base Sprite family have dedicated field guides.</p>
        <div class="wiki-hybrid-list">
          <button class="wiki-link" data-wiki-guide="pokedex"><b>🔴 Pokédex · ${POKEDEX_SPECIES.length}</b><span>Every base Pokémon species across all 18 types.</span></button>
          <button class="wiki-link" data-wiki-guide="fortnite"><b>🎮 Fortnite current &amp; legacy · ${FORTNITE_TOTAL}</b><span>${FORTNITE_SPECIES.length} current pass sprites plus ${FORTNITE_LEGACY_TOTAL} past-season headliners.</span></button>
          <button class="wiki-link" data-wiki-guide="wwe"><b>🏆 WWE superstars · ${WWE_TOTAL}</b><span>Legends, current superstars, and the women’s division.</span></button>
          <button class="wiki-link" data-wiki-guide="gta"><b>🚗 Grand Theft Auto districts · ${typeof GTA_TOTAL === 'number' ? GTA_TOTAL : 'GTA'}</b><span>Every GTA group and its own biome home.</span></button>
          <button class="wiki-link" data-wiki-guide="spritevault"><b>🎨 Fortnite Sprite field guide</b><span>All base sprites and every finish variant.</span></button>
        </div>
        <p class="wiki-footnote">${gameCount} game signatures linked above · generated from the same live legend rosters as the species files</p>`;
    },
  },
  {
    id: 'recent',
    icon: '🆕',
    title: 'New & recent sprites',
    summary: 'Every recent family in one index, from Rift Champion and WWE to the full video-game roster.',
    body: () => {
      const gameCount = VIDEO_GAME_LEGEND_GROUPS.reduce((total, group) => total + LEGEND_BY_GROUP[group].length, 0);
      const seasonalCount = CANDY_SPECIES.length + HALLOWEEN_SPECIES.length + CHRISTMAS_SPECIES.length;
      const baseCount = typeof BASE_ROSTER_KEYS !== 'undefined' ? BASE_ROSTER_KEYS.length : 0;
      const trickCount = typeof TRICK_OR_TREAT_KEYS !== 'undefined' ? TRICK_OR_TREAT_KEYS.length : 0;
      const variantCount = typeof VARIANT_KEYS !== 'undefined' ? VARIANT_KEYS.length : 0;
      const hackerCount = typeof variantFamilyKeys === 'function' ? variantFamilyKeys('hacker').length : 0;
      const formTotal = baseCount + trickCount + variantCount;
      const card = (id, icon, title, count, note) => `<button class="wiki-link" data-wiki-guide="${id}"><b>${icon} ${esc(title)} · ${count}</b><span>${esc(note)}</span></button>`;
      return `<p class="wiki-lede">Every recent sprite family now has a home in the Wiki. This index gathers <b>${ELEMENT_KEYS.length} species files</b> into their live waves, from the newest Hollow signatures to the complete video-game and FNAF roster.</p>
        <div class="wiki-hybrid-list">
          ${card('videogames', '🎮', 'Video games & FNAF', gameCount, 'All FNAF animatronics, Mario, Zelda, Spore, and Video game icons in one guide.')}
          ${card('hollowexotics', '✦', 'Hollow exotics', HOLLOW_EXOTIC_SPECIES.length, 'Four type-egg signatures plus Rift Champion and Grand Slam from collection milestones.')}
          ${card('formsvariants', '✨', 'Base, costumes & variants', formTotal, `${baseCount} Base forms, ${trickCount} Trick-or-Treat costumes, ${hackerCount} Hacker forms, and ${variantCount.toLocaleString()} variant species.`)}
          ${card('heroes', '🦸', 'Heroes, villains & anti-heroes', HERO_SPECIES.length, 'Marvel, DC, and Beyond Marvel & DC signatures.')}
          ${card('disney', '🏰', 'Disney signature collection', DISNEY_TOTAL, 'Seven story families, including the classic Mickey, Simba, and Stitch.')}
          ${card('carebears', '🌈', 'Care Bears & Cousins', CARE_BEAR_TOTAL, 'Classic Care Bears, Cousins, and extended-family favourites, each with a Care Package gene.')}
          ${card('legends', '🌍', 'Crossover legends', LEGEND_TOTAL, 'Games, cartoons, survival, and horror across nine family rosters.')}
          ${card('pokedex', '🔴', 'Pokédex', POKEDEX_SPECIES.length, 'Every base Pokémon species across all 18 types.')}
          ${card('fortnite', '🎮', 'Fortnite current & legacy', FORTNITE_TOTAL, `${FORTNITE_SPECIES.length} current pass sprites plus ${FORTNITE_LEGACY_TOTAL} past-season headliners.`)}
          ${card('gta', '🚗', 'Grand Theft Auto districts', typeof GTA_TOTAL === 'number' ? GTA_TOTAL : 0, 'Every mainline game, crew, and district with its own biome home.')}
          ${card('wwe', '🏆', 'WWE superstars', WWE_TOTAL, 'Legends, current superstars, and the women’s division in one ring.')}
          ${card('ponies', '🦄', 'My Little Pony', PONY_TOTAL, 'Mane Six, Cutie Mark Crusaders, royalty, Ponyville, sweethearts, and villains with check-in/task bonuses.')}
          ${card('tvlegends', '📺', 'TV Legends', TV_LEGACY_TOTAL, 'Prestige, sitcom, sci-fi, fantasy, and animated television across five eras.')}
          ${card('netflix', '🎬', 'Netflix animation wing', NETFLIX_TOTAL, '60 characters across 10 Netflix Anime and 10 Netflix Toons shows, three per show.')}
          ${card('medicaltv', '🩺', 'Medical TV: Grey’s & Scrubs', MEDICAL_TOTAL, `${GREYS_TOTAL} Grey’s Anatomy characters across all 23 seasons and ${SCRUBS_TOTAL} Scrubs characters across all nine.`)}
          ${card('fourrealms', '🌗', 'Horror, Light & Darkness', REALM_TOTAL, 'Eight Horror, eight Dark Horror, eight Light, and eight Darkness sprites.')}
          ${card('kingdomhearts', '🗝️', 'Kingdom Hearts', KH_TOTAL, 'Destiny Islands, Organization XIII, Wayfinders, Seekers, Disney worlds, and Keyblade legacy.')}
          ${card('holidays', '🍬', 'Candy, holidays & seasonal', seasonalCount, 'Candy, Halloween, and Christmas species plus the holiday calendar.')}
          ${card('animals', '🐾', 'Animal field notes', Object.keys(ANIMAL_SPECIES).length, 'Wolves, tamers, and the flying folk of the Hollow.')}
          ${card('crossovers', '🧩', 'Crossover sprites', CROSSOVER_SPECIES.length, 'Fall Guys, Among Us, pocket monsters, and brick builders.')}
          ${card('dc', '🦸', 'DC hero sprites', DC_SPECIES.length, 'The League, Bat-family, Titans, and street-level heroes.')}
        </div>
        <h3>Newest one-of-one signatures</h3>
        <p>The most recent arrivals are also the rarest Hollow exotics. Open any portrait for its full species file.</p>
        <div class="wiki-hybrid-list">${SPECIAL_EXOTIC_SPECIES.map((key) => `<button class="wiki-link" data-wiki-type="${key}"><b>${esc(ELEMENTS[key].name)}</b><span>${GENE_POWERS[key].icon} ${esc(GENE_POWERS[key].name)} · ${esc(ELEMENTS[key].trait.split('—')[0].trim())}</span></button>`).join('')}</div>
        <h3>Every species is searchable</h3>
        <p>The <b>${ELEMENT_KEYS.length} species files</b> below the guides are generated from the same live data as the Nest, collection, and Biome Atlas. Search a name, family, habitat, gene, <b>exotic</b>, or <b>FNAF</b> to jump straight to its article.</p>`;
    },
  },
  {
    id: 'mythic',
    icon: '🌌',
    title: 'The Mythic Egg',
    summary: 'A guaranteed legend, and the reveal that comes before the shell breaks.',
    body: () => `<p class="wiki-lede">The <b>Mythic Egg</b> is the most expensive egg in the Nest at <b>${EGG_TIERS.mythic.price} coins</b>, and the only egg that guarantees a high-rarity hatch.</p>
      <h3>What is inside?</h3>
      <p>It draws from a <b>${MYTHIC_EGG_POOL.length}-type pool</b> made of the Legendary and Mythic bands. Every roll is weighted <b>65% Mythic</b> and <b>35% Legendary</b>, so there is no chance of a Common, Uncommon, Rare, or Epic result. Dragon and Mother Earth are both in the pool. To be precise, that is <b>${MYTHIC_EGG_MYTHIC_POOL.length} Mythic</b> types and <b>${MYTHIC_EGG_LEGENDARY_POOL.length} Legendary</b> types.</p>
      <h3>The reveal</h3>
      <p>When the shell is ready, a sealed fate card appears. Choose <b>Reveal the mythic</b> to trigger an animated rarity reveal — the word MYTHIC or LEGENDARY slams into view inside a ring of light — followed by the species, gene power, and finish. Only then can you choose <b>Break the shell</b>.</p>
      <h3>Good to know</h3>
      <ul class="wiki-list">
        <li>The egg has a higher mutation chance than the three wild-egg tiers.</li>
        <li>The type is hidden until the reveal — the egg shows a fixed storm-wrapped shell either way.</li>
        <li>Every Mythic Egg is Generation 2, which slightly improves inherited XP.</li>
        <li>If you close the reveal, it waits for you in the Nest until you come back.</li>
      </ul>`,
  },
  {
    id: 'habitats',
    icon: '🗺️',
    title: 'Habitats & XP',
    summary: 'Core habitats, all 18 type biomes, custom environments, and the XP boost.',
    body: () => `<p class="wiki-lede">Habitats are the Hollow scenes. Core habitats give <b>+40–50% XP</b>, all <b>${BIOME_KEYS.length} type biomes</b> give <b>+50% XP</b> to matching types, and custom biomes accept every sprite.</p>
      <p>Studio now separates the picker into <b>Core habitats</b>, <b>Type biomes</b>, and <b>Custom biomes</b>, so no scene disappears into one long row. Every type biome is always available. Open the <b>Biome Atlas</b> from Studio or Types for the full map and guardian cards.</p>
      <p>Every action that grants XP uses the habitat bonus. That includes petting, feeding, games, baths, chatting, sleeping, and opening gifts. Species that do not call the habitat home still get a <b>+10% visitor bonus</b>, so no one is left out.</p>
      <div class="wiki-habitat-table">${wikiHabitatTable()}</div>
      <h3>How to read it</h3>
      <p>The Hollow chip shows the active sprite's current bonus. A green “thriving here” message in the Studio means the selected sprite is earning the full habitat rate. Switch habitats freely — there is no cooldown or cost.</p>
      <h3>Finding a home</h3>
      <p>Every Nest species has at least one habitat, and the 18 type biomes give every Pokémon a home by its standard type. Secret sprites keep their own hidden homes. A few species appear in more than one scene because they fit multiple themes — for example, Keke can thrive in both Sugar Kitchen and the Dream Conservatory.</p>
      <p>GTA signatures wake up in their own districts, and Hollow exotics keep signature stages. Use <b>Homes</b> to filter one biome at a time, or <b>Studio → Biome Atlas</b> to travel to any of them.</p>
      <div class="wiki-hybrid-list">
        <button class="wiki-link" data-wiki-guide="gta"><b>🚗 GTA districts · ${typeof GTA_TOTAL === 'number' ? GTA_TOTAL : 'GTA'}</b><span>Liberty City, Vice Beach, San Andreas, Los Santos, London, Chinatown, and Anywhere City.</span></button>
        <button class="wiki-link" data-wiki-guide="homes"><b>🪟 Homes &amp; Hollow · biome windows</b><span>How at-home rooms and the shared Hollow roster work.</span></button>
        <button class="wiki-link" data-wiki-guide="hollowexotics"><b>✦ Hollow exotics · ${HOLLOW_EXOTIC_SPECIES.length}</b><span>Signature stages and collection-reward homes.</span></button>
      </div>
      <h3>All 18 type biomes</h3>
      <div class="wiki-hybrid-list">${BIOME_KEYS.map((type) => `<button class="wiki-link" data-biome-travel="${TYPE_BIOMES[type].key}"><b>${TYPE_BIOMES[type].emoji} ${esc(TYPE_BIOMES[type].name)}</b><span>${esc(TYPE_BIOMES[type].habitat)} · ${TYPE_BIOMES[type].speciesCount.toLocaleString()} species · guardian ${esc(ELEMENTS[TYPE_BIOMES[type].guardian].name)}</span></button>`).join('')}</div>`,
  },
  {
    id: 'types',
    icon: '📚',
    title: 'Types & rarity',
    summary: `How the ${RARITY_TIER_ORDER.length} rarity tiers, gene powers, and type eggs work.`,
    body: () => `<p class="wiki-lede">Every sprite belongs to one of <b>${ELEMENT_KEYS.length} species</b>. A species is more than a colour: it carries a gene power, a Titan name, an egg price, a habitat family, and its own hybrid list.</p>
      <h3>Rarity bands</h3>
      <div class="wiki-rarity-list">
        ${RARITY_TIER_ORDER.map((key) => {
          const band = (RARITY_SPEC[key] && RARITY_SPEC[key].wikiBand) || 'Ranked on the tier ladder';
          return `<div><span class="te-dot" style="background:${TYPE_EGG_RARITIES[key].color}"></span><b>${TYPE_EGG_RARITIES[key].name}</b><span>${band}</span></div>`;
        }).join('')}
      </div>
      <p class="tiny muted">The ladder has <b>${RARITY_TIER_ORDER.length} tiers</b>. The final <b>${RARITY_APEX_KEYS.length}</b> — <b>${RARITY_APEX_PHRASE}</b> — are sold as type eggs in the Nest at an apex premium, their tier eggs hatch any type at that rank, and Trail Upgrades still push an owned sprite upward.</p>
      <h3>Gene powers</h3>
      <p>Every species has one gene power. It is always active while that sprite lives in the Hollow, stacking with its breed habit, finish, combo, and evolution. A Fire sprite might add game coins; a Mother Earth adds slower need decay and a bigger XP gain.</p>
      <h3>Type eggs</h3>
      <p><b>Secret variants are purchasable Secret-tier forms.</b> Vault keepers remain Vault-only; their eggs do not appear in the Nest.</p>
      <p>The Base, Trick-or-Treat, Hacker, and other variant families are normal type eggs. Use the <b>Base</b> filter or search their family name in Types; the Wiki's <b>Forms &amp; variants</b> guide keeps the live counts.</p>
      <p>Every non-Vault species can be bought directly as a type egg in the Nest. A Water Egg always hatches Water, a Demon Egg always hatches Demon. Prices are listed on each species card and in the field guide.</p>`,
  },
  {
    id: 'formsvariants',
    icon: '✨',
    title: 'Base forms, costumes & variants',
    summary: 'Base forms, Trick-or-Treat costumes, Hacker forms, and every variant family in one guide.',
    body: () => {
      const baseKeys = typeof BASE_ROSTER_KEYS !== 'undefined' ? BASE_ROSTER_KEYS : [];
      const trickKeys = typeof TRICK_OR_TREAT_KEYS !== 'undefined' ? TRICK_OR_TREAT_KEYS : [];
      const variants = typeof VARIANT_KEYS !== 'undefined' ? VARIANT_KEYS : [];
      const hackerKeys = typeof variantFamilyKeys === 'function' ? variantFamilyKeys('hacker') : [];
      const secretVariants = typeof SECRET_VARIANT_BASE_KEYS !== 'undefined' ? SECRET_VARIANT_BASE_KEYS : [];
      const link = (key) => `<button class="wiki-link" data-wiki-type="${key}"><b>${esc(ELEMENTS[key].name)}</b><span>${esc(ELEMENTS[key].trait)}</span></button>`;
      return `<p class="wiki-lede">The Type roster now has <b>${baseKeys.length} Base forms</b>, <b>${trickKeys.length} Trick-or-Treat costumes</b>, and <b>${variants.length.toLocaleString()} variant-tier species</b>, including <b>${hackerKeys.length} Hacker forms</b> and <b>${secretVariants.length.toLocaleString()} Secret variants</b>. Every one is a real type egg with its own gene, Titan, habitats, and Codex card.</p>
        <h3>◻️ Base roster · ${baseKeys.length}</h3>
        <p>The Base forms are the ordinary versions of the Fortune favourites. They keep the original colours, habits, and genes without the finish. Filter <b>◻️ Base</b> in Types or search <b>Base</b> in the Wiki.</p>
        <div class="wiki-hybrid-list">${baseKeys.slice(0, 10).map(link).join('')}</div>
        ${baseKeys.length > 10 ? `<p class="tiny muted">Showing 10 of ${baseKeys.length}. Search Types for the full Base roster.</p>` : ''}
        <h3>🎃 Trick-or-Treat · ${trickKeys.length}</h3>
        <p>Every costume is its own collectible species: a Halloween gene, a Titan name, habitat homes, and a permanent <b>+10% XP</b> bonus. The costume does not replace the original sprite.</p>
        <div class="wiki-hybrid-list">${trickKeys.slice(0, 10).map(link).join('')}</div>
        ${trickKeys.length > 10 ? `<p class="tiny muted">Showing 10 of ${trickKeys.length}. Search <b>Trick or Treat</b> for the rest of the porch parade.</p>` : ''}
        <h3>💻 Hacker &amp; the variant tiers · ${hackerKeys.length} Hacker</h3>
        <p>Hacker forms wear neon visors, circuit traces, and a trail of green code. They sit beside the Gummy, Cheat, Hunter, Gold, Galaxy, Gem, Holofoil, Cube, Quack, Fortune, and Secret families. Every variant is a full type egg, not a cosmetic overlay.</p>
        <div class="wiki-hybrid-list">${hackerKeys.slice(0, 10).map(link).join('')}</div>
        ${hackerKeys.length > 10 ? `<p class="tiny muted">Showing 10 of ${hackerKeys.length} Hacker forms. Search <b>Hacker</b> in Types for the whole family.</p>` : ''}
        <h3>🔐 Secret variants · ${secretVariants.length.toLocaleString()}</h3>
        <p>Secret variants are purchasable Secret-tier type eggs with a hidden violet shell. They are separate from the <b>${typeof SECRET_SPECIES !== 'undefined' ? SECRET_SPECIES.length : 0} Vault doors</b>; a Secret variant does not need a Vault unlock. The Vault remains the home of milestone, monthly, and relay keepers.</p>
        <h3>One gender roll, every family</h3>
        <p>Base, costume, Hacker, and Secret variant eggs all roll <b>♀ female</b>, <b>♂ male</b>, or <b>⚲ neutral</b> once, before hatching. The <b>Gender Codex</b> shows the live split in your Hollow and explains why gender never blocks a merge.</p>
        <div class="wiki-hybrid-list">
          <button class="wiki-link" data-wiki-guide="breeding"><b>🧬 Breeding codex</b><span>Every named hybrid, parent type, and possible-child preview.</span></button>
          <button class="wiki-link" data-wiki-guide="worldevolution"><b>🧬 World Evolution Atlas</b><span>Every core type × form path, with variant counts in the same reference.</span></button>
          <button class="wiki-link" data-wiki-guide="habitats"><b>🗺️ Biome Atlas &amp; habitats</b><span>How Base forms, costumes, and variants use the same homes and XP rules.</span></button>
        </div>
        <div class="wiki-footnote">${baseKeys.length} Base · ${trickKeys.length} costumes · ${hackerKeys.length} Hacker · ${variants.length.toLocaleString()} variants · ${secretVariants.length.toLocaleString()} Secret</div>`;
    },
  },
  {
    id: 'bonds',
    icon: '💞',
    title: 'Bonds & evolution',
    summary: `All six bond ranks, their passive bonuses, the ${STAGE_ORDER.length} age stages, every diet form, and every World Kitchen form.`,
    body: bondWikiBody,
  },
  {
    id: 'worldevolution',
    icon: '🧬',
    title: 'World evolution atlas',
    summary: `Every type × ${EVOLUTION_FORM_KEYS.length} forms, all 18 biomes and Hollow scenes, parents, genes, personalities, and Vault paths — free.`,
    body: worldEvolutionWikiBody,
  },
  {
    id: 'animals',
    icon: '🐾',
    title: 'Animal field notes',
    summary: 'Wolves, tamers, and the flying folk of the Hollow.',
    body: () => {
      const animals = typeof ANIMAL_SPECIES === 'undefined' ? {} : ANIMAL_SPECIES;
      return `<p class="wiki-lede">The Hollow's animal wave adds wolves, a tamer, and a sky full of flyers. Each has its own gene power, Titan name, type egg, and habitat.</p>
        <div class="wiki-hybrid-list">${Object.entries(animals).map(([key, el]) => `<button class="wiki-link" data-wiki-type="${key}"><b>${esc(el.name)}</b><span>${GENE_POWERS[key].icon} ${esc(GENE_POWERS[key].name)}</span></button>`).join('')}</div>
        <h3>Who lives where</h3>
        <p><b>Firefang Wolf</b> patrols Ember Forge and Golden Savanna. <b>Beast Tamer</b> settles in Sunny Grove and Golden Savanna. The flyers split between Aurora Ridge, Moon Hollow, Tidepool, and Ember Forge, while Moon Fox, River Otter, Stone Badger, Thistle Hare, and Aurora Elk spread across the remaining habitats.</p>
        <h3>Signature hybrids</h3>
        <p>Cinderfang, Stormwing, Lanternwing, Glasswing, Riverbank, Burrowstone, Thistlehop, Froststag, Storm Omen, Packbond, Glowflight, and Moonfox are recorded in the breeding codex.</p>`;
    },
  },
  {
    id: 'holidays',
    icon: '🍬',
    title: 'Candy, holidays & seasonal sprites',
    summary: 'Sugar transformations, the real-world holiday calendar, and 20 new species.',
    body: () => {
      const seasonal = [...CANDY_SPECIES, ...HALLOWEEN_SPECIES, ...CHRISTMAS_SPECIES];
      return `<p class="wiki-lede">The Hollow now has a sweet tooth and a calendar. Candy treats can reshape a sprite, and real-world holidays bring bonuses, visitors, and themed food.</p>
        <h3>Candy sugar</h3>
        <p>Every sprite has a <b>Sugar</b> meter, shown on its detail sheet and in the feed flow. Eating a candy-tagged item adds <b>1 sugar</b>. At <b>3 sugar</b>, the sprite transforms into a random <b>candy species</b>, sugar resets to 0, and the moment is recorded as a candy morph.</p>
        <p>There are <b>${CANDY_ITEMS.length} candy-tagged items</b> to feed, including candy, truffles, candy apples, gummies, chocolate, cotton candy, candy canes, gumballs, and toffee chews. Candy also builds the <b>Sweet</b> diet path, so a sweet tooth can still lead to a Fairy evolution.</p>
        <h3>Holiday events</h3>
        <p>Seven events follow the real calendar: <b>${Object.values(HOLIDAYS).map((h) => esc(h.name)).join(', ')}</b>. During an event, coins from check-ins and games are multiplied, gifts arrive faster, and the first daily check-in stocks a themed treat.</p>
        <div class="wiki-hybrid-list">${Object.values(HOLIDAYS).map((h) => {
          const treat = FOODS[h.treat];
          return `<div class="wiki-habitat-row"><span class="wh-emoji">${h.icon}</span><span class="wh-copy"><b>${esc(h.name)}</b><span>${Math.round((h.coinMult - 1) * 100)}% coins · ${Math.round((h.giftSpeed - 1) * 100)}% gifts${treat ? ` · ${treat.emoji} ${esc(treat.name)}` : ''}</span></span></div>`;
        }).join('')}</div>
        <p>The Today screen shows the active event, how many days remain, and its bonuses. When no event is running, the card counts down to the next one. Holiday treats are stocked directly in the pantry, so they work even if their normal market entry is locked.</p>
        <h3>Seasonal species</h3>
        <p>Twenty new species joined the encyclopedia: <b>8 candy</b>, <b>6 Halloween</b>, and <b>6 Christmas</b>. Each has a gene power, Titan name, type egg, habitat, and signature art. Tap any name to open its species file.</p>
        <div class="wiki-hybrid-list">${seasonal.map((key) => `<button class="wiki-link" data-wiki-type="${key}"><b>${esc(ELEMENTS[key].name)}</b><span>${GENE_POWERS[key].icon} ${esc(GENE_POWERS[key].name)}</span></button>`).join('')}</div>
        <h3>Three new games</h3>
        <p><b>Green Toss</b> unlocks at <b>6 check-ins</b>, <b>Candy Crunch</b> at <b>14</b>, and <b>Holiday Lights</b> at <b>20</b>. All three pay coins and XP and appear in the Play screen as soon as they are earned.</p>`;
    },
  },
  {
    id: 'crossovers',
    icon: '🧩',
    title: 'Crossover sprites',
    summary: 'Fall Guys beans, Among Us crewmates, pocket monsters, and brick builders.',
    body: () => {
      const groups = [
        ['Fall Guys-inspired', ['fallbean', 'crownbean', 'hurdlebean'], 'Three wobbly beans with visors, crowns, and a serious case of the zoomies.'],
        ['Among Us-inspired', ['crewmate', 'impostor', 'ghostmate'], 'A helpful crew, one very suspicious crewmate, and a friendly ghost.'],
        ['Pocket monsters', ['voltling', 'emberling', 'bulblet', 'bubblet'], 'Four tiny elemental pals with ears, tails, bulbs, and shells.'],
        ['Brick builders', ['brickling', 'minipal', 'brickdragon', 'spacebuilder'], 'A stackable crew of studded builders, a minifigure, a brick dragon, and an astronaut.'],
      ];
      return `<p class="wiki-lede">Four crossover families landed in the Hollow: <b>${CROSSOVER_SPECIES.length} species</b> across <b>Fall Guys, Among Us, pocket monsters, and brick builders</b>. Each one is a full collectible with a gene, Titan, type egg, habitat, and signature silhouette.</p>
        ${groups.map(([title, keys, note]) => `<h3>${title}</h3><p>${note}</p><div class="wiki-hybrid-list">${keys.map((key) => `<button class="wiki-link" data-wiki-type="${key}"><b>${esc(ELEMENTS[key].name)}</b><span>${GENE_POWERS[key].icon} ${esc(GENE_POWERS[key].name)}</span></button>`).join('')}</div>`).join('')}
        <h3>How they play</h3>
        <p>The beans lean into bounce and game coins, the crewmates split between helpful tasks and night tricks, the pocket monsters cover Volt, Ember, Bloom, and Tide, and the brick builders bring sturdy needs and gift bonuses. Every species has at least one thriving habitat and its own breeding pair.</p>`;
    },
  },
  {
    id: 'dc',
    icon: '🦸',
    title: 'DC hero sprites',
    summary: 'The Justice League, Bat-family, Titans, and street-level heroes.',
    body: () => {
      const groups = [
        ['Founding duo', ['batman', 'superman'], 'Batman and Superman were already in the Hollow. They anchor the new DC hero roster.'],
        ['Justice League', ['wonderwoman', 'flash', 'greenlantern', 'aquaman', 'cyborg', 'martian'], 'The rest of the founding League: Amazon, speedster, ring-bearer, sea king, cyber hero, and Martian.'],
        ['Bat-family & Krypton', ['batgirl', 'nightwing', 'supergirl'], 'Two Gotham protectors and a Kryptonian cousin with a brighter cape.'],
        ['Teen Titans', ['dcraven', 'starfire', 'beastboy', 'bluebeetle', 'static'], 'The next generation: empathic magic, starbolts, wild shapes, scarab armor, and static charge.'],
        ['Street-level & magic', ['greenarrow', 'blackcanary', 'shazam', 'zatanna', 'constantine', 'swampthing'], 'Archers, fighters, and the strange corners of the DC universe.'],
      ];
      return `<p class="wiki-lede">The DC hero wave adds <b>${DC_SPECIES.length} new species</b>, joining Batman and Superman for a <b>${DC_SPECIES.length + 2}-hero roster</b>. Each one is a full collectible with a gene, Titan, type egg, habitat, and signature silhouette.</p>
        ${groups.map(([title, keys, note]) => `<h3>${title}</h3><p>${note}</p><div class="wiki-hybrid-list">${keys.map((key) => `<button class="wiki-link" data-wiki-type="${key}"><b>${esc(ELEMENTS[key].name)}</b><span>${GENE_POWERS[key].icon} ${esc(GENE_POWERS[key].name)}</span></button>`).join('')}</div>`).join('')}
        <h3>How they play</h3>
        <p>The League covers game coins, gifts, XP, and slower needs. The Bat-family leans into night play and energy, the Titans mix bond and elemental bursts, and the street-level heroes bring chat coins, day payouts, and sturdy late-game bonuses. Every hero has at least one thriving habitat.</p>
        <h3>Heroic hybrids</h3>
        <p>Every new hero has a named breeding pair, from Amazon Star and Speed Surge to Scarab Gem and Green Mire. Their type eggs are available in the Nest, and their species files are linked above.</p>`;
    },
  },
  {
    id: 'multiverse',
    icon: '🌌',
    title: 'Marvel, myths, anime & cartoons',
    summary: 'Marvel heroes, mythical creatures, anime legends, cartoons, and a Hollow legend.',
    body: () => {
      const groups = [
        ['marvel', 'Marvel heroes with signature powers, bright costumes, and a team-up waiting to happen.'],
        ['mythic', 'Creatures from old stories, with horns, wings, tails, and very strong opinions about naps.'],
        ['anime', 'Anime legends with big hair, bigger hearts, and a training arc in the Hollow.'],
        ['cartoon', 'Cartoon pals with squash-and-stretch energy and a sound effect for every mood.'],
      ];
      const heroCount = groups.reduce((total, [group]) => total + WAVE_BY_GROUP[group].length, 0);
      return `<p class="wiki-lede">Four new families landed at once: <b>${heroCount} species</b> across <b>Marvel heroes, mythical creatures, anime legends, and cartoons</b>. Every one has its own palette, gene, Titan, type egg, habitat, hybrid, and signature silhouette.</p>
        ${groups.map(([group, note]) => `<h3>${WAVE_GROUPS[group].label}</h3><p>${note}</p><div class="wiki-hybrid-list">${WAVE_BY_GROUP[group].map((key) => `<button class="wiki-link" data-wiki-type="${key}"><b>${esc(ELEMENTS[key].name)}</b><span>${GENE_POWERS[key].icon} ${esc(GENE_POWERS[key].name)}</span></button>`).join('')}</div>`).join('')}
        <h3>Hollow legend</h3>
        <p>A fifth, rarer arrival anchors this wave: <b>ThatLadyBear</b>, the Hollow’s Mythic matriarch. She is species 329, with her own tiger-striped bear face, fangs, and teal wordmark plaque.</p>
        <div class="wiki-hybrid-list">${WAVE_BY_GROUP.legend.map((key) => `<button class="wiki-link" data-wiki-type="${key}"><b>${esc(ELEMENTS[key].name)}</b><span>${GENE_POWERS[key].icon} ${esc(GENE_POWERS[key].name)}</span></button>`).join('')}</div>
        <h3>How they play</h3>
        <p>The Marvel set leans into game coins, gifts, and team-ready bond. The myths bring tides, wings, riddles, and sturdy needs. Anime legends cover speed, day and night payouts, and training-style XP. Cartoons are the cozy option: snacks, joy, pets, and a surprising amount of plot armor.</p>`;
    },
  },
  {
    id: 'villains',
    icon: '😈',
    title: 'Marvel & DC villains',
    summary: 'Ten Marvel villains and ten DC villains join the Hollow.',
    body: () => {
      const groups = [
        ['marvelvillain', 'Marvel villains with grand plans, dramatic capes, and a suspicious amount of confidence.'],
        ['dcvillain', 'DC villains who heard the heroes had all the fun and decided to crash the party.'],
      ];
      const villainCount = groups.reduce((total, [group]) => total + WAVE_BY_GROUP[group].length, 0);
      return `<p class="wiki-lede">The other side of the multiverse is here: <b>${villainCount} villains</b> across <b>Marvel and DC</b>. They are ordinary collectible species with their own genes, Titans, type eggs, habitats, hybrids, and signature art.</p>
        ${groups.map(([group, note]) => `<h3>${WAVE_GROUPS[group].label}</h3><p>${note}</p><div class="wiki-hybrid-list">${WAVE_BY_GROUP[group].map((key) => `<button class="wiki-link" data-wiki-type="${key}"><b>${esc(ELEMENTS[key].name)}</b><span>${GENE_POWERS[key].icon} ${esc(GENE_POWERS[key].name)}</span></button>`).join('')}</div>`).join('')}
        <h3>How they play</h3>
        <p>Villain genes favor night payouts, game coins, gifts, and dramatic XP. Every villain has at least one home habitat and a named hybrid, and all twenty can be bought as type eggs in the Nest.</p>`;
    },
  },
  {
    id: 'heroes',
    icon: '🦸',
    title: 'Heroes, villains & anti-heroes',
    summary: `${HERO_SPECIES.length} new signatures across all three sides of the cape.`,
    body: heroWaveBody,
  },
  {
    id: 'disney',
    icon: '🏰',
    title: 'Disney signature collection',
    summary: `${DISNEY_TOTAL} Disney characters across seven groups.`,
    body: disneyWaveBody,
  },
  {
    id: 'carebears',
    icon: '🌈',
    title: 'Care Bears & Cousins',
    summary: `${CARE_BEAR_TOTAL} classic Care Bears, Cousins, and extended-family favourites with Care Packages.`,
    body: careBearWaveBody,
  },
  {
    id: 'wwe',
    icon: '🏆',
    title: 'WWE superstars',
    summary: `${WWE_TOTAL} legends, superstars, women’s champions, tag teams, and NXT stars with original ring gear.`,
    body: wweWaveBody,
  },
  {
    id: 'ponies',
    icon: '🦄',
    title: 'My Little Pony',
    summary: `${PONY_TOTAL} ponies, including 50 background favourites and 15 royal leaders, with check-in and task coin bonuses.`,
    body: ponyWaveBody,
  },
  {
    id: 'tvlegends',
    icon: '📺',
    title: 'TV Legends',
    summary: `${TV_LEGACY_TOTAL} characters in full-show casts across prestige, sitcom, sci-fi, fantasy, and animated TV.`,
    body: tvLegacyWaveBody,
  },
  {
    id: 'netflix',
    icon: '🎬',
    title: 'Netflix animation wing',
    summary: `${NETFLIX_TOTAL} characters across 10 Netflix Anime and 10 Netflix Toons shows, three per show.`,
    body: netflixWaveBody,
  },
  {
    id: 'fourrealms',
    icon: '🌗',
    title: 'Horror, Light & Darkness',
    summary: `${REALM_TOTAL} horror, dark horror, light, and darkness sprites.`,
    body: realmWaveBody,
  },
  {
    id: 'kingdomhearts',
    icon: '🗝️',
    title: 'Kingdom Hearts',
    summary: `${KH_TOTAL} Keyblade wielders, Nobodies, Wayfinders, Seekers, and Disney-world characters.`,
    body: kingdomHeartsWaveBody,
  },
  {
    id: 'legends',
    icon: '🌍',
    title: 'Crossover legends',
    summary: `${LEGEND_TOTAL} characters across games, cartoons, and horror.`,
    body: legendWaveBody,
  },
  {
    id: 'pokedex',
    icon: '🔴',
    title: 'Pokédex: 1,025 species',
    summary: 'Every base species from Bulbasaur to Pecharunt, across all 18 types.',
    body: () => {
      const typeCounts = {};
      POKEDEX_SPECIES.forEach((key) => (POKEDEX_META[key].types || []).forEach((type) => {
        typeCounts[type] = (typeCounts[type] || 0) + 1;
      }));
      const samples = ['pdx001', 'pdx025', 'pdx658', 'pdx778', 'pdx959', 'pdx1007', 'pdx1025'];
      return `<p class="wiki-lede">The Hollow now holds all <b>${POKEDEX_SPECIES.length} base Pokémon species</b> across all 18 standard types, from Bulbasaur to Pecharunt.</p>
        <p>Each one is a full collectible with its own type egg, gene power, Titan name, habitats, greeting, and <b>Bond</b> hybrid. The art is original vector work shaped by each species' type and body plan — no official game sprites are imported.</p>
        <h3>Every type is represented</h3>
        <div class="wiki-hybrid-list">${Object.entries(PDX_TYPES).map(([type, meta]) => `<span class="chip">${meta.name} · ${typeCounts[type] || 0}</span>`).join('')}</div>
        <h3>Meet a few</h3>
        <div class="wiki-hybrid-list">${samples.map((key) => {
          const meta = POKEDEX_META[key];
          return `<button class="wiki-link" data-wiki-type="${key}"><b>${esc(ELEMENTS[key].name)}</b><span>${meta.types.map((type) => PDX_TYPES[type].name).join(' · ')} · ${PDX_REGIONS[meta.gen] || ''}</span></button>`;
        }).join('')}</div>
        <h3>How to find any species</h3>
        <p>Search a name in the species archive or use the type search above. In the Nest, every species belongs to a type egg; the type shop now shows 60 eggs at a time, with more on demand. The full archive can also be searched from the Wiki.</p>`;
    },
  },
  {
    id: 'fortnite',
    icon: '🎮',
    title: 'Fortnite roster: current & legacy',
    summary: `${FORTNITE_TOTAL} sprites covering the current pass and multiple headliners from every past season, Chapter 1 to Chapter 5.`,
    body: () => {
      const groups = [
        ['Chapter 7 Season 3 · Runners', ['guardian', 'voidblade'], 'The two original headliners from the sprite-extraction season.'],
        ['Chapter 6 Season 1 · Hunters', ['nyanja', 'jade', 'kendo', 'shadowbladehope', 'daigo', 'herobaymax', 'nightrose', 'godzilla'], 'Includes the Godzilla Evolved quest outfit.'],
        ['Chapter 6 Season 2 · Lawless', ['cassidy', 'joss', 'fletcher', 'valentina', 'bigdill', 'keisha', 'subzero', 'midas'], 'Includes the mid-season Outlaw Midas.'],
        ['Chapter 6 · Galactic Battle', ['evie', 'poe', 'wookiee', 'palpatine', 'grievous'], 'The Star Wars mini-season pass, including General Grievous.'],
        ['Chapter 6 Season 3 · Super', ['robin', 'haylee', 'ziggy', 'synthwave', 'lightrider', 'morganmyst'], 'Superman already has a species file, so he completes this pass without a duplicate.'],
        ['Chapter 6 Season 4 · Shock ’N Awesome', ['spartan', 'yoomi', 'agentpatch', 'mae', 'ripp', 'onyxwinter', 'greenranger', 'megazord'], 'Includes the mid-season Dino Megazord.'],
        ['Chapter 6 · The Simpsons', ['marge', 'blinkyfish', 'ned', 'homer', 'springfieldpeely'], 'The Springfield mini-season, including Springfielder Peely.'],
      ];
      const rosterCount = groups.reduce((total, [, keys]) => total + keys.length, 0);
      return `<p class="wiki-lede">The Hollow now holds <b>${FORTNITE_TOTAL} Fortnite sprites</b>: <b>${FORTNITE_SPECIES.length} current Chapter 6/7 pass species</b> and <b>${FORTNITE_LEGACY_TOTAL} Legacy headliners</b> spanning <b>every past season from Chapter 1 through Chapter 5</b>.</p>
        <p>The current roster covers Chapter 6 from Hunters through The Simpsons, including Godzilla Evolved, Outlaw Midas, Dino Megazord, and Springfielder Peely. The Legacy roster adds the old island eras: Chapter 1’s Renegade Raider, Black Knight, Drift, Peely, and Season X; Chapter 2’s agents and spies; Chapter 3’s chrome storm; Chapter 4’s wild pass; and Chapter 5’s mythic chapter.</p>
        ${groups.map(([title, keys, note]) => `<h3>${title}</h3><p>${note}</p><div class="wiki-hybrid-list">${keys.map((key) => `<button class="wiki-link" data-wiki-type="${key}"><b>${esc(ELEMENTS[key].name)}</b><span>${GENE_POWERS[key].icon} ${esc(GENE_POWERS[key].name)}</span></button>`).join('')}</div>`).join('')}
        <h3>🪂 Fortnite Legacy · ${FORTNITE_LEGACY_TOTAL} past-season headliners</h3>
        <p>Every past season is represented, with at least one headliner per season from Chapter 1 Season 1 through Chapter 5 Remix. Each Legacy sprite is a normal type egg with its own season badge, gene, Titan, habitat, and named hybrid.</p>
        ${FORTNITE_LEGACY_CHAPTER_ORDER.map((chapter) => {
          const meta = FORTNITE_LEGACY_GROUPS[chapter];
          const keys = FORTNITE_LEGACY_BY_CHAPTER[chapter];
          return `<h3>${meta.icon} ${esc(meta.label)} · ${keys.length}</h3><p>${esc(meta.note)}</p><div class="wiki-hybrid-list">${keys.map((key) => `<button class="wiki-link" data-wiki-type="${key}"><b>${esc(ELEMENTS[key].name)}</b><span>${esc(ELEMENTS[key].fortniteSeason)} · ${GENE_POWERS[key].icon} ${esc(GENE_POWERS[key].name)}</span></button>`).join('')}</div>`;
        }).join('')}
        <h3>How they play</h3>
        <p>Current genes lean into gifts, game coins, night bonuses, and bond. Legacy genes follow their chapter: Chapter 1 speeds gifts, Chapter 2 favors night games, Chapter 3 boosts game coins, Chapter 4 raises XP, and Chapter 5 mixes night payouts with XP. Every species is available as its own egg in the Nest, and each one has at least one thriving habitat. The new hybrid pairs are recorded in the breeding codex.</p>
        <p>Collect <b>${SECRET_SPECIES_META.seasonkeeper.collectionSecret.count} Legacy species</b> to open the <b>Season Keeper</b> secret, and <b>${SECRET_SPECIES_META.riftchampion.collectionSecret.count}</b> to earn the exotic <b>Rift Champion</b>.</p>`;
    },
  },
  {
    id: 'spritevault',
    icon: '🎨',
    title: 'Fortnite Sprite field guide',
    summary: 'All base sprites and every finish variant, including the Sprite Puffle finish catalog.',
    body: () => {
      const items = [
        ['water', 'Water Sprite'], ['air', 'Air Sprite'], ['earth', 'Earth Sprite'],
        ['dash', 'Dash Sprite'], ['superman', 'Superman Sprite'], ['fire', 'Fire Sprite'],
        ['fishy', 'Fishy Sprite'], ['duck', 'Duck Sprite'], ['ghost', 'Ghost Sprite'],
        ['demon', 'Demon Sprite'], ['king', 'King Sprite'], ['striker', 'Striker Sprite'],
        ['aura', 'Aura Sprite'], ['dream', 'Dream Sprite'], ['punk', 'Punk Sprite'],
        ['boss', 'Boss Sprite'], ['seven', 'Seven Sprite'], ['peely', 'Peeky Peely Sprite'],
        ['lootllama', 'Lootin’ Llama Sprite'], ['zeropoint', 'Zero Point Sprite'],
        ['burntpb', 'Burnt Peanut Sprite'], ['grim', 'Grim Sprite'], ['batman', 'Batman Sprite'],
        ['vini', 'Vini Jr. Sprite'], ['pollo', 'Pollo Sprite'], ['wick', 'John Wick Sprite'],
        ['ironmouse', 'Ironmouse Sprite'],
      ];
      const seen = new Set(items.map(([key]) => key));
      [...VARIANT_FAVORITES, ...VARIANT_GENERIC].forEach(([key, label]) => {
        if (ELEMENTS[key] && !seen.has(key)) { seen.add(key); items.push([key, label]); }
      });
      const puffleRows = typeof SPRITE_PUFFLE_FAMILY !== 'undefined' ? SPRITE_PUFFLE_FAMILY : [];
      const variantCount = items.length * FINISH_KEYS.length;
      return `<p class="wiki-lede">The Fortnite Sprite family is now catalogued end to end: <b>${items.length} base sprites</b> and <b>${variantCount} named finish variants</b>. The list includes the original headliners and the named variant families that already live in the Hollow.</p>
        <p>In Fortnite these are separate item names. In Sprite Hollow, the base name is a collectible species and the color adjective is one of the ${FINISH_KEYS.length} <b>finishes</b>. That means every variant below is possible on the same species — a Gold Water Sprite, a Galaxy Batman Sprite, a Quack Lootin’ Llama, a Cheat Master 8-Bit Sprite, and so on. Finishes tint the whole body, add an overlay, and grant their own bonus.</p>
        <h3>Base sprites</h3>
        <div class="wiki-hybrid-list">${items.map(([key, label]) => `<button class="wiki-link" data-wiki-type="${key}"><b>${label}</b><span>${GENE_POWERS[key].icon} ${esc(GENE_POWERS[key].name)}</span></button>`).join('')}</div>
        <h3>The ${FINISH_KEYS.length} finishes</h3>
        <div class="wiki-hybrid-list">${FINISH_KEYS.map((key) => `<div class="wiki-habitat-row"><span class="wh-emoji">${FINISHES[key].icon}</span><span class="wh-copy"><b>${FINISHES[key].name}</b><span>${esc(FINISHES[key].bonus)}</span></span></div>`).join('')}</div>
        <p>About 15% of eggs hatch with a finish. Merging can pass a parent’s finish to the child. A finish is separate from shiny and can stack with it, plus genes, combos, and evolutions.</p>
        ${puffleRows.length ? `<h3>Sprite Puffle finishes</h3>
        <p>Every one of the ${puffleRows.length} Sprite Puffle family species can wear all ${FINISH_KEYS.length} finishes. The finish layers over the Puffle’s selected style, so a Gold Frost Puffle and a Cursed Frost Puffle keep the same silhouette with a different shell.</p>
        <div class="wiki-habitat-table">${puffleRows.map((row) => `<div class="wiki-habitat-row" style="align-items:flex-start"><span class="wh-emoji">${row.icon}</span><span class="wh-copy"><b>${esc(row.name)}</b><span class="row" style="flex-wrap:wrap;gap:4px;margin-top:4px">${FINISH_KEYS.map((finishKey) => `<span class="chip" style="font-size:9.5px">${FINISHES[finishKey].icon} ${FINISHES[finishKey].name} ${esc(row.short || row.name)}</span>`).join('')}</span></span></div>`).join('')}</div>` : ''}
        <h3>All ${variantCount} variants</h3>
        <p>Every base sprite crossed with every finish. These are catalog names, not extra species files; the finish system applies them to the base species.</p>
        <div class="wiki-habitat-table">${items.map(([key, label]) => `<div class="wiki-habitat-row" style="align-items:flex-start"><span class="wh-emoji">${FINISHES[FINISH_KEYS[0]].icon}</span><span class="wh-copy"><b>${label}</b><span class="row" style="flex-wrap:wrap;gap:4px;margin-top:4px">${FINISH_KEYS.map((finishKey) => `<span class="chip" style="font-size:9.5px">${FINISHES[finishKey].icon} ${FINISHES[finishKey].name} ${label}</span>`).join('')}</span></span></div>`).join('')}</div>
        <p class="tiny muted">Every base sprite keeps its existing genes, Titans, habitats, and hybrids.</p>`;
    },
  },
  {
    id: 'eggs',
    icon: '🥚',
    title: 'Eggs & hatching',
    summary: 'Wild eggs, type eggs, warming, and what happens when the shell breaks.',
    body: () => `<p class="wiki-lede">Eggs are the start of every sprite's story. There are three wild-egg tiers, a type egg for every species, and the Mythic Egg at the top of the Nest.</p>
      <h3>Wild eggs</h3>
      <p>The <b>Meadow Egg</b> costs ${EGG_TIERS.common.price} coins, the <b>Wild Egg</b> costs ${EGG_TIERS.wild.price}, and the <b>Prism Egg</b> costs ${EGG_TIERS.prism.price}. Higher tiers improve mutation odds and start at a higher generation. The element is random.</p>
      <h3>Type eggs</h3>
      <p>Type eggs are priced per species and always hatch that exact species. This is the reliable way to collect a specific look, habitat specialist, or hybrid parent.</p>
      <h3>Shiny eggs</h3>
      <p>Any egg, at any tier, can arrive as a <b>✨ Shiny Egg</b>. The species or puffle inside is still random; the shell simply carries the shiny roll already, so its hatch is guaranteed to sparkle. Shiny eggs use the same bonuses as a hatch roll — generation, hybrids, combos, mutations, and finishes — and a dedicated shimmer plays when one joins the Nest.</p>
      <h3>Warming</h3>
      <p>Tap the egg to warm it. The shell cracks in stages, and when the bar reaches 100% the egg is ready. Hatching adds the baby to your collection and gives a small coin and XP bonus. The <b>Mythic Egg</b> adds an animated rarity reveal before the final break.</p>`,
  },
  {
    id: 'shine',
    icon: '✨',
    title: 'Shiny sprites & finishes',
    summary: 'Two different kinds of sparkle, and how to stack them.',
    body: () => `<p class="wiki-lede"><b>Shiny</b> and a <b>finish</b> are separate traits. A sprite can have neither, one, or both.</p>
      <h3>Shiny</h3>
      <p>Any egg can arrive as a shiny egg. The base chance is 6%, with small bonuses from generation, hybrids, combos, mutations, and finishes. A shiny egg shell sparkles in the Nest and its hatch is guaranteed shiny. Eggs that were not shiny when they arrived still get the same roll when they hatch, so the total chance is unchanged. Merging starts at 16% and rises with every merge; shiny parents, hybrids, and mutations push it higher. A shiny sprite gets an extra sparkle overlay.</p>
      <h3>Finishes</h3>
      <p>A finish retints the whole body and adds an overlay and bonus. About 15% of eggs carry one; merges can pass a parent's finish to the child. The ${FINISH_KEYS.length} finishes are:</p>
      <div class="row" style="flex-wrap:wrap;gap:5px;justify-content:flex-start">${wikiFinishList()}</div>
      <p style="margin-top:9px">Finishes stack with gene powers, habits, combos, evolutions, and shiny. A Gummy Galaxy Dragon with a combo can carry a surprising number of bonuses at once.</p>`,
  },
  {
    id: 'merging',
    icon: '🧬',
    title: 'Merging & hybrids',
    summary: 'Parent requirements, costs, twins, combos, and the hybrid table.',
    body: () => `<p class="wiki-lede">Merging combines two grown sprites into a new egg. Both parents must be <b>level 3 or higher</b> and rested.</p>
      <h3>Cost & rest</h3>
      <p>A merge costs <b>70 coins plus 25 per parent generation</b>. After the egg appears, both parents rest for <b>60 seconds</b>. The child inherits an element, breed, colours, personality, and possibly a mutation from its parents.</p>
      <h3>Hybrids</h3>
      <p>Certain element pairs have a named hybrid, such as Steam, Eclipse, Twilight, Storm, Glacier, Solstice, and Prismheart. When an egg is a hybrid, its type name changes and it inherits the hybrid's palette, pattern, and accessory if a special combo is rolled.</p>
      <h3>Odds that improve</h3>
      <ul class="wiki-list">
        <li><b>Twins</b> start at 5% and rise with every merge.</li>
        <li><b>Special combos</b> start at 4% and rise with every merge.</li>
        <li><b>Shiny</b> starts at 16% for merges and is boosted by shiny parents and hybrid pairs.</li>
      </ul>
      <p>Higher-generation parents cost more but pass on a small XP bonus and can contain richer colour and mutation history.</p>`,
  },
  {
    id: 'breeding',
    icon: '🧬',
    title: 'Breeding codex',
    summary: 'Every hybrid pair, its signature child, and the genes it inherits.',
    body: () => breedingGuideBody(),
  },
  {
    id: 'growth',
    icon: '🌟',
    title: 'Growth, Titans & evolution',
    summary: `Levels, stages, diet affinities, and the ${EVOLUTION_FORM_KEYS.length} evolution forms.`,
    body: () => `<p class="wiki-lede">Sprites level up by doing things with you. Levels unlock new life stages and, eventually, a Titan name.</p>
      <h3>Stages</h3>
      <p><b>${['Egg', ...STAGE_ORDER.map((stage) => STAGE_LABELS[stage])].join(' → ')}</b> at levels 1 / ${STAGE_ORDER.map((stage) => STAGE_LEVEL[stage]).slice(1).join(' / ')}. Every level pays 12 coins and raises joy and bond. Older stages grow larger, get a sparkle aura, and carry the species' Titan name.</p>
      <p>The named stages end at ${STAGE_LABELS.celestial} level ${STAGE_LEVEL.celestial.toLocaleString()}. Above it the ladder keeps going as ${STAGE_LADDER_TOTAL.toLocaleString()} numbered stages of ${STAGE_LADDER_SPAN} levels each, across ten epochs — ${STAGE_LADDER_EPOCHS.join(', ')} — up to level ${MAX_LEVEL.toLocaleString()}.</p>
      <h3>Fast XP</h3>
      <p>The best XP comes from matching the sprite's habitat, then playing games, feeding, and sleeping. Petting is small but repeatable. Gene powers, finishes, combos, generation, and habitat bonuses all multiply the final amount.</p>
      <h3>Food evolution</h3>
      <p>Feeding builds four diet affinities, shown on every sprite's detail sheet: <b>Hearty, Sweet, Eerie, and Wild</b>. At level 10, a sprite with 12 points in a path can evolve into one of ${EVOLUTION_FORM_KEYS.length} permanent forms: classic diet evolutions, ${CP_PUFFLE_TYPE_COUNT} Club Penguin puffle colours, ${CP_PUFFLE_CREATURE_COUNT} Puffle Creatures, and one regional form for each of the eight <b>World Kitchen</b> cuisines. A favourite dish adds an extra affinity point. Each evolution adds its own silhouette and power.</p>`,
  },
  {
    id: 'care',
    icon: '💛',
    title: 'Care, bond & sleep',
    summary: 'Needs, affection, bedroom cycles, and the dream journal.',
    body: () => `<p class="wiki-lede">A sprite has four needs: <b>Food, Rest, Joy, and Clean</b>. They decay in real time, even while the game is closed.</p>
      <h3>The care dock</h3>
      <p>Feed from the pantry or market, play a game, give a bubble bath, tuck in for a nap, open the bedroom with <b>Bed</b>, or talk. Each action raises bond and XP. Petting the active sprite is free and has a short cooldown.</p>
      <h3>Bond</h3>
      <p>Bond grows through petting, feeding, play, baths, chats, and bedtime. Higher bond unlocks warmer greetings and the <b>Inseparable</b> tier. Some gene powers add extra bond from petting.</p>
      <h3>Sleep</h3>
      <p>A tuck-in runs <b>two 90-second sleep cycles</b>. Waking restores energy and pays bond and XP based on completed cycles. Night tuck-ins pay extra. Every wake creates a dream that is saved to the sprite and to the bedroom's <b>Dream Journal</b>, which keeps the last 100 dreams.</p>`,
  },
  {
    id: 'checkins',
    icon: '📅',
    title: 'Check-ins, streaks & goals',
    summary: 'Four daily windows, weekly tracks, monthly milestones, and year streaks.',
    body: () => `<p class="wiki-lede">The Today screen runs the Hollow's calendar. There are four check-in windows each day: <b>morning, afternoon, evening, and night</b>.</p>
      <h3>Daily check-ins</h3>
      <p>Each window pays coins and can drop a pantry snack. The first check-in of the day always stocks one pantry food and keeps the daily streak alive. During a holiday event it also stocks that event's themed treat and pays the holiday coin bonus. Four windows means four chances to earn, and the streak is about showing up, not staying online.</p>
      <h3>Friday crate &amp; monthly secret</h3>
      <p>Every Friday's weekly event gives a free crate with coins, snacks, and pantry food. The first Friday crate you open each calendar month also pays <b>100 coins plus 5 per check-in day that month</b> (up to 150), stocks three more pantry foods, unlocks one new monthly food with two extra of it, and carries your choice of one locked Secret Vault sprite.</p>
      <h3>Every-other-day quiz</h3>
      <p>A small type quiz appears every other calendar day at a random morning-to-night time. Answering it is optional and just for fun; it is not a gate on the Friday crate or the monthly secret.</p>
      <h3>Weekly & monthly</h3>
      <p>Weekly check-ins unlock snack bundles, a wild sprite at 8, and a rare elderly sprite at 16. Monthly milestones and a yearly mythic elderly sprite reward longer consistency. Week, month, and year counters track streaks separately.</p>
      <h3>Daily goals</h3>
      <p>Four rotating tasks each day pay coins and XP. Weekly and monthly goals add bigger targets. They draw from the same actions you already do: pet, feed, chat, bathe, nap, game, warm eggs, hatch, and merge.</p>`,
  },
  {
    id: 'food',
    icon: '🍲',
    title: 'Food, pantry & wardrobe',
    summary: `${FOOD_KEYS.length - 1} market foods, the gift-only Starpath Feast, ${SNACK_KEYS.length} free snacks, and warm clothes.`,
    body: () => `<p class="wiki-lede">The feed sheet has two food sources: the <b>market</b>, where you spend coins, and the <b>pantry</b>, where bought food waits.</p>
      <h3>Market & pantry</h3>
      <p>The guide lists <b>${FOOD_KEYS.length} foods</b> across seven categories: <b>produce, meat, vegetables, drinks, desserts, meals, and treats</b>. ${FOOD_KEYS.length - 1} are market stock; the extra entry is the arcade-only <b>Starpath Feast</b>. Feeding from the pantry consumes the item and builds diet affinities toward evolution. The <b>World Kitchen</b> guide groups ${WORLD_FOOD_KEYS.length} of them by region, while the <b>Anime & Trainer Kitchen</b> covers the newest menu.</p>
      <p>The <b>Starpath Feast</b> comes from arcade bonus gifts and month gifts. It advances the active sprite to its next growth milestone (${GROWTH_MILESTONES.map((n) => n.toLocaleString()).join(', ')}) and is not sold in the market.</p>
      <p>The full <b>Food &amp; snacks</b> guide lives on the Sprites screen. It lists every item with its effects, diet affinity, source, pantry count, and first-Friday-crate lock status.</p>
      <h3>Snacks</h3>
      <p>Ten candy-tagged treats — including cotton candy, candy canes, gumballs, and toffee chews — also build a sprite's <b>Sugar</b>. At 3 sugar, the sprite transforms into a random candy species and sugar resets to 0.</p>
      <p>There are <b>${SNACK_KEYS.length} free snacks</b>, split between sweet, savory, fresh, and drink types. Check-ins and gifts can drop them, and they are useful for a quick hunger or joy bump.</p>
      <h3>Monthly foods</h3>
      <p>Eight premium foods are sealed inside the first Friday crate of each month: Honeycomb Cake, Moonberry Shake, Starfruit Pie, Dumpling Boat, Lagoon Stew, Aurora Bun, Solar Curry, and Cloud Sorbet. Open the Friday crate on Today to unlock the next one; locked monthly foods stay hidden from the market.</p>
      <h3>Warm clothes</h3>
      <p>Cold and wet weather drains energy, joy, and cleanliness faster. A scarf is free; a wool beanie, mittens, and a snow parka are bought once for the whole Hollow and can be worn by anyone. The Chilly/Cozy chip opens the wardrobe.</p>`,
  },
  {
    id: 'worldkitchen',
    icon: '🌍',
    title: 'World Kitchen',
    summary: `${WORLD_FOOD_KEYS.length} regional dishes across eight cuisines, linked to every pantry card.`,
    body: worldKitchenBody,
  },
  {
    id: 'animekitchen',
    icon: '🍥',
    title: 'Anime & Trainer Kitchen',
    summary: `${ANIME_KITCHEN_KEYS.length} anime dishes, ${TRAINER_KITCHEN_KEYS.length} Trainer foods, and ${ANIME_TRAINER_SNACK_TOTAL} snacks.`,
    body: animeKitchenBody,
  },
  {
    id: 'weather',
    icon: '🌦️',
    title: 'Seasons, weather & climate',
    summary: 'The real calendar, every habitat, fourteen climates, and cozy clothes.',
    body: () => `<p class="wiki-lede">The Hollow follows the real date and time. Dawn, day, dusk, and night tint the stage; spring, summer, autumn, and winter change its colours and weather pool.</p>
      <h3>Weather</h3>
      <p>Spring brings petals and rain, summer heat and storms, autumn leaves and fog, winter snow and frost. Weather changes every three hours and is drawn over the habitat.</p>
      <h3>Climate</h3>
      <p>Choose <b>Temperate, Tropical, Arid, Arctic, or Highland</b> in the Studio. Climate shifts the weather odds and even changes what a season is called — tropical winter becomes the wet season. <b>Switching climates is free.</b></p>
      <h3>Cozy checks</h3>
      <p>Cold and wet weather drains needs faster. Wear warm clothes, or keep an eye on the Chilly chip and bring the sprite inside for a bath and a nap.</p>`,
  },
  {
    id: 'games',
    icon: '🎮',
    title: 'Games, gifts & coins',
    summary: 'Twelve minigames, arcade bonus gifts, monthly prizes, and the fastest ways to earn.',
    body: () => `<p class="wiki-lede">Coins come from check-ins, games, gifts, petting, care, and level-ups. Games are the most active source.</p>
      <h3>Twelve games</h3>
      <p><b>Treat Catch, Pulse Match, Sprite Says, and Coin Dig</b> are always open. <b>Nectar Pop</b> unlocks at 4 check-ins, <b>Green Toss</b> at 6, <b>Moon Match</b> at 12, <b>Candy Crunch</b> at 14, and <b>Holiday Lights</b> at 20.</p>
      <p><b>Rune Slide, Zombie Siege, and Hollow Duel</b> are the three Arcade challenges. Rune Slide is a sliding puzzle with a visible order strip and green placement hints; you have two minutes to finish three boards. Zombie Siege is a three-lane horde defense, and Hollow Duel is a timed strike-and-guard fight. They are always open, and every game pays coins and XP to the active sprite, plus joy and bond, scaled by score.</p>
      <h3>District quests &amp; Season Charge</h3>
      <p>There are <b>${typeof BIOME_QUEST_KEYS !== 'undefined' ? BIOME_QUEST_KEYS.length : 13} three-step district lines</b>, one for every GTA district and Hollow exotic biome. Each one is now a single-action loop, so a full line fits into one short visit.</p>
      <h3>How a line runs</h3>
      <p><b>1. Travel.</b> Open the district from Today → District quests or the Biome Atlas and press Travel. The trip is free and pays ${TRAVEL_COINS} coins. Progress only counts while you are standing in that district.</p>
      <p><b>2. Win one game.</b> Any completed game counts, whether it is a care-dock game, an Arcade challenge, a trail, or a sport. The step bar fills after one win.</p>
      <p><b>3. One care action.</b> Feed, play, walk, rub, throw, catch, bathe, nap, or talk once. The step bar fills after one action, then the final step unlocks the guardian.</p>
      <h3>The free guardian finale</h3>
      <p>The finale is a free guardian duel with no coin or energy cost and unlimited retries. You have <b>40 seconds</b>; each Strike scales with your sprite's Attack, Magic and Speed against the guardian's own HP and Defence, and the elemental chart tilts it — usually about four clean hits. The guardian's return hits barely dent your resolve, and a timeout simply offers another round. Winning pays the step reward plus a <b>150-coin guardian bonus</b>.</p>
      <h3>Season Charge</h3>
      <p>Every guardian win and every completed district adds <b>1 Season Charge</b>. At <b>3 charges</b>, a random event or Admin sprite egg is added to your Hollow automatically; it arrives <b>40% warmed</b> and is labelled as a Season Event Egg. The current charge, the next egg countdown, and the total event eggs earned are shown on the district sheet, the guardian gallery, and each guardian environment.</p>
      <p>Practice bouts count too. Open <b>Guardian gallery → any environment</b> to fight unlimited guardians, earn Season Charge, and lift bond and joy. The district finale and practice wins share the same charge meter.</p>
      <h3>Arcade bonus &amp; month gifts</h3>
      <p>Every <b>5,000 coins</b> earned in the three Arcade challenges fills a bonus gift. Gifts contain coins, a pantry food, and a snack; every third one also includes a <b>Starpath Feast</b>. The monthly track has three tiers at <b>5,000 / 12,000 / 25,000 arcade coins</b>, resetting on the first of the month. Higher tiers include one or two Starpath Feasts.</p>
      <p>A <b>Starpath Feast</b> is a gift-only food that advances the active sprite to its next growth milestone: level ${GROWTH_MILESTONES.map((n) => n.toLocaleString()).join(', ')}. It cannot be bought in the market and is never consumed by a max-level sprite.</p>
      <h3>Rarity play payouts</h3>
      <p>Every completed game pays <b>${GAME_COIN_BASE} coins + ${GAME_COIN_SCORE_VALUE} per point</b>, and the whole payout is capped at <b>${GAME_COIN_CAP} coins</b>. The active sprite's rarity bonus (<b>Common 1,500</b> through <b>Master 25,000</b>, up to <b>God 150,000</b>) is added before that cap, so today every tier pays <b>${GAME_COIN_CAP} coins</b>. The rarity number is a table value, not extra on top of the cap. The live fortnight's event is the one exception: its boost lands after the cap, and only on the challenge's own game.</p>
      <p><b>Common and Uncommon</b> sprites get a <b>25% gift-speed bonus</b>, which is not capped. <b>Special</b> combos, mutations, and shinies keep their normal payout, and gene, habit, finish, phase, and holiday bonuses are all folded in before the coin cap.</p>
      <h3>Gifts</h3>
      <p>Your active sprite wraps a gift every few minutes. Open it in the Hollow for XP, coins, snacks, or a brand-new environment. Gale sprites and some combos speed the timer up.</p>
      <h3>Spending</h3>
      <p>Coins buy eggs, food, clothes, habitat scenes, and merges. Type eggs are the reliable species purchase; the Mythic Egg is the high-risk, high-rarity splurge.</p>`,
  },
  {
    id: 'mortyspocket',
    icon: '🌌',
    title: "Morty's Pocket · ten families",
    summary: "Sprite Hollow's ten Puffle families, three forms each, twelve tiers, twelve finishes, six combos, nine regions and the Hollow Guardian Supreme.",
    body: () => wikiMortysPocketMarkup(),
  },
  {
    id: 'pufflenoms',
    icon: '🧸',
    title: 'The Pufflenoms · Dream Seed family',
    summary: 'Nineteen round, cloud-soft Pufflenoms across all twelve tiers, their abilities, favourites, ten finishes, nine environments, five kingdoms, the Rainbow Egg and the Great Puffleking.',
    body: () => wikiPufflenomsMarkup(),
  },
];

/* Morty's Pocket reads its own registry rather than a copy of it: families,
   tiers, finishes, combos, regions and the endgame all come from the wave. */
/* Finish swatches, shared by both wave guides. The tint is authored, but it
   lands inside a style attribute, so only a six-digit hex colour is let through. */
function wikiFinishSwatches(tints) {
  return (Array.isArray(tints) ? tints : [])
    .filter((tint) => /^#[0-9a-f]{6}$/i.test(String(tint || '')))
    .map((tint) => `<span title="${tint}" style="display:inline-block;width:14px;height:14px;border-radius:50%;border:1px solid rgba(0,0,0,.25);background:${tint};margin:0 2px;"></span>`)
    .join('');
}

function wikiMortysPocketMarkup() {
  const pocket = (typeof window !== 'undefined' && window.MORTYS_POCKET) || null;
  if (!pocket) return '<p>Morty\'s Pocket has not opened yet. Reload the Hollow and try again.</p>';
  const families = pocket.families.map((family) => `
    <h3>${family.icon} ${family.label} · ${family.element}</h3>
    <p><b>Path:</b> ${family.forms.join(' → ')}</p>
    <p><b>Growth ladder:</b> ${(family.stages || family.forms).join(' → ')}</p>
    <p><b>Tiers:</b> ${family.tiers.map((tier, index) => `${family.forms[index]} (${tier || 'unassigned'})`).join(' · ')}</p>
    <p><b>Skills:</b> ${family.skills.join(', ')}</p>
    <p><b>Ultimate:</b> ${family.ultimate} · <b>Passive:</b> ${family.passive}</p>
    <p><b>Favorite toy:</b> ${family.toy} · <b>Favorite games:</b> ${family.games.join(', ')}</p>
    <p><b>Finishes:</b> ${wikiFinishSwatches(pocket.finishes)}</p>
  `).join('');
  const combos = pocket.combos.map((combo) => `<li><b>${combo.name}</b> (${combo.pair}) — ${combo.effects.join(', ')}.</li>`).join('');
  const regions = pocket.regions.map((region) => `<li>${region.icon} <b>${region.name}</b> — ${region.role}.</li>`).join('');
  const bosses = pocket.bosses.map((boss) => `<li>${boss.icon} <b>${boss.name}</b> · ${boss.lair} — ${boss.blurb}</li>`).join('');
  const endgame = pocket.endgame;
  return `
    <p>${pocket.tagline} ${pocket.speciesCount} species are registered across all twelve collection tiers, and every one can be seen in any of the ${pocket.finishes.length} finishes.</p>
    <h3>The ten families</h3>
    ${families}
    <h3>Combos</h3>
    <ul>${combos}</ul>
    <h3>Regions</h3>
    <ul>${regions}</ul>
    <h3>Bosses</h3>
    <ul>${bosses}</ul>
    <h3>${endgame.icon} ${endgame.name}</h3>
    <p><b>${endgame.ability}</b>: ${endgame.abilityEffects.join(', ')}.</p>
    <p><b>Appearance:</b> ${endgame.appearance.join(' · ')}.</p>
    <p><b>Final quest:</b> ${endgame.quest} — ${endgame.requirements.join('; ')}. The last fight is <b>${endgame.finalBoss}</b>.</p>
  `;
}

/* The Pufflenom guide reads its own registry: species, tiers, abilities,
   favourites, finishes, environments, climates, seasons, kingdoms, the
   Rainbow Egg and the Great Puffleking all come from the wave. */
function wikiPufflenomsMarkup() {
  const family = (typeof window !== 'undefined' && window.PUFFLENOMS) || null;
  if (!family) return '<p>The Dream Seeds have not opened yet. Reload the Hollow and try again.</p>';
  const rows = family.species.map((entry) => `
    <h3>${entry.icon} ${entry.name} · ${entry.tier}</h3>
    <p><b>${entry.ability}:</b> ${entry.effects.join(', ')}.</p>
    <p><b>Passive ${entry.passive}:</b> ${entry.passiveText}</p>
    <p><b>Favorite dish:</b> ${entry.dish} · <b>Favorite toy:</b> ${entry.toy} · <b>Favorite games:</b> ${entry.games.join(', ')}</p>
  `).join('');
  const environments = family.environments.map((place) => `<li>${place.icon} <b>${place.name}</b> — ${place.blurb} <i>${place.climate} climate · ${place.season} season · ${place.kingdom}</i></li>`).join('');
  const kingdoms = family.kingdoms.map((kingdom) => `<li><b>${kingdom.name}</b> — ${kingdom.blurb}</li>`).join('');
  const endgame = family.endgame;
  const egg = family.rainbowEgg;
  return `
    <p>${family.blurb} ${family.speciesCount} species are registered, each in any of the ${family.finishes.length} finishes — ${family.variantCount} colourways.</p>
    <h3>Finishes</h3>
    <p>${wikiFinishSwatches(family.finishes)}</p>
    ${rows}
    <h3>Environments, climates and seasons</h3>
    <ul>${environments}</ul>
    <h3>Kingdoms</h3>
    <ul>${kingdoms}</ul>
    <h3>${egg ? `${egg.emoji} ${egg.name}` : '🌈 Rainbow Egg'}</h3>
    <p>${egg ? egg.desc : ''} It sells for ${egg ? egg.price : 320} coins and hatches a Legendary or Mythic Pufflenom.</p>
    <h3>${endgame.icon} ${endgame.name} · ${endgame.rarity}</h3>
    <p><b>${endgame.title}.</b> ${endgame.skills.join(', ')}.</p>
    <p><b>Appearance:</b> ${endgame.appearance.join(' · ')}.</p>
    <p><b>Signature ability:</b> ${endgame.ability}.</p>
  `;
}

function openWikiGuideIndex() {
  openSheet({
    title: '📖 Wiki guides',
    sub: 'Spritepedia · every page in the game',
    body: `<div class="wiki-article">${wikiGuideIndexMarkup()}<div class="wiki-footnote">Last edited by the Hollow archivist · Sprite Hollow field notes</div></div>`,
    onMount: (sheet, close) => {
      sheet.querySelectorAll('[data-wiki-guide]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const next = btn.dataset.wikiGuide;
          close();
          setTimeout(() => openWikiGuide(next), 30);
        });
      });
    },
  });
}

/* The in-game landing pages for the crawlable wiki. Anything that already has
   a full game surface opens that surface; the library never leaves the app. */
function openWikiPage(page) {
  if (page === 'atlas' || page === 'eggs') {
    if (typeof openHatchCodex === 'function') openHatchCodex();
    return;
  }
  if (page === 'native') { openWikiGuide('breedindex'); return; }
  if (page === 'families') { openWikiGuide('nativefamilies'); return; }
  if (page === 'guides') { openWikiGuideIndex(); return; }
  if (page === 'puffles') { openWikiGuide('animalpuffles'); return; }
  if (page === 'complete' && typeof App !== 'undefined' && typeof App.go === 'function') App.go('collection');
}

function openWikiGuide(id) {
  const guide = WIKI_GUIDES.find((g) => g.id === id);
  if (!guide) return;
  openSheet({
    title: `${guide.icon} ${guide.title}`,
    sub: 'Spritepedia · Hollow systems',
    body: `<div class="wiki-article">${guide.body()}<div class="wiki-footnote">Last edited by the Hollow archivist · Sprite Hollow field notes</div></div>`,
    onClose: () => { if (typeof Sfx !== 'undefined' && typeof Sfx.stopSummonCue === 'function') Sfx.stopSummonCue(); },
    onMount: (sheet, close) => {
      sheet.querySelectorAll('[data-wiki-guide]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const next = btn.dataset.wikiGuide;
          close();
          setTimeout(() => openWikiGuide(next), 30);
        });
      });
      sheet.querySelectorAll('[data-wiki-type]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const next = btn.dataset.wikiType;
          close();
          setTimeout(() => openWikiArticle(next), 30);
        });
      });
      sheet.querySelectorAll('[data-wiki-action="bonds"]').forEach((btn) => {
        btn.addEventListener('click', () => { close(); setTimeout(() => openBondCodex(), 160); });
      });
      sheet.querySelectorAll('[data-wiki-action="studio"]').forEach((btn) => {
        btn.addEventListener('click', () => { close(); setTimeout(() => openStudioSheet(), 160); });
      });
      sheet.querySelectorAll('[data-wiki-action="hatch"]').forEach((btn) => {
        btn.addEventListener('click', () => { close(); setTimeout(() => openHatchCodex(), 160); });
      });
      sheet.querySelectorAll('[data-wiki-action="breeder"]').forEach((btn) => {
        btn.addEventListener('click', () => { close(); setTimeout(() => openBreedingCodex(), 160); });
      });
      sheet.querySelectorAll('[data-wiki-action="muffles"]').forEach((btn) => {
        btn.addEventListener('click', () => { close(); setTimeout(() => { if (typeof openMuffleClans === 'function') openMuffleClans(); }, 160); });
      });
      sheet.querySelectorAll('[data-wiki-action="ruffles"]').forEach((btn) => {
        btn.addEventListener('click', () => { close(); setTimeout(() => { if (typeof openRuffleKingdom === 'function') openRuffleKingdom(); }, 160); });
      });
      /* The breed index is 972 rows long. Mount it through LazyGrid so only the
         rows in view exist, then let the search box rebuild that same grid. */
      const breedList = sheet.querySelector('[data-wiki-breed-index-list]');
      if (breedList && typeof LazyGrid === 'function' && typeof spriteBreedIndexRows === 'function') {
        const breedSearch = sheet.querySelector('[data-wiki-breed-search]');
        const breedCount = sheet.querySelector('[data-wiki-breed-count]');
        const breedGrid = new LazyGrid(breedList, { batchSize: 36, rootMargin: '500px 0px', virtual: true, windowSize: 144 });
        const paintBreeds = () => {
          const query = breedSearch ? breedSearch.value.trim().toLowerCase() : '';
          const rows = spriteBreedIndexRows();
          const filtered = query ? rows.filter((row) => {
            const tierKey = typeof spriteBreedTierKey === 'function' ? spriteBreedTierKey(row) : (row.eggRarity || row.rarity);
            const band = wikiNativeBreedIndexBand(tierKey);
            const text = `${row.name || ''} ${row.key || ''} ${row.short || ''} ${row.clan || ''} ${wikiNativeBreedIndexTierName(tierKey)} ${band ? band.name : ''}`.toLowerCase();
            return text.includes(query);
          }) : rows;
          breedGrid.reset(filtered, wikiNativeBreedIndexRowHTML);
          if (breedCount) breedCount.textContent = `${filtered.length.toLocaleString()} of ${rows.length.toLocaleString()} breeds`;
        };
        breedSearch?.addEventListener('input', paintBreeds);
        breedList.addEventListener('click', (event) => {
          const btn = event.target instanceof Element ? event.target.closest('[data-wiki-type]') : null;
          if (!btn) return;
          close();
          setTimeout(() => openWikiArticle(btn.dataset.wikiType), 30);
        });
        paintBreeds();
      }
      /* The rarity frame guide's filter row jumps the sheet to a frame family. */
      sheet.querySelectorAll('[data-frame-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const section = sheet.querySelector(`[data-frame-section="${btn.dataset.frameFilter}"]`);
          if (!section) return;
          section.scrollIntoView({ block: 'start' });
        });
      });
      /* One cue at a time, played right from the card. A second press stops it,
         and leaving the guide releases whatever is still ringing. */
      sheet.querySelectorAll('[data-wiki-cue]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (typeof Sfx === 'undefined' || typeof Sfx.summonCue !== 'function') return;
          const key = btn.dataset.wikiCue;
          const isOn = btn.classList.contains('is-playing');
          Sfx.stopSummonCue();
          sheet.querySelectorAll('[data-wiki-cue]').forEach((other) => {
            other.classList.remove('is-playing');
            other.textContent = '\u25b6 Play';
          });
          if (isOn) return;
          Sfx.summonCue(key);
          btn.classList.add('is-playing');
          btn.textContent = '\u275a\u275a Stop';
          const tier = typeof TYPE_EGG_RARITIES !== 'undefined' ? TYPE_EGG_RARITIES[key] : null;
          toast(`${tier && tier.name ? tier.name : key} cue \u00b7 ${Sfx.summonCueLength(key)}s`, tier && tier.icon ? tier.icon : '\u{1F3B5}');
        });
      });
      sheet.querySelectorAll('[data-world-evo-open]').forEach((btn) => {
        btn.addEventListener('click', () => { close(); setTimeout(() => openWorldEvolutionAtlas(), 160); });
      });
      sheet.querySelectorAll('[data-world-evo-env]').forEach((btn) => {
        btn.addEventListener('click', () => { close(); setTimeout(() => openWorldEvolutionAtlas({ environment: btn.dataset.worldEvoEnv }), 160); });
      });
      sheet.querySelectorAll('[data-biome-travel]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const key = btn.dataset.biomeTravel;
          const trip = Actions.setTheme({ scene: key });
          close();
          App.go('hollow');
          toast(`${SCENES[key].emoji} ${SCENES[key].name} · type biome active${trip && trip.coins ? ` · +${trip.coins} coins` : ''}.`, '🧭');
        });
      });
      sheet.querySelectorAll('[data-world-food]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const key = btn.dataset.worldFood;
          close();
          setTimeout(() => openFoodDetail('food', key), 30);
        });
      });
      sheet.querySelector('[data-breeding-open]')?.addEventListener('click', () => {
        close();
        setTimeout(() => openBreedingCodex(), 30);
      });
    },
  });
}

function openWikiArticle(key) {
  const el = ELEMENTS[key];
  if (!el) return;
  const tier = TYPE_EGG_RARITIES[typeEggRarity(key)];
  const power = GENE_POWERS[key];
  const price = TYPE_EGG_PRICE[key];
  const hybrids = hybridsFor(key);
  const habitats = wikiHabitats(key);
  const vaultSecret = isSecretSpecies(key);
  const secretVariant = el.variantFamily === 'secret';
  const master = key === MASTER_CHEAT_SPECIES;
  const parentTypes = typeof parentTypesForSpecies === 'function' ? parentTypesForSpecies(key) : [];
  const muffleClan = el.muffleClan && typeof MUFFLE_CLANS !== 'undefined'
    ? MUFFLE_CLANS.find((clan) => clan.id === el.muffleClan) || null : null;
  const ruffleFamily = el.ruffleClan && typeof RUFFLE_FAMILY_BY_ID !== 'undefined'
    ? RUFFLE_FAMILY_BY_ID[el.ruffleClan] || null : null;
  const entry = ELEMENT_KEYS.slice().sort((a, b) => ELEMENTS[a].name.localeCompare(ELEMENTS[b].name)).indexOf(key) + 1;
  const sample = {
    id: `wiki-${key}`, element: key, breed: 'puff', stage: 'sprite',
    pattern: 'plain', palette: 'native', accessory: 'none', name: el.name, level: 3, size: 'standard',
  };
  const habitatNames = habitats.map((k) => SCENES[k].name).join(' · ');
  openSheet({
    title: el.name,
    sub: `Species article · ${tier.name} tier`,
    body: `<div class="wiki-article">
      <div class="wiki-infobox">
        <div class="wiki-portrait">${spriteSVG(sample, { expr: 'happy' })}</div>
        <div class="wiki-facts">
          <div><span>Rarity</span><b style="color:${tier.color}">${tier.name}</b></div>
          <div><span>Egg</span><b>${vaultSecret || master ? 'Vault only' : `${price || '—'} 🪙`}</b></div>
          <div><span>Gene</span><b>${power.icon} ${esc(power.name)}</b></div>
          ${muffleClan ? `<div><span>Clan</span><b>${muffleClan.icon || '🌙'} ${esc(muffleClan.name)} · ${esc(muffleClan.world)}</b></div>` : ''}
          ${ruffleFamily ? `<div><span>Kingdom</span><b>${ruffleFamily.icon || '🐾'} ${esc(ruffleFamily.name)} · ${esc(ruffleFamily.home)}</b></div>` : ''}
          ${el.heroPublisher ? `<div><span>Publisher</span><b>${HERO_PUBLISHER_META[el.heroPublisher].icon} ${esc(HERO_PUBLISHER_META[el.heroPublisher].label)}</b></div>` : ''}
          ${el.heroRole ? `<div><span>Role</span><b>${esc(HERO_ROLE_META[el.heroRole].label)}</b></div>` : ''}
          ${el.disneyGroup ? `<div><span>Disney</span><b>${DISNEY_GROUPS[el.disneyGroup].icon} ${esc(DISNEY_GROUPS[el.disneyGroup].label)}</b></div>` : ''}
          ${el.careBearGroup ? `<div><span>Care family</span><b>${CARE_BEAR_GROUPS[el.careBearGroup].icon} ${esc(CARE_BEAR_GROUPS[el.careBearGroup].label)}</b></div>` : ''}
          ${el.fortniteLegacy ? `<div><span>Fortnite</span><b>${esc(el.fortniteSeason)} · Legacy</b></div>` : ''}
          ${el.wwe ? `<div><span>WWE</span><b>${WWE_GROUPS[el.wweGroup].icon} ${esc(WWE_GROUPS[el.wweGroup].label)} · ${esc(el.wweNickname)}</b></div>` : ''}
          ${el.pony ? `<div><span>Pony</span><b>${PONY_GROUPS[el.ponyGroup].icon} ${esc(PONY_GROUPS[el.ponyGroup].label)} · ${esc(el.ponyType)}</b></div>` : ''}
          ${el.tvLegacy ? `<div><span>TV show</span><b>${TV_LEGACY_GROUPS[el.tvLegacyGroup].icon} ${esc(el.tvShow)}</b></div>` : ''}
          ${el.netflix ? `<div><span>Netflix</span><b>${NETFLIX_WINGS[el.netflixWing].icon} ${esc(el.netflixShow)} · ${esc(NETFLIX_WINGS[el.netflixWing].label)}</b></div>` : ''}
          ${el.medicalTV ? `<div><span>Medical TV</span><b>${MEDICAL_SHOWS[el.medicalShowKey].icon} ${esc(el.medicalShow)} · ${esc(el.medicalRole)}</b></div>` : ''}
          ${el.medicalTV ? `<div><span>Seasons</span><b>${el.medicalSeasons[0]}${el.medicalSeasons.length > 1 ? `–${el.medicalSeasons[el.medicalSeasons.length - 1]}` : ''}</b></div>` : ''}
          ${el.realmWave ? `<div><span>Realm</span><b>${REALM_WAVE_GROUPS[el.realmGroup].icon} ${esc(REALM_WAVE_GROUPS[el.realmGroup].label)} · ${esc(el.realmRole)}</b></div>` : ''}
          ${el.kingdomHearts ? `<div><span>Kingdom Hearts</span><b>${KH_GROUPS[el.khGroup].icon} ${esc(el.khWorld)}</b></div>` : ''}
          ${el.legendGroup ? `<div><span>Family</span><b>${LEGEND_GROUPS[el.legendGroup].icon} ${esc(LEGEND_GROUPS[el.legendGroup].label)}${el.legendClassic ? ' · classic' : ''}</b></div>` : ''}
          ${el.catalogGroup ? `<div><span>Collection</span><b>${CATALOG_GROUPS[el.catalogGroup].icon} ${esc(CATALOG_GROUPS[el.catalogGroup].label)}</b></div>` : ''}
          ${el.worldVariant ? `<div><span>Region</span><b>${esc(el.worldRegion)} · ${esc(el.variantType)} variant</b></div>` : ''}
          ${el.gameGenre ? `<div><span>Genre</span><b>${esc(el.gameGenre)}</b></div>` : ''}
          ${parentTypes.length ? `<div><span>Parent types</span><b>${esc(parentTypes.join(' · '))}</b></div>` : ''}
          ${vaultSecret ? `<div><span>Vault</span><b>${master ? '🕹️ Master secret' : '🔐 Secret keeper'}</b></div>` : secretVariant ? '<div><span>Class</span><b>🔐 Secret variant · purchasable</b></div>' : ''}
          ${isExoticSpecies(key) ? `<div><span>Class</span><b>✦ Exotic signature</b></div>` : ''}
          <div><span>Titan</span><b>${esc(TITAN_NAMES[key])}</b></div>
          <div><span>Habitat</span><b>${esc(habitatNames || 'Anywhere')}</b></div>
          <div><span>Likes</span><b>${esc(el.likes)}</b></div>
        </div>
      </div>
      <p class="wiki-lede">${esc(el.blurb)}</p>
      <h3>Behavior</h3>
      <p>${esc(el.trait)}</p>
      <blockquote class="wiki-quote">“${esc(el.greeting)}”</blockquote>
      ${el.netflix ? `<h3>Show notes</h3><p>${esc(el.netflixArticle)}</p><p class="tiny muted">Original character study. The ${esc(el.netflixShow)} palette and motifs are used as inspiration; no show frames or traced art are included.</p>` : ''}
      ${el.medicalTV ? `<h3>Chart notes</h3><p>${esc(el.medicalArticle)}</p><p class="tiny muted">Original procedural study. No broadcast frames or traced character art are included.</p>` : ''}
      ${muffleClan || ruffleFamily ? `<h3>Family notes</h3>
      <p>${muffleClan ? esc(muffleClan.culture) : esc(ruffleFamily.lore)}</p>
      <button class="btn btn-soft btn-block" data-wiki-action="${muffleClan ? 'muffles' : 'ruffles'}" style="margin-top:9px">${muffleClan ? 'Open the Muffle clan sheet' : 'Open the Ruffle kingdom'}</button>` : ''}
      <h3>Where it thrives</h3>
      <div class="wiki-habitat-table">${wikiHabitatRows(key) || '<p>This sprite is comfortable anywhere in the Hollow.</p>'}</div>
      <h3>Gene power</h3>
      <div class="wiki-power">
        <span class="wp-icon">${power.icon}</span>
        <span><b>${esc(power.name)}</b><br><span>${esc(power.desc)}</span></span>
      </div>
      <h3>Growth</h3>
      <p>Hatches from a <b>${esc(el.name)} Egg</b> and grows through <b>${['Egg', ...STAGE_ORDER.map((stage) => STAGE_LABELS[stage])].join(' → ')}</b> at levels 1 / ${STAGE_ORDER.map((stage) => STAGE_LEVEL[stage]).slice(1).join(' / ')}. The level cap is <b>${MAX_LEVEL.toLocaleString()}</b>, and the next stage is previewed on every owned sprite. Its Titan name is <b>${esc(TITAN_NAMES[key])}</b>.</p>
      <button class="btn btn-soft btn-block" data-wiki-action="bonds" style="margin-top:9px">💞 Bond Codex &amp; evolution path</button>
      <h3>Genetics & hybrids</h3>
      ${hybrids.length
        ? `<div class="wiki-hybrid-list">${hybrids.map((h) => `<button class="wiki-link" data-wiki-breed="${pairKey(key, h.element)}"><b>${esc(h.name)}</b><span>× ${esc(ELEMENTS[h.element].name)}</span></button>`).join('')}</div>`
        : '<p>No signature hybrids are recorded yet. It still blends colours and traits like any parent.</p>'}
      <button class="btn btn-soft btn-block" data-breeding-open style="margin-top:9px">Open the breeding codex</button>
      ${el.heroPublisher ? `<button class="btn btn-soft btn-block" data-wiki-guide="heroes" style="margin-top:9px">Open the hero wave guide</button>` : ''}
      ${el.disneyGroup ? `<button class="btn btn-soft btn-block" data-wiki-guide="disney" style="margin-top:9px">Open the Disney collection</button>` : ''}
      ${el.careBearGroup ? `<button class="btn btn-soft btn-block" data-wiki-guide="carebears" style="margin-top:9px">Open the Care Bears &amp; Cousins collection</button>` : ''}
      ${el.fortniteLegacy ? `<button class="btn btn-soft btn-block" data-wiki-guide="fortnite" style="margin-top:9px">Open the Fortnite current &amp; legacy roster</button>` : ''}
      ${el.wwe ? `<button class="btn btn-soft btn-block" data-wiki-guide="wwe" style="margin-top:9px">Open the WWE superstars guide</button>` : ''}
      ${el.pony ? `<button class="btn btn-soft btn-block" data-wiki-guide="ponies" style="margin-top:9px">Open the My Little Pony guide</button>` : ''}
      ${el.tvLegacy ? `<button class="btn btn-soft btn-block" data-wiki-guide="tvlegends" style="margin-top:9px">Open the TV Legends guide</button>` : ''}
      ${el.netflix ? `<button class="btn btn-soft btn-block" data-wiki-guide="netflix" style="margin-top:9px">Open the Netflix animation wing</button>` : ''}
      ${el.medicalTV ? `<button class="btn btn-soft btn-block" data-wiki-guide="medicaltv" style="margin-top:9px">Open the Grey’s &amp; Scrubs guide</button>` : ''}
      ${el.realmWave ? `<button class="btn btn-soft btn-block" data-wiki-guide="fourrealms" style="margin-top:9px">Open the Horror, Light &amp; Darkness guide</button>` : ''}
      ${el.kingdomHearts ? `<button class="btn btn-soft btn-block" data-wiki-guide="kingdomhearts" style="margin-top:9px">Open the Kingdom Hearts guide</button>` : ''}
      ${el.legendGroup ? `<button class="btn btn-soft btn-block" data-wiki-guide="legends" style="margin-top:9px">Open the crossover legends guide</button>` : ''}
      ${VIDEO_GAME_LEGEND_GROUPS.includes(el.legendGroup) ? `<button class="btn btn-soft btn-block" data-wiki-guide="videogames" style="margin-top:9px">Open the video games &amp; FNAF guide</button>` : ''}
      ${el.catalogGroup ? `<button class="btn btn-soft btn-block" data-wiki-guide="${catalogGuideForGroup(el.catalogGroup)}" style="margin-top:9px">Open the ${esc(CATALOG_GROUPS[el.catalogGroup].label)} guide</button>` : ''}
      ${el.baseRoster || el.trickOrTreat || el.variantFamily ? `<button class="btn btn-soft btn-block" data-wiki-guide="formsvariants" style="margin-top:9px">Open the forms &amp; variants guide</button>` : ''}
      ${vaultSecret ? `<button class="btn btn-soft btn-block" data-wiki-vault style="margin-top:9px">Open the Secret Vault</button>` : ''}
      ${isExoticSpecies(key) ? `<button class="btn btn-soft btn-block" data-wiki-guide="hollowexotics" style="margin-top:9px">Open the Hollow exotics guide</button>` : ''}
      <h3>Care notes</h3>
      <ul class="wiki-list">
        <li>Keep its favourite food in the pantry: <b>${esc(el.likes)}</b>.</li>
        <li>Place it in a matching habitat for the full XP bonus.</li>
        <li>Its gene power is always active while it lives in your Hollow.</li>
      </ul>
      <div class="wiki-article-actions">
        ${vaultSecret || master ? '' : `<button class="btn btn-soft btn-block" data-wiki-nest>Find ${article(el.name)} ${esc(el.name)} egg in the Nest</button>`}
      </div>
      <div class="wiki-footnote">Species entry #${String(entry).padStart(3, '0')} of ${ELEMENT_KEYS.length} · Sprite Hollow field notes</div>
    </div>`,
    onMount: (sheet, close) => {
      sheet.querySelectorAll('[data-wiki-guide]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const next = btn.dataset.wikiGuide;
          close();
          setTimeout(() => openWikiGuide(next), 30);
        });
      });
      sheet.querySelectorAll('[data-wiki-type]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const next = btn.dataset.wikiType;
          close();
          setTimeout(() => openWikiArticle(next), 30);
        });
      });
      sheet.querySelectorAll('[data-wiki-action="bonds"]').forEach((btn) => {
        btn.addEventListener('click', () => { close(); setTimeout(() => openBondCodex(), 160); });
      });
      sheet.querySelectorAll('[data-wiki-action="muffles"]').forEach((btn) => {
        btn.addEventListener('click', () => { close(); setTimeout(() => { if (typeof openMuffleClans === 'function') openMuffleClans(); }, 160); });
      });
      sheet.querySelectorAll('[data-wiki-action="ruffles"]').forEach((btn) => {
        btn.addEventListener('click', () => { close(); setTimeout(() => { if (typeof openRuffleKingdom === 'function') openRuffleKingdom(); }, 160); });
      });
      sheet.querySelectorAll('[data-world-evo-open]').forEach((btn) => {
        btn.addEventListener('click', () => { close(); setTimeout(() => openWorldEvolutionAtlas(), 160); });
      });
      sheet.querySelectorAll('[data-world-evo-env]').forEach((btn) => {
        btn.addEventListener('click', () => { close(); setTimeout(() => openWorldEvolutionAtlas({ environment: btn.dataset.worldEvoEnv }), 160); });
      });
      sheet.querySelectorAll('[data-biome-travel]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const key = btn.dataset.biomeTravel;
          const trip = Actions.setTheme({ scene: key });
          close();
          App.go('hollow');
          toast(`${SCENES[key].emoji} ${SCENES[key].name} · type biome active${trip && trip.coins ? ` · +${trip.coins} coins` : ''}.`, '🧭');
        });
      });
      sheet.querySelectorAll('[data-wiki-breed]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const next = btn.dataset.wikiBreed;
          close();
          setTimeout(() => openBreedingEntry(next), 30);
        });
      });
      sheet.querySelector('[data-breeding-open]')?.addEventListener('click', () => {
        close();
        setTimeout(() => openBreedingCodex(key), 30);
      });
      sheet.querySelector('[data-wiki-nest]')?.addEventListener('click', () => {
        close();
        App.go('nest');
      });
      sheet.querySelector('[data-wiki-vault]')?.addEventListener('click', () => {
        close();
        setTimeout(() => openSecretVault(), 30);
      });
    },
  });
}

/* Data health: the sprite loader's own report, so a broken asset file shows up
   in the wiki instead of only in the console. */
function wikiDataHealthMarkup() {
  if (typeof spriteDataReport !== 'function') return '';
  const report = spriteDataReport();
  const errors = Array.isArray(report.errors) ? report.errors : [];
  const status = !report.ready ? 'still loading…' : (report.clean ? 'all files valid' : `${errors.length} problem${errors.length === 1 ? '' : 's'}`);
  const colour = !report.ready ? 'var(--muted)' : (report.clean ? '#1f7a4d' : '#b23a48');
  const shown = errors.slice(0, 6).map((line) => `<li>${esc(line)}</li>`).join('');
  const extra = errors.length > 6 ? `<li>…and ${errors.length - 6} more</li>` : '';
  return `<div class="card" style="padding:12px;margin-top:14px;font-size:11px;line-height:1.6;color:var(--muted)" data-wiki-data-health>
      <b style="color:var(--text)">Data health</b> · <span style="color:${colour};font-weight:700">${status}</span><br>
      ${report.files} files · ${report.species} species · ${report.lists} lists · ${report.effects} effects · ${report.animations} animations (${report.pending} pending) · frame budget ${report.frameBudget}
      ${errors.length ? `<ul style="margin:6px 0 0 16px;padding:0">${shown}${extra}</ul>` : ''}
    </div>`;
}

/* Readable text for an ability's coin or bond mechanic. */
function wikiAbilityEffectText(info) {
  if (!info || !info.effect) return '';
  const parts = [];
  Object.keys(info.effect).forEach((key) => {
    const value = Number(info.effect[key]);
    if (!isFinite(value)) return;
    if (key === 'gameCoins') parts.push(`+${value} coins per game`);
    else if (key === 'dayCoins') parts.push(`+${value} coins in daytime games`);
    else if (key === 'nightCoins') parts.push(`+${value} coins in night games`);
    else if (key === 'petCoins') parts.push(`+${value} coins per pet`);
    else if (key === 'petBond') parts.push(`petting bonds ${Math.round((value - 1) * 100)}% faster`);
    else parts.push(`${key} ${value}`);
  });
  return parts.join(' · ');
}

/* Every breed's two abilities, with the coin and bond mechanics spelled out. */
function wikiBreedAbilitiesMarkup() {
  if (typeof BREEDS === 'undefined' || typeof abilityInfo !== 'function') return '';
  const keys = Object.keys(BREEDS).sort();
  const rows = keys.map((key) => {
    const breed = BREEDS[key] || {};
    const chips = (breed.abilities || []).map((id) => {
      const info = abilityInfo(id);
      if (!info) return '';
      const effect = wikiAbilityEffectText(info);
      return `<span class="chip" title="${esc(info.blurb || '')}">${info.icon} ${esc(info.name)}${effect ? ` · ${esc(effect)}` : ''}</span>`;
    }).join('');
    return `<div class="wiki-habitat-row">
      <span class="wh-emoji">${breed.icon || '🧬'}</span>
      <span class="wh-copy"><b>${esc(breed.name || key)}</b><span>${chips || 'no abilities yet'}</span></span>
    </div>`;
  }).join('');
  return `<div class="section-title" style="margin-top:14px"><h2>Breed abilities</h2><span>${keys.length} breeds · two each</span></div>
    <div class="card" style="padding:10px;max-height:340px;overflow:auto" data-wiki-breed-abilities>${rows}</div>`;
}

/* The wiki's native-breed index is the A–Z lookup; the atlas groups the same
   rows under their tier and egg band instead of repeating the list. Keep every
   name, key, tier and band here from the row itself; a second hand-kept list is
   the drift this page exists to avoid. */
function wikiNativeBreedIndexTierName(key) {
  return (RARITY_SPEC[key] && RARITY_SPEC[key].name)
    || (TYPE_EGG_RARITIES[key] && TYPE_EGG_RARITIES[key].name) || key;
}

function wikiNativeBreedIndexBand(key) {
  return (typeof HATCH_EGG_BANDS !== 'undefined' ? HATCH_EGG_BANDS : [])
    .find((band) => band.rarity === key) || null;
}

/* One row renderer for both the static test surface and LazyGrid. Keeping the
   renderer separate is what lets the sheet mount only the rows in view. */
function wikiNativeBreedIndexRowHTML(row) {
  const key = row.key;
  const tierKey = typeof spriteBreedTierKey === 'function' ? spriteBreedTierKey(row) : (row.eggRarity || row.rarity);
  const band = wikiNativeBreedIndexBand(tierKey);
  const hasArticle = typeof ELEMENTS !== 'undefined' && !!ELEMENTS[key];
  return `<div class="wiki-habitat-row" data-wiki-breed-index="${esc(key)}">
    <span class="wh-emoji">${row.icon || '🧬'}</span>
    <span class="wh-copy"><b>${esc(row.name || key)}</b><span>${esc(wikiNativeBreedIndexTierName(tierKey))} · ${Number(row.stars) || 0}★${band ? ` · ${band.icon} ${esc(band.name)}` : ''}</span></span>
    ${hasArticle ? `<button class="chip" data-wiki-type="${esc(key)}">Open</button>` : ''}
  </div>`;
}

function wikiNativeBreedIndexMarkup() {
  if (typeof spriteBreedIndexRows !== 'function') {
    return '<p class="wiki-lede">The native breed tables are still loading.</p>';
  }
  const rows = spriteBreedIndexRows();
  return `<p class="wiki-lede">Every <b>${rows.length} native breed</b> in one A–Z index: Puffles, Muffles and Ruffles, read from the same family tables as the atlas. The <button class="wiki-link" data-wiki-action="hatch" style="display:inline-flex;margin:0 2px;padding:2px 7px;vertical-align:baseline"><b>Rarity Atlas</b></button> shows these same rows under their tier and egg band.</p>
    <p class="tiny muted">A breed's tier and egg band come from its live row, not from a copied label. New native rows appear here and in the atlas's tier and band sections together.</p>
    <div class="type-tools" style="margin:10px 0">
      <input class="type-search" type="search" data-wiki-breed-search placeholder="Search ${rows.length} native breeds…" aria-label="Search native breeds" autocomplete="off">
    </div>
    <p class="tiny muted" data-wiki-breed-count style="margin:0 0 7px">${rows.length} breeds</p>
    <div class="card" style="padding:10px;max-height:560px;overflow:auto" data-wiki-breed-index-list></div>`;
}

/* The three native lineages share a Hollow but not a wiki page. This guide is
   the missing bridge: each family's clans, homes and counts live here, with a
   direct button to the full sheet the Collection strip already opens. */
function wikiNativeFamiliesMarkup() {
  const muffleClans = typeof MUFFLE_CLANS !== 'undefined' && Array.isArray(MUFFLE_CLANS) ? MUFFLE_CLANS : [];
  const muffleRows = typeof SPRITE_MUFFLE_FAMILY !== 'undefined' && Array.isArray(SPRITE_MUFFLE_FAMILY) ? SPRITE_MUFFLE_FAMILY : [];
  const ruffleFamilies = typeof RUFFLE_FAMILIES !== 'undefined' && Array.isArray(RUFFLE_FAMILIES) ? RUFFLE_FAMILIES : [];
  const ruffleRows = typeof SPRITE_RUFFLE_FAMILY !== 'undefined' && Array.isArray(SPRITE_RUFFLE_FAMILY) ? SPRITE_RUFFLE_FAMILY : [];
  const puffleRows = typeof SPRITE_PUFFLE_FAMILY !== 'undefined' && Array.isArray(SPRITE_PUFFLE_FAMILY) ? SPRITE_PUFFLE_FAMILY : [];
  const ruffleTier = (id) => (typeof RUFFLE_TIERS !== 'undefined' ? RUFFLE_TIERS : []).find((tier) => tier.id === id) || null;
  /* Living sprites only, matching family completion: eggs and retired sprites
     do not count as met breeds. */
  const owned = new Set((typeof state !== 'undefined' && state && Array.isArray(state.sprites) ? state.sprites : [])
    .filter((sprite) => sprite && sprite.stage !== 'egg' && !sprite.retired && typeof sprite.element === 'string')
    .map((sprite) => sprite.element));
  const metOf = (rows) => rows.filter((row) => owned.has(row.key)).length;
  const muffleMet = metOf(muffleRows);
  const ruffleMet = metOf(ruffleRows);
  const puffleMet = metOf(puffleRows);
  const lineageRows = [
    { key: 'puffle', icon: '🫧', label: 'Puffle', have: puffleMet, total: puffleRows.length },
    { key: 'muffle', icon: '🌙', label: 'Muffle', have: muffleMet, total: muffleRows.length },
    { key: 'ruffle', icon: '🐾', label: 'Ruffle', have: ruffleMet, total: ruffleRows.length },
  ];
  const kinship = lineageRows.filter((row) => row.have > 0).length;
  const muffleList = muffleClans.map((clan) => {
    const rows = muffleRows.filter((row) => row.clan === clan.id);
    const count = rows.length;
    const have = metOf(rows);
    return `<div class="wiki-habitat-row" data-wiki-clan="${esc(clan.id)}">
      <span class="wh-emoji">${clan.icon || '🌙'}</span>
      <span class="wh-copy"><b>${esc(clan.name)}</b><span>${esc(clan.world)} · ${have}/${count} met</span><span class="tiny muted">${esc(clan.culture)}</span></span>
      <span class="chip">${esc(clan.ability || '')}</span>
    </div>`;
  }).join('');
  const ruffleList = ruffleFamilies.map((family) => {
    const tier = ruffleTier(family.tier);
    const rows = ruffleRows.filter((row) => row.clan === family.id);
    const count = rows.length;
    const have = metOf(rows);
    return `<div class="wiki-habitat-row" data-wiki-ruffle-family="${esc(family.id)}">
      <span class="wh-emoji">${family.icon || '🐾'}</span>
      <span class="wh-copy"><b>${esc(family.name)}</b><span>${tier ? `${tier.icon} ${esc(tier.name)}` : 'Ruffle family'} · ${esc(family.home)} · ${have}/${count} met</span><span class="tiny muted">Likes ${esc(family.likes)} · ${esc((family.traits || []).map((trait) => trait[0]).join(' · '))}</span></span>
    </div>`;
  }).join('');
  return `<p class="wiki-lede">Three lineages share the Hollow. <b>Puffles</b> are the round elemental natives; <b>Sprite Muffles</b> are the clan-keepers of nine hearths, including Lanternmere; <b>Sprite Ruffles</b> are the kingdom-builders ranked from six common families to three Primordials. The same rows feed the codex, Collection strip and atlas.</p>
    <p class="tiny muted" data-wiki-family-progress>Met ${muffleMet}/${muffleRows.length} Muffle breeds and ${ruffleMet}/${ruffleRows.length} Ruffle breeds. Living sprites count; eggs and retired sprites do not.</p>
    <div class="card" style="padding:12px;margin:10px 0">
      <div class="between"><b>🌙 Sprite Muffles</b><span class="chip">${muffleMet}/${muffleRows.length} met · ${muffleClans.length} clans</span></div>
      <p class="tiny muted" style="margin:6px 0 8px">Each clan keeps one palette, one home, one culture and one three-rung ability ladder. Lanternmere is the clan the three lineages share.</p>
      <button class="btn btn-soft btn-block" data-wiki-action="muffles">Open the Muffle clan sheet</button>
    </div>
    <div class="card" style="padding:10px;margin:10px 0">${muffleList}</div>
    <div class="card" style="padding:12px;margin:14px 0 10px">
      <div class="between"><b>🐾 Sprite Ruffles</b><span class="chip">${ruffleMet}/${ruffleRows.length} met · ${ruffleFamilies.length} families</span></div>
      <p class="tiny muted" style="margin:6px 0 8px">Every family carries its own palette, home, four traits, a three-rung skill ladder, a favourite dish, a disliked dish and a favourite game.</p>
      <button class="btn btn-soft btn-block" data-wiki-action="ruffles">Open the Ruffle kingdom</button>
    </div>
    <div class="card" style="padding:10px;margin:10px 0">${ruffleList}</div>
    <div class="card" style="padding:12px;margin:14px 0 0;border-color:rgba(245,167,66,.45)" data-wiki-lanternmere>
      <div class="between"><b>🏮 Lanternmere kinship</b><span class="chip">${kinship}/3 lineages met</span></div>
      <p class="tiny muted" style="margin:6px 0 8px;line-height:1.6">Lanternmere is the one kingdom the three native lineages share. The kinship goal is simple: keep at least one living sprite from each lineage at the same time. Eggs and retired sprites do not count.</p>
      <div class="row" style="gap:6px;flex-wrap:wrap">${lineageRows.map((row) => `<span class="chip" style="color:${row.have > 0 ? 'var(--good)' : 'var(--muted)'}">${row.have > 0 ? '✓' : '—'} ${row.icon} ${row.label} · ${row.have}/${row.total}</span>`).join('')}</div>
    </div>
    <div class="card" style="padding:12px;margin:12px 0 0">
      <b>🧬 Breeding the native lineages</b>
      <p class="tiny muted" style="margin:6px 0 8px;line-height:1.6">Muffles and Ruffles merge with any species and pass on palette, traits and personality, but no named hybrid pair is registered for the new families yet. Their species articles still show the generic merge notes, and the Breeder Codex lists every named pair the Hollow currently recognises.</p>
      <button class="btn btn-soft btn-block" data-wiki-action="breeder">Open the Breeder Codex</button>
    </div>`;
}

/* The standalone wiki's hub, rebuilt inside the game. Every card opens the
   in-game page that already owns that content: the atlas is the Hatch Codex,
   the native index and puffle encyclopedia are wiki guides, and the complete
   indexes are the Collection screen. No card sends the keeper to a .html page. */
function wikiPageLibraryMarkup() {
  const breeds = typeof spriteBreedIndexRows === 'function' ? spriteBreedIndexRows().length : 0;
  const guides = typeof WIKI_GUIDES !== 'undefined' ? WIKI_GUIDES.length : 0;
  const cards = [
    { key: 'atlas', icon: '📊', title: 'Rarity Atlas', blurb: 'Every tier, egg band, mutation and growth stage.' },
    { key: 'native', icon: '📚', title: 'Native breed index', blurb: `${breeds} Puffles, Muffles and Ruffles, A–Z.` },
    { key: 'families', icon: '🌙', title: 'Native families', blurb: 'Muffle clans, Ruffle kingdoms and the Lanternmere hearth.' },
    { key: 'guides', icon: '📖', title: 'Wiki guides', blurb: `${guides} pages for every Hollow system.` },
    { key: 'eggs', icon: '🥚', title: 'Egg odds & pity', blurb: 'Band chances, guarantees and shelf prices.' },
    { key: 'puffles', icon: '🐾', title: 'Puffle families', blurb: 'Every elemental line and animal family.' },
    { key: 'complete', icon: '🔎', title: 'Complete indexes', blurb: 'The full Collection and breeding roster.' },
  ];
  return `<div class="wiki-library" data-wiki-library aria-label="Wiki pages">${cards.map((card) => `<button class="wiki-library-card" type="button" data-wiki-page="${card.key}">
      <span class="wlc-icon" aria-hidden="true">${card.icon}</span>
      <span class="wlc-copy"><b>${esc(card.title)}</b><span>${esc(card.blurb)}</span></span>
      <span class="wlc-arrow" aria-hidden="true">›</span>
    </button>`).join('')}</div>`;
}

function wikiGuideIndexMarkup() {
  const guides = typeof WIKI_GUIDES !== 'undefined' ? WIKI_GUIDES : [];
  return `<p class="wiki-lede">Every guide the Wiki carries, opened here instead of on a separate page. Pick one to read it in the game.</p>
    <div class="wiki-guide-grid">${guides.map((guide) => `<button class="wiki-link" type="button" data-wiki-guide="${esc(guide.id)}"><b>${guide.icon || '📖'} ${esc(guide.title)}</b><span>${esc(guide.summary)}</span></button>`).join('')}</div>`;
}

function wikiScreen(root) {
  let query = '';
  const all = ELEMENT_KEYS.slice().sort((a, b) => ELEMENTS[a].name.localeCompare(ELEMENTS[b].name));
  const featuredLit = {
    id: 'wiki-featured-litladybear', element: 'litladybear', breed: 'puff', stage: 'sprite',
    pattern: 'plain', palette: 'native', accessory: 'none', name: 'LIT-LadyBear', level: 20, size: 'standard',
  };

  root.innerHTML = `
    <div class="screen-head">
      <div><div class="eyebrow">Spritepedia</div><h1>The Sprite Wiki</h1><p>Species files, habitats, and the rules of the Hollow.</p></div>
      <button class="icon-btn" data-wiki-back aria-label="Back to type encyclopedia" title="Back to type encyclopedia">${icon('arrow')}</button>
    </div>
    <div class="section-title" style="margin-top:10px"><h2>Wiki pages</h2><span>all in the game</span></div>
    ${wikiPageLibraryMarkup()}
    <div class="wiki-feature" data-wiki-feature>
      <div class="wf-copy">
        <div class="wiki-tag">New Hollow exotic</div>
        <h2>LIT-LadyBear</h2>
        <p>Tiger-striped, gold-eyed, and impossible to ignore. Meet the fourth one-of-one Hollow exotic.</p>
        <button class="btn btn-sm btn-gold" data-wiki-type="litladybear">Read the species file</button>
      </div>
      <div class="wf-art">${spriteSVG(featuredLit, { expr: 'angry' })}</div>
    </div>
    <button class="roster-launch" data-open-roster>
      <span class="rl-icon">🧭</span>
      <span class="rl-copy"><b>Roster browser · ${PONY_TOTAL + CARE_BEAR_TOTAL + TV_LEGACY_TOTAL + KH_TOTAL + NETFLIX_TOTAL + MEDICAL_TOTAL}</b><span>Filter ponies, Care Bears, TV shows, Netflix shows, medical shows, and Keyblade worlds by group, with owned progress.</span></span>
      <span class="rl-arrow">›</span>
    </button>
    <div class="section-title" style="margin-top:12px"><h2>Collection waves</h2><span data-wiki-waves-count></span></div>
    <div class="card" style="padding:10px;display:grid;gap:7px" data-wiki-waves></div>
    <p class="tiny muted" style="text-align:center;margin:6px 4px 0">Counts are read live from the game data, so every new sprite wave appears here automatically.</p>
    <div class="type-tools" style="margin-top:10px">
      <input class="type-search" type="search" data-wiki-search placeholder="Search species, traits, or guides…" aria-label="Search the Sprite Wiki" autocomplete="off">
    </div>
    <div class="wiki-shortcuts" aria-label="Wiki quick jumps">
      <button class="chip" data-wiki-guide="turtles">🐢 Turtles</button>
      <button class="chip" data-wiki-guide="cartoonworlds">📺 Cartoons</button>
      <button class="chip" data-wiki-guide="comicworlds">💥 Comics &amp; Disney</button>
      <button class="chip" data-wiki-guide="gamegenres">🕹️ Game genres</button>
      <button class="chip" data-wiki-guide="worldtypes">🌍 World types</button>
      <button class="chip" data-wiki-guide="worldwave">🌏 Movies &amp; anime</button>
      <button class="chip" data-wiki-guide="bonds">💞 Bonds</button>
      <button class="chip" data-wiki-guide="worldevolution">🧬 World evolution</button>
      <button class="chip" data-wiki-guide="formsvariants">✨ Forms &amp; variants</button>
      <button class="chip" data-wiki-guide="vault">🔐 Vault</button>
      <button class="chip" data-wiki-guide="rebirth">🌱 Rebirth</button>
      <button class="chip" data-wiki-guide="raritycues">🎵 Rarity cues</button>
      <button class="chip" data-wiki-guide="rarityframes">💠 Rarity frames</button>
      <button class="chip" data-wiki-guide="rarityladder">🪜 125-rung ladder</button>
      <button class="chip" data-wiki-guide="animalpuffles">🐾 Animal Puffles</button>
      <button class="chip" data-wiki-guide="breedindex">📚 Native breeds</button>
      <button class="chip" data-wiki-guide="nativefamilies">🌙 Native families</button>
      <button class="chip" data-wiki-guide="mythpuffles">🌟 Mythical Puffles</button>
      <button class="chip" data-wiki-guide="fashion">👗 Matching fashion</button>
      <button class="chip" data-wiki-guide="multiversewave">🌀 Multiverse</button>
      <button class="chip" data-wiki-action="breeder">🧬 Breeder</button>
      <button class="chip" data-wiki-type="shortcut">⚡ Shortcut</button>
    </div>
    <div data-wiki-guides-wrap>
      <div class="section-title" style="margin-top:4px"><h2>Guides</h2><span>how the Hollow works</span></div>
      <div class="wiki-guide-grid" data-wiki-guides></div>
    </div>
    <div class="section-title"><h2>Species files</h2><span data-wiki-count></span></div>
    <div class="wiki-species-grid" data-wiki-species></div>
    <p class="tiny muted" data-wiki-empty hidden style="text-align:center;margin:14px 4px">No species or guide matches that search.</p>
    <div class="section-title"><h2>Powers, paths &amp; duels</h2><span>how to play</span></div>
    <div class="card" style="padding:14px;margin-top:2px;font-size:12px;line-height:1.62;color:var(--muted)">
      <b style="color:var(--text)">Every element has an ability path.</b> Open any sprite and find the ABILITY PATH card. Each element offers three branches, each with a first form and an evolved form: Fire runs Fireball → Inferno Bomb, Scorch Mark → Wildfire, or Warmth Aura → Phoenix Blessing. The first branch you pick is free and changing it later costs 60 coins, so a duplicate of the same species can become a genuinely different fighter.
      <br><br><b style="color:var(--text)">The branch evolves at level 40.</b> From Legendary up, your chosen branch also gains a mastery such as Solar Inferno. Secret Puffles replace the ability with a mutation like Plasma Thunder, Celestial Puffles climb Star Core I → Supernova Core at levels 10 / 25 / 40 / 55 / 70, and Creator Puffles choose Elemental Sovereign, World Creator or Cosmic Architect before unlocking Creation Burst EX at level 60.
      <br><br><b style="color:var(--text)">Duels apply real status effects.</b> Burn stacks tick for twice their count, poison ticks once per stack and fades, freeze costs the enemy a turn, shields soak a hit, regen restores resolve, reflect sends damage back and chain adds a flat bonus. Resistance rolls once per exchange and can shrug a whole status off; cleanse wipes your own burn, poison and freeze each time you strike. Metal and Crystal resist, Light and Water cleanse, and the Light, Water and Metal branches add Cleanse or Immunity.
      <br><br><b style="color:var(--text)">Before a fight</b> the duel picker lists each rival’s win chance, crit, dodge and the exact status effects their build brings. In the Hollow duel, Guard just before the ⚠️ for a parry stun; Strikes during a stun deal double damage and perfect strikes charge the Super finisher. Guardian bouts pay a 150-coin bonus and add a Season Charge.
      <br><br><b style="color:var(--text)">Sound.</b> Settings → Rarity sound cues auditions all ten summon stings for free — nothing is pulled. Each cue stops and restarts cleanly when you close results or summon again.
      <br><br><b style="color:var(--text)">Every screen fills the device.</b> Phones, foldables and tablets all get the full viewport, sheets open edge to edge, and sprite art scales inside its card instead of overflowing. If a list runs long, the screen itself scrolls behind the dock.
    </div>
    ${wikiBreedAbilitiesMarkup()}
    <div class="card" style="padding:12px;margin-top:14px;font-size:11px;line-height:1.6;color:var(--muted)">
      <b style="color:var(--text)">About the wiki</b><br>
      Species files are generated from the same live data as the field guide and type eggs. Habitat bonuses, gene powers, and hybrids here are the values used by the game.<br>
      Want the whole ladder in one place? <button class="wiki-link" data-wiki-action="hatch" style="display:inline-flex;margin:0 4px;padding:2px 7px;vertical-align:baseline"><b>Open the rarity atlas →</b></button>
    </div>
    ${wikiDataHealthMarkup()}`;

  const guidesWrap = root.querySelector('[data-wiki-guides-wrap]');
  const guideGrid = root.querySelector('[data-wiki-guides]');
  const speciesGrid = root.querySelector('[data-wiki-species]');
  const empty = root.querySelector('[data-wiki-empty]');
  const count = root.querySelector('[data-wiki-count]');
  const speciesLazy = new LazyGrid(speciesGrid, { batchSize: 18, rootMargin: '700px 0px', virtual: true, windowSize: 108 });
  speciesGrid.addEventListener('click', (event) => {
    const button = event.target instanceof Element ? event.target.closest('[data-wiki-type]') : null;
    if (button) openWikiArticle(button.dataset.wikiType);
  });
  const search = root.querySelector('[data-wiki-search]');
  const feature = root.querySelector('[data-wiki-feature]');
  const waveBox = root.querySelector('[data-wiki-waves]');
  const waveCount = root.querySelector('[data-wiki-waves-count]');
  /* The loader finishes in the background, so refresh the card once it settles. */
  if (typeof SPRITE_DATA !== 'undefined' && !SPRITE_DATA.ready && typeof spriteDataLoad === 'function') {
    spriteDataLoad().then(() => {
      const node = root.querySelector('[data-wiki-data-health]');
      if (node) node.outerHTML = wikiDataHealthMarkup();
    });
  }
  if (waveBox) waveBox.innerHTML = collectionWaveRowsHTML();
  if (waveCount) waveCount.textContent = `${collectionWaves().length} waves · ${collectionWaveTotal().toLocaleString()} sprites`;

  const bind = (node) => {
    node.querySelectorAll('[data-wiki-guide]').forEach((btn) => {
      btn.addEventListener('click', () => openWikiGuide(btn.dataset.wikiGuide));
    });
    node.querySelectorAll('[data-wiki-type]').forEach((btn) => {
      btn.addEventListener('click', () => openWikiArticle(btn.dataset.wikiType));
    });
    /* A wave row names the family it is, so it can open that family's card. */
    node.querySelectorAll('[data-wave-family-open]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (typeof openCollectionWaveFamily === 'function') openCollectionWaveFamily(btn.dataset.waveFamilyWave);
      });
    });
  };

  root.querySelectorAll('[data-wiki-page]').forEach((btn) => btn.addEventListener('click', () => openWikiPage(btn.dataset.wikiPage)));
  root.querySelector('[data-wiki-back]').addEventListener('click', () => App.go('codex'));
  root.querySelector('[data-open-roster]').addEventListener('click', () => {
    App.rosterReturn = 'wiki';
    App.go('roster');
  });
  root.querySelectorAll('[data-wiki-action]').forEach((btn) => btn.addEventListener('click', () => {
    if (btn.dataset.wikiAction === 'breeder') openBreedingCodex();
    else if (btn.dataset.wikiAction === 'vault') openSecretVault();
    else if (btn.dataset.wikiAction === 'bonds') openBondCodex();
    else if (btn.dataset.wikiAction === 'hatch') openHatchCodex();
    else if (btn.dataset.wikiAction === 'worldevolution') openWorldEvolutionAtlas();
  }));
  bind(root.querySelector('[data-wiki-feature]'));
  bind(root.querySelector('.wiki-shortcuts'));
  bind(guideGrid);

  function searchText(key) {
    const el = ELEMENTS[key];
    const publisher = el.heroPublisher ? HERO_PUBLISHER_META[el.heroPublisher].label : '';
    const role = el.heroRole ? HERO_ROLE_META[el.heroRole].label : '';
    const disney = el.disneyGroup ? `${DISNEY_GROUPS[el.disneyGroup]?.label || ''} Disney` : '';
    const careBears = el.careBearGroup ? `${CARE_BEAR_GROUPS[el.careBearGroup]?.label || ''} Care Bears Cousins` : '';
    const fortniteLegacy = el.fortniteLegacy ? `Fortnite legacy ${el.fortniteSeason || ''} ${el.fortniteLegacyGroup || ''}` : '';
    const wwe = el.wwe ? `WWE wrestling ${el.wweNickname || ''} ${el.wweGroup || ''}` : '';
    const pony = el.pony ? `My Little Pony pony ${el.ponyType || ''} ${el.ponyGroup || ''}` : '';
    const tv = el.tvLegacy ? `TV television ${el.tvShow || ''} ${el.tvLegacyGroup || ''}` : '';
    const netflix = el.netflix ? `Netflix animation ${NETFLIX_WINGS[el.netflixWing]?.label || ''} ${el.netflixShow || ''} ${el.netflixArticle || ''}` : '';
    const medical = el.medicalTV ? `Medical TV doctor hospital ${el.medicalShow || ''} ${el.medicalRole || ''} ${(el.medicalSeasons || []).join(' ')} ${el.medicalArticle || ''}` : '';
    const realm = el.realmWave ? `${el.realmGroup || ''} ${el.realmRole || ''} realm horror light darkness` : '';
    const kingdomHearts = el.kingdomHearts ? `Kingdom Hearts Keyblade ${el.khWorld || ''} ${el.khGroup || ''}` : '';
    const legend = el.legendGroup ? `${el.legendGroup} ${LEGEND_GROUPS[el.legendGroup]?.label || ''} crossover legends` : '';
    const catalog = el.catalogGroup && typeof CATALOG_GROUPS !== 'undefined' ? `${el.catalogGroup} ${CATALOG_GROUPS[el.catalogGroup]?.label || ''}` : '';
    const parentTypes = typeof parentTypesForSpecies === 'function' ? parentTypesForSpecies(key).join(' ') : '';
    const world = el.worldVariant ? `${el.worldRegion} ${el.variantType} world variant` : '';
    const genre = el.gameGenre ? `${el.gameGenre} video game genre` : '';
    const prismatic = el.alwaysShiny ? 'prismatic always shiny multiverse' : '';
    const forms = el.baseRoster ? 'base roster original' : el.trickOrTreat ? 'trick or treat halloween costume' : el.variantFamily ? `${el.variantFamily} variant hacker secret costume` : '';
    const exotic = isExoticSpecies(key) ? 'exotic signature' : '';
    const apex = RARITY_APEX_KEYS.join(' ');
    const special = el.ahs ? 'American Horror Story AHS horror anthology' : el.fairy ? 'fairy pixie hollow tinker bell disney fairies neverland dust periwinkle bell winter fairy snow frost tooth fairy' : el.neverland ? 'peter pan neverland wendy lost boys pirate hook mermaid crocodile' : el.adultswim ? 'adult swim cartoon network late night rick and morty aqua teen boondocks samurai jack metalocalypse smiling friends' : el.babyloons ? 'baby looney tunes nursery bugs bunny daffy tweety sylvester lola taz porky foghorn pepe toddler' : el.admin ? 'admin event staff weekend' : el.eventOnly ? 'special event weekend sprite' : '';
    return `${el.name} ${key} ${el.trait} ${el.blurb} ${publisher} ${role} ${disney} ${careBears} ${fortniteLegacy} ${wwe} ${pony} ${tv} ${netflix} ${medical} ${realm} ${kingdomHearts} ${legend} ${catalog} ${parentTypes} ${world} ${genre} ${prismatic} ${exotic} ${apex} ${special} ${forms} bond codex evolution ${GENE_POWERS[key]?.name || ''} ${wikiHabitats(key).map((k) => SCENES[k].name).join(' ')}`.toLowerCase();
  }

  function paint() {
    const q = query.trim().toLowerCase();
    const guides = WIKI_GUIDES.filter((g) => !q || `${g.title} ${g.summary}`.toLowerCase().includes(q));
    const species = all.filter((key) => !q || searchText(key).includes(q));

    feature.hidden = !!q;
    guidesWrap.hidden = guides.length === 0;
    guideGrid.innerHTML = guides.map((g) => `<button class="wiki-guide" data-wiki-guide="${g.id}">
      <span class="wg-icon">${g.icon}</span>
      <span class="wg-copy"><b>${g.title}</b><span>${g.summary}</span></span>
    </button>`).join('');
    bind(guideGrid);

    speciesLazy.reset(species, (key) => {
      const el = ELEMENTS[key];
      const tier = TYPE_EGG_RARITIES[typeEggRarity(key)];
      const sample = {
        id: `wiki-card-${key}`, element: key, breed: 'puff', stage: 'sprite',
        pattern: 'plain', palette: 'native', accessory: 'none', name: el.name, level: 3, size: 'standard',
      };
      const badge = key === MASTER_CHEAT_SPECIES ? 'MASTER' : (isSecretSpecies(key) || el.variantFamily === 'secret') ? 'SECRET' : el.alwaysShiny ? 'PRISMATIC' : isExoticSpecies(key) ? 'EXOTIC' : tier.name;
      return `<button class="wiki-species-card" data-wiki-type="${key}">
        <span class="ws-art">${spriteSVG(sample, { expr: 'happy', still: true })}</span>
        <span class="ws-copy"><b>${esc(el.name)}</b><span class="ws-rarity" style="color:${tier.color}">${badge}</span><span class="ws-trait">${esc(el.catalogType || el.trait.split('—')[0].trim())}</span></span>
      </button>`;
    });

    count.textContent = q ? `${species.length} of ${all.length}` : `${all.length} species`;
    empty.hidden = species.length !== 0;
    empty.textContent = guides.length
      ? 'No species match — the guide results above do.'
      : 'No species or guide matches that search.';
  }

  search.addEventListener('input', () => {
    query = search.value;
    paint();
  });

  paint();
  return () => speciesLazy.clear();
}
