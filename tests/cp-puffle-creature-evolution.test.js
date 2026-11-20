/* Puffle Creatures evolution regression.

   Runs inside the real game frame with a disposable save. Checks the eight
   later Club Penguin creatures, their two-per-diet mapping and gating, the real
   detail-sheet picker, rendered creature layers, and a save round-trip. */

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
  const expectedCreatures = ['cat', 'dog', 'dinosaur', 'ghost', 'raccoon', 'deer', 'rabbit', 'unicorn'];
  const expectedDiet = {
    cat: 'sweet', dog: 'hearty', dinosaur: 'wild', ghost: 'eerie',
    raccoon: 'eerie', deer: 'wild', rabbit: 'hearty', unicorn: 'sweet',
  };
  const expectedSize = {
    cat: 'standard', dog: 'standard', dinosaur: 'large', ghost: 'standard',
    raccoon: 'standard', deer: 'large', rabbit: 'standard', unicorn: 'standard',
  };
  const originalDiet = ['dragon', 'fairy', 'ghoul', 'titan', 'leviathan', 'seraph', 'wraith', 'golem'];
  const classicPuffleIds = ['cp_blue', 'cp_red', 'cp_pink', 'cp_black', 'cp_green', 'cp_purple', 'cp_yellow', 'cp_white', 'cp_orange', 'cp_brown', 'cp_rainbow', 'cp_gold'];

  try {
    const creatureForms = Object.values(EVOLUTION_FORMS).filter((form) => form.creature);
    const creatureIds = creatureForms.map((form) => form.id);

    add('eight later Club Penguin Puffle Creatures are defined',
      Object.keys(CP_PUFFLE_CREATURES).length === 8
        && expectedCreatures.every((type) => CP_PUFFLE_CREATURES[type]),
      Object.keys(CP_PUFFLE_CREATURES).join(', '));
    add('eight Puffle Creature forms are registered',
      creatureForms.length === 8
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
    add('every diet path has exactly two creature forms',
      ['hearty', 'sweet', 'eerie', 'wild'].every((diet) => creatureForms.filter((form) => form.diet === diet).length === 2),
      ['hearty', 'sweet', 'eerie', 'wild'].map((diet) => `${diet}:${creatureForms.filter((form) => form.diet === diet).length}`).join(' · '));
    add('every creature form has the expected size',
      creatureForms.every((form) => form.size === expectedSize[form.creature]),
      creatureForms.map((form) => `${form.creature}:${form.size}`).join(' · '));
    add('every creature form has a description, power, effect, icon, and standard fields',
      creatureForms.every((form) => form.desc && form.icon && form.power?.name
        && form.power?.effect && Object.keys(form.power.effect).length > 0));
    add('creature labels and colours are distinct',
      new Set(creatureForms.map((form) => form.label)).size === creatureForms.length
        && new Set(Object.values(CP_PUFFLE_CREATURES).map((type) => type.primary)).size === 8);
    add('creature forms are a separate set from the twelve colour puffles',
      creatureForms.every((form) => !form.puffle)
        && Object.values(EVOLUTION_FORMS).filter((form) => form.puffle).length === 12);
    add('creature forms stay on the diet track, not the cuisine track',
      creatureForms.every((form) => !form.cuisine && form.diet));

    add('the original eight diet forms are still registered',
      originalDiet.every((id) => EVOLUTION_FORMS[id]));
    add('the twelve classic puffle colour forms are still registered',
      classicPuffleIds.every((id) => EVOLUTION_FORMS[id] && EVOLUTION_FORMS[id].puffle));
    add('the form registry includes the original sixteen, twelve colours, and eight creatures',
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
      new Set(expectedCreatures.map((type) => puffleCreatureFormMarkup(type, 'back'))).size === 8
        && expectedCreatures.every((type) => puffleCreatureFormMarkup(type, 'back').includes(CP_PUFFLE_CREATURES[type].primary)));
    add('creature front layers are distinct',
      new Set(expectedCreatures.map((type) => puffleCreatureFormMarkup(type, 'front'))).size === 8);
    add('the unicorn uses its horn and rainbow mane bands',
      puffleCreatureFormMarkup('unicorn', 'front').includes('M60 3l5 22')
        && puffleCreatureFormMarkup('unicorn', 'back').includes('#FF6B6B'));
    add('the world atlas labels creature forms as Puffle Creatures',
      worldEvolutionPathLabel(EVOLUTION_FORMS.pc_unicorn).includes('Puffle Creature')
        && worldEvolutionPathLabel(EVOLUTION_FORMS.pc_unicorn).includes('Sweet'));

    const creatureSprite = findSprite('creature-test');
    const guardSprite = findSprite('creature-guard');
    add('both seeded evolution sprouts exist', !!creatureSprite && !!guardSprite);

    close();
    openSpriteDetail(creatureSprite.id);
    await sleep(140);
    const unicornButton = document.querySelector('[data-evolve="pc_unicorn"]');
    add('a full sweet path exposes the Unicorn Puffle evolve button', !!unicornButton);
    add('the sweet picker offers exactly two creature forms',
      document.querySelectorAll('[data-evolve^="pc_"]').length === 2,
      `count=${document.querySelectorAll('[data-evolve^="pc_"]').length}`);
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
    add('the evolved sprite renders the Unicorn Puffle colour layer',
      String(spriteSVG(creatureSprite)).includes(CP_PUFFLE_CREATURES.unicorn.primary));
    close();
    document.body.classList.remove('reduce-motion');

    const guardResult = Actions.evolve(guardSprite.id, 'pc_cat');
    add('a creature form rejects a sprite without its diet affinity',
      !guardResult.ok && guardResult.reason === 'diet', guardResult.reason);

    const hydrated = hydrateSave(JSON.parse(JSON.stringify(state)));
    const savedCreature = hydrated.sprites.find((sprite) => sprite.id === 'creature-test');
    add('the creature form and diet progress survive a save round-trip',
      savedCreature && savedCreature.form === 'pc_unicorn' && savedCreature.diet.sweet >= 12,
      savedCreature ? `form=${savedCreature.form} sweet=${savedCreature.diet.sweet}` : 'missing sprite');
  } catch (err) {
    add('Puffle Creatures evolution regression completed', false, err && err.stack ? err.stack : String(err));
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
