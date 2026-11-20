/* Family picker -> saved look -> Photo Mode, run in the real game frame.

   The contract under test is narrow: the family sheet writes the chosen style,
   finish and cosmetic onto the sprite, Photo opens that sprite without preview
   overrides, and the existing renderer receives the saved look. Art details are
   deliberately not inspected. */

async function runPufflePhotoSyncTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const waitFor = async (probe, label, timeout = 6000) => {
    const start = Date.now();
    let lastError = null;
    while (Date.now() - start < timeout) {
      try {
        const value = probe();
        if (value) return value;
      } catch (err) {
        lastError = err;
      }
      await sleep(50);
    }
    throw new Error(`timed out waiting for ${label}${lastError ? ` (${lastError.message})` : ''}`);
  };
  const selected = (attribute) => [...document.querySelectorAll(`[${attribute}]`)]
    .filter((button) => button.classList.contains('on'))
    .map((button) => button.getAttribute(attribute));

  const originalSpriteSVG = window.spriteSVG;
  const originalOpenPhoto = window.openPufflePhoto;
  let renderedLook = null;
  let handoff = null;

  try {
    await waitFor(() => document.querySelector('[data-tab="collection"]'), 'app navigation', 15000);
    document.querySelector('[data-tab="collection"]').click();
    await waitFor(() => document.querySelector('[data-grid]'), 'collection grid');
    const card = await waitFor(
      () => document.querySelector('[data-grid] [data-sprite="puffle-photo-sync-1"]'),
      'Sprite Puffle card',
    );
    card.click();

    const choice = { variant: 'golden_guardian', finish: 'gold', accessory: 'flowercrown' };
    const styleButton = await waitFor(
      () => document.querySelector(`[data-family-variant="${choice.variant}"]`),
      'family style picker',
    );
    const finishButton = document.querySelector(`[data-family-finish="${choice.finish}"]`);
    const cosmeticButton = document.querySelector(`[data-family-cosmetic="${choice.accessory}"]`);
    const applyButton = document.querySelector('[data-family-apply]');
    const preview = document.querySelector('[data-family-variant-preview]');
    if (!styleButton || !finishButton || !cosmeticButton || !applyButton || !preview) throw new Error('family look controls missing');

    styleButton.click();
    finishButton.click();
    cosmeticButton.click();
    check('the family picker previews the chosen style, finish and cosmetic',
      selected('data-family-variant').join(',') === choice.variant
        && selected('data-family-finish').join(',') === choice.finish
        && selected('data-family-cosmetic').join(',') === choice.accessory
        && preview.dataset.finish === choice.finish
        && preview.dataset.accessory === choice.accessory,
      `${choice.variant} · ${choice.finish} · ${choice.accessory}`);

    applyButton.click();
    await waitFor(() => document.querySelector('[data-family-apply-status]')?.textContent === 'Saved', 'saved look');
    const sprite = state.sprites.find((entry) => entry.id === 'puffle-photo-sync-1');
    check('Apply saves the chosen look on the Sprite Puffle',
      sprite.puffleVariant === choice.variant
        && sprite.variant === choice.finish
        && sprite.accessory === choice.accessory,
      `${sprite.puffleVariant} · ${sprite.variant} · ${sprite.accessory}`);

    /* Capture what Photo Mode asks the shared renderer to draw. This checks the
       saved look without depending on any particular SVG path or motif. */
    window.spriteSVG = function (sample, options) {
      if (sample && sample.id === sprite.id) {
        renderedLook = {
          puffleVariant: sample.puffleVariant,
          finish: sample.variant,
          accessory: sample.accessory,
        };
      }
      return originalSpriteSVG.call(this, sample, options);
    };
    window.openPufflePhoto = function (target, options) {
      handoff = { id: target && target.id, options: { ...(options || {}) } };
      return originalOpenPhoto.call(this, target, options);
    };

    document.querySelector('[data-family-photo]').click();
    await waitFor(() => handoff && renderedLook && document.querySelector('[data-photo-preview]'), 'Photo Mode');
    check('Photo Mode receives the saved look without preview overrides',
      handoff.id === sprite.id
        && Object.keys(handoff.options).length === 0
        && renderedLook.puffleVariant === choice.variant
        && renderedLook.finish === choice.finish
        && renderedLook.accessory === choice.accessory,
      `${handoff.id} · ${JSON.stringify(handoff.options)} · ${renderedLook.finish}`);

    const closePhoto = document.querySelector('[data-photo-preview]')
      ?.closest('.overlay')?.querySelector('[data-close]');
    if (!closePhoto) throw new Error('Photo Mode close control missing');
    closePhoto.click();
    await waitFor(() => !document.querySelector('[data-photo-preview]'), 'Photo Mode close');
    const cardAgain = await waitFor(
      () => document.querySelector('[data-grid] [data-sprite="puffle-photo-sync-1"]'),
      'Sprite Puffle card after Photo',
    );
    cardAgain.click();

    const noneButton = await waitFor(
      () => document.querySelector('[data-family-finish=""]'),
      'None finish chip',
    );
    noneButton.click();
    document.querySelector('[data-family-apply]').click();
    await waitFor(() => document.querySelector('[data-family-apply-status]')?.textContent === 'Saved', 'None finish saved');
    check('Apply preserves None as an explicit no-finish look',
      sprite.variant === null
        && sprite.puffleVariant === choice.variant
        && sprite.accessory === choice.accessory,
      `finish=${sprite.variant || 'none'} · ${sprite.puffleVariant} · ${sprite.accessory}`);

    handoff = null;
    renderedLook = null;
    document.querySelector('[data-family-photo]').click();
    await waitFor(() => handoff && renderedLook && document.querySelector('[data-photo-preview]'), 'Photo Mode with no finish');
    check('Photo Mode receives explicit None instead of falling back to the sprite variant',
      handoff.id === sprite.id
        && Object.keys(handoff.options).length === 0
        && renderedLook.puffleVariant === choice.variant
        && renderedLook.finish === null
        && renderedLook.accessory === choice.accessory,
      `${handoff.id} · ${JSON.stringify(handoff.options)} · finish=${renderedLook.finish || 'none'}`);

    return { pass: checks.every((entry) => entry.ok), checks };
  } catch (err) {
    checks.push({ name: 'Sprite Puffle photo sync regression completed', ok: false, detail: err && err.message ? err.message : String(err) });
    return { pass: false, checks };
  } finally {
    window.spriteSVG = originalSpriteSVG;
    window.openPufflePhoto = originalOpenPhoto;
  }
}
