/* Slice 21: the lore contract. Every generated object carries the same six
   fields in the same order. The engine is in lore-engine.js; this file is the
   pure vocabulary and the validation contract, so a test can read it without a
   live save. */

const LORE_ENGINE_VERSION = 1;

const LORE_FIELDS = Object.freeze([
  { key: 'origin', label: 'Origin', icon: '🌱', question: 'Where did it come from, and who made the first claim?' },
  { key: 'history', label: 'History', icon: '📜', question: 'What happened before it reached the keeper?' },
  { key: 'relationships', label: 'Relationships', icon: '🤝', question: 'Who gives it, tests it, or refuses it?' },
  { key: 'factions', label: 'Factions', icon: '🚩', question: 'Which named powers protect, tax, or inherit it?' },
  { key: 'events', label: 'Events', icon: '🎭', question: 'Which named event starts, ends, or changes it?' },
  { key: 'impact', label: 'Impact', icon: '🌍', question: 'What changes in care, combat, breeding, kingdom, market, or ascension?' },
]);

const LORE_FIELD_KEYS = Object.freeze(LORE_FIELDS.map((field) => field.key));
const LORE_FIELD_BY_KEY = Object.freeze(LORE_FIELDS.reduce((map, field) => {
  map[field.key] = field;
  return map;
}, {}));

/* These phrases are refused because they can be pasted onto any object in the
   Hollow. A generated block must name its own region, giver, faction and event. */
const LORE_GENERIC_PHRASES = Object.freeze([
  'ancient evil', 'ancient power', 'mysterious power', 'unknown magic',
  'great power', 'dark force', 'legend says', 'a chosen one', 'a hero',
  'untold power', 'somewhere', 'someone', 'a long time ago',
]);

const LORE_IMPACT_TERMS = Object.freeze([
  'care', 'combat', 'breeding', 'kingdom', 'market', 'ascension', 'quest',
  'memory', 'life event', 'collection',
]);

const LORE_KIND_LABELS = Object.freeze({
  quest: 'Quest',
  companion: 'Companion',
  evolution: 'Evolution',
});

const LORE_KIND_QUESTION_SETS = Object.freeze({
  quest: Object.freeze([
    'Which frontier and giver starts the contract?',
    'Which past event changed the road before this contract?',
    'Which named NPCs, faction, or region are part of the bargain?',
    'Which named faction protects or taxes the route?',
    'Which named event opens or closes the contract?',
    'Which kind of reward, memory, or gate progress changes?',
  ]),
  companion: Object.freeze([
    'Which habitat and elemental line produced this companion?',
    'Which event and stage are already written into its record?',
    'Which keeper, NPC, faction, or rival is named in its life?',
    'Which faction claims its line, recipe, or nest?',
    'Which named event can trigger its next change?',
    'Which care, stat, market, and endgame facts move?',
  ]),
});

function loreFieldsFor(kind = 'quest') {
  const label = LORE_KIND_LABELS[kind] || LORE_KIND_LABELS.quest;
  const questions = LORE_KIND_QUESTION_SETS[kind] || LORE_KIND_QUESTION_SETS.quest;
  return LORE_FIELDS.map((field, index) => ({
    ...field,
    kind,
    kindLabel: label,
    question: questions[index] || field.question,
  }));
}

function loreFieldLabel(key = '') {
  const field = LORE_FIELD_BY_KEY[key];
  return field ? field.label : String(key || '');
}

function loreIsGeneric(text = '') {
  const value = String(text || '').toLowerCase();
  return LORE_GENERIC_PHRASES.some((phrase) => value.includes(phrase));
}

if (typeof window !== 'undefined') {
  window.LORE_ENGINE_VERSION = LORE_ENGINE_VERSION;
  window.LORE_FIELDS = LORE_FIELDS;
  window.LORE_FIELD_KEYS = LORE_FIELD_KEYS;
  window.LORE_FIELD_BY_KEY = LORE_FIELD_BY_KEY;
  window.LORE_GENERIC_PHRASES = LORE_GENERIC_PHRASES;
  window.LORE_IMPACT_TERMS = LORE_IMPACT_TERMS;
  window.LORE_KIND_LABELS = LORE_KIND_LABELS;
  window.loreFieldsFor = loreFieldsFor;
  window.loreFieldLabel = loreFieldLabel;
  window.loreIsGeneric = loreIsGeneric;
}
