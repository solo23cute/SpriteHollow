/* Live regression for named frame presets and their share codes. */
async function runFramePresetsTest() {
  const checks = [];
  const add = (name, ok, detail) => {
    checks.push({ name, ok: !!ok, detail: detail == null ? '' : String(detail) });
  };
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const waitFor = (test, label, timeout = 10000) => new Promise((resolve, reject) => {
    const deadline = Date.now() + timeout;
    (function poll() {
      try {
        if (test()) { resolve(true); return; }
      } catch (error) { /* the screen is still mounting */ }
      if (Date.now() > deadline) { reject(new Error(`${label} timed out`)); return; }
      setTimeout(poll, 50);
    })();
  });

  try {
    openStudioSheet();
    await waitFor(() => document.querySelector('[data-frame-studio]'), 'the Frame Studio');
    const studio = document.querySelector('[data-frame-studio]');
    const mode = (key) => studio.querySelector(`[data-frame-mode="${key}"]`);
    const color = (key) => studio.querySelector(`[data-frame-color="${key}"]`);
    const presetList = () => studio.querySelector('[data-frame-preset-list]');
    const presetName = () => studio.querySelector('[data-frame-preset-name]');
    const saveButton = () => studio.querySelector('[data-frame-preset-save]');
    const importCode = () => studio.querySelector('[data-frame-import-code]');
    const importButton = () => studio.querySelector('[data-frame-import]');
    const intensity = () => studio.querySelector('[data-frame-intensity]');
    const intensityReadout = () => studio.querySelector('[data-frame-intensity-readout]');
    const status = () => studio.querySelector('[data-frame-preset-status]');
    const presets = () => state.theme.frame.presets || [];
    const presetById = (id) => presets().find((preset) => preset.id === id);
    const setColor = (key, value) => {
      const input = color(key);
      input.value = value;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    };

    add('the seeded palette survives load',
      presets().length === 1 && presets()[0].id === 'frame-seed'
        && presets()[0].entry === 'breathe',
      `${presets().length} preset(s)`);
    add('Daily auto is still the opening frame mode',
      mode('daily').getAttribute('aria-pressed') === 'true' && state.theme.frame.mode === 'daily');
    add('the rim intensity control starts at full strength',
      !!intensity() && intensity().value === '100' && /100%/.test(intensityReadout().textContent),
      intensity() ? `${intensity().value} / ${intensityReadout().textContent}` : 'missing');

    mode('custom').click();
    await sleep(80);
    add('Custom colours is still available',
      state.theme.frame.mode === 'custom' && !color('a').disabled);

    const context = document.querySelector('[data-frame-context-preview]');
    const surfaces = context ? Array.from(context.querySelectorAll('.frame-preview-surface')) : [];
    const examples = ['.frame-preview-btn', '.frame-preview-chip', '.frame-preview-egg', '.frame-preview-type', '.frame-preview-stage'];
    const surfacesLight = surfaces.filter((surface) => surface.classList.contains('is-light'));
    const surfacesDark = surfaces.filter((surface) => surface.classList.contains('is-dark'));
    add('the Frame Studio preview shows dark and light surfaces',
      surfaces.length === 2 && surfacesLight.length === 1 && surfacesDark.length === 1,
      `${surfacesLight.length} light / ${surfacesDark.length} dark`);
    add('each preview surface carries all five real UI examples',
      surfaces.length === 2 && surfaces.every((surface) => examples.every((selector) => !!surface.querySelector(selector))));
    add('the preview surfaces actually differ in background',
      surfaces.length === 2
        && getComputedStyle(surfaces[0]).backgroundColor !== getComputedStyle(surfaces[1]).backgroundColor,
      surfaces.map((surface) => getComputedStyle(surface).backgroundColor).join(' / '));
    add('the preview examples carry the live frame layer',
      surfaces.length === 2 && surfaces.every((surface) => examples.every((selector) => {
        const style = getComputedStyle(surface.querySelector(selector), '::after');
        return style.content !== 'none' && Number(style.opacity) > 0
          && style.animationName && style.animationName !== 'none';
      })));

    intensity().value = '55';
    intensity().dispatchEvent(new Event('input', { bubbles: true }));
    add('the intensity slider updates the live preview before saving',
      studio.style.getPropertyValue('--sh-frame-intensity') === '0.55'
        && /55%/.test(intensityReadout().textContent),
      `${studio.style.getPropertyValue('--sh-frame-intensity')} / ${intensityReadout().textContent}`);
    intensity().dispatchEvent(new Event('change', { bubbles: true }));
    await sleep(80);
    add('rim intensity is saved on the active frame',
      state.theme.frame.intensity === 0.55
        && document.documentElement.style.getPropertyValue('--sh-frame-intensity') === '0.55',
      String(state.theme.frame.intensity));

    setColor('a', '#123456');
    setColor('b', '#abcdef');
    setColor('c', '#fedcba');
    await sleep(80);
    presetName().value = 'Aurora';
    saveButton().click();
    await waitFor(() => presets().length === 2, 'the first saved palette');
    const aurora = presets().find((preset) => preset.name === 'Aurora');
    add('a named palette saves with its colours and motion',
      !!aurora && aurora.a === '#123456' && aurora.b === '#abcdef'
        && aurora.c === '#fedcba' && aurora.entry === 'sweep'
        && aurora.loading === 'sweep' && aurora.menu === 'sweep'
        && aurora.intensity === 0.55,
      aurora ? `${aurora.a}/${aurora.b}/${aurora.c} · ${aurora.intensity}` : 'missing');
    add('saved palettes render as usable rows',
      !!presetList().querySelector(`[data-frame-preset-apply="${aurora.id}"]`)
        && !!presetList().querySelector(`[data-frame-preset-share="${aurora.id}"]`)
        && !!presetList().querySelector(`[data-frame-preset-edit="${aurora.id}"]`));
    add('saved palettes flag low contrast on the current theme',
      !!presetList().querySelector('.frame-preset-contrast'),
      presetList().querySelector('.frame-preset-contrast')?.textContent || 'none');

    presetName().value = 'Aurora';
    saveButton().click();
    await sleep(100);
    add('duplicate palette names are rejected',
      presets().length === 2 && /already uses that name/.test(status().textContent),
      status().textContent);

    presetName().value = 'Ember';
    saveButton().click();
    await waitFor(() => presets().length === 3, 'the second saved palette');
    add('several palettes can be kept at once',
      presets().length === 3
        && presetList().querySelectorAll('[data-frame-preset-apply]').length === 3);

    presetList().querySelector(`[data-frame-preset-share="${aurora.id}"]`).click();
    await waitFor(() => document.querySelector('[data-frame-share-code]'), 'the share code modal');
    const code = document.querySelector('[data-frame-share-code]').value;
    add('export produces a portable frame share code',
      /^SHF1-[A-Za-z0-9_-]+$/.test(code), code.slice(0, 18));
    document.querySelector('.modal [data-close]').click();
    await sleep(60);

    studio.querySelector('[data-frame-preset-delete="frame-seed"]').click();
    await waitFor(() => document.querySelector('.modal [data-yes]'), 'the delete confirmation');
    document.querySelector('.modal [data-yes]').click();
    await waitFor(() => !presetById('frame-seed'), 'the seeded palette removal');
    add('deleting a palette leaves the others and the active frame alone',
      presets().length === 2 && !!presetById(aurora.id) && state.theme.frame.mode === 'custom');

    importCode().value = 'not-a-code';
    importButton().click();
    await sleep(100);
    add('invalid share codes are rejected',
      presets().length === 2 && /not a Sprite Hollow frame share code/.test(status().textContent),
      status().textContent);

    importCode().value = code;
    importButton().click();
    await waitFor(() => presets().length === 3, 'the imported palette');
    const imported = presets().find((preset) => preset.name === 'Aurora (2)');
    add('import adds a duplicate-safe copy of the shared palette',
      !!imported && imported.a === '#123456' && imported.b === '#abcdef' && imported.c === '#fedcba'
        && imported.intensity === 0.55,
      imported ? `${imported.name} · ${imported.intensity}` : presets().map((preset) => preset.name).join(', '));
    add('import applies the shared palette in Custom colours mode',
      state.theme.frame.mode === 'custom' && state.theme.frame.a === '#123456'
        && state.theme.frame.b === '#abcdef' && state.theme.frame.c === '#fedcba');

    mode('daily').click();
    await sleep(80);
    add('Daily auto still returns without deleting saved palettes',
      state.theme.frame.mode === 'daily' && color('a').disabled && presets().length === 3);

    studio.querySelector(`[data-frame-preset-apply="${imported.id}"]`).click();
    await sleep(80);
    add('using a saved palette switches back to those Custom colours',
      state.theme.frame.mode === 'custom' && state.theme.frame.a === '#123456'
        && state.theme.frame.c === '#fedcba');

    saveState(true);
    await sleep(80);
    const stored = JSON.parse(localStorage.getItem('sprite-hollow.save.v2') || '{}');
    add('frame presets persist in the save',
      (stored.theme?.frame?.presets || []).length === 3
        && stored.theme?.frame?.intensity === 0.55,
      `${(stored.theme?.frame?.presets || []).length} stored · ${stored.theme?.frame?.intensity}`);

    presetList().querySelector(`[data-frame-preset-edit="${imported.id}"]`).click();
    await waitFor(() => document.querySelector('[data-frame-rename-input]'), 'the palette edit modal');
    const renameField = () => document.querySelector('[data-frame-rename-input]');
    renameField().value = 'Aurora Dawn';
    document.querySelector('[data-frame-rename-save]').click();
    await waitFor(() => presetById(imported.id)?.name === 'Aurora Dawn', 'the renamed palette');
    add('a saved palette can be renamed without losing its settings',
      presetById(imported.id)?.name === 'Aurora Dawn' && presetById(imported.id)?.intensity === 0.55);

    presetList().querySelector(`[data-frame-preset-edit="${imported.id}"]`).click();
    await waitFor(() => document.querySelector('[data-frame-rename-input]'), 'the palette copy modal');
    renameField().value = 'Aurora Dawn copy';
    document.querySelector('[data-frame-rename-copy]').click();
    await waitFor(() => presets().length === 4, 'the copied palette');
    const copied = presets().find((preset) => preset.name === 'Aurora Dawn copy');
    add('a saved palette can be copied with its name and intensity',
      !!copied && copied.id !== imported.id && copied.intensity === 0.55
        && copied.a === '#123456' && copied.c === '#fedcba',
      copied ? copied.name : presets().map((preset) => preset.name).join(', '));

    saveState(true);
    await sleep(80);
    const afterEdits = JSON.parse(localStorage.getItem('sprite-hollow.save.v2') || '{}');
    add('renames and copies persist in the save',
      (afterEdits.theme?.frame?.presets || []).some((preset) => preset.name === 'Aurora Dawn')
        && (afterEdits.theme?.frame?.presets || []).some((preset) => preset.name === 'Aurora Dawn copy'),
      `${(afterEdits.theme?.frame?.presets || []).length} stored`);
  } catch (error) {
    add('the frame presets regression ran to completion', false,
      error && error.message ? error.message : String(error));
  }
  return { pass: checks.every((check) => check.ok), checks };
}
