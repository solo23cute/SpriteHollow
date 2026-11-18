/* Pure save-schema checks. These run without booting the game: the schema
   layer applies one pre-v2 legacy compatibility pass for leaf homes and
   weatherOff, then normalizes the v2 envelope without touching the live save,
   game globals or localStorage. No version-step chain exists; older envelopes
   are rejected. The three save-code encodings are checked as well. */

async function runSaveSchemaTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const fixtureUrl = (name) => `/tests/fixtures/saves/${name}`;
  const loadFixture = async (name) => {
    const response = await fetch(fixtureUrl(name), { cache: 'no-store' });
    if (!response.ok) throw new Error(`could not load ${name}: HTTP ${response.status}`);
    return response.json();
  };
  const loadText = async (name) => {
    const response = await fetch(fixtureUrl(name), { cache: 'no-store' });
    if (!response.ok) throw new Error(`could not load ${name}: HTTP ${response.status}`);
    return response.text();
  };
  const loadUrl = async (url) => {
    const response = await fetch(url, { cache: 'no-store' });
    if (!response.ok) throw new Error(`could not load ${url}: HTTP ${response.status}`);
    return response.json();
  };
  const clone = (value) => JSON.parse(JSON.stringify(value));
  const errorText = (result) => (result && (result.error || (result.validation && result.validation.errors || []).join(' '))) || 'no error';

  try {
    const schema = globalThis.SaveSchema;
    add('SaveSchema module is exported', !!schema);
    if (!schema) return { pass: false, checks };

    add('schema is frozen', Object.isFrozen(schema));
    add('current version is 2', schema.VERSION === 2, String(schema.VERSION));
    add('there is no version-step migration API', typeof schema.migrate === 'undefined');
    add('status table is exported', schema.STATUS && schema.STATUS.OK === 'ok');

    const [current, broken, leafHome, weatherOff] = await Promise.all([
      loadFixture('legacy-compat-current.json'),
      loadFixture('legacy-compat-broken.json'),
      loadFixture('legacy-compat-leaf-home.json'),
      loadFixture('legacy-compat-weather-off.json'),
    ]);

    const normalized = schema.normalize(clone(current));
    add('legacy-compat current save normalizes', normalized.ok && normalized.status === 'ok', errorText(normalized));
    add('legacy-compat current save needs no compatibility pass',
      normalized.fromVersion === 2 && normalized.changed === false,
      JSON.stringify({ from: normalized.fromVersion, changed: normalized.changed }));
    add('legacy-compat current save is byte-stable', normalized.ok && JSON.stringify(normalized.save) === JSON.stringify(current));
    add('legacy-compat current save validates', normalized.ok && schema.validate(normalized.save).ok);
    add('legacy-compat current save has no duplicate warning',
      normalized.ok && !normalized.warnings.some((warning) => /more than once/i.test(warning)),
      (normalized.warnings || []).join('; '));

    const archivedUrls = [
      '/tests/fixtures/constellations/empty-hollow.json',
      '/tests/fixtures/constellations/meadow-partial.json',
      '/tests/fixtures/constellations/fusion-ready.json',
    ];
    const archivedSaves = await Promise.all(archivedUrls.map(loadUrl));
    const archivedResults = archivedSaves.map((save) => schema.normalize(clone(save)));
    add('all archived v2 saves normalize without a compatibility pass',
      archivedResults.every((result) => result.ok && result.fromVersion === 2
        && result.changed === false),
      archivedResults.map((result) => (result.ok ? `v${result.fromVersion}` : errorText(result))).join(' | '));

    const stringVersion = clone(current);
    stringVersion.v = '2';
    const stringNormalized = schema.normalize(stringVersion);
    add('a string v2 version is canonicalized', stringNormalized.ok && stringNormalized.changed === true && stringNormalized.save.v === 2,
      stringNormalized.ok ? JSON.stringify({ changed: stringNormalized.changed, v: stringNormalized.save.v }) : errorText(stringNormalized));

    const v1 = clone(current);
    v1.v = 1;
    const rejectedV1 = schema.normalize(v1);
    add('v1 is rejected, not migrated', !rejectedV1.ok && rejectedV1.status === schema.STATUS.UNSUPPORTED_VERSION, errorText(rejectedV1));

    const v0 = clone(current);
    v0.v = 0;
    const rejectedV0 = schema.normalize(v0);
    add('v0 is rejected, not migrated', !rejectedV0.ok && rejectedV0.status === schema.STATUS.UNSUPPORTED_VERSION, errorText(rejectedV0));

    const versionless = clone(current);
    delete versionless.v;
    const rejectedVersionless = schema.normalize(versionless);
    add('versionless saves are rejected, not guessed at',
      !rejectedVersionless.ok && rejectedVersionless.status === schema.STATUS.UNSUPPORTED_VERSION, errorText(rejectedVersionless));

    const inputBefore = JSON.stringify(current);
    schema.normalize(current);
    add('normalization does not mutate its input', JSON.stringify(current) === inputBefore);

    const leafBefore = JSON.stringify(leafHome);
    const leafNormalized = schema.normalize(leafHome);
    add('legacy leaf homes fold into speciesHomes',
      leafNormalized.ok && leafNormalized.changed
        && leafNormalized.save.speciesHomes['current-bloom'].tier === 'heartwood'
        && leafNormalized.save.speciesHomes['current-bloom'].taps.fruit === 1200
        && leafNormalized.save.speciesHomes['current-bloom'].taps.canopy === 800,
      JSON.stringify(leafNormalized.save && leafNormalized.save.speciesHomes));
    add('legacy leafHomes are consumed by the compatibility pass',
      leafNormalized.ok && !Object.prototype.hasOwnProperty.call(leafNormalized.save, 'leafHomes'));
    add('legacy leaf normalization does not mutate its input', JSON.stringify(leafHome) === leafBefore);

    add('legacy leaf homes normalize as v2',
      leafNormalized.ok && leafNormalized.fromVersion === 2 && leafNormalized.changed === true
        && leafNormalized.save.v === 2,
      errorText(leafNormalized));
    add('legacy leaf homes validate after folding', leafNormalized.ok && schema.validate(leafNormalized.save).ok);

    const weatherBefore = JSON.stringify(weatherOff);
    const weatherNormalized = schema.normalize(weatherOff);
    add('legacy weatherOff folds to weather off',
      weatherNormalized.ok && weatherNormalized.changed
        && weatherNormalized.save.world.weather === 'off',
      String(weatherNormalized.save && weatherNormalized.save.world && weatherNormalized.save.world.weather));
    add('legacy weatherOff is removed',
      weatherNormalized.ok && !Object.prototype.hasOwnProperty.call(weatherNormalized.save.world, 'weatherOff'));
    add('legacy weather normalization does not mutate its input', JSON.stringify(weatherOff) === weatherBefore);

    const combined = clone(current);
    combined.leafHomes = { 'current-bloom': { tier: 'heartwood', lastFruit: 5, lastCanopy: 2 } };
    combined.world.weatherOff = true;
    const combinedResult = schema.normalize(combined);
    add('both legacy folds run in one compatibility pass',
      combinedResult.ok && combinedResult.changed
        && combinedResult.save.world.weather === 'off'
        && !Object.prototype.hasOwnProperty.call(combinedResult.save, 'leafHomes')
        && !Object.prototype.hasOwnProperty.call(combinedResult.save.world, 'weatherOff'));
    add('normalization has no version steps',
      !Object.prototype.hasOwnProperty.call(combinedResult, 'steps'));

    const conflict = clone(leafHome);
    conflict.speciesHomes = { 'current-bloom': { tier: 'worldtree', taps: { fruit: 1, canopy: 2 } } };
    const conflictResult = schema.normalize(conflict);
    add('an existing speciesHomes entry wins over the legacy leaf home',
      conflictResult.ok
        && conflictResult.save.speciesHomes['current-bloom'].tier === 'worldtree'
        && conflictResult.save.speciesHomes['current-bloom'].taps.fruit === 1
        && !Object.prototype.hasOwnProperty.call(conflictResult.save, 'leafHomes'));

    const brokenResult = schema.parse(JSON.stringify(broken));
    add('missing sprite array is a shape error', !brokenResult.ok && brokenResult.status === 'invalid-shape', errorText(brokenResult));
    add('shape error names the sprites field', !brokenResult.ok && /sprites must be an array/.test(errorText(brokenResult)), errorText(brokenResult));

    const duplicate = clone(current);
    duplicate.sprites[1].id = duplicate.sprites[0].id;
    const duplicateResult = schema.validate(duplicate);
    add('duplicate sprite ids are warned about',
      duplicateResult.ok && duplicateResult.warnings.some((warning) => /more than once/i.test(warning)),
      duplicateResult.warnings.join('; '));

    const future = schema.normalize(Object.assign(clone(current), { v: 3 }));
    add('future versions are reported distinctly', !future.ok && future.status === schema.STATUS.FUTURE_VERSION, errorText(future));

    const empty = schema.parse('   ');
    add('empty raw text is reported as empty', !empty.ok && empty.status === 'empty', errorText(empty));

    const invalidJson = schema.parse('{not json');
    add('malformed JSON is reported', !invalidJson.ok && invalidJson.status === 'invalid-json', errorText(invalidJson));

    const arrayRoot = schema.parse('[]');
    add('non-object JSON is rejected', !arrayRoot.ok && arrayRoot.status === 'invalid-input', errorText(arrayRoot));

    add('version numbers accept numeric strings', schema.versionOf({ v: '2' }) === 2, String(schema.versionOf({ v: '2' })));
    add('versionless values report version 0 for inspection only', schema.versionOf({ started: false }) === 0, String(schema.versionOf({ started: false })));
    add('invalid versions are rejected', schema.versionOf({ v: 'two' }) === null, String(schema.versionOf({ v: 'two' })));

    /* The three real save-code formats: raw JSON, plain base64, and raw-DEFLATE
       base64. All decode to the same current v2 envelope. */
    const [plainCode, packedCode] = await Promise.all([
      loadText('legacy-compat-current.sh-save-1.txt'),
      loadText('legacy-compat-current.sh-save-2.txt'),
    ]);
    const codeTexts = [JSON.stringify(current), plainCode, packedCode];
    const decoded = [];
    for (const text of codeTexts) decoded.push(await globalThis.parseSaveCode(text));
    add('all three save-code formats decode the legacy-compat current save',
      decoded.every((save) => JSON.stringify(save) === JSON.stringify(current)),
      decoded.map((save) => (save && Array.isArray(save.sprites) ? `${save.sprites.length} sprites` : 'missing')).join(' | '));
    add('raw JSON save codes preserve whitespace inside strings', decoded[0].hollowName === 'Current Hollow', decoded[0].hollowName);
    add('all three save-code formats normalize as v2',
      decoded.every((save) => {
        const result = schema.normalize(save);
        return result.ok && result.fromVersion === 2 && result.changed === false;
      }));

    const legacyDecoded = await globalThis.parseSaveCode(JSON.stringify(leafHome));
    add('save-code restore applies legacy compatibility',
      legacyDecoded && legacyDecoded.speciesHomes['current-bloom'].tier === 'heartwood'
        && !Object.prototype.hasOwnProperty.call(legacyDecoded, 'leafHomes'));

    let rejectedCode = null;
    try {
      await globalThis.parseSaveCode(JSON.stringify(Object.assign(clone(current), { v: 1 })));
    } catch (err) {
      rejectedCode = err;
    }
    add('save-code parser rejects v1 instead of upgrading it',
      !!rejectedCode && /version 1/.test(rejectedCode.message), rejectedCode && rejectedCode.message);
  } catch (err) {
    add('save schema test ran to completion', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.length > 0 && checks.every((check) => check.ok), checks };
}
