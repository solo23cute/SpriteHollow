/* Gold shells for the new named Sprite Puffle arrivals and every Fortune
   favorite.

   The base breeds live in data-sprite-puffle-family.js and data-base.js. Gold
   shells reuse the normal variant registrar, which now copies puffleStyle and
   puffleElement from the base so the finish layers over the puffle silhouette
   instead of replacing it with the ordinary sprite body.

   Fortune coverage comes from VARIANT_FORTUNE so adding a Fortune favorite
   cannot leave its Gold shell behind. */

const GOLD_SHELL_BASE_KEYS = [
  'sp_minimiku',
  'sp_squiplash',
  'sp_siroscar',
  'sp_zee',
  'sp_liluzi',
  'sp_brokensprite',
  'sp_brokendefinition',
  'sp_puggie',
  'sp_llamito',
  'sp_jelly',
  'sp_chicko',
  'sp_burnie',
  'sp_bell',
  'sp_kitsu',
  'sp_toily',
  'sp_token',
  'sp_halfpeeld',
  'sp_repete',
  'sp_barryofish',
  'sp_wayfinder',
  'sp_chester',
  'sp_exmarks',
  'sp_kelper',
  'sp_lilsquibbly',
  'sp_transpondersnail',
  'sp_lilflacko',
  'sp_plundarrgh',
  'sp_sweetdreams',
  ...VARIANT_FORTUNE.map((entry) => entry.key),
];

(function registerGoldShells() {
  if (typeof ELEMENTS === 'undefined' || typeof registerVariantSpecies !== 'function') return;
  GOLD_SHELL_BASE_KEYS.forEach((baseKey) => {
    const base = ELEMENTS[baseKey];
    if (base) registerVariantSpecies('gold', baseKey, base.name);
  });
})();

/* The Treasure Hunters season sells the Fortune and Cursed finishes on its base
   sprites, so its Sprite Puffle versions sell them too. Registered exactly like
   the gold shells: the variant key is the family then the base key, one word, so
   fortunesp_halfpeeld and cursedsp_halfpeeld sit beside goldsp_halfpeeld. */
const SEASON_SHELL_BASE_KEYS = [
  'sp_halfpeeld',
  'sp_repete',
  'sp_barryofish',
  'sp_chester',
  'sp_exmarks',
  'sp_wayfinder',
  'sp_kelper',
  'sp_sweetdreams',
  'sp_lilsquibbly',
  'sp_lilflacko',
  'sp_plundarrgh',
  'sp_transpondersnail',
  'sp_puggie',
  'sp_llamito',
  'sp_jelly',
  'sp_chicko',
  'sp_burnie',
];

(function registerSeasonShells() {
  if (typeof ELEMENTS === 'undefined' || typeof registerVariantSpecies !== 'function') return;
  SEASON_SHELL_BASE_KEYS.forEach((baseKey) => {
    const base = ELEMENTS[baseKey];
    if (!base) return;
    registerVariantSpecies('fortune', baseKey, base.name);
    registerVariantSpecies('cursed', baseKey, base.name);
  });
})();
