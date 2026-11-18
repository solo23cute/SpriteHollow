/* The Hollow Cafe: a cozy wave of pizzas, cocoa, candy, and rescue-team meals.
   Price tiers mirror the ordinary market: 7-9 coin treats and drinks, 14-17
   coin meals. Effects are audited against the full FOODS table so no cafe item
   is strictly dominated; candy keeps its sugar cost and small portions instead
   of replacing a meal. */

const CAFE_FOODS = {
  parlorslice: { id: 'parlorslice', name: 'Pizza Parlor Slice', emoji: '🍕', price: 14, hunger: 46, joy: 14, energy: 4, xp: 13, desc: '+46 food · +14 joy · +4 rest', cat: 'cafe' },
  fishdog: { id: 'fishdog', name: 'Fish Dog', emoji: '🌭', price: 15, hunger: 44, energy: 6, joy: 16, xp: 14, desc: '+44 food · +16 joy · +6 rest', cat: 'cafe' },
  pufflepasta: { id: 'pufflepasta', name: 'Puffle Pasta', emoji: '🍝', price: 16, hunger: 52, energy: 8, joy: 10, clean: -1, xp: 16, desc: '+52 food · +10 joy · +8 rest · -1 clean', cat: 'cafe' },
  snowfortstew: { id: 'snowfortstew', name: 'Snow Fort Stew', emoji: '🍲', price: 15, hunger: 50, energy: 12, joy: 8, xp: 14, desc: '+50 food · +8 joy · +12 rest', cat: 'cafe' },
  coveburger: { id: 'coveburger', name: 'Cove Burger', emoji: '🍔', price: 17, hunger: 54, joy: 12, energy: 6, xp: 16, desc: '+54 food · +12 joy · +6 rest', cat: 'cafe' },
  mountainchili: { id: 'mountainchili', name: 'Mountain Chili', emoji: '🥘', price: 16, hunger: 54, energy: 10, joy: 8, clean: -2, xp: 15, desc: '+54 food · +8 joy · +10 rest · -2 clean', cat: 'cafe' },

  creamsoda: { id: 'creamsoda', name: 'Cream Soda', emoji: '🧋', price: 8, energy: 22, joy: 18, xp: 9, desc: '+22 rest · +18 joy', cat: 'cafe' },
  berrytea: { id: 'berrytea', name: 'Berry Iced Tea', emoji: '🧃', price: 7, energy: 16, joy: 18, clean: 4, xp: 8, desc: '+16 rest · +18 joy · +4 clean', cat: 'cafe' },
  mintcocoa: { id: 'mintcocoa', name: 'Mint Cocoa', emoji: '☕', price: 9, energy: 26, joy: 16, clean: 2, xp: 9, desc: '+26 rest · +16 joy · +2 clean', cat: 'cafe' },
  orangefizz: { id: 'orangefizz', name: 'Orange Fizz', emoji: '🥤', price: 7, energy: 24, joy: 12, xp: 8, desc: '+24 rest · +12 joy', cat: 'cafe' },
  pufflelatte: { id: 'pufflelatte', name: 'Puffle Latte', emoji: '☕', price: 10, energy: 30, joy: 14, xp: 10, desc: '+30 rest · +14 joy', cat: 'cafe' },

  pufflepop: { id: 'pufflepop', name: 'Puffle Pop', emoji: '🍭', price: 9, hunger: 8, joy: 24, bond: 1, xp: 9, desc: '+8 food · +24 joy · +bond', cat: 'cafe', candy: true },
  snowcone: { id: 'snowcone', name: 'Snow Cone', emoji: '🍧', price: 7, hunger: 10, joy: 22, clean: 4, xp: 8, desc: '+10 food · +22 joy · +4 clean', cat: 'cafe', candy: true },
  chocolatecoin: { id: 'chocolatecoin', name: 'Chocolate Coin', emoji: '🍫', price: 7, hunger: 8, joy: 26, bond: 1, xp: 8, desc: '+8 food · +26 joy · +bond', cat: 'cafe', candy: true },
  marshmallowpuff: { id: 'marshmallowpuff', name: 'Marshmallow Puff', emoji: '🍡', price: 8, hunger: 10, joy: 24, bond: 1, xp: 8, desc: '+10 food · +24 joy · +bond', cat: 'cafe', candy: true },
  candycanecrunch: { id: 'candycanecrunch', name: 'Candy Cane Crunch', emoji: '🍬', price: 7, hunger: 12, joy: 24, clean: 3, xp: 9, desc: '+12 food · +24 joy · +3 clean', cat: 'cafe', candy: true },
  frosteddonut: { id: 'frosteddonut', name: 'Frosted Donut', emoji: '🍩', price: 8, hunger: 18, joy: 22, xp: 10, desc: '+18 food · +22 joy', cat: 'cafe', candy: true },
};

