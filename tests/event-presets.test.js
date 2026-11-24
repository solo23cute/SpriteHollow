/* Event preset regression checks. Saved badges store only their key, so the
   preset table has to keep resolving that key to the visible name and badge.
   Two presets keep a name that does not spell their badge (Starlight Vigil /
   Celestial, First Light / Genesis), so the name may not follow the badge: a
   save shows both fields as this table has them. */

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
    add('starlight resolves to Starlight Vigil', starlight.name === 'Starlight Vigil', starlight.name || 'missing');
    add(
      'the restored Starlight name keeps its Celestial badge',
      starlight.name === 'Starlight Vigil' && starlight.badge === 'Celestial',
      `${starlight.name || 'missing'} / ${starlight.badge || 'missing'}`
    );

    /* This is the shape a save keeps: only the key survives. */
    const savedBadge = { key: 'starlight', count: 4, first: 1, last: 2 };
    const resolved = presets[savedBadge.key] || {};
    add(
      'saved starlight badge resolves name and badge',
      resolved.name === 'Starlight Vigil' && resolved.badge === 'Celestial',
      `${resolved.name || 'missing'} / ${resolved.badge || 'missing'}`
    );

    add(
      'the restored First Light keeps its Genesis badge',
      presets.firstlight && presets.firstlight.name === 'First Light' && presets.firstlight.badge === 'Genesis',
      `${(presets.firstlight && presets.firstlight.name) || 'missing'} / ${(presets.firstlight && presets.firstlight.badge) || 'missing'}`
    );

    /* A name and its badge may differ on purpose (Starlight Vigil / Celestial),
       so the rule is that each preset keeps its own non-empty name instead of
       that the name spells the badge. */
    const blankPairs = keys.filter((key) => {
      const preset = presets[key] || {};
      return !String(preset.name || '').trim() || !String(preset.badge || '').trim();
    });
    const names = keys.map((key) => String(presets[key].name || '').toLowerCase());
    add(
      'every preset keeps its own non-empty name and badge',
      blankPairs.length === 0 && new Set(names).size === names.length,
      blankPairs.length ? blankPairs.join(', ') : names.join(' · ')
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
