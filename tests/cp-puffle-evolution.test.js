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
    add('both seeded evolution sprouts exist', !!cpSprite && !!guardSprite);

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

    const guardResult = Actions.evolve(guardSprite.id, 'cp_red');
    add('a puffle form rejects a sprite without its diet affinity',
      !guardResult.ok && guardResult.reason === 'diet', guardResult.reason);

    const hydrated = hydrateSave(JSON.parse(JSON.stringify(state)));
    const savedPuffle = hydrated.sprites.find((sprite) => sprite.id === 'cp-test');
    add('the puffle form and diet progress survive a save round-trip',
      savedPuffle && savedPuffle.form === 'cp_blue' && savedPuffle.diet.hearty >= 12,
      savedPuffle ? `form=${savedPuffle.form} hearty=${savedPuffle.diet.hearty}` : 'missing sprite');
  } catch (err) {
    add('Club Penguin puffle evolution regression completed', false, err && err.stack ? err.stack : String(err));
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
