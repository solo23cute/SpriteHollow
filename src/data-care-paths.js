/* Slice 17: care-locked evolution paths.

   These forms sit beside the diet and World Kitchen forms in the same `s.form`
   slot, but their gates are facts about care: age, trust, overall care, soul
   bond, memories and life events. Combat power, tier, rarity and market value
   are deliberately absent from every requirement below. */

/* Every memory names one of CARE_MEMORY_KINDS; the ID is what the save stores.
   Hidden memories are the ones a Secret Evolution can count without putting
   their text in front of a keeper who has not earned the reveal. */
const CARE_MEMORY_CATALOG = [
  { id: 'first-welcome', name: 'First Welcome', icon: '👋', kind: 'Time spent together', hidden: false, blurb: 'The day the two of you decided to keep each other.' },
  { id: 'first-home', name: 'First Home', icon: '🏡', kind: 'Favourite habitat', hidden: false, blurb: 'The first nest that felt safe enough to sleep in.' },
  { id: 'shared-snack', name: 'Shared Snack', icon: '🍪', kind: 'Favourite food', hidden: false, blurb: 'A favourite treat split two ways.' },
  { id: 'first-craft', name: 'First Craft', icon: '🧶', kind: 'Favourite activity', hidden: false, blurb: 'The first thing the two of you made together.' },
  { id: 'kept-a-promise', name: 'Kept Promise', icon: '🤝', kind: 'Time spent together', hidden: true, blurb: 'A promise kept after it would have been easier not to.' },
  { id: 'first-vigil', name: 'First Vigil', icon: '🕯️', kind: 'Major victories', hidden: false, blurb: 'A long night stayed awake for someone else.' },
  { id: 'shared-dream', name: 'Shared Dream', icon: '💭', kind: 'Special events', hidden: true, blurb: 'A dream that belonged to both of you.' },
  { id: 'first-evolution', name: 'First Evolution', icon: '🧬', kind: 'Evolution milestones', hidden: false, blurb: 'The first shape change you watched together.' },
  { id: 'first-loss', name: 'First Loss', icon: '🥀', kind: 'Special events', hidden: true, blurb: 'The first time something was lost, and neither of you left.' },
];

const CARE_LIFE_EVENTS = [
  { id: 'met-keeper', name: 'Met the Keeper', icon: '🫱', blurb: 'The first hello that turned into a habit.' },
  { id: 'waited', name: 'Waited', icon: '⏳', blurb: 'You stayed when staying was the hard part.' },
  { id: 'first-name', name: 'The First Name', icon: '🪶', blurb: 'The companion chose the name you call it.' },
];

/* The six reusable care gates. A path may use a subset, but it can never
   replace one with a combat fact. */
const CARE_GATES = [
  { key: 'high-happiness', name: 'High Happiness', icon: '😊', requirement: 'Happiness 85% for 3 consecutive days', save: 'careHappyDays' },
  { key: 'maximum-trust', name: 'Maximum Trust', icon: '🤝', requirement: 'Trust 100%', save: 'derived trust' },
  { key: 'perfect-care', name: 'Perfect Care', icon: '✨', requirement: 'Overall 95%, no need below 70% for 7 days', save: 'carePerfectDays' },
  { key: 'soul-bond', name: 'Soul Bond', icon: '💞', requirement: 'Friendship (care) 100% and affection rank 10+', save: 'bond + affection' },
  { key: 'specific-memories', name: 'Specific Memories', icon: '🧠', requirement: 'At least 3 named memories from the path list', save: 'memories IDs' },
  { key: 'specific-life-events', name: 'Specific Life Events', icon: '📜', requirement: 'At least 2 named events from the path list', save: 'lifeEvents IDs' },
];

