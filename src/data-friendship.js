/* The Friendship dashboard is derived from meters the sprite already has.
   It is deliberately separate from the seventeen tier stats: the care meter
   below is the existing bond, and it is labelled so it never collides with a
   tier stat named "friendship". */

const FRIENDSHIP_METERS = [
  {
    key: 'care',
    name: 'Friendship (care)',
    icon: '🫶',
    blurb: 'The existing bond meter, unchanged: petting, feeding, play, sleep and care actions.',
  },
  {
    key: 'trust',
    name: 'Trust',
    icon: '🤝',
    blurb: 'The existing derived trust meter: 90% bond and 10% cleanliness.',
  },
  {
    key: 'happiness',
    name: 'Happiness',
    icon: '😊',
    blurb: '60% joy, 20% comfort and 20% cleanliness.',
  },
  {
    key: 'socialization',
    name: 'Socialization',
    icon: '💬',
    blurb: '40% joy, 20% bond, 20% chats and 20% guild or faction participation.',
  },
  {
    key: 'training',
    name: 'Training',
    icon: '🎓',
    blurb: 'Level, bond and care streak converted into training points, capped at 4,400.',
  },
  {
    key: 'housing',
    name: 'Housing',
    icon: '🏡',
    blurb: '50% comfort, 30% habitat match and 20% placed decor variety.',
  },
];

/* The dashboard's one overall number. The six weights always sum to 1. */
const FRIENDSHIP_WEIGHTS = {
  care: 0.30,
  trust: 0.20,
  happiness: 0.15,
  socialization: 0.15,
  training: 0.10,
  housing: 0.10,
};

const FRIENDSHIP_REWARDS = [
  { at: 10, key: 'first-welcome', name: 'First Welcome', icon: '👋', meter: 'care', blurb: '+1 daily care token; the sprite starts following on walks.' },
  { at: 20, key: 'shared-snack', name: 'Shared Snack', icon: '🍪', meter: 'happiness', blurb: 'One favourite-food memory; a small grooming bonus.' },
  { at: 30, key: 'trusted-hands', name: 'Trusted Hands', icon: '🤲', meter: 'trust', blurb: 'Carry interaction unlocked; trust cannot drop below 20% from a single missed day.' },
  { at: 40, key: 'road-companion', name: 'Road Companion', icon: '🛤️', meter: 'care', blurb: 'Follows into one non-combat scene per day; +5% trail XP.' },
  { at: 50, key: 'heart-home', name: 'Heart Home', icon: '🏠', meter: 'housing', blurb: 'Housing decor slot; matching-habitat bonus becomes visible on the care card.' },
  { at: 60, key: 'bonded-aura', name: 'Bonded Aura', icon: '✨', meter: 'care', blurb: 'Aura trail; one rare care quest lead.' },
  { at: 70, key: 'kingdom-friend', name: 'Kingdom Friend', icon: '🏰', meter: 'socialization', blurb: 'Guild market access; one kingdom project vote.' },
  { at: 80, key: 'soulbond', name: 'Soulbond', icon: '💞', meter: 'trust', blurb: 'Shared buff; care-locked evolution hints become readable.' },
  { at: 90, key: 'legendary-companion', name: 'Legendary Companion', icon: '🌟', meter: 'training', blurb: 'Ultimate assist; one exclusive care quest.' },
  { at: 100, key: 'hollowbonded', name: 'Hollowbonded', icon: '👻', meter: 'care', blurb: 'The existing Hollowbond checklist opens; the Eternal Friend title is added to the codex.' },
];

const FRIENDSHIP_METER_BY_KEY = Object.fromEntries(FRIENDSHIP_METERS.map((meter) => [meter.key, meter]));

window.FRIENDSHIP_METERS = FRIENDSHIP_METERS;
window.FRIENDSHIP_METER_BY_KEY = FRIENDSHIP_METER_BY_KEY;
window.FRIENDSHIP_WEIGHTS = FRIENDSHIP_WEIGHTS;
window.FRIENDSHIP_REWARDS = FRIENDSHIP_REWARDS;
