/* Puffle Creatures evolution regression.

   Runs inside the real game frame with a disposable save. Checks the full set
   of later Club Penguin creatures (pet shop, Puffle Wild, Prehistoric, space,
   holiday), their diet mapping and gating, the real detail-sheet picker,
   rendered creature layers, the effect kinds their abilities cover, and a save
   round-trip. */

async function runCpPuffleCreatureEvolutionTest() {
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
  const expectedCreatures = [
    'cat', 'dog', 'ghost', 'raccoon', 'deer', 'rabbit', 'unicorn',
    'alien', 'snowman', 'trex', 'triceratops', 'stegosaurus', 'collie',
    'dragon', 'crystal',
  ];
  const expectedDiet = {
    cat: 'sweet', dog: 'hearty', ghost: 'eerie',
    raccoon: 'eerie', deer: 'wild', rabbit: 'hearty', unicorn: 'sweet',
    alien: 'eerie', snowman: 'sweet', trex: 'wild', triceratops: 'wild',
    stegosaurus: 'wild', collie: 'hearty', dragon: 'wild', crystal: 'eerie',
  };
  const expectedSize = {
    cat: 'standard', dog: 'standard', ghost: 'standard',
    raccoon: 'standard', deer: 'large', rabbit: 'standard', unicorn: 'standard',
    alien: 'standard', snowman: 'standard', trex: 'large', triceratops: 'large',
    stegosaurus: 'large', collie: 'standard', dragon: 'large', crystal: 'standard',
  };
  const originalDiet = ['dragon', 'fairy', 'ghoul', 'titan', 'leviathan', 'seraph', 'wraith', 'golem'];
  const classicPuffleIds = ['cp_blue', 'cp_red', 'cp_pink', 'cp_black', 'cp_green', 'cp_purple', 'cp_yellow', 'cp_white', 'cp_orange', 'cp_brown', 'cp_rainbow', 'cp_gold'];

  try {
    const creatureForms = Object.values(EVOLUTION_FORMS).filter((form) => form.creature);
    const creatureIds = creatureForms.map((form) => form.id);

    add('every Club Penguin Puffle Creature from around the world is defined',
      Object.keys(CP_PUFFLE_CREATURES).length === expectedCreatures.length
        && expectedCreatures.every((type) => CP_PUFFLE_CREATURES[type]),
      Object.keys(CP_PUFFLE_CREATURES).join(', '));
    add('every Puffle Creature form is registered',
      creatureForms.length === expectedCreatures.length
        && expectedCreatures.every((type) => EVOLUTION_FORMS[`pc_${type}`]),
      creatureIds.join(', '));
    add('creature form ids are unique',
      new Set(creatureIds).size === creatureIds.length, creatureIds.join(', '));
    add('every creature form points at its source type',
      creatureForms.every((form) => form.creature === form.id.replace(/^pc_/, '')),
      creatureForms.map((form) => `${form.id}:${form.creature}`).join(' · '));
    add('every creature form uses the expected diet path',
      creatureForms.every((form) => form.diet === expectedDiet[form.creature]),
      creatureForms.map((form) => `${form.creature}:${form.diet}`).join(' · '));
    /* The exact spread is a contract, not a floor: a new creature has to be
       placed deliberately, and retiring the generic dinosaur moved its wild
       slot to the three named species. */
    const expectedDietCounts = { hearty: 3, sweet: 3, eerie: 4, wild: 5 };
    add('every diet path carries the creatures its roster promises',
      Object.entries(expectedDietCounts).every(([diet, count]) => creatureForms.filter((form) => form.diet === diet).length === count),
      Object.entries(expectedDietCounts).map(([diet, count]) => `${diet}:${creatureForms.filter((form) => form.diet === diet).length}/${count}`).join(' · '));
    add('a save from the retired generic dinosaur lands on the T-Rex',
      typeof LEGACY_EVOLUTION_FORMS === 'object' && LEGACY_EVOLUTION_FORMS.pc_dinosaur === 'pc_trex'
        && makeSprite({ element: 'cp_puffle', form: 'pc_dinosaur' }).form === 'pc_trex',
      makeSprite({ element: 'cp_puffle', form: 'pc_dinosaur' }).form || 'no form');
    add('every creature form has the expected size',
      creatureForms.every((form) => form.size === expectedSize[form.creature]),
      creatureForms.map((form) => `${form.creature}:${form.size}`).join(' · '));
    add('every creature form has a description, power, effect, icon, and standard fields',
      creatureForms.every((form) => form.desc && form.icon && form.power?.name
        && form.power?.effect && Object.keys(form.power.effect).length > 0));
    add('creature labels and colours are distinct',
      new Set(creatureForms.map((form) => form.label)).size === creatureForms.length
        && new Set(Object.values(CP_PUFFLE_CREATURES).map((type) => type.primary)).size === creatureForms.length);
    /* The roster is the game's ability catalogue: every kind of effect the care
       loop reads should be represented by at least one creature power. */
    const creatureEffectKeys = new Set(Object.values(CP_PUFFLE_CREATURES)
      .flatMap((type) => Object.keys(type.power?.effect || {})));
    const allEffectKeys = [
      ...(typeof EFFECT_COIN_KEYS !== 'undefined' ? EFFECT_COIN_KEYS : []),
      ...(typeof EFFECT_MULTIPLIER_KEYS !== 'undefined' ? EFFECT_MULTIPLIER_KEYS : []),
    ];
    add('creature abilities cover every kind of effect in the game',
      allEffectKeys.length > 0 && allEffectKeys.every((key) => creatureEffectKeys.has(key)),
      allEffectKeys.filter((key) => !creatureEffectKeys.has(key)).join(', ') || `${allEffectKeys.length} effect kinds`);
    add('creature forms are a separate set from the twelve colour puffles',
      creatureForms.every((form) => !form.puffle)
        && Object.values(EVOLUTION_FORMS).filter((form) => form.puffle).length === 12);
    add('creature forms stay on the diet track, not the cuisine track',
      creatureForms.every((form) => !form.cuisine && form.diet));

    add('the original eight diet forms are still registered',
      originalDiet.every((id) => EVOLUTION_FORMS[id]));
    add('the twelve classic puffle colour forms are still registered',
      classicPuffleIds.every((id) => EVOLUTION_FORMS[id] && EVOLUTION_FORMS[id].puffle));
    add('the form registry includes the original sixteen, twelve colours, and every creature',
      EVOLUTION_FORM_KEYS.length >= 36
        && originalDiet.every((id) => EVOLUTION_FORM_KEYS.includes(id))
        && classicPuffleIds.every((id) => EVOLUTION_FORM_KEYS.includes(id))
        && creatureIds.every((id) => EVOLUTION_FORM_KEYS.includes(id)),
      `total=${EVOLUTION_FORM_KEYS.length}`);

    add('every creature form returns front art in its signature colour',
      expectedCreatures.every((type) => {
        const art = puffleCreatureFormMarkup(type, 'front');
        return art.includes(CP_PUFFLE_CREATURES[type].primary) && art.includes('<ellipse');
      }));
    add('every creature form returns a distinct back layer',
      new Set(expectedCreatures.map((type) => puffleCreatureFormMarkup(type, 'back'))).size === expectedCreatures.length
        && expectedCreatures.every((type) => puffleCreatureFormMarkup(type, 'back').includes(CP_PUFFLE_CREATURES[type].primary)));
    add('creature front layers are distinct',
      new Set(expectedCreatures.map((type) => puffleCreatureFormMarkup(type, 'front'))).size === expectedCreatures.length);
    /* Paired features are one path mirrored about x=60, so an ear or a horn
       cannot drift half a unit off its twin the way hand-written pairs do. */
    add('paired creature features come from one mirrored path',
      ['dog', 'collie', 'dragon', 'triceratops'].every((type) => (puffleCreatureFormMarkup(type, 'front').match(/scale\(-1 1\)/g) || []).length >= 1));
    add('the triceratops draws both frills and both horns from two paths',
      (() => {
        const front = puffleCreatureFormMarkup('triceratops', 'front');
        const paths = (front.match(/ d="([^"]+)"/g) || []).length;
        return (front.match(/scale\(-1 1\)/g) || []).length === 2 && paths <= 7;
      })());
    /* Every species wears the same round puffle head now: no species ears on
       top of the shared ones, no crown ears, and the shared mouth is the only
       mouth. The species art is still drawn by the painted art tool, which the
       colourway checks below cover. */
    const roundHeadHits = [];
    const roundBodyPath = typeof PUFFLE_BODY_PATH === 'string'
      ? PUFFLE_BODY_PATH
      : 'M60 20c22 0 40 18 40 41s-18 41-40 41-40-18-40-41 18-41 40-41Z';
    [...new Set([...CP_CREATURE_OWN_EARS, ...CP_CREATURE_OWN_MOUTH, 'cat', 'dragon'])].forEach((type) => {
      const svg = String(spriteSVG({ id: `ears-${type}`, element: 'cp_puffle', breed: 'cp_puffle', stage: 'baby', form: `pc_${type}` }));
      if (!svg.includes(roundBodyPath)) roundHeadHits.push(`${type}: body path`);
      /* The one shared ear pair, drawn once by the round head itself. */
      const earPairs = (svg.match(/scale\(1\.14 1\) translate\(-60 -44\)/g) || []).length;
      if (earPairs !== 1) roundHeadHits.push(`${type}: ${earPairs} ear pairs`);
    });
    add('every species wears the one round head and ear pair', roundHeadHits.length === 0,
      roundHeadHits.slice(0, 8).join(' | ') || `${CP_CREATURE_OWN_EARS.length} own-ear species share it`);
    add('every species draws the shared puffle mouth',
      (() => {
        /* A chosen mouth makes the shared mark deterministic, so the group can
           be read directly instead of guessing which style rolled. */
        const mouthOf = (type) => {
          const svg = String(spriteSVG({ id: `mouth-${type}`, element: 'cp_puffle', breed: 'cp_puffle', stage: 'baby', mouth: 'dot', form: `pc_${type}` }));
          const group = svg.match(/<g class="sprite-mouth">([\s\S]*?)<\/g>/);
          return group ? group[1].trim() : 'missing';
        };
        const types = [...new Set([...CP_CREATURE_OWN_MOUTH, 'cat'])];
        return types.every((type) => mouthOf(type).includes('ellipse'));
      })(), CP_CREATURE_OWN_MOUTH.join(', '));
    add('a colourway repaints the unicorn mane as well as the body',
      (() => {
        const fake = { primary: '#123456', light: '#234567', accent: '#345678' };
        const art = puffleCreatureFormMarkup('unicorn', 'back', fake);
        return ['#123456', '#234567', '#345678'].every((c) => art.includes(c)) && !art.includes('#FF6B6B');
      })());
    /* Every canon coat of every species: the pet shop's cats and dogs, the four
       Puffle Wild coats each, the six dinosaurs, the four aliens, the unicorn,
       the snowman, the ghost, the crystal cave and the medieval dragon. */
    const creatureCoats = expectedCreatures.flatMap((type) => cpCreatureCoats(type).map((coat) => ({ type, coat })));
    const coatSprite = (type, coat) => ({ element: 'cp_puffle', breed: 'cp_puffle', form: `pc_${type}`, puffleVariant: `pc_${type}_${coat.key}` });
    add('every Puffle Creature carries at least one canon coat',
      expectedCreatures.every((type) => cpCreatureCoats(type).length > 0),
      expectedCreatures.map((type) => `${type}:${cpCreatureCoats(type).length}`).join(' · '));
    add('no two coats of one species share the same palette',
      (() => {
        const clashes = [];
        expectedCreatures.forEach((type) => {
          const seen = new Map();
          cpCreatureCoats(type).forEach((coat) => {
            const pal = cpCreatureCoatPalette(coat);
            if (!pal) return;
            const sig = [pal.primary, pal.light, pal.deep, pal.belly, pal.accent].join('|').toLowerCase();
            if (seen.has(sig)) clashes.push(`${type}:${seen.get(sig)}/${coat.key}`);
            else seen.set(sig, coat.key);
          });
        });
        return clashes.length === 0;
      })());
    add('creature coat keys are unique inside a species',
      expectedCreatures.every((type) => {
        const keys = cpCreatureCoats(type).map((coat) => coat.key);
        return new Set(keys).size === keys.length;
      }));
    add('every creature coat resolves a body palette and a feature palette',
      creatureCoats.every(({ type, coat }) => {
        const art = cpCreatureArtPalette(coatSprite(type, coat));
        const body = cpCreatureStylePalette(`pc_${type}_${coat.key}`);
        return !!(art && body && /^#[0-9a-f]{6}$/i.test(art.primary) && body.primary === art.primary);
      }),
      `${creatureCoats.length} coats`);
    add('each species\' coats are different colours',
      expectedCreatures.every((type) => {
        const primaries = cpCreatureCoats(type).map((coat) => cpCreatureArtPalette(coatSprite(type, coat)).primary);
        return new Set(primaries).size === primaries.length;
      }));
    add('a coat repaints the creature features in its own fur',
      creatureCoats.every(({ type, coat }) => {
        const pal = cpCreatureArtPalette(coatSprite(type, coat));
        return puffleCreatureFormMarkup(type, 'front', pal).includes(pal.primary)
          && puffleCreatureFormMarkup(type, 'back', pal).includes(pal.primary);
      }));
    add('every creature coat can be rolled',
      expectedCreatures.every((type) => {
        const coats = cpCreatureCoats(type).map((coat) => `pc_${type}_${coat.key}`);
        const seen = new Set();
        for (let step = 0; step < 4000 && seen.size < coats.length; step += 1) {
          seen.add(cpCreatureColourwayRoll(type, () => step / 4000));
        }
        return coats.every((key) => seen.has(key));
      }));

    /* The canon variant groups sit on existing species, not on new ones: six
       Prehistoric Party skins per dinosaur, four alien colours, the pet shop's
       cat breeds and the Puffle Wild colourways. */
    add('every dinosaur species carries the six canon skins',
      ['trex', 'triceratops', 'stegosaurus'].every((type) => cpCreatureCoats(type).length === 6),
      ['trex', 'triceratops', 'stegosaurus'].map((type) => `${type}:${cpCreatureCoats(type).length}`).join(' · '));
    add('the alien carries four canon colours', cpCreatureCoats('alien').length === 4,
      cpCreatureCoats('alien').map((coat) => coat.key).join(', '));
    add('the cat carries six pedigree breeds', cpCreatureCoats('cat').length === 6,
      cpCreatureCoats('cat').map((coat) => coat.key).join(', '));
    add('the woodland species carry six colourways each',
      ['deer', 'raccoon', 'rabbit'].every((type) => cpCreatureCoats(type).length === 6),
      ['deer', 'raccoon', 'rabbit'].map((type) => `${type}:${cpCreatureCoats(type).length}`).join(' · '));
    /* A pedigree coat names a breed ("Golden Retriever Puffle"), not the
       species, so the check maps the key back to its creature instead of
       matching the label. */
    const variantResolves = ({ type, coat }) => {
      const key = `pc_${type}_${coat.key}`;
      const look = cpCreatureStylePalette(key);
      const pal = cpCreatureCoatPalette(coat);
      const back = cpCreatureColourwayFor({ form: `pc_${type}`, puffleVariant: key });
      return !!look && look.creatureStyle === true && !!String(look.name || '').trim()
        && !!back && back.key === coat.key
        && !!pal && ['primary', 'light', 'deep', 'belly'].every((slot) => /^#[0-9a-f]{6}$/i.test(String(pal[slot] || '')));
    };
    add('every creature variant resolves to a real creature and palette',
      creatureCoats.every(variantResolves),
      creatureCoats.filter((entry) => !variantResolves(entry)).map(({ type, coat }) => `${type}:${coat.key}`).join(', ')
        || `${creatureCoats.length} variants`);

    add('every creature variant is wearable and repaints its species',
      creatureCoats.every(({ type, coat }) => {
        const key = `pc_${type}_${coat.key}`;
        if (cpCreatureStyleKey(`pc_${type}`, key) !== key) return false;
        const pal = cpCreatureArtPalette(coatSprite(type, coat));
        return pal.primary.toLowerCase() !== String(CP_PUFFLE_CREATURES[type].primary).toLowerCase()
          && puffleCreatureFormMarkup(type, 'back', pal).includes(pal.primary);
      }));
    add('creature variant names are unique inside a species',
      expectedCreatures.every((type) => {
        const names = cpCreatureCoats(type).map((coat) => cpCreatureStylePalette(`pc_${type}_${coat.key}`).name);
        return new Set(names).size === names.length;
      }));

    add('a creature wears its coat in its name',
      (() => {
        const sp = { element: 'bloom', breed: 'puff', stage: 'elder', form: 'pc_trex', puffleVariant: 'pc_trex_green' };
        return typeName(sp) === cpCreatureStylePalette('pc_trex_green').name && typeName(sp).indexOf('Green T-Rex Puffle') === 0;
      })(),
      typeName({ element: 'bloom', breed: 'puff', stage: 'elder', form: 'pc_trex', puffleVariant: 'pc_trex_green' }));
    add('a classic colour form is named after its colour',
      typeName({ element: 'bloom', breed: 'puff', stage: 'baby', form: 'cp_pink' }) === 'Pink Puffle'
        && cpPuffleFormName({ form: 'cp_pink' }) === 'Pink Puffle',
      typeName({ element: 'bloom', breed: 'puff', stage: 'baby', form: 'cp_pink' }));
    add('a plain puffle keeps its element name',
      typeName({ element: 'bloom', breed: 'puff', stage: 'baby' }) === 'Bloom');
    add('creature coat names are unique across every species',
      (() => {
        const keys = Object.keys(CP_PUFFLE_CREATURES).flatMap((species) => [`pc_${species}`, ...cpCreatureCoats(species).map((coat) => `pc_${species}_${coat.key}`)]);
        const names = keys.map((key) => cpCreatureStylePalette(key).name);
        return names.length === keys.length && new Set(names).size === names.length;
      })());

    /* A coat that silently fell back to the species palette would still pass a
       colour check on one slot; the whole drawing has to change. */
    add('every canon coat renders its own art, not the species look',
      expectedCreatures.every((type) => {
        const keys = [`pc_${type}`, ...cpCreatureCoats(type).map((coat) => `pc_${type}_${coat.key}`)];
        const art = keys.map((key) => spriteSVG({
          id: 'coat-art', element: 'cp_puffle', breed: 'cp_puffle', stage: 'juvenile',
          form: `pc_${type}`, puffleVariant: key, fur: 'puffle',
        }, { still: true }));
        return new Set(art).size === art.length && art.every((svg) => svg.length > 100);
      }));
    add('a classic colour becomes the species coat of that colour',
      cpCreatureCoatForClassic('pc_ghost', 'cp_color_purple') === 'pc_ghost_purple'
        && cpCreatureCoatForClassic('pc_dog', 'cp_color_pink') === null
        && cpCreatureCoatForClassic('pc_crystal', 'pc_crystal_blue') === null,
      cpCreatureCoatForClassic('pc_ghost', 'cp_color_purple'));

    const favouriteForms = Object.values(EVOLUTION_FORMS).filter((form) => form.creature);
    add('every creature species keeps its own favourite dish',
      (() => {
        const dishes = favouriteForms.map((form) => form.favorite);
        return dishes.every((dish) => !!dish && !!FOODS[dish]) && new Set(dishes).size === dishes.length;
      })(),
      favouriteForms.map((form) => `${form.creature}:${form.favorite || 'none'}`).join(' '));
    add('the favourite dish is the one the feeding bonus reads',
      (() => {
        const dog = { element: 'cp_puffle', breed: 'cp_puffle', stage: 'adult', form: 'pc_dog', puffleVariant: 'pc_dog' };
        const comforts = puffleComfortsFor(dog);
        return !!comforts && comforts.food.id === 'meatpie'
          && isFavoriteFood(dog, 'meatpie') && !isFavoriteFood(dog, 'carrot');
      })());
    add('a creature sheet names the dish, toy and game the care loop uses',
      (() => {
        const dog = { element: 'cp_puffle', breed: 'cp_puffle', stage: 'adult', form: 'pc_dog', puffleVariant: 'pc_dog' };
        const comforts = puffleComfortsFor(dog);
        const html = cpCreatureFavouritesHTML(dog);
        return !!comforts && [comforts.food.name, comforts.toy.name, comforts.game.name, comforts.biome]
          .every((value) => value && html.includes(value));
      })());
    add('the classic puffle card names the same dish as the feeding bonus',
      (() => {
        const pink = { element: 'cp_puffle', breed: 'cp_puffle', stage: 'adult', form: 'cp_pink' };
        const comforts = puffleComfortsFor(pink);
        const html = cpPuffleDetailHTML(pink);
        return !!comforts && html.includes(comforts.food.name) && isFavoriteFood(pink, comforts.food.id);
      })());
    add('the roster dex lists every species with its coat count',
      (() => {
        const html = cpCreatureDexHTML();
        const keys = Array.from(html.matchAll(/data-creature-dex="([^"]+)"/g)).map((match) => match[1]);
        return keys.length === Object.keys(CP_PUFFLE_CREATURES).length
          && html.includes('data-dex-coats=')
          && keys.every((key) => !!CP_PUFFLE_CREATURES[key]);
      })(),
      (cpCreatureDexHTML().match(/data-creature-dex="([^"]+)"/g) || []).length + ' species');

    add('the unicorn uses its horn and rainbow mane bands',
      puffleCreatureFormMarkup('unicorn', 'front').includes('M60 8l5 22-5 5-5-5Z')
        && puffleCreatureFormMarkup('unicorn', 'back').includes('#FF6B6B'));
    add('the world atlas labels creature forms as Puffle Creatures',
      worldEvolutionPathLabel(EVOLUTION_FORMS.pc_unicorn).includes('Puffle Creature')
        && worldEvolutionPathLabel(EVOLUTION_FORMS.pc_unicorn).includes('Sweet'));

    const creatureSprite = findSprite('creature-test');
    const guardSprite = findSprite('creature-guard');
    add('both seeded evolution sprouts exist', !!creatureSprite && !!guardSprite);

    /* The family sheet is the other place looks are picked, so it has to offer
       the same canon coats instead of Sprite Puffle styles. */
    const familyElement = Object.keys(SPRITE_PUFFLE_FAMILY_BY_ELEMENT)[0];
    const familyPanel = spritePuffleFamilyPanelHTML({ ...creatureSprite, element: familyElement, form: 'pc_unicorn', puffleVariant: 'pc_unicorn_black' });
    const familyKeys = Array.from(familyPanel.matchAll(/data-family-variant="([^"]+)"/g)).map((match) => match[1]);
    add('the family sheet offers a creature its canon coats, not Sprite Puffle styles',
      familyKeys.length === cpCreatureCoats('unicorn').length + 1
        && familyKeys.every((key) => key.startsWith('pc_unicorn'))
        && !familyPanel.includes('data-family-variant="golden_guardian"'),
      familyKeys.join(', '));
    add('the family sheet marks the coat the creature is wearing',
      familyPanel.includes('family-variant on" data-family-variant="pc_unicorn_black"'),
      familyKeys.join(', '));
    /* Apply with no chip pressed used to fall back to row.key, a Sprite Puffle
       style, which would strip the creature's coat on save. */
    add('the family sheet saves the species coat when nothing is picked',
      familyPanel.includes('data-family-default="pc_unicorn"'),
      familyPanel.match(/data-family-default="([^"]+)"/)?.[1] || 'missing');

    close();
    openSpriteDetail(creatureSprite.id);
    await sleep(140);
    const unicornButton = document.querySelector('[data-evolve="pc_unicorn"]');
    add('a full sweet path exposes the Unicorn Puffle evolve button', !!unicornButton);
    const sweetCreatures = Object.values(CP_PUFFLE_CREATURES).filter((type) => type.diet === 'sweet').length;
    add('the sweet picker offers every sweet creature form',
      document.querySelectorAll('[data-evolve^="pc_"]').length === sweetCreatures,
      `count=${document.querySelectorAll('[data-evolve^="pc_"]').length} of ${sweetCreatures}`);
    add('the sweet picker keeps the classic puffle colour forms',
      !!document.querySelector('[data-evolve="cp_pink"]'));
    add('the sweet picker keeps the original diet forms',
      !!document.querySelector('[data-evolve="fairy"]'));
    add('the sweet picker does not offer a creature from another diet',
      !document.querySelector('[data-evolve="pc_ghost"]'));

    document.body.classList.add('reduce-motion');
    unicornButton?.click();
    await waitFor(() => creatureSprite.form === 'pc_unicorn' && document.querySelector('.evo-result-head h2'));
    add('clicking the creature button applies the Unicorn Puffle form',
      creatureSprite.form === 'pc_unicorn' && creatureSprite.size === 'standard',
      `form=${creatureSprite.form} size=${creatureSprite.size}`);
    const resultTitle = document.querySelector('.evo-result-head h2')?.textContent || '';
    const resultChips = document.querySelector('.evo-pop-copy')?.innerText || '';
    add('the creature evolution result names the new form',
      resultTitle.includes('Unicorn Puffle'), resultTitle);
    add('the result marks the form as a Puffle Creature',
      resultChips.includes('Puffle Creature'), resultChips.slice(0, 180));
    const unicornCoat = cpCreatureColourwayFor(creatureSprite);
    add('a new creature meets one of its species canon coats',
      !!unicornCoat && String(creatureSprite.puffleVariant || '').startsWith('pc_unicorn_'),
      `${creatureSprite.puffleVariant} → ${unicornCoat ? unicornCoat.label || unicornCoat.key : 'none'}`);
    add('the evolved sprite renders its coat, not the default species palette',
      !!unicornCoat && String(spriteSVG(creatureSprite)).includes(cpCreatureArtPalette(creatureSprite).primary));
    close();
    /* Canon coats are part of the species, so the detail sheet offers them and
       saves the pick without touching the form. */
    openSpriteDetail(creatureSprite.id);
    await sleep(200);
    const coatButtons = Array.from(document.querySelectorAll('[data-creature-coat]'));
    const unicornCoats = cpCreatureCoats('unicorn');
    add('a creature detail sheet offers every canon coat plus its species coat',
      !!document.querySelector('[data-creature-coats="unicorn"]') && coatButtons.length === unicornCoats.length + 1,
      `${coatButtons.length} of ${unicornCoats.length + 1}`);
    const beforeCoatSvg = document.querySelector('.detail-hero svg')?.outerHTML || '';
    const otherCoat = coatButtons.find((btn) => btn.getAttribute('aria-pressed') !== 'true');
    if (otherCoat) otherCoat.click();
    await sleep(120);
    add('picking a coat saves it on the creature',
      !!otherCoat && creatureSprite.puffleVariant === otherCoat.dataset.creatureCoat,
      String(creatureSprite.puffleVariant));
    add('the picked chip marks itself and the portrait repaints',
      !!otherCoat && otherCoat.getAttribute('aria-pressed') === 'true'
        && (document.querySelector('.detail-hero svg')?.outerHTML || '') !== beforeCoatSvg);
    add('picking a coat records it on the save',
      Array.isArray(state.stats.coats) && state.stats.coats.includes(otherCoat?.dataset.creatureCoat || ''),
      Array.isArray(state.stats.coats) ? state.stats.coats.join(',') : 'no list');
    add('the coat card counts the coats this puffle has worn',
      (() => {
        const count = document.querySelector('[data-creature-coat-count]')?.textContent || '';
        return /^[1-9]\d* of \d+ worn$/.test(count.trim());
      })(),
      document.querySelector('[data-creature-coat-count]')?.textContent || 'missing');
    add('the coat shuffle always lands on a canon coat',
      (() => {
        const shuffle = document.querySelector('[data-creature-coat-shuffle]');
        if (!shuffle) return false;
        shuffle.click();
        const key = cpCreatureStyleKey(creatureSprite.form, creatureSprite.puffleVariant);
        return !!key && key.startsWith('pc_unicorn');
      })(),
      String(creatureSprite.puffleVariant));
    add('a coat pick leaves the creature form and size alone',
      creatureSprite.form === 'pc_unicorn' && creatureSprite.size === 'standard',
      `form=${creatureSprite.form} size=${creatureSprite.size}`);
    /* The family sheet's own Apply button saves through applyPuffleLook, which
       has to recognise creature coats as well as Sprite Puffle styles. */
    const familyLook = Actions.applyPuffleLook(creatureSprite.id, { puffleVariant: 'pc_unicorn_black' });
    add('the family sheet can save a creature coat',
      !!familyLook && familyLook.ok === true && creatureSprite.puffleVariant === 'pc_unicorn_black',
      String(creatureSprite.puffleVariant));
    const chosenCoat = String(creatureSprite.puffleVariant || '');
    /* The card has to describe what the sprite wears: in a classic puffle colour
       it wears none of the canon coats, so nothing is pressed and the card says
       why. The toast then names the coat exactly as its chip does. */
    creatureSprite.puffleVariant = 'cp_color_pink';
    close();
    openSpriteDetail(creatureSprite.id);
    await sleep(160);
    const pressedWhenClassic = Array.from(document.querySelectorAll('[data-creature-coat]'))
      .filter((btn) => btn.getAttribute('aria-pressed') === 'true');
    add('a coat card claims no canon coat while the creature wears a classic colour',
      pressedWhenClassic.length === 0 && !!document.querySelector('[data-creature-coat-note]'),
      `pressed=${pressedWhenClassic.map((btn) => btn.dataset.creatureCoat).join(',') || 'none'}`);
    /* The colour it does wear is listed instead, marked as what the portrait
       shows, and it is not a coat chip: clicking it would repaint the sprite in
       the species look, since a classic colour is not a creature coat. */
    const wornChip = document.querySelector('[data-creature-coat-worn]');
    add('the worn classic colour is listed as its own entry in the coat card',
      !!wornChip && wornChip.dataset.creatureCoatWorn === 'cp_color_pink'
        && wornChip.getAttribute('aria-current') === 'true'
        && !wornChip.matches('[data-creature-coat]'),
      wornChip ? wornChip.textContent.trim() : 'no entry');
    const whiteChip = document.querySelector('[data-creature-coat="pc_unicorn_white"]');
    const whiteChipName = String((whiteChip && whiteChip.dataset.creatureCoatName) || '');
    whiteChip?.click();
    const coatToast = Array.from(document.querySelectorAll('.toast')).map((node) => node.textContent).join(' | ');
    /* The chip names the colourway ("White Unicorn Puffle") and the toast repeats
       that name whole. Appending "coat" to it read as "Puffle coat", so the
       toast names the colourway instead. */
    add('the coat toast names the colourway exactly as its chip does',
      !!whiteChipName && coatToast.includes(`the ${whiteChipName} colourway`)
        && coatToast.includes(displayName(creatureSprite)) && !coatToast.includes('Puffle coat'),
      coatToast);
    add('picking a canon coat clears the worn classic entry',
      !document.querySelector('[data-creature-coat-worn]')
        && !document.querySelector('[data-creature-coat-note]')
        && document.querySelector('[data-creature-coat="pc_unicorn_white"]')?.getAttribute('aria-pressed') === 'true',
      `worn=${!!document.querySelector('[data-creature-coat-worn]')} `
        + `note=${!!document.querySelector('[data-creature-coat-note]')}`);
    /* A species label without the word "Puffle" must not shorten the colourway:
       the suffix is added once while the name is composed, not inherited from
       whatever the species label happens to end with. */
    const dogLabel = CP_PUFFLE_CREATURES.dog.label;
    let bareLabelName = '';
    try {
      CP_PUFFLE_CREATURES.dog.label = 'Dog';
      bareLabelName = String((cpCreatureStylePalette('pc_dog_black') || {}).name || '');
    } finally {
      CP_PUFFLE_CREATURES.dog.label = dogLabel;
    }
    add('a colourway keeps its Puffle suffix whatever the species label says',
      bareLabelName === 'Black Dog Puffle'
        && cpCreatureStylePalette('pc_dog_black').name === 'Black Dog Puffle',
      bareLabelName);
    add('a name still names the species in a classic colour',
      typeName({ element: 'bloom', breed: 'puff', form: 'pc_dog', puffleVariant: 'cp_color_pink' }) === 'Pink Dog Puffle'
        && typeName({ element: 'bloom', breed: 'puff', form: 'pc_dog' }) === 'Dog Puffle',
      typeName({ element: 'bloom', breed: 'puff', form: 'pc_dog', puffleVariant: 'cp_color_pink' }));
    Actions.applyPuffleLook(creatureSprite.id, { puffleVariant: chosenCoat });
    close();
    document.body.classList.remove('reduce-motion');

    /* Coats are part of the collection, so the search has to reach them. The
       roster mounts from a lazy chunk the harness never loads, so this reads the
       same text builder the search box uses. */
    add('the collection searches a creature by its coat name',
      spriteSearchText(creatureSprite).includes('black unicorn')
        && !spriteSearchText({ ...creatureSprite, puffleVariant: 'pc_unicorn_white' }).includes('black unicorn'),
      spriteSearchText(creatureSprite).slice(0, 90));

    const guardResult = Actions.evolve(guardSprite.id, 'pc_cat');
    add('a creature form rejects a sprite without its diet affinity',
      !guardResult.ok && guardResult.reason === 'diet', guardResult.reason);

    const hydrated = hydrateSave(JSON.parse(JSON.stringify(state)));
    const savedCreature = hydrated.sprites.find((sprite) => sprite.id === 'creature-test');
    add('the creature form and diet progress survive a save round-trip',
      savedCreature && savedCreature.form === 'pc_unicorn' && savedCreature.diet.sweet >= 12,
      savedCreature ? `form=${savedCreature.form} sweet=${savedCreature.diet.sweet}` : 'missing sprite');
    /* The species coat is a bare pc_<species> key, so the round-trip compares
       the exact coat rather than assuming a colourway suffix. */
    add('the creature coat survives a save round-trip',
      savedCreature && String(savedCreature.puffleVariant || '') === chosenCoat,
      savedCreature ? String(savedCreature.puffleVariant) : 'missing sprite');
  } catch (err) {
    add('Puffle Creatures evolution regression completed', false, err && err.stack ? err.stack : String(err));
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