const CAFE_SNACKS = {
  snowballcookie: { id: 'snowballcookie', name: 'Snowball Cookie', emoji: '🍪', hunger: 14, joy: 12, bond: 1, xp: 9, desc: '+14 food · +12 joy · +bond', cat: 'sweet' },
  pufflecracker: { id: 'pufflecracker', name: 'Puffle Crackers', emoji: '🍘', hunger: 16, joy: 8, xp: 9, desc: '+16 food · +8 joy', cat: 'savory' },
  seaweedcrisp: { id: 'seaweedcrisp', name: 'Seaweed Crisps', emoji: '🌿', hunger: 10, clean: 4, xp: 8, desc: '+10 food · +4 clean', cat: 'savory' },
  snowflakecandy: { id: 'snowflakecandy', name: 'Snowflake Candy', emoji: '❄️', joy: 16, clean: 2, xp: 9, desc: '+16 joy · +2 clean', cat: 'sweet' },
};

/* First-release recipe loop: each Club game teaches one cafe recipe. A recipe
   is permanent, unlocks the food in the market, and stocks one free serving. */
const CAFE_RECIPES = {
  pizzaparlor: { game: 'pizzaparlor', food: 'parlorslice', title: 'Pizza Parlor', hint: 'Finish one Pizza Parlor shift.' },
  pufflepatrol: { game: 'pufflepatrol', food: 'snowfortstew', title: 'Puffle Patrol', hint: 'Finish one Puffle Patrol rescue.' },
  jetpackjaunt: { game: 'jetpackjaunt', food: 'orangefizz', title: 'Jetpack Jaunt', hint: 'Finish one Jetpack Jaunt flight.' },
};

const CAFE_RECIPE_BY_GAME = Object.fromEntries(Object.values(CAFE_RECIPES).map((recipe) => [recipe.game, recipe]));
const CAFE_RECIPE_BY_FOOD = Object.fromEntries(Object.values(CAFE_RECIPES).map((recipe) => [recipe.food, recipe]));
const CAFE_RECIPE_FOODS = Object.keys(CAFE_RECIPE_BY_FOOD);

function cafeRecipeForGame(game) {
  return CAFE_RECIPE_BY_GAME[game] || null;
}

function cafeRecipeForFood(food) {
  return CAFE_RECIPE_BY_FOOD[food] || null;
}

function cafeRecipeUnlocked(food) {
  return typeof state !== 'undefined'
    && Array.isArray(state.cafeRecipes)
    && state.cafeRecipes.includes(food);
}

function cafeFoodLocked(food) {
  const recipe = cafeRecipeForFood(food);
  return !!recipe && !cafeRecipeUnlocked(food);
}

const CAFE_DIET = {
  parlorslice: { path: 'hearty', gain: 2 },
  fishdog: { path: 'hearty', gain: 1 },
  pufflepasta: { path: 'hearty', gain: 2 },
  snowfortstew: { path: 'hearty', gain: 2 },
  coveburger: { path: 'hearty', gain: 2 },
  mountainchili: { path: 'hearty', gain: 2 },
  creamsoda: { path: 'sweet', gain: 1 },
  berrytea: { path: 'sweet', gain: 1 },
  mintcocoa: { path: 'sweet', gain: 1 },
  orangefizz: { path: 'wild', gain: 1 },
  pufflelatte: { path: 'sweet', gain: 1 },
  pufflepop: { path: 'sweet', gain: 2 },
  snowcone: { path: 'sweet', gain: 2 },
  chocolatecoin: { path: 'sweet', gain: 2 },
  marshmallowpuff: { path: 'sweet', gain: 2 },
  candycanecrunch: { path: 'sweet', gain: 1 },
  frosteddonut: { path: 'sweet', gain: 2 },
  snowballcookie: { path: 'sweet', gain: 1 },
  pufflecracker: { path: 'hearty', gain: 1 },
  seaweedcrisp: { path: 'wild', gain: 1 },
  snowflakecandy: { path: 'sweet', gain: 1 },
};

const CAFE_CANDY_KEYS = Object.keys(CAFE_FOODS).filter((key) => CAFE_FOODS[key].candy);

FOOD_CATEGORIES.cafe = { name: 'Hollow Cafe', icon: '☕' };
Object.assign(FOODS, CAFE_FOODS);
Object.assign(SNACKS, CAFE_SNACKS);
Object.assign(FOOD_DIET, CAFE_DIET);
FOOD_KEYS.push(...Object.keys(CAFE_FOODS));
SNACK_KEYS.push(...Object.keys(CAFE_SNACKS));
CANDY_ITEMS.push(...CAFE_CANDY_KEYS);