const CARE_PATHS = [
  {
    key: 'ancient',
    name: 'Ancient Variant',
    icon: '🗿',
    formId: 'care_ancient',
    requirementText: 'Ancient age · Trust 90 · Overall 80 · memory First Home',
    formChange: 'Elder markings, a slower idle, a deeper voice line.',
    reward: '+8% care stats, +1 memory slot, unique title.',
    memories: ['first-home'],
    lifeEvents: [],
    hiddenUntilTrust: 0,
    requirements: [
      { key: 'ancient-age', label: 'Ancient age', kind: 'ascension-stage', value: 'ancient' },
      { key: 'trust-90', label: 'Trust 90', kind: 'stat', stat: 'trust', min: 90 },
      { key: 'overall-80', label: 'Overall 80', kind: 'overall', min: 80 },
      { key: 'memory-first-home', label: 'Memory: First Home', kind: 'memory', id: 'first-home' },
    ],
    quest: {
      key: 'the-long-table', name: 'The Long Table', gate: 'Trust 90, shared meal',
      reward: 'Memory First Home; recipe; 1 care token', repeat: false,
    },
  },
  {
    key: 'secret',
    name: 'Secret Evolution',
    icon: '🌙',
    formId: 'care_secret',
    requirementText: 'Trust 95 · two hidden memories · one life event · Overall 88',
    formChange: 'A form the codex does not show until Trust 80.',
    reward: 'Rare skill unlock, hidden quest, unique aura.',
    memories: ['first-loss', 'kept-a-promise', 'shared-dream'],
    lifeEvents: ['waited'],
    hiddenUntilTrust: 80,
    requirements: [
      { key: 'trust-95', label: 'Trust 95', kind: 'stat', stat: 'trust', min: 95 },
      { key: 'hidden-memories', label: 'Two hidden memories', kind: 'hidden-memories', count: 2, ids: ['first-loss', 'kept-a-promise', 'shared-dream'] },
      { key: 'life-event-waited', label: 'Life event: Waited', kind: 'life-events', count: 1, ids: ['waited'] },
      { key: 'overall-88', label: 'Overall 88', kind: 'overall', min: 88 },
    ],
    quest: {
      key: 'the-unburned', name: 'The Unburned', gate: 'Trust 95, First Loss',
      reward: 'Memory Kept Promise; rare skill lead', repeat: false,
    },
  },
  {
    key: 'creator',
    name: 'Creator Form',
    icon: '🌀',
    formId: 'care_creator',
    requirementText: 'Creator ascension · Overall 95 · Soul Bond · memory First Craft',
    formChange: 'Creation-light body, tool-marked hands.',
    reward: '+12% care stats, crafting station access.',
    memories: ['first-craft'],
    lifeEvents: [],
    hiddenUntilTrust: 0,
    requirements: [
      { key: 'creator-ascension', label: 'Creator ascension', kind: 'ascension-path', value: 'creator' },
      { key: 'overall-95', label: 'Overall 95', kind: 'overall', min: 95 },
      { key: 'soul-bond', label: 'Soul Bond', kind: 'soulbond' },
      { key: 'memory-first-craft', label: 'Memory: First Craft', kind: 'memory', id: 'first-craft' },
    ],
    quest: {
      key: 'the-first-craft', name: 'The First Craft', gate: 'Creator ascension, memory First Craft',
      reward: 'Creator skill lead; crafting station access', repeat: false,
    },
  },
  {
    key: 'origin',
    name: 'Origin Form',
    icon: '🪐',
    formId: 'care_origin',
    requirementText: 'Origin ascension · Overall 98 · all 7 memory kinds · life event First Name',
    formChange: 'A form that looks like the first version of itself.',
    reward: '+15% care stats, Origin aura, one unique quest.',
    memories: [],
    lifeEvents: ['first-name'],
    hiddenUntilTrust: 0,
    requirements: [
      { key: 'origin-ascension', label: 'Origin ascension', kind: 'origin-ascension' },
      { key: 'overall-98', label: 'Overall 98', kind: 'overall', min: 98 },
      { key: 'all-memory-kinds', label: 'All 7 memory kinds', kind: 'memory-kinds', count: 7 },
      { key: 'life-event-first-name', label: 'Life event: The First Name', kind: 'life-events', count: 1, ids: ['first-name'] },
    ],
    quest: {
      key: 'the-first-name', name: 'The First Name', gate: 'All 7 memory kinds, Overall 98',
      reward: 'Life event The First Name; Origin aura', repeat: false,
    },
  },
];

/* Care forms are kept separate from EVOLUTION_FORMS so the diet and World
   Kitchen catalogues, their counts and their atlas do not grow a fifth path by
   accident. formOf() and the evolution writer know both tables. */
const CARE_PATH_FORMS = {
  care_ancient: {
    id: 'care_ancient', label: 'Ancient Variant', icon: '🗿', size: 'large', carePath: 'ancient', careLocked: true,
    desc: 'The aged expression of a line, with elder markings and a slower, deeper idle.',
    power: { name: 'Elder Markings', icon: '🗿', desc: '+8% care stats, +1 memory slot, and a unique title.', effect: { xp: 1.08, petBond: 1.08 } },
  },
  care_secret: {
    id: 'care_secret', label: 'Secret Evolution', icon: '🌙', size: 'standard', carePath: 'secret', careLocked: true,
    desc: 'A hidden shape revealed by trust, two hidden memories and a life event.',
    power: { name: 'Hidden Aura', icon: '🌙', desc: 'A rare care skill, a hidden quest lead, and a unique aura.', effect: { xp: 1.08, giftSpeed: 1.08 } },
  },
  care_creator: {
    id: 'care_creator', label: 'Creator Form', icon: '🌀', size: 'large', carePath: 'creator', careLocked: true,
    desc: 'A creation-light body with tool-marked hands and a maker’s calm.',
    power: { name: 'Maker’s Calm', icon: '🌀', desc: '+12% care stats and crafting station access.', effect: { xp: 1.12, petBond: 1.12 } },
  },
  care_origin: {
    id: 'care_origin', label: 'Origin Form', icon: '🪐', size: 'large', carePath: 'origin', careLocked: true,
    desc: 'A form that looks like the first version of itself, before the world asked it to change.',
    power: { name: 'Origin Aura', icon: '🪐', desc: '+15% care stats, an Origin aura, and one unique quest.', effect: { xp: 1.15, petBond: 1.15 } },
  },
};

const CARE_PATHS_BY_KEY = Object.fromEntries(CARE_PATHS.map((path) => [path.key, path]));
const CARE_PATH_FORM_IDS = Object.keys(CARE_PATH_FORMS);
const CARE_MEMORY_CATALOG_BY_ID = Object.fromEntries(CARE_MEMORY_CATALOG.map((memory) => [memory.id, memory]));
const CARE_LIFE_EVENTS_BY_ID = Object.fromEntries(CARE_LIFE_EVENTS.map((event) => [event.id, event]));

window.CARE_MEMORY_CATALOG = CARE_MEMORY_CATALOG;
window.CARE_LIFE_EVENTS = CARE_LIFE_EVENTS;
window.CARE_GATES = CARE_GATES;
window.CARE_PATHS = CARE_PATHS;
window.CARE_PATHS_BY_KEY = CARE_PATHS_BY_KEY;
window.CARE_PATH_FORMS = CARE_PATH_FORMS;
window.CARE_PATH_FORM_IDS = CARE_PATH_FORM_IDS;
window.CARE_MEMORY_CATALOG_BY_ID = CARE_MEMORY_CATALOG_BY_ID;
window.CARE_LIFE_EVENTS_BY_ID = CARE_LIFE_EVENTS_BY_ID;
