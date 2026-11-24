/* Club Penguin puffle evolution regression.

   Runs inside the real game frame with a disposable save. Checks the twelve
   classic puffle forms, their diet mapping and gating, the real detail-sheet
   button, the rendered puffle layers, and a save round-trip. */

async function runCpPuffleEvolutionTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const waitFor = async (fn, timeout = 5000) => {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      const value = fn();
      if (value) return value;
      await sleep(50);
    }
    return null;
  };
  const close = () => {
    if (typeof closeAllOverlays === 'function') closeAllOverlays();
  };
  const expectedTypes = [
    'blue', 'red', 'pink', 'black', 'green', 'purple',
    'yellow', 'white', 'orange', 'brown', 'rainbow', 'gold',
  ];
  const expectedDiet = {
    blue: 'hearty', white: 'hearty', gold: 'hearty',
    pink: 'sweet', purple: 'sweet', yellow: 'sweet',
    black: 'eerie', brown: 'eerie', rainbow: 'eerie',
    red: 'wild', green: 'wild', orange: 'wild',
  };
  const classicColors = [
    'blue', 'red', 'pink', 'black', 'green', 'purple',
    'yellow', 'white', 'orange', 'brown', 'rainbow', 'gold',
  ];
  const classicKeys = classicColors.map((color) => `cp_color_${color}`);
  const classicMotifs = {
    blue: 'propeller', red: 'pirate', pink: 'bow', black: 'flame', green: 'clover', purple: 'star',
    yellow: 'beret', white: 'ice', orange: 'orange', brown: 'goggles', rainbow: 'rainbow', gold: 'crown',
  };
  const originalDiet = ['dragon', 'fairy', 'ghoul', 'titan', 'leviathan', 'seraph', 'wraith', 'golem'];
  const regionalIds = Object.values(EVOLUTION_FORMS).filter((form) => form.cuisine).map((form) => form.id);

  try {
    const puffleForms = Object.values(EVOLUTION_FORMS).filter((form) => form.puffle);
    const puffleIds = puffleForms.map((form) => form.id);

    add('twelve classic Club Penguin puffle types are defined',
      Object.keys(CP_PUFFLE_TYPES).length === 12
        && expectedTypes.every((type) => CP_PUFFLE_TYPES[type]),
      Object.keys(CP_PUFFLE_TYPES).join(', '));
    add('twelve puffle forms are registered',
      puffleForms.length === 12
        && expectedTypes.every((type) => EVOLUTION_FORMS[`cp_${type}`]),
      puffleIds.join(', '));
    add('puffle form ids are unique',
      new Set(puffleIds).size === puffleIds.length, puffleIds.join(', '));
    add('every puffle form points at its source type',
      puffleForms.every((form) => form.puffle === form.id.replace(/^cp_/, '')),
      puffleForms.map((form) => `${form.id}:${form.puffle}`).join(' · '));
    add('every puffle form uses the expected diet path',
      puffleForms.every((form) => form.diet === expectedDiet[form.puffle]),
      puffleForms.map((form) => `${form.puffle}:${form.diet}`).join(' · '));
    add('every diet path has exactly three puffle forms',
      ['hearty', 'sweet', 'eerie', 'wild'].every((diet) => puffleForms.filter((form) => form.diet === diet).length === 3),
      ['hearty', 'sweet', 'eerie', 'wild'].map((diet) => `${diet}:${puffleForms.filter((form) => form.diet === diet).length}`).join(' · '));
    add('every puffle form has a description, power, effect, icon, and standard size',
      puffleForms.every((form) => form.desc && form.icon && form.power?.name
        && form.power?.effect && Object.keys(form.power.effect).length > 0
        && form.size === 'standard'));
    add('puffle form labels and colours are distinct',
      new Set(puffleForms.map((form) => form.label)).size === puffleForms.length
        && new Set(Object.values(CP_PUFFLE_TYPES).map((type) => type.primary)).size === 12);
    add('puffle forms stay on the diet track, not the cuisine track',
      puffleForms.every((form) => !form.cuisine && form.diet));

    add('twelve classic Club Penguin colourways are registered as Sprite Puffle styles',
      classicKeys.every((key) => window.LUMI_PUFFLE_VARIANTS[key]?.classic)
        && window.LUMI_CLASSIC_PUFFLE_COLOR_KEYS.length === 12,
      classicKeys.join(', '));
    add('classic colourways reuse the exact Club Penguin palette',
      classicColors.every((color) => {
        const source = CP_PUFFLE_TYPES[color];
        const style = window.LUMI_PUFFLE_VARIANTS[`cp_color_${color}`];
        return style.primary === source.primary
          && style.secondary === source.light
          && style.belly === source.belly
          && style.eyeShadow === source.deep;
      }));
    add('classic colourways do not collide with the twelve evolution forms',
      classicKeys.every((key) => !EVOLUTION_FORMS[key] && window.LUMI_PUFFLE_VARIANTS[key])
        && classicColors.every((color) => EVOLUTION_FORMS[`cp_${color}`]),
      `${classicKeys.length} colourways · ${puffleIds.length} forms`);
    add('every classic colourway is visible in the Studio and Collection pickers',
      classicKeys.every((key) => window.LUMI_PUFFLE_VARIANT_KEYS.includes(key)),
      `picker=${window.LUMI_PUFFLE_VARIANT_KEYS.length}`);
    add('every classic colourway has its own signature design',
      classicColors.every((color) => window.puffleStyleMotifOf(`cp_color_${color}`) === classicMotifs[color]),
      classicColors.map((color) => `${color}:${window.puffleStyleMotifOf(`cp_color_${color}`)}`).join(' · '));
    add('every classic signature design draws finite SVG art',
      classicKeys.every((key) => {
        const art = window.puffleStyleArt(key, { body: '#888888', light: '#EEEEEE', deep: '#222222', accent: '#FFCC55' }, { element: 'nature' });
        return art && art.front.includes(`data-puffle-motif="${window.puffleStyleMotifOf(key)}"`)
          && !/NaN|undefined/.test(art.front + art.back);
      }));
    add('every classic colourway repaints the Sprite Puffle body, not only its swatch',
      classicKeys.every((key, index) => basePalette({ element: 'sp_sprite', puffleVariant: key }).body === CP_PUFFLE_TYPES[classicColors[index]].primary));

    add('the original eight diet forms are still registered',
      originalDiet.every((id) => EVOLUTION_FORMS[id]));
    add('the original eight World Kitchen forms are still registered',
      regionalIds.length === 8 && regionalIds.every((id) => EVOLUTION_FORMS[id].cuisine));
    add('the form registry includes the original sixteen and the twelve puffles',
      EVOLUTION_FORM_KEYS.length >= 28
        && originalDiet.every((id) => EVOLUTION_FORM_KEYS.includes(id))
        && puffleIds.every((id) => EVOLUTION_FORM_KEYS.includes(id)),
      `total=${EVOLUTION_FORM_KEYS.length}`);

    add('every puffle form returns front art in its signature colour',
      expectedTypes.every((type) => {
        const art = puffleFormMarkup(type, 'front');
        return art.includes(CP_PUFFLE_TYPES[type].primary) && art.includes('<ellipse');
      }));
    add('every puffle form returns a tail and aura layer',
      expectedTypes.every((type) => puffleFormMarkup(type, 'back').includes('M79 91')));
    add('the rainbow puffle uses its full band palette',
      puffleFormMarkup('rainbow', 'back').includes('#FF6B6B')
        && puffleFormMarkup('rainbow', 'front').includes('#B785FF'));
    add('the world atlas labels puffle forms as Club Penguin puffles',
      worldEvolutionPathLabel(EVOLUTION_FORMS.cp_blue).includes('Club Penguin puffle')
        && worldEvolutionPathLabel(EVOLUTION_FORMS.cp_blue).includes('Hearty'));

    const cpSprite = findSprite('cp-test');
    const guardSprite = findSprite('cp-guard');
    const spSprite = findSprite('sp-test');
    const classicSprite = findSprite('classic-test');
    add('both seeded evolution sprouts exist', !!cpSprite && !!guardSprite);
    add('the seeded Sprite Puffle exists for colourway checks', !!spSprite);
    add('the seeded Club Penguin Puffle exists', !!classicSprite && classicSprite.breed === 'cp_puffle');

    add('Club Penguin Puffles are registered as their own breed',
      !!BREEDS.cp_puffle && BREEDS.cp_puffle.name === 'Club Penguin Puffle'
        && BREED_KEYS.includes('cp_puffle'),
      BREEDS.cp_puffle ? BREEDS.cp_puffle.name : 'missing breed');
    add('the Club Penguin breed has its own temperament and habit',
      !!BREED_TRAITS.cp_puffle && !!HABITS.cp_puffle
        && BREED_TRAITS.cp_puffle.favorite === 'pop');
    add('the Club Penguin breed is a playable type with a type egg and wild pool',
      !!ELEMENTS.cp_puffle
        && ELEMENT_KEYS.includes('cp_puffle')
        && TYPE_EGG_SPECIES.includes('cp_puffle')
        && WILD_SPECIES.includes('cp_puffle')
        && TYPE_EGG_BASE_PRICE.cp_puffle === 105
        && ELEMENTS.cp_puffle.forcedBreed === 'cp_puffle',
      `price=${TYPE_EGG_BASE_PRICE.cp_puffle}`);
    add('the Club Penguin type starts in its classic blue style',
      ELEMENTS.cp_puffle.puffleStyle === 'cp_color_blue'
        && ELEMENTS.cp_puffle.puffleElement === 'Classic'
        && ELEMENTS.cp_puffle.collectionTier === 'classic');
    add('the Club Penguin type lives in Hollow habitats',
      ['grove', 'tide', 'aurora'].every((key) => SCENES[key]?.species?.includes('cp_puffle')),
      ['grove', 'tide', 'aurora'].map((key) => `${key}:${SCENES[key] ? SCENES[key].species.includes('cp_puffle') : 'missing'}`).join(' · '));

    const rolledClassicEgg = rollEgg('common', { element: 'cp_puffle' });
    add('a Club Penguin type egg keeps the Club Penguin body breed',
      rolledClassicEgg.element === 'cp_puffle'
        && rolledClassicEgg.breed === 'cp_puffle'
        && !!cpPuffleColourOfStyle(rolledClassicEgg.puffleVariant),
      `breed=${rolledClassicEgg.breed} style=${rolledClassicEgg.puffleVariant}`);
    const rolledSweep = (() => {
      const seen = [];
      for (let i = 0; i < 4000; i += 1) seen.push(cpPuffleColourRoll(() => i / 4000));
      return seen;
    })();
    add('every one of the twelve colours can be rolled',
      new Set(rolledSweep).size === classicColors.length && classicColors.every((colour) => rolledSweep.includes(colour)),
      [...new Set(rolledSweep)].join(', '));
    add('the roll favours the common coats and keeps gold and rainbow rare',
      (() => {
        const total = Object.values(CP_PUFFLE_COLOUR_WEIGHTS).reduce((sum, weight) => sum + Number(weight), 0);
        const share = (colors) => colors.reduce((sum, colour) => sum + Number(CP_PUFFLE_COLOUR_WEIGHTS[colour] || 0), 0) / total;
        return share(['blue', 'red', 'pink', 'brown']) >= 0.6 && share(['gold', 'rainbow']) <= 0.05
          && share(['blue', 'red', 'pink', 'brown']) > share(['green', 'purple', 'white', 'black', 'orange', 'yellow']);
      })(),
      `common ${Math.round((['blue', 'red', 'pink', 'brown'].reduce((sum, colour) => sum + CP_PUFFLE_COLOUR_WEIGHTS[colour], 0)))}% · rare ${['gold', 'rainbow'].reduce((sum, colour) => sum + CP_PUFFLE_COLOUR_WEIGHTS[colour], 0)}%`);
    const hatchedPuffle = makeSprite({ element: 'cp_puffle' });
    add('a newly hatched Club Penguin puffle rolls a colour of its own',
      !!cpPuffleColourOfStyle(hatchedPuffle.puffleVariant),
      `style=${hatchedPuffle.puffleVariant}`);

    const penguinRows = Array.isArray(CP_PENGUIN_PUFFLES) ? CP_PENGUIN_PUFFLES : [];
    const penguinKeys = penguinRows.map((row) => `cp_penguin_${row.color}`);
    add('all ten classic Club Penguin penguin colours are separate Penguin Puffle breeds',
      penguinRows.length === 10 && penguinKeys.every((key) => BREEDS[key] && BREED_KEYS.includes(key)),
      penguinKeys.join(', '));
    add('every Penguin Puffle breed has its own name, rarity, skill, and temperament',
      penguinRows.every((row, index) => {
        const key = penguinKeys[index];
        return BREEDS[key].name === row.breedName
          && BREEDS[key].rarity === row.rarity
          && BREEDS[key].skill === row.skill.name
          && !!BREED_TRAITS[key] && !!HABITS[key];
      }));
    add('the Penguin Puffle breeds cover different rarities',
      new Set(penguinRows.map((row) => row.rarity)).size >= 5,
      penguinRows.map((row) => `${row.label}:${row.rarity}`).join(' · '));
    add('every Penguin Puffle has a different Club Penguin skill',
      new Set(penguinRows.map((row) => row.skill.name)).size === 10,
      penguinRows.map((row) => row.skill.name).join(' · '));
    add('every Penguin Puffle is a playable type with a type egg and wild pool',
      penguinKeys.every((key) => ELEMENTS[key]
        && ELEMENT_KEYS.includes(key)
        && TYPE_EGG_SPECIES.includes(key)
        && WILD_SPECIES.includes(key)
        && ELEMENTS[key].forcedBreed === key
        && !!GENE_POWERS[key]
        && !!TITAN_NAMES[key]),
      `${penguinKeys.length} type eggs`);
    add('the Penguin Puffle type eggs keep their advertised rarities',
      penguinRows.every((row, index) => typeEggRarity(penguinKeys[index]) === row.rarity),
      penguinRows.map((row) => `${row.label}:${typeEggRarity(`cp_penguin_${row.color}`)}`).join(' · '));
    add('every Penguin Puffle hatches with its own body breed and colour style',
      penguinRows.every((row) => {
        const key = penguinKeys[penguinRows.indexOf(row)];
        const egg = rollEgg('common', { element: key });
        return egg.breed === key
          && egg.puffleVariant === `cp_color_${row.color}`
          && basePalette({ element: key, breed: key, puffleVariant: egg.puffleVariant }).body
            === window.LUMI_PUFFLE_VARIANTS[`cp_color_${row.color}`].primary;
      }));
    add('every Penguin Puffle can wear all puffle colours, including its own',
      penguinRows.every((row) => {
        const key = penguinKeys[penguinRows.indexOf(row)];
        return window.LUMI_PUFFLE_VARIANT_KEYS.every((styleKey) => basePalette({
          element: key, breed: key, puffleVariant: styleKey,
        }).body === window.LUMI_PUFFLE_VARIANTS[styleKey].primary);
      }));
    add('every Penguin Puffle lives in its declared Hollow habitats',
      penguinRows.every((row) => row.habitats.every((scene) => SCENES[scene]?.species?.includes(`cp_penguin_${row.color}`))),
      penguinRows.map((row) => `${row.label}:${row.habitats.join('/')}`).join(' · '));
    add('the Club Penguin breed accepts every puffle colour in the game',
      window.LUMI_PUFFLE_VARIANT_KEYS.every((key) => basePalette({
        element: 'cp_puffle', breed: 'cp_puffle', puffleVariant: key,
      }).body === window.LUMI_PUFFLE_VARIANTS[key].primary),
      `colours=${window.LUMI_PUFFLE_VARIANT_KEYS.length}`);
    add('the Club Penguin breed can use a non-classic colour too',
      basePalette({ element: 'cp_puffle', breed: 'cp_puffle', puffleVariant: 'blossom' }).body
        === window.LUMI_PUFFLE_VARIANTS.blossom.primary);
    add('a dyed Club Penguin puffle still follows its dye over its colour style',
      basePalette({ element: 'cp_puffle', breed: 'cp_puffle', puffleVariant: 'cp_color_red', palette: 'ocean' }).body
        === PALETTES.ocean.body);

    const canonColours = Object.keys(CP_PUFFLE_TYPES);
    add('every classic colour carries its Club Penguin ability, skill, personality and habitat',
      canonColours.every((colour) => {
        const type = CP_PUFFLE_TYPES[colour];
        return type.personality && type.personality.length >= 2
          && type.ability && type.ability.name && type.ability.desc
          && type.skill && type.skill.name && type.skill.desc
          && type.habitat && type.habitat.label
          && Array.isArray(type.habitat.biomes) && type.habitat.biomes.length
          && type.habitat.biomes.every((biome) => !!SCENES[biome])
          && !!type.wild && !!type.snack && !!type.toy;
      }),
      canonColours.map((colour) => `${colour}:${CP_PUFFLE_TYPES[colour].ability.name}`).join(' · '));
    add('every colour ability and skill carries live gameplay numbers',
      canonColours.every((colour) => {
        const type = CP_PUFFLE_TYPES[colour];
        const live = (entry) => {
          const bag = entry && entry.effect;
          const keys = bag ? Object.keys(bag) : [];
          return keys.length > 0 && keys.every((key) => isFinite(Number(bag[key])) && Number(bag[key]) > 0);
        };
        return live(type.ability) && live(type.skill);
      }),
      canonColours.map((colour) => `${colour}:${Object.keys(CP_PUFFLE_TYPES[colour].ability.effect).join('+')}/${Object.keys(CP_PUFFLE_TYPES[colour].skill.effect).join('+')}`).join(' · '));
    /* A bag key in neither bucket is copied through untouched and does nothing,
       so a typo would look like a working colour. Check against the engine. */
    const knownEffectKeys = new Set([
      ...(typeof EFFECT_COIN_KEYS !== 'undefined' ? EFFECT_COIN_KEYS : []),
      ...(typeof EFFECT_MULTIPLIER_KEYS !== 'undefined' ? EFFECT_MULTIPLIER_KEYS : []),
    ]);
    const colourBags = (colour) => [CP_PUFFLE_TYPES[colour].ability.effect, CP_PUFFLE_TYPES[colour].skill.effect];
    add('every colour effect uses a key the care loop reads',
      knownEffectKeys.size > 0
        && canonColours.every((colour) => colourBags(colour).every((bag) => Object.keys(bag || {}).every((key) => knownEffectKeys.has(key)))),
      [...new Set(canonColours.flatMap((colour) => colourBags(colour)).flatMap((bag) => Object.keys(bag || {})))].join(', '));
    const colourKit = (colour) => JSON.stringify(colourBags(colour));
    add('each colour plays differently',
      new Set(canonColours.map(colourKit)).size === canonColours.length,
      canonColours.map(colourKit).join(' · '));
    const goldPlay = spriteEffects({ ...classicSprite, puffleVariant: 'cp_color_gold' });
    const whitePlay = spriteEffects({ ...classicSprite, puffleVariant: 'cp_color_white' });
    /* Gold proves both halves of the kit land: +3 game coins comes from the
       skill, +1 task coin from the ability. */
    add('the colour a puffle wears reaches the gameplay effect pipeline',
      (goldPlay.gameCoins || 0) >= 3 && (goldPlay.taskCoins || 0) >= 1 && (whitePlay.cleanDecay || 1) < 1
        && (goldPlay.cleanDecay || 1) > (whitePlay.cleanDecay || 1),
      `gold coins=${goldPlay.gameCoins} clean=${goldPlay.cleanDecay} · white coins=${whitePlay.gameCoins} clean=${whitePlay.cleanDecay}`);
    add('an ordinary sprite picks up no Club Penguin colour coins',
      !spriteEffects(guardSprite).taskCoins);
    add('a colour spells its effect in plain language',
      typeof cpPuffleEffectText === 'function'
        && cpPuffleEffectText(CP_PUFFLE_TYPES.gold.skill.effect).includes('coins per game')
        && cpPuffleEffectText(CP_PUFFLE_TYPES.orange.ability.effect).includes('hunger drains 12% slower')
        && cpPuffleEffectText(CP_PUFFLE_TYPES.black.ability.effect).includes('night games'));
    const cpProfile = cpPuffleProfileForSprite(classicSprite);
    const cpWorn = cpPuffleColourOfStyle(cpPuffleStyleForSprite(classicSprite));
    add('a Club Penguin puffle resolves the profile of the colour it wears',
      cpProfile && cpProfile.colour === cpWorn
        && cpProfile.bodyName === BODY_SHAPES[CP_PUFFLE_BODY_SHAPES[cpWorn]].name
        && !!SCENES[cpProfile.habitat.biomes[0]],
      cpProfile ? `${cpProfile.colour} · ${cpProfile.bodyName} · ${cpProfile.habitat.label}` : 'no profile');
    add('an ordinary sprite carries no Club Penguin colour kit',
      cpPuffleProfileForSprite(guardSprite) === null);

    const familyPanel = spSprite && typeof spritePuffleFamilyPanelHTML === 'function'
      ? spritePuffleFamilyPanelHTML(spSprite)
      : '';
    add('the Sprite Puffle family sheet offers all twelve classic colours',
      classicKeys.every((key) => familyPanel.includes(`data-family-variant="${key}"`)));
    const classicArt = spSprite
      ? spriteSVG({ ...spSprite, puffleVariant: 'cp_color_blue' }, { still: true })
      : '';
    add('the blue classic colour draws its propeller-cap design',
      classicArt.includes('data-puffle-motif="propeller"')
        && classicArt.includes(CP_PUFFLE_TYPES.blue.primary));
    Actions.customize(spSprite.id, { puffleVariant: 'cp_color_red' });
    add('choosing a classic colour applies it to the Sprite Puffle',
      spSprite.puffleVariant === 'cp_color_red'
        && resolvePalette(spSprite).body === CP_PUFFLE_TYPES.red.primary,
      `style=${spSprite.puffleVariant} body=${resolvePalette(spSprite).body}`);

    close();
    openSpriteDetail(cpSprite.id);
    await sleep(140);
    const cpButton = document.querySelector('[data-evolve="cp_blue"]');
    add('a full hearty path exposes the Blue Puffle evolve button', !!cpButton);
    add('the hearty picker offers exactly three puffle forms',
      document.querySelectorAll('[data-evolve^="cp_"]').length === 3,
      `count=${document.querySelectorAll('[data-evolve^="cp_"]').length}`);
    add('the hearty picker keeps the original diet forms', !!document.querySelector('[data-evolve="dragon"]'));
    add('the hearty picker does not offer a puffle from another diet',
      !document.querySelector('[data-evolve="cp_red"]'));

    document.body.classList.add('reduce-motion');
    cpButton?.click();
    await waitFor(() => cpSprite.form === 'cp_blue' && document.querySelector('.evo-result-head h2'));
    add('clicking the puffle button applies the Blue Puffle form',
      cpSprite.form === 'cp_blue' && cpSprite.size === 'standard',
      `form=${cpSprite.form} size=${cpSprite.size}`);
    const resultTitle = document.querySelector('.evo-result-head h2')?.textContent || '';
    const resultChips = document.querySelector('.evo-pop-copy')?.innerText || '';
    add('the puffle evolution result names the new form',
      resultTitle.includes('Blue Puffle'), resultTitle);
    add('the result marks the form as a Club Penguin puffle',
      resultChips.includes('Club Penguin puffle'), resultChips.slice(0, 160));
    add('the evolved sprite renders the Blue Puffle colour layer',
      String(spriteSVG(cpSprite)).includes(CP_PUFFLE_TYPES.blue.primary));
    close();
    document.body.classList.remove('reduce-motion');

    openSpriteDetail(classicSprite.id);
    await sleep(160);
    const cpCard = document.querySelector('[data-cp-puffle]');
    add('the detail sheet shows the Club Penguin colour kit',
      !!cpCard
        && !!cpCard.querySelector('[data-cp-ability]')
        && !!cpCard.querySelector('[data-cp-skill]')
        && !!cpCard.querySelector('[data-cp-habitat]')
        && cpCard.querySelectorAll('[data-cp-personality]').length >= 2,
      cpCard
        ? `${cpCard.dataset.cpPuffle} · ${cpCard.querySelectorAll('[data-cp-personality]').length} traits · ${(cpCard.querySelector('[data-cp-habitat]')?.textContent || '').trim().slice(0, 60)}`
        : 'no card');
    add('the colour kit card stays out of an ordinary sprite\u2019s sheet',
      typeof cpPuffleDetailHTML === 'function' && cpPuffleDetailHTML(guardSprite) === '');
    add('the colour kit card prints what the ability actually does',
      !!cpCard && /coins|XP|slower|gifts/.test(cpCard.querySelector('[data-cp-effect]')?.textContent || ''),
      cpCard ? (cpCard.querySelector('[data-cp-effect]')?.textContent || '').trim().slice(0, 100) : 'no card');
    close();

    const guardResult = Actions.evolve(guardSprite.id, 'cp_red');
    add('a puffle form rejects a sprite without its diet affinity',
      !guardResult.ok && guardResult.reason === 'diet', guardResult.reason);

    const hydrated = hydrateSave(JSON.parse(JSON.stringify(state)));
    const savedPuffle = hydrated.sprites.find((sprite) => sprite.id === 'cp-test');
    add('the puffle form and diet progress survive a save round-trip',
      savedPuffle && savedPuffle.form === 'cp_blue' && savedPuffle.diet.hearty >= 12,
      savedPuffle ? `form=${savedPuffle.form} hearty=${savedPuffle.diet.hearty}` : 'missing sprite');
    const savedSpritePuffle = hydrated.sprites.find((sprite) => sprite.id === 'sp-test');
    add('a classic Sprite Puffle colourway survives a save round-trip',
      savedSpritePuffle && savedSpritePuffle.puffleVariant === 'cp_color_red',
      savedSpritePuffle ? `style=${savedSpritePuffle.puffleVariant}` : 'missing sprite');
    const savedClassic = hydrated.sprites.find((sprite) => sprite.id === 'classic-test');
    /* The colour it rolled is the puffle's identity now, so a save round-trip
       must not repaint it to the stage's line colour. */
    add('the Club Penguin breed survives a save round-trip and keeps its rolled colour',
      savedClassic && savedClassic.breed === 'cp_puffle'
        && savedClassic.puffleVariant === 'cp_color_blue'
        && savedClassic.puffleVariant !== window.puffleEvolutionColour('cp_puffle', savedClassic.stage),
      savedClassic ? `breed=${savedClassic.breed} stage=${savedClassic.stage} style=${savedClassic.puffleVariant}` : 'missing sprite');
    /* The early years are a real ladder now: baby, toddler, child, then the
       shipped Juvenile and Teen levels. stageForLevel is what a fresh hatch and
       an XP level-up both read, so the two names have to agree. */
    const earlyYears = STAGE_ORDER.slice(0, 5);
    add('the early years run baby, toddler, child, juvenile and teen',
      earlyYears.join(' ') === 'baby toddler child juvenile sprite'
        && stageForLevel(1) === 'baby' && stageForLevel(2) === 'toddler'
        && stageForLevel(3) === 'child' && stageForLevel(5) === 'juvenile'
        && STAGE_LABELS.toddler === 'Toddler' && STAGE_LABELS.child === 'Child'
        && STAGE_LEVEL.toddler < STAGE_LEVEL.child && STAGE_LEVEL.child < STAGE_LEVEL.juvenile,
      `${earlyYears.join(' ')} · levels ${earlyYears.map((stage) => STAGE_LEVEL[stage]).join('/')}`);

    /* A trail stage-up is one age forward, but it cannot drop a grown sprite
       back to an age its level has already passed. A level-40 baby is an earned
       High Adult, so one lucky walk lands there rather than on toddler. */
    const trailRoll = (stage, level) => {
      const walker = makeSprite({ element: 'sp_mossmallow', breed: 'puff' });
      walker.stage = stage;
      walker.level = level;
      walker.xp = 0;
      const realRandom = Math.random;
      Math.random = () => 0;
      let result = null;
      try {
        result = rollTrailBonus(walker, { trailEvolveChance: 1, trailTierChance: 0, trailCoinMult: 1.5 }, 10);
      } finally {
        Math.random = realRandom;
      }
      return { result, walker };
    };
    const grown = trailRoll('baby', 40);
    const cared = trailRoll('baby', 3);
    const fresh = trailRoll('baby', 1);
    add('a trail stage-up lands on the age the level earned',
      grown.result?.kind === 'evolve' && grown.walker.stage === stageForLevel(40)
        && grown.walker.stage === 'highadult' && grown.walker.level === 40,
      `${grown.result?.kind || 'none'} · level 40 baby -> ${grown.walker.stage} (earned ${stageForLevel(40)})`);
    add('a trail stage-up still advances one age from a young sprite',
      fresh.result?.kind === 'evolve' && fresh.walker.stage === 'toddler'
        && cared.result?.kind === 'evolve' && cared.walker.stage === 'child',
      `level 1 -> ${fresh.walker.stage} · level 3 -> ${cared.walker.stage}`);

    /* The stage line follows the rolled coat through every stage it can reach. */
    const aged = makeSprite({ element: 'cp_puffle', breed: 'cp_puffle', puffleVariant: 'cp_color_brown' });
    const stageLine = ['juvenile', 'sprite', 'youngadult', 'midadult', 'highadult', 'elder', 'ancient'].map((stage) => {
      aged.stage = stage;
      syncCpPuffleEvolutionColour(aged);
      return cpPuffleStyleForSprite(aged);
    });
    add('a rolled colour survives aging through the whole stage line',
      stageLine.every((style) => style === 'cp_color_brown'),
      stageLine.join(' · '));
    const formColour = makeSprite({ element: 'cp_puffle', breed: 'cp_puffle', puffleVariant: 'cp_color_red', form: 'cp_gold' });
    add('evolving into a colour form adopts that form\u2019s colour',
      cpPuffleStyleForSprite(formColour) === 'cp_color_gold'
        && (syncCpPuffleEvolutionColour(formColour), formColour.puffleVariant === 'cp_color_gold'),
      `style=${cpPuffleStyleForSprite(formColour)}`);

    /* These intentionally run last: a real evolve opens the celebration
       overlay, which must not be present while the button-driven checks above
       read the result pane. */
    const evolveClassic = (formId) => {
      classicSprite.form = null;
      classicSprite.level = 10;
      classicSprite.diet = { hearty: 12, sweet: 12, eerie: 12, wild: 12 };
      return Actions.evolve(classicSprite.id, formId);
    };
    const classicDragon = evolveClassic('dragon');
    add('the Club Penguin breed can take a standard Hollow evolution',
      classicDragon.ok && classicSprite.form === 'dragon', classicDragon.reason || classicSprite.form);
    const classicCpGold = evolveClassic('cp_gold');
    add('the Club Penguin breed can take its own Club Penguin evolution',
      classicCpGold.ok && classicSprite.form === 'cp_gold', classicCpGold.reason || classicSprite.form);
    classicSprite.form = null;
  } catch (err) {
    add('Club Penguin puffle evolution regression completed', false, err && err.stack ? err.stack : String(err));
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
