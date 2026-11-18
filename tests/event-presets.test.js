/* Event preset regression checks. Saved badges store only their key, so the
   preset table has to keep resolving that key to the current visible name and
   badge. The starlight key is deliberately older than its Celestial name. */

async function runEventPresetTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });

  try {
    const presets = typeof EVENT_PRESETS === 'object' && EVENT_PRESETS ? EVENT_PRESETS : {};
    const keys = Object.keys(presets);

    add('all event presets load', keys.length === 3, keys.join(', '));
    add('legacy starlight key is retained', !!presets.starlight, keys.join(', '));

    const starlight = presets.starlight || {};
    add('starlight resolves to the Celestial badge', starlight.badge === 'Celestial', starlight.badge || 'missing');
    add('starlight resolves to Celestial Vigil', starlight.name === 'Celestial Vigil', starlight.name || 'missing');
    add('old Starlight Vigil name is gone', starlight.name !== 'Starlight Vigil', starlight.name || 'missing');

    /* This is the shape a save keeps: only the key survives. */
    const savedBadge = { key: 'starlight', count: 4, first: 1, last: 2 };
    const resolved = presets[savedBadge.key] || {};
    add(
      'saved starlight badge resolves name and badge',
      resolved.name === 'Celestial Vigil' && resolved.badge === 'Celestial',
      `${resolved.name || 'missing'} / ${resolved.badge || 'missing'}`
    );

    add('Genesis Dawn replaces First Light', presets.firstlight && presets.firstlight.name === 'Genesis Dawn', presets.firstlight && presets.firstlight.name);

    const mismatched = keys.filter((key) => {
      const preset = presets[key] || {};
      return !String(preset.name || '').toLowerCase().includes(String(preset.badge || '').toLowerCase());
    });
    add(
      'every preset name includes its badge',
      mismatched.length === 0,
      mismatched.map((key) => `${key}: ${presets[key].name} / ${presets[key].badge}`).join('; ')
    );

    const badges = keys.map((key) => presets[key].badge);
    add('badges are unique', new Set(badges).size === badges.length, badges.join(', '));
    add(
      'preset keys stay stable',
      ['prismatic', 'starlight', 'firstlight'].every((key) => !!presets[key]),
      keys.join(', ')
    );
  } catch (err) {
    add('preset test ran to completion', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.length > 0 && checks.every((check) => check.ok), checks };
}
