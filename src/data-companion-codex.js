/* Slice 21: the 23-field companion codex contract, in the exact requested
   order. This is deliberately separate from the 32-field world schema and the
   six-field lore block: the three contracts share no field arrays. */

const COMPANION_CODEX_VERSION = 1;

const COMPANION_CODEX_FIELDS = Object.freeze([
  { key: 'profile', label: 'Profile', icon: '🪪' },
  { key: 'age', label: 'Age', icon: '⏳' },
  { key: 'tier', label: 'Tier', icon: '🏅' },
  { key: 'ascension', label: 'Ascension', icon: '✨' },
  { key: 'rarity', label: 'Rarity', icon: '💎' },
  { key: 'elements', label: 'Elements', icon: '🔥' },
  { key: 'personality', label: 'Personality', icon: '🧠' },
  { key: 'appearance', label: 'Appearance', icon: '🎨' },
  { key: 'stats', label: 'Stats', icon: '📊' },
  { key: 'combat', label: 'Combat Data', icon: '⚔️' },
  { key: 'abilities', label: 'Abilities', icon: '🌀' },
  { key: 'evolution', label: 'Evolution Path', icon: '🧬' },
  { key: 'care', label: 'Care Needs', icon: '💗' },
  { key: 'routine', label: 'Daily Routine', icon: '🌅' },
  { key: 'social', label: 'Social Relationships', icon: '🤝' },
  { key: 'housing', label: 'Housing', icon: '🏡' },
  { key: 'breeding', label: 'Breeding Data', icon: '🥚' },
  { key: 'kingdom', label: 'Kingdom Role', icon: '🏰' },
  { key: 'market', label: 'Market Value', icon: '🪙' },
  { key: 'collection', label: 'Collection Value', icon: '📚' },
  { key: 'worldImpact', label: 'World Impact', icon: '🌍' },
  { key: 'lore', label: 'Lore', icon: '📜' },
  { key: 'endgame', label: 'Endgame Potential', icon: '🪐' },
]);

const COMPANION_CODEX_FIELD_KEYS = Object.freeze(COMPANION_CODEX_FIELDS.map((field) => field.key));
const COMPANION_CODEX_FIELD_BY_KEY = Object.freeze(COMPANION_CODEX_FIELDS.reduce((map, field) => {
  map[field.key] = field;
  return map;
}, {}));

function companionCodexFieldLabel(key = '') {
  return COMPANION_CODEX_FIELD_BY_KEY[key]?.label || String(key || '');
}

/* The audit catches reordering, renaming, a duplicate field and accidental
   merging with the world schema. */
function companionCodexAudit() {
  const errors = [];
  const expected = [
    'profile', 'age', 'tier', 'ascension', 'rarity', 'elements', 'personality',
    'appearance', 'stats', 'combat', 'abilities', 'evolution', 'care', 'routine',
    'social', 'housing', 'breeding', 'kingdom', 'market', 'collection',
    'worldImpact', 'lore', 'endgame',
  ];
  if (COMPANION_CODEX_FIELDS.length !== 23) errors.push(`expected 23 fields, found ${COMPANION_CODEX_FIELDS.length}`);
  expected.forEach((key, index) => {
    if (COMPANION_CODEX_FIELD_KEYS[index] !== key) errors.push(`field ${index + 1} should be ${key}`);
  });
  if (new Set(COMPANION_CODEX_FIELD_KEYS).size !== 23) errors.push('duplicate companion field');
  if (typeof WORLD_CONTENT_FIELDS !== 'undefined') {
    if (WORLD_CONTENT_FIELDS.length !== 32) errors.push(`expected 32 world fields, found ${WORLD_CONTENT_FIELDS.length}`);
    /* The two contracts share a label such as Profile, but never the array:
       writing the 23-field companion list must not mutate the 32-field world
       schema, and vice versa. */
    if (WORLD_CONTENT_FIELDS === COMPANION_CODEX_FIELDS) errors.push('companion schema aliases the world schema');
  }
  return { ok: errors.length === 0, errors };
}

if (typeof window !== 'undefined') {
  window.COMPANION_CODEX_VERSION = COMPANION_CODEX_VERSION;
  window.COMPANION_CODEX_FIELDS = COMPANION_CODEX_FIELDS;
  window.COMPANION_CODEX_FIELD_KEYS = COMPANION_CODEX_FIELD_KEYS;
  window.COMPANION_CODEX_FIELD_BY_KEY = COMPANION_CODEX_FIELD_BY_KEY;
  window.companionCodexFieldLabel = companionCodexFieldLabel;
  window.companionCodexAudit = companionCodexAudit;
}
