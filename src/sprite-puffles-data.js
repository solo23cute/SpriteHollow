/* Sprite Puffles — the Fortnite-flavoured Freebuff collection.

   A second, larger catalogue beside the Puffle Book: 45 named species crossed
   with 23 variants, 1,035 collectible rows in all. Each row carries its own
   rarity, family, texture, kingdom, ability, seven-stage evolution and mastery track. The data is
   deliberately separate from the boot bundle (see sprite-puffles-loader.js) so
   a 966-row catalogue costs nothing until a keeper opens it. */

const SP_RARITIES = [
  { key: 'common', name: 'Common', stars: 1, chance: 40, color: '#B9C6D4', blurb: 'A friendly face you will meet on your first rift.' },
  { key: 'uncommon', name: 'Uncommon', stars: 2, chance: 22, color: '#58D68D', blurb: 'A little rarer, with a brighter glow around the seams.' },
  { key: 'rare', name: 'Rare', stars: 3, chance: 14, color: '#5DADE2', blurb: 'Uncommon colourways and a signature accessory.' },
  { key: 'superrare', name: 'Super Rare', stars: 4, chance: 9, color: '#48C9B0', blurb: 'Detailed textures and an effect that follows it around.' },
  { key: 'epic', name: 'Epic', stars: 5, chance: 6, color: '#AF7AC5', blurb: 'Magical appearances and a personality that fills a room.' },
  { key: 'legendary', name: 'Legendary', stars: 6, chance: 3.5, color: '#F4D03F', blurb: 'A story worth telling and a crown worth wearing.' },
  { key: 'mythical', name: 'Mythical', stars: 7, chance: 2, color: '#FF7BAC', blurb: 'An unusual fantasy creature older than the Hollow.' },
  { key: 'celestial', name: 'Celestial', stars: 8, chance: 1.2, color: '#7FE3FF', blurb: 'A pocket of night sky with a heartbeat.' },
  { key: 'divine', name: 'Divine', stars: 9, chance: 0.7, color: '#FFE08A', blurb: 'A radiant guardian with light in its fur.' },
  { key: 'secret', name: 'Secret', stars: 10, chance: 0.35, color: '#C39BFF', blurb: 'Hidden, mysterious, and only found by the curious.' },
  { key: 'ultimate', name: 'Ultimate', stars: 11, chance: 0.15, color: '#FF9F6B', blurb: 'An elaborate exclusive design with its own weather.' },
  { key: 'transcendent', name: 'Transcendent', stars: 12, chance: 0.05, color: '#6DFFE3', blurb: 'A living special effect that has stopped obeying shape.' },
];

const SP_VARIANTS = [
  { key: 'normal', name: 'Normal', icon: '⚪', weight: 40, rarity: 0, blurb: 'The original colourway, exactly as it wandered in.' },
  { key: 'shiny', name: 'Shiny', icon: '✨', weight: 12, rarity: 1, blurb: 'A brighter coat with a persistent little sparkle.' },
  { key: 'gold', name: 'Gold', icon: '🟡', weight: 6, rarity: 2, blurb: 'Brushed gold trim and a very smug expression.' },
  { key: 'gummy', name: 'Gummy', icon: '🍬', weight: 5, rarity: 3, blurb: 'Translucent, candy-bright and slightly see-through.' },
  { key: 'quack', name: 'Quack', icon: '🦆', weight: 5, rarity: 2, blurb: 'Every species gets a beak. Nobody knows why.' },
  { key: 'rainbow', name: 'Rainbow', icon: '🌈', weight: 3, rarity: 3, blurb: 'Colour rolls across the body in slow bands.' },
  { key: 'crystal', name: 'Crystal', icon: '🔮', weight: 3, rarity: 2, blurb: 'Clear facets that chime when it hops.' },
  { key: 'neon', name: 'Neon', icon: '💡', weight: 3, rarity: 3, blurb: 'An electric outline that refuses to be ignored.' },
  { key: 'shadow', name: 'Shadow', icon: '🌑', weight: 2.5, rarity: 2, blurb: 'A dusk-dark twin with a violet afterglow.' },
  { key: 'radioactive', name: 'Radioactive', icon: '☢️', weight: 2, rarity: 3, blurb: 'Glows a warning green and does not care.' },
  { key: 'gem', name: 'Gem', icon: '💎', weight: 2, rarity: 4, blurb: 'Cut like a jewel, with bright internal fire.' },
  { key: 'holofoil', name: 'Holofoil', icon: '🪩', weight: 1.8, rarity: 3, blurb: 'A mirror finish that shows a new colour at every angle.' },
  { key: 'galaxy', name: 'Galaxy', icon: '🌌', weight: 1.5, rarity: 4, blurb: 'A private nebula turning slowly under the fur.' },
  { key: 'cube', name: 'Cube', icon: '🧊', weight: 1.5, rarity: 5, blurb: 'A perfectly square friend with impossibly soft corners.' },
  { key: 'diamond', name: 'Diamond', icon: '💠', weight: 1.2, rarity: 4, blurb: 'The hardest, brightest variant in the Hollow.' },
  { key: 'prismatic', name: 'Prismatic', icon: '🔷', weight: 1, rarity: 5, blurb: 'Splits every light source into a fan of colours.' },
  { key: 'corrupted', name: 'Corrupted', icon: '👾', weight: 0.8, rarity: 6, blurb: 'Glitched, stuttering and oddly affectionate.' },
  { key: 'void', name: 'Void', icon: '🕳️', weight: 0.7, rarity: 6, blurb: 'A hole in the world shaped like a friend.' },
  { key: 'celestial', name: 'Celestial', icon: '🌟', weight: 0.6, rarity: 7, blurb: 'Haloed, star-flecked and quietly enormous.' },
  { key: 'cosmic', name: 'Cosmic', icon: '🪐', weight: 0.5, rarity: 9, blurb: 'Orbited by tiny worlds that keep perfect time.' },
  { key: 'divine', name: 'Divine', icon: '👼', weight: 0.4, rarity: 8, blurb: 'Winged and radiant, with a halo that hums.' },
  { key: 'infinite', name: 'Infinite', icon: '♾️', weight: 0.25, rarity: 10, blurb: 'A loop of the same puffle, one step behind itself.' },
  { key: 'nexus', name: 'Nexus', icon: '🌀', weight: 0.12, rarity: 11, blurb: 'A living doorway between all fourteen kingdoms.' },
];

const SP_STAGES = [
  { key: 'baby', name: 'Baby Puffle', short: 'Baby', need: 0, scale: 0.68, blurb: 'Round, wobbly and brand new.' },
  { key: 'little', name: 'Little Puffle', short: 'Little', need: 5, scale: 0.77, blurb: 'Finding its feet and its favourite snack.' },
  { key: 'teen', name: 'Teen Puffle', short: 'Teen', need: 12, scale: 0.86, blurb: 'All opinions, no inside voice.' },
  { key: 'adult', name: 'Adult Puffle', short: 'Adult', need: 22, scale: 0.94, blurb: 'Settled into its shape and its routine.' },
  { key: 'mega', name: 'Mega Puffle', short: 'Mega', need: 34, scale: 1.03, blurb: 'Big feelings, bigger aura.' },
  { key: 'ultra', name: 'Ultra Puffle', short: 'Ultra', need: 48, scale: 1.11, blurb: 'Crowned in light and impossible to ignore.' },
  { key: 'legendary', name: 'Legendary Puffle', short: 'Legendary', need: 64, scale: 1.19, blurb: 'The final form. The Hollow tells stories about it.' },
];

const SP_KINGDOMS = [
  { key: 'water', name: 'Water Kingdom', icon: '🌊', group: 'kingdom', biome: 'tide', body: '#4FC3F7', accent: '#B3E5FC' },
  { key: 'earth', name: 'Earth Kingdom', icon: '🌎', group: 'kingdom', biome: 'stone', body: '#8D6E63', accent: '#C5E1A5' },
  { key: 'fire', name: 'Fire Kingdom', icon: '🔥', group: 'kingdom', biome: 'ember', body: '#FF7043', accent: '#FFD54F' },
  { key: 'sky', name: 'Sky Kingdom', icon: '🌪️', group: 'kingdom', biome: 'gale', body: '#81D4FA', accent: '#E1F5FE' },
  { key: 'dream', name: 'Dream Kingdom', icon: '💭', group: 'kingdom', biome: 'dream', body: '#B39DDB', accent: '#F8BBD0' },
  { key: 'ghost', name: 'Ghost Kingdom', icon: '👻', group: 'kingdom', biome: 'spirit', body: '#B0BEC5', accent: '#E1F5FE' },
  { key: 'demon', name: 'Demon Kingdom', icon: '😈', group: 'kingdom', biome: 'spirit', body: '#C62828', accent: '#FF8A65' },
  { key: 'royal', name: 'Royal Kingdom', icon: '👑', group: 'kingdom', biome: 'spirit', body: '#FFD54F', accent: '#FFFFFF' },
  { key: 'zero', name: 'Zero Point Core', icon: '🌀', group: 'kingdom', biome: 'cosmos', body: '#7C4DFF', accent: '#64FFDA' },
  { key: 'storm', name: 'Storm Kingdom', icon: '⛈️', group: 'kingdom', biome: 'gale', body: '#5C6BC0', accent: '#FFEB3B' },
  { key: 'aura', name: 'Aura Gardens', icon: '🌸', group: 'kingdom', biome: 'dream', body: '#F48FB1', accent: '#C8E6C9' },
  { key: 'boss', name: 'Boss Citadel', icon: '🏰', group: 'kingdom', biome: 'stone', body: '#795548', accent: '#FFAB40' },
  { key: 'grim', name: 'Grim Realm', icon: '💀', group: 'kingdom', biome: 'spirit', body: '#455A64', accent: '#CFD8DC' },
  { key: 'seven', name: 'Seven Sanctuary', icon: '🛡️', group: 'kingdom', biome: 'cosmos', body: '#FFB300', accent: '#FFF8E1' },
  { key: 'prism', name: 'Prism Meadows', icon: '🌈', group: 'realm', biome: 'dream', body: '#CE93D8', accent: '#B2FF59' },
  { key: 'nexus', name: 'Nexus Realm', icon: '🌀', group: 'realm', biome: 'cosmos', body: '#9575CD', accent: '#4DD0E1' },
  { key: 'crystal', name: 'Crystal Peaks', icon: '💎', group: 'realm', biome: 'stone', body: '#4DD0E1', accent: '#E0F7FA' },
  { key: 'twilight', name: 'Twilight Forest', icon: '🌙', group: 'realm', biome: 'spirit', body: '#5E35B1', accent: '#FFCC80' },
  { key: 'meteor', name: 'Meteor Wastes', icon: '☄️', group: 'realm', biome: 'ember', body: '#8D6E63', accent: '#FF7043' },
  { key: 'dragon', name: 'Dragon Highlands', icon: '🐉', group: 'realm', biome: 'ember', body: '#2E7D32', accent: '#AED581' },
  { key: 'cosmos', name: 'Infinite Cosmos', icon: '🌌', group: 'realm', biome: 'cosmos', body: '#283593', accent: '#9FA8DA' },
];

const SP_BIOMES = [
  { key: 'tide', name: 'Tide', icon: '🌊' },
  { key: 'stone', name: 'Stone', icon: '🪨' },
  { key: 'ember', name: 'Ember', icon: '🔥' },
  { key: 'gale', name: 'Gale', icon: '🌬️' },
  { key: 'dream', name: 'Dream', icon: '💭' },
  { key: 'spirit', name: 'Spirit', icon: '👻' },
  { key: 'cosmos', name: 'Cosmos', icon: '🌌' },
];

/* Twenty collectible families. Every family owns at least one named species and
   its own silhouette language; a family is never just a palette swap. */
const SP_FAMILIES = [
  { key: 'classic', name: 'Classic Puffies', icon: '🐾', blurb: 'The original round friends: simple, soft and endlessly loyal.' },
  { key: 'squishy', name: 'Squishy Puffies', icon: '🍡', blurb: 'Soft-body collectibles that squash, stretch, wobble and bounce back.' },
  { key: 'fluffy', name: 'Fluffy Puffies', icon: '☁️', blurb: 'Cloud-soft coats that hold a nap like a hug.' },
  { key: 'crystal', name: 'Crystal Puffies', icon: '💎', blurb: 'Faceted friends that ring in perfect chords when they hop.' },
  { key: 'shadow', name: 'Shadow Puffies', icon: '🌑', blurb: 'Dusk-dark companions with a warm violet afterglow.' },
  { key: 'elemental', name: 'Elemental Puffies', icon: '🌊', blurb: 'Water, earth, fire and air wearing a very cute face.' },
  { key: 'galaxy', name: 'Galaxy Puffies', icon: '🌌', blurb: 'Private nebulae with tiny orbiting worlds.' },
  { key: 'magical', name: 'Magical Puffies', icon: '✨', blurb: 'Wish-powered puffles with a spell for every mood.' },
  { key: 'animal', name: 'Animal Hybrid Puffies', icon: '🐰', blurb: 'Puffle-shaped creatures with a wild best friend inside.' },
  { key: 'monster', name: 'Monster Puffies', icon: '👾', blurb: 'Fangs, patches and a surprisingly gentle temperament.' },
  { key: 'cyber', name: 'Cyber Puffies', icon: '🤖', blurb: 'Circuit-soft companions from a neon server garden.' },
  { key: 'angel', name: 'Angel Puffies', icon: '🪽', blurb: 'Feathered guardians with halos that hum when you are sad.' },
  { key: 'demon', name: 'Demon Puffies', icon: '😈', blurb: 'Tiny infernal agents with excellent manners and one sock.' },
  { key: 'plushie', name: 'Plushie Puffies', icon: '🧸', blurb: 'Stitched, buttoned and always ready for a hug.' },
  { key: 'jelly', name: 'Jelly Puffies', icon: '🍮', blurb: 'Wobbly fruit-jewel friends with a spring in every step.' },
  { key: 'baby', name: 'Baby Puffies', icon: '🍼', blurb: 'Forever-small puffles with enormous feelings.' },
  { key: 'mythical', name: 'Legendary Mythical Puffies', icon: '🐉', blurb: 'Dragons and dreamhorns from the first storybook.' },
  { key: 'seasonal', name: 'Seasonal & Holiday Puffies', icon: '🎉', blurb: 'Limited visitors who arrive with the festival.' },
  { key: 'cartoon', name: 'Animated Cartoon Puffies', icon: '⭐', blurb: 'Rubber-hose energy, impossible smiles, perfect timing.' },
  { key: 'pixel', name: 'Retro Pixel Puffies', icon: '🕹️', blurb: 'Eight-bit friends who still count in whole pixels.' },
  { key: 'blackhole', name: 'Black Hole Hollow Puffies', icon: '🕳️', blurb: 'Gentle singularities with a ring of light and a pocket full of stars.' },
  { key: 'swampy', name: 'Smug Swampy Puffies', icon: '🪷', blurb: 'Damp, delighted bog friends wearing lilies and a very smug expression.' },
  { key: 'butterfly', name: 'Thrifty Butterflies Puffies', icon: '🦋', blurb: 'Soft-winged bargain hunters who collect shiny buttons and warm windowsills.' },
  { key: 'nebula', name: 'Rainbow Nebula Puffies', icon: '🌌', blurb: 'Star-milk swirls with a bright ring and a trail of glittering dust.' },
  { key: 'lotus', name: 'Rainbow Lotus Puffies', icon: '🪷', blurb: 'Fur the colour of a wet garden, crowned with a lotus and dripping with flowers.' },
  { key: 'glowmoth', name: 'Rainbow Glow Moth Puffies', icon: '🦋', blurb: 'Soft peach fluff with glassy wings that hold every colour of the light.' },
];

const SP_COLLECTIONS = [
  { key: 'freebuff', name: 'Freebuff Collection', icon: '🌀', blurb: 'The original rift-wandering Sprite Puffles.' },
  { key: 'outoftime', name: 'Out of Time', icon: '⏳', blurb: 'Six families that slipped through a rift in the calendar: black holes, swamp blooms, thrifty butterflies and their rainbow kin.' },
];

/* Fourteen squishy surface styles. The texture drives both the SVG finish and
   the soft-body CSS, so a marshmallow squashes differently from a crystal. */
const SP_SQUISHY_TEXTURES = [
  { key: 'marshmallow', name: 'Marshmallow', icon: '🍥', blurb: 'Powder-soft, matte and almost too easy to squash.', squish: 1.35, filter: 'brightness(1.06) saturate(.9)' },
  { key: 'gelatin', name: 'Gelatin', icon: '🍮', blurb: 'Warm, springy and slightly translucent.', squish: 1.25, filter: 'saturate(1.18) brightness(1.04)' },
  { key: 'jelly', name: 'Jelly', icon: '🫧', blurb: 'Glossy, wobbly and full of tiny bubbles.', squish: 1.3, filter: 'saturate(1.3) brightness(1.08)' },
  { key: 'silicone', name: 'Silicone Squishy', icon: '🧴', blurb: 'Smooth, matte and pleasantly dense.', squish: 1.1, filter: 'saturate(.95) brightness(1.02)' },
  { key: 'cotton', name: 'Fluffy Cotton', icon: '☁️', blurb: 'Fiber-soft with a cloud of loose fluff.', squish: 1.45, filter: 'brightness(1.1) saturate(.82)' },
  { key: 'mochi', name: 'Mochi', icon: '🍡', blurb: 'Dusty-soft rice dough that folds instead of bouncing.', squish: 1.5, filter: 'brightness(1.08) saturate(.88)' },
  { key: 'glitter-slime', name: 'Glitter Slime', icon: '✨', blurb: 'Stretchy slime with a slow galaxy of glitter inside.', squish: 1.4, filter: 'saturate(1.35) brightness(1.1)' },
  { key: 'rainbow', name: 'Rainbow Gradient', icon: '🌈', blurb: 'Every stretch pulls a new colour to the surface.', squish: 1.2, filter: 'saturate(1.45)' },
  { key: 'crystal', name: 'Transparent Crystal', icon: '🔮', blurb: 'A clear, faceted squish that chimes under pressure.', squish: 0.8, filter: 'brightness(1.14) saturate(1.1)' },
  { key: 'glow', name: 'Glow-in-the-Dark', icon: '🌙', blurb: 'Charges in daylight, glows softly at midnight.', squish: 1.18, filter: 'brightness(1.12) saturate(1.05)' },
  { key: 'metallic', name: 'Metallic', icon: '🪙', blurb: 'Brushed metal with a warm, heavy squish.', squish: 0.9, filter: 'contrast(1.12) brightness(1.06)' },
  { key: 'holographic', name: 'Holographic', icon: '🪩', blurb: 'A mirror finish that throws colour at every angle.', squish: 1.05, filter: 'saturate(1.5) brightness(1.08)' },
  { key: 'plush', name: 'Plush Fabric', icon: '🧸', blurb: 'Woven soft with visible stitches and a warm weight.', squish: 1.28, filter: 'saturate(.92) brightness(1.03)' },
  { key: 'liquid-galaxy', name: 'Liquid Galaxy', icon: '🌌', blurb: 'A slow nebula in a stretchy, star-flecked skin.', squish: 1.32, filter: 'saturate(1.25) brightness(.98)' },
];

const spOpt = (key, name) => ({ key, name });
const SP_CUSTOMIZE = [
  { key: 'bodyShape', name: 'Body shape', options: [spOpt('auto', 'Natural'), spOpt('orb', 'Round'), spOpt('droplet', 'Droplet'), spOpt('bean', 'Bean'), spOpt('cloud', 'Cloud'), spOpt('squish', 'Squish'), spOpt('cube', 'Cube'), spOpt('plush', 'Plush'), spOpt('pixel', 'Pixel'), spOpt('singularity', 'Singularity'), spOpt('swamp', 'Swamp'), spOpt('butterfly', 'Butterfly'), spOpt('nebula', 'Nebula'), spOpt('bloom', 'Blooming'), spOpt('moth', 'Moth')] },
  { key: 'bodySize', name: 'Body size', options: [spOpt('petite', 'Petite'), spOpt('small', 'Small'), spOpt('normal', 'Normal'), spOpt('large', 'Large'), spOpt('chonky', 'Chonky')] },
  { key: 'color', name: 'Colour', options: [spOpt('species', 'Species'), spOpt('berry', 'Berry'), spOpt('mint', 'Mint'), spOpt('lemon', 'Lemon'), spOpt('sky', 'Sky'), spOpt('cocoa', 'Cocoa'), spOpt('rose', 'Rose'), spOpt('violet', 'Violet'), spOpt('ocean', 'Ocean'), spOpt('ember', 'Ember'), spOpt('mono', 'Mono'), spOpt('rainbow', 'Rainbow')] },
  { key: 'pattern', name: 'Pattern', options: [spOpt('none', 'None'), spOpt('spots', 'Spots'), spOpt('stripes', 'Stripes'), spOpt('stars', 'Stars'), spOpt('hearts', 'Hearts'), spOpt('patches', 'Patches'), spOpt('gradient', 'Gradient')] },
  { key: 'eyes', name: 'Eyes', options: [spOpt('auto', 'Natural'), spOpt('round', 'Round'), spOpt('sparkle', 'Sparkle'), spOpt('star', 'Star'), spOpt('wide', 'Wide'), spOpt('anime', 'Anime'), spOpt('gem', 'Gem'), spOpt('heart', 'Heart'), spOpt('sleepy', 'Sleepy')] },
  { key: 'eyebrows', name: 'Eyebrows', options: [spOpt('none', 'None'), spOpt('soft', 'Soft'), spOpt('raised', 'Raised'), spOpt('determined', 'Determined'), spOpt('worried', 'Worried')] },
  { key: 'mouth', name: 'Mouth', options: [spOpt('auto', 'Natural'), spOpt('smile', 'Smile'), spOpt('cat', 'Cat'), spOpt('open', 'Open'), spOpt('tongue', 'Tongue'), spOpt('pout', 'Pout'), spOpt('wavy', 'Wavy')] },
  { key: 'expression', name: 'Expression', options: [spOpt('auto', 'Natural'), spOpt('happy', 'Happy'), spOpt('sleepy', 'Sleepy'), spOpt('surprised', 'Surprised'), spOpt('grumpy', 'Grumpy'), spOpt('love', 'In love'), spOpt('silly', 'Silly')] },
  { key: 'wings', name: 'Wings', options: [spOpt('none', 'None'), spOpt('nubs', 'Nubs'), spOpt('feather', 'Feather'), spOpt('bat', 'Bat'), spOpt('crystal', 'Crystal'), spOpt('galaxy', 'Galaxy')] },
  { key: 'horns', name: 'Horns', options: [spOpt('none', 'None'), spOpt('nub', 'Nubs'), spOpt('demon', 'Demon'), spOpt('dragon', 'Dragon'), spOpt('unicorn', 'Unicorn'), spOpt('crown', 'Crown')] },
  { key: 'ears', name: 'Ears', options: [spOpt('none', 'None'), spOpt('round', 'Round'), spOpt('long', 'Long'), spOpt('cat', 'Cat'), spOpt('mouse', 'Mouse'), spOpt('fin', 'Fin')] },
  { key: 'tails', name: 'Tails', options: [spOpt('none', 'None'), spOpt('puff', 'Puff'), spOpt('spade', 'Spade'), spOpt('dragon', 'Dragon'), spOpt('comet', 'Comet'), spOpt('fish', 'Fish')] },
  { key: 'hats', name: 'Hats', options: [spOpt('none', 'None'), spOpt('crown', 'Crown'), spOpt('beanie', 'Beanie'), spOpt('wizard', 'Wizard'), spOpt('bow', 'Bow'), spOpt('halo', 'Halo'), spOpt('flower', 'Flower')] },
  { key: 'glasses', name: 'Glasses', options: [spOpt('none', 'None'), spOpt('round', 'Round'), spOpt('star', 'Star'), spOpt('shades', 'Shades'), spOpt('monocle', 'Monocle')] },
  { key: 'bows', name: 'Bows', options: [spOpt('none', 'None'), spOpt('head', 'Head bow'), spOpt('collar', 'Collar bow'), spOpt('twin', 'Twin bows')] },
  { key: 'jewelry', name: 'Jewelry', options: [spOpt('none', 'None'), spOpt('necklace', 'Necklace'), spOpt('earring', 'Earring'), spOpt('bracelet', 'Bracelet'), spOpt('circlet', 'Circlet')] },
  { key: 'clothing', name: 'Clothing', options: [spOpt('none', 'None'), spOpt('scarf', 'Scarf'), spOpt('cape', 'Cape'), spOpt('vest', 'Vest'), spOpt('apron', 'Apron'), spOpt('robe', 'Robe')] },
  { key: 'effects', name: 'Effects', options: [spOpt('none', 'None'), spOpt('sparkle', 'Sparkle'), spOpt('hearts', 'Hearts'), spOpt('stars', 'Stars'), spOpt('bubbles', 'Bubbles'), spOpt('embers', 'Embers'), spOpt('snow', 'Snow')] },
  { key: 'particles', name: 'Particles', options: [spOpt('none', 'None'), spOpt('orbit', 'Orbit'), spOpt('trail', 'Trail'), spOpt('aura', 'Aura'), spOpt('confetti', 'Confetti')] },
  { key: 'animationStyle', name: 'Animation style', options: [spOpt('bouncy', 'Bouncy'), spOpt('soft', 'Soft'), spOpt('floaty', 'Floaty'), spOpt('zippy', 'Zippy'), spOpt('sleepy', 'Sleepy'), spOpt('dramatic', 'Dramatic')] },
  { key: 'texture', name: 'Squishy texture', options: [spOpt('auto', 'Natural'), ...SP_SQUISHY_TEXTURES.map((row) => spOpt(row.key, row.name))] },
];

/* Secret combinations: two discovered species at Teen or better unlock a hidden
   finish. Each target is a real catalogue row, so the reward is collectible. */
const SP_COMBOS = [
  { key: 'stormheart', name: 'Stormheart', icon: '⛈️', species: ['striker', 'water'], target: 'water_infinite', hint: 'Race a storm into still water.' },
  { key: 'mochi-melt', name: 'Mochi Melt', icon: '🍡', species: ['squishy', 'fire'], target: 'squishy_gummy', hint: 'Warm a mochi until it giggles.' },
  { key: 'starlight', name: 'Starlight Choir', icon: '🌠', species: ['starfall', 'eclipse'], target: 'starfall_divine', hint: 'Teach a fallen wish to sing at an eclipse.' },
  { key: 'underbed', name: 'Underbed Pact', icon: '🕯️', species: ['ghost', 'batman'], target: 'ghost_void', hint: 'Make a polite haunting and a detective share a blanket.' },
  { key: 'royal-jelly', name: 'Royal Jelly', icon: '👑', species: ['king', 'jelly'], target: 'jelly_nexus', hint: 'Serve jelly on a very small throne.' },
  { key: 'pixel-rift', name: 'Pixel Rift', icon: '🕹️', species: ['pixel', 'rift'], target: 'pixel_corrupted', hint: 'Open a door one whole pixel wide.' },
  { key: 'event-horizon', name: 'Event Horizon', icon: '🕳️', species: ['blackhole', 'zero'], target: 'blackhole_void', hint: 'Let a hollow star hold absolute nothing.' },
  { key: 'bog-bloom', name: 'Bog Bloom', icon: '🪷', species: ['swampy', 'jelly'], target: 'swampy_gummy', hint: 'Set a very smug lily in wobbling jelly.' },
  { key: 'thrift-wing', name: 'Thrift Wing', icon: '🦋', species: ['butterfly', 'aura'], target: 'butterfly_celestial', hint: 'Trade a halo for a really good ribbon.' },
];

/* Species-to-family map for the original 33; new species declare their family
   in their own row. `texture` is the natural squishy surface for that species. */
const SP_SPECIES_FAMILY = {
  water: 'elemental', earth: 'elemental', fire: 'elemental', air: 'elemental',
  duck: 'animal', ghost: 'shadow', demon: 'demon', king: 'classic',
  dream: 'magical', punk: 'monster', zero: 'galaxy', peanut: 'monster',
  striker: 'cyber', fishy: 'animal', aura: 'angel', boss: 'monster',
  grim: 'shadow', seven: 'magical', batman: 'seasonal', llama: 'seasonal',
  peely: 'seasonal', wick: 'classic', ironmouse: 'plushie', nexus: 'galaxy',
  rift: 'shadow', crystal: 'crystal', eclipse: 'galaxy', solar: 'magical',
  lunar: 'galaxy', starfall: 'angel', prism: 'crystal', dragon: 'mythical',
  emperor: 'classic',
};

const SP_SPECIES_TEXTURE = {
  water: 'gelatin', earth: 'silicone', fire: 'glow', air: 'cotton', duck: 'plush',
  ghost: 'crystal', demon: 'metallic', king: 'metallic', dream: 'marshmallow',
  punk: 'glitter-slime', zero: 'liquid-galaxy', peanut: 'silicone', striker: 'holographic',
  fishy: 'gelatin', aura: 'rainbow', boss: 'metallic', grim: 'crystal', seven: 'crystal',
  batman: 'silicone', llama: 'plush', peely: 'jelly', wick: 'metallic', ironmouse: 'plush',
  nexus: 'liquid-galaxy', rift: 'holographic', crystal: 'crystal', eclipse: 'holographic',
  solar: 'glow', lunar: 'crystal', starfall: 'rainbow', prism: 'holographic',
  dragon: 'metallic', emperor: 'metallic',
};

/* Species table. `traits` is the species' shape language in the art builder:
   two species never share the same trait set. `voice` picks the WebAudio motif. */
const SP_SPECIES = [
  {
    key: 'water', name: 'Water Sprite Puffle', icon: '💧', group: 'core', rarity: 'uncommon', kingdom: 'water',
    body: '#4FC3F7', light: '#E1F5FE', deep: '#0277BD', accent: '#B3E5FC', eye: '#01579B',
    build: 'droplet', traits: ['crest-fin', 'bubbles'], voice: 'water',
    personality: 'Patient · Playful · Always damp',
    lore: 'A ripple that learned to nap. Water Sprite Puffles leave little wet pawprints that dry into tiny hearts.',
    ability: { name: 'Healing Waters', icon: '💧', desc: 'Its bubble shields soak up gloom and slowly mend everyone nearby.' },
  },
  {
    key: 'earth', name: 'Earth Sprite Puffle', icon: '🌎', group: 'core', rarity: 'uncommon', kingdom: 'earth',
    body: '#A1887F', light: '#EFEBE9', deep: '#4E342E', accent: '#8BC34A', eye: '#3E2723',
    build: 'boulder', traits: ['rock-tufts', 'sprout'], voice: 'earth',
    personality: 'Steady · Greedy · Smells of rain',
    lore: 'A very small landslide with a garden on its head. It can feel a lost coin through six floors of stone.',
    ability: { name: 'Treasure Sensing', icon: '🪙', desc: 'Points its nose at buried loot, then grows a crystal to mark the spot.' },
  },
  {
    key: 'fire', name: 'Fire Sprite Puffle', icon: '🔥', group: 'core', rarity: 'uncommon', kingdom: 'fire',
    body: '#FF7043', light: '#FFE0B2', deep: '#BF360C', accent: '#FFD54F', eye: '#4E1A00',
    build: 'flame', traits: ['flame-tuft', 'ember-freckles'], voice: 'fire',
    personality: 'Warm · Reckless · Hums like a kettle',
    lore: 'A campfire that follows you home. It has never once been cold and considers this a personal achievement.',
    ability: { name: 'Flame Burst', icon: '🔥', desc: 'A cheerful little eruption that lights the dark and toasts marshmallows.' },
  },
  {
    key: 'air', name: 'Air Sprite Puffle', icon: '🌪️', group: 'core', rarity: 'uncommon', kingdom: 'sky',
    body: '#B3E5FC', light: '#FFFFFF', deep: '#4FC3F7', accent: '#E1F5FE', eye: '#0277BD',
    build: 'cloud', traits: ['swirl-tuft', 'cloud-puffs'], voice: 'air',
    personality: 'Breezy · Forgetful · Never touches the floor',
    lore: 'A gust with opinions. Air Sprite Puffles drift a hand’s width above the ground and pretend not to notice.',
    ability: { name: 'Flight Boosts', icon: '🪁', desc: 'Lifts heavier friends on a whim and always finds the fastest wind.' },
  },
  {
    key: 'duck', name: 'Duck Sprite Puffle', icon: '🦆', group: 'advanced', rarity: 'rare', kingdom: 'sky',
    body: '#FFE082', light: '#FFFDE7', deep: '#F9A825', accent: '#FF8A65', eye: '#3E2723',
    build: 'orb', traits: ['bill', 'wing-nubs'], voice: 'duck',
    personality: 'Loyal · Loud · Knows one joke',
    lore: 'The team mascot of the Hollow. It has a beak it is very proud of and a quack that can raise morale at fifty paces.',
    ability: { name: 'Happiness Aura', icon: '🦆', desc: 'Team support: everyone nearby gains joy a little faster.' },
  },
  {
    key: 'ghost', name: 'Ghost Sprite Puffle', icon: '👻', group: 'advanced', rarity: 'rare', kingdom: 'ghost',
    body: '#CFD8DC', light: '#FFFFFF', deep: '#78909C', accent: '#B39DDB', eye: '#37474F',
    build: 'wisp', traits: ['sheet-drape', 'wisp-tail'], voice: 'ghost',
    personality: 'Shy · Helpful · Slightly transparent',
    lore: 'A polite haunting. It apologises when it floats through a door and leaves a cool spot on the cushion.',
    ability: { name: 'Invisibility', icon: '👻', desc: 'Vanishes completely, then reappears with a snack it definitely did not steal.' },
  },
  {
    key: 'demon', name: 'Demon Sprite Puffle', icon: '😈', group: 'advanced', rarity: 'epic', kingdom: 'demon',
    body: '#E53935', light: '#FFCDD2', deep: '#7F0000', accent: '#FFB300', eye: '#FFEB3B',
    build: 'bean', traits: ['demon-horns', 'spade-tail'], voice: 'spirit',
    personality: 'Cheeky · Contractual · Steals one sock',
    lore: 'A tiny infernal agent with excellent manners. It honours every deal precisely and always asks for a hug in the fine print.',
    ability: { name: 'Life Steal', icon: '😈', desc: 'Siphons a little energy from gloom and gives it back as shadow energy.' },
  },
  {
    key: 'king', name: 'King Sprite Puffle', icon: '👑', group: 'advanced', rarity: 'legendary', kingdom: 'royal',
    body: '#FFD54F', light: '#FFFDE7', deep: '#F57F17', accent: '#FFFFFF', eye: '#4E342E',
    build: 'orb', traits: ['crown', 'cape', 'scepter'], voice: 'royal',
    personality: 'Regal · Needy · Rules a very small chair',
    lore: 'Born to rule a puddle and doing it beautifully. King Sprite Puffles hold court on the windowsill every morning.',
    ability: { name: 'Leadership Buffs', icon: '👑', desc: 'Royal protection: allies nearby work harder and rest deeper.' },
  },
  {
    key: 'dream', name: 'Dream Sprite Puffle', icon: '💭', group: 'advanced', rarity: 'epic', kingdom: 'dream',
    body: '#B39DDB', light: '#EDE7F6', deep: '#512DA8', accent: '#F8BBD0', eye: '#311B92',
    build: 'cloud', traits: ['nightcap', 'dream-bubbles'], voice: 'dream',
    personality: 'Sleepy · Surreal · Narcoleptic',
    lore: 'It falls asleep mid-sentence and finishes the sentence in your dream. Nobody has ever caught it fully awake.',
    ability: { name: 'Random Magic', icon: '💭', desc: 'Dream loot: each nap produces something small, strange and useful.' },
  },
  {
    key: 'punk', name: 'Punk Sprite Puffle', icon: '🎸', group: 'advanced', rarity: 'rare', kingdom: 'storm',
    body: '#7E57C2', light: '#D1C4E9', deep: '#311B92', accent: '#FF4081', eye: '#212121',
    build: 'bean', traits: ['mohawk', 'guitar'], voice: 'storm',
    personality: 'Loud · Loyal · Cannot whisper',
    lore: 'A three-chord riot in a fur coat. It plays the same song every night and improves it by exactly one note each time.',
    ability: { name: 'Chaos Powers', icon: '🎸', desc: 'Music energy turns any setback into a mosh pit and any room into a venue.' },
  },
  {
    key: 'zero', name: 'Zero Point Sprite Puffle', icon: '🌀', group: 'advanced', rarity: 'ancient', kingdom: 'zero',
    body: '#7C4DFF', light: '#D1C4FF', deep: '#311B92', accent: '#64FFDA', eye: '#00E5FF',
    build: 'sphere', traits: ['zero-ring', 'fracture'], voice: 'cosmos',
    personality: 'Quiet · Impossible · Smells of ozone',
    lore: 'A puffle-shaped hole in reality. Looking at it too long makes your shoelaces arrive before your feet.',
    ability: { name: 'Rift Creation', icon: '🌀', desc: 'Reality bending: opens shortcuts through the Hollow and closes them after you.' },
  },
  {
    key: 'peanut', name: 'Burnt Peanut Sprite Puffle', icon: '🥜', group: 'advanced', rarity: 'mythic', kingdom: 'fire',
    body: '#D4A056', light: '#F5DEB3', deep: '#5D4037', accent: '#3E2723', eye: '#3E2723',
    build: 'peanut', traits: ['shell-ridges', 'burnt-patch'], voice: 'ember',
    personality: 'Crispy · Fatalistic · Weirdly lucky',
    lore: 'Something went very wrong in the toaster and produced a legend. It is burnt, it is beloved, it finds loot.',
    ability: { name: 'Mythic Loot Finding', icon: '🥜', desc: 'Sniffs out mythic loot through smoke, ash and several closed doors.' },
  },
  {
    key: 'striker', name: 'Striker Sprite Puffle', icon: '⚡', group: 'advanced', rarity: 'epic', kingdom: 'storm',
    body: '#FFEB3B', light: '#FFFDE7', deep: '#F57F17', accent: '#4FC3F7', eye: '#212121',
    build: 'bean', traits: ['bolt-crest', 'sport-band'], voice: 'storm',
    personality: 'Fast · Competitive · Hums the anthem',
    lore: 'A puffle that has never lost a race it started. It challenges furniture to sprints and wins those too.',
    ability: { name: 'Lightning Speed', icon: '⚡', desc: 'Moves first in every game and leaves a small thunderclap behind.' },
  },
  {
    key: 'fishy', name: 'Fishy Sprite Puffle', icon: '🐟', group: 'advanced', rarity: 'rare', kingdom: 'water',
    body: '#4DD0E1', light: '#E0F7FA', deep: '#006064', accent: '#FF8A65', eye: '#004D40',
    build: 'teardrop', traits: ['fish-fins', 'bubble-trail'], voice: 'water',
    personality: 'Peaceful · Hungry · Sleeps with eyes open',
    lore: 'A puffle that took up swimming and never came back to shore. It can hold its breath longer than you can hold a grudge.',
    ability: { name: 'Swim Mastery', icon: '🐟', desc: 'Breathes underwater, finds sunken treasure and never gets water in its ears.' },
  },
  {
    key: 'aura', name: 'Aura Sprite Puffle', icon: '✨', group: 'advanced', rarity: 'legendary', kingdom: 'aura',
    body: '#F48FB1', light: '#FCE4EC', deep: '#AD1457', accent: '#B2FF59', eye: '#880E4F',
    build: 'orb', traits: ['orbit-orbs', 'halo-braid'], voice: 'dream',
    personality: 'Serene · Lucky · Slightly glowing',
    lore: 'A soft pink glow that improves the odds of everything nearby. It has never known what it is like to lose a coin flip.',
    ability: { name: 'Luck Bonuses', icon: '🍀', desc: 'Raises the whole party’s luck; rare things simply wander closer.' },
  },
  {
    key: 'boss', name: 'Boss Sprite Puffle', icon: '💪', group: 'advanced', rarity: 'ancient', kingdom: 'boss',
    body: '#8D6E63', light: '#D7CCC8', deep: '#3E2723', accent: '#FFAB40', eye: '#FF7043',
    build: 'tank', traits: ['armor-plates', 'shoulder-pads'], voice: 'earth',
    personality: 'Huge · Gentle · Takes up the doorway',
    lore: 'A raid boss who retired to open a bakery. It still has three health bars and uses them all on soufflés.',
    ability: { name: 'Massive Stat Scaling', icon: '💪', desc: 'Grows stronger the longer a fight lasts, then shares the surplus.' },
  },
  {
    key: 'grim', name: 'Grim Reaper Sprite Puffle', icon: '💀', group: 'advanced', rarity: 'ancient', kingdom: 'grim',
    body: '#546E7A', light: '#CFD8DC', deep: '#263238', accent: '#B0BEC5', eye: '#FFEB3B',
    build: 'wisp', traits: ['hood', 'scythe'], voice: 'ghost',
    personality: 'Polite · Punctual · Surprisingly good at chess',
    lore: 'It collects souls the way other puffles collect pebbles, then releases them somewhere nicer. Very professional.',
    ability: { name: 'Soul Collection', icon: '💀', desc: 'Gathers lost spirits and turns each one into a small, warm light.' },
  },
  {
    key: 'seven', name: 'Seven Sprite Puffle', icon: '🛡️', group: 'advanced', rarity: 'ancient', kingdom: 'seven',
    body: '#FFB300', light: '#FFF8E1', deep: '#E65100', accent: '#4FC3F7', eye: '#3E2723',
    build: 'orb', traits: ['seven-mask', 'seven-dots'], voice: 'royal',
    personality: 'Watchful · Cryptic · Counts everything',
    lore: 'The seventh guardian of the sanctuary. It has been counting the same seven stars for a very long time.',
    ability: { name: 'Ancient Guardian Powers', icon: '🛡️', desc: 'Wards a whole collection and remembers every keeper who ever visited.' },
  },
  {
    key: 'batman', name: 'Batman Sprite Puffle', icon: '🦇', group: 'seasonal', rarity: 'legendary', kingdom: 'ghost',
    body: '#37474F', light: '#90A4AE', deep: '#102027', accent: '#FFEB3B', eye: '#FFFFFF',
    build: 'bean', traits: ['bat-ears', 'cape', 'utility-belt'], voice: 'spirit',
    personality: 'Brooding · Prepared · Absolutely a puffle',
    lore: 'A nocturnal puffle with a utility belt full of snacks for every occasion. It refuses to explain the ears.',
    ability: { name: 'Detective Sense', icon: '🦇', desc: 'Finds what is missing, then vanishes before anyone can say thank you.' },
  },
  {
    key: 'llama', name: "Lootin' Llama Sprite Puffle", icon: '🦙', group: 'seasonal', rarity: 'legendary', kingdom: 'aura',
    body: '#FFCC80', light: '#FFF3E0', deep: '#EF6C00', accent: '#8D6E63', eye: '#3E2723',
    build: 'llama', traits: ['long-ears', 'scarf', 'supply-pack'], voice: 'earth',
    personality: 'Smug · Generous · Spits only when deserved',
    lore: 'It arrives with a crate, a grin and a suspiciously good selection. Nobody knows where the crate comes from.',
    ability: { name: 'Cargo Luck', icon: '📦', desc: 'Every delivery contains one extra item, usually the one you needed.' },
  },
  {
    key: 'peely', name: 'Peeky Peely Sprite Puffle', icon: '🍌', group: 'seasonal', rarity: 'mythic', kingdom: 'prism',
    body: '#FFEB3B', light: '#FFFDE7', deep: '#F9A825', accent: '#8BC34A', eye: '#3E2723',
    build: 'banana', traits: ['peel-hat', 'peel-body'], voice: 'duck',
    personality: 'Slippery · Cheerful · Always slightly peeled',
    lore: 'Half puffle, half banana, completely unbothered. It leaves a trail of peels that somehow always cushion a fall.',
    ability: { name: 'Peel Power', icon: '🍌', desc: 'Turns any slip into a shortcut and any banana into a friend.' },
  },
  {
    key: 'wick', name: 'John Wick Sprite Puffle', icon: '🔫', group: 'seasonal', rarity: 'legendary', kingdom: 'grim',
    body: '#263238', light: '#78909C', deep: '#000000', accent: '#B0BEC5', eye: '#FFEB3B',
    build: 'bean', traits: ['suit', 'tie', 'pencil'], voice: 'storm',
    personality: 'Focused · Polite · Extremely serious',
    lore: 'A puffle in a very good suit. It has a pencil, a plan and absolutely no patience for anyone who hurts its friends.',
    ability: { name: 'Focus', icon: '✏️', desc: 'Never misses a target, a detail or an appointment.' },
  },
  {
    key: 'ironmouse', name: 'Ironmouse Sprite Puffle', icon: '🎀', group: 'seasonal', rarity: 'mythic', kingdom: 'storm',
    body: '#F8BBD0', light: '#FCE4EC', deep: '#AD1457', accent: '#7C4DFF', eye: '#4A148C',
    build: 'orb', traits: ['mouse-ears', 'heart-bow', 'mic'], voice: 'dream',
    personality: 'Chaotic · Sweet · Always on air',
    lore: 'A tiny pink idol with a microphone and unlimited energy. It streams to an audience of very confused puffles.',
    ability: { name: 'Chaos Heart', icon: '🎀', desc: 'Turns every performance into a buff and every buff into a party.' },
  },
  {
    key: 'nexus', name: 'Nexus Sprite Puffle', icon: '🌀', group: 'chapter', rarity: 'ancient', kingdom: 'nexus',
    body: '#9575CD', light: '#E8EAF6', deep: '#311B92', accent: '#4DD0E1', eye: '#00E5FF',
    build: 'sphere', traits: ['hex-halo', 'rune-ring'], voice: 'cosmos',
    personality: 'Calm · Central · Everywhere at once',
    lore: 'The first puffle to stand at the crossing of all realms. Every Nexus puffle remembers every route home.',
    ability: { name: 'Nexus Sight', icon: '🌀', desc: 'Sees every kingdom at once and always knows which doorway to take.' },
  },
  {
    key: 'rift', name: 'Rift Sprite Puffle', icon: '🌌', group: 'chapter', rarity: 'ancient', kingdom: 'nexus',
    body: '#5E35B1', light: '#D1C4E9', deep: '#1A0050', accent: '#FF4081', eye: '#FFEB3B',
    build: 'wisp', traits: ['rift-slash', 'void-fringe'], voice: 'cosmos',
    personality: 'Restless · Curious · Leaves doors open',
    lore: 'A puffle made of the moment a door opens. It is always halfway somewhere else and very pleased to see you.',
    ability: { name: 'Rift Step', icon: '🌌', desc: 'Blinks between realms and brings back a souvenir from each one.' },
  },
  {
    key: 'crystal', name: 'Crystal Sprite Puffle', icon: '💎', group: 'chapter', rarity: 'celestial', kingdom: 'crystal',
    body: '#4DD0E1', light: '#E0F7FA', deep: '#006064', accent: '#E1BEE7', eye: '#004D40',
    build: 'crystal', traits: ['crystal-shards', 'facet-crown'], voice: 'air',
    personality: 'Clear · Precise · Hums in chords',
    lore: 'A puffle cut from the singing caves of Crystal Peaks. It rings a perfect fifth whenever it is happy.',
    ability: { name: 'Prism Song', icon: '💎', desc: 'Crystal growth: raises a shelter of singing crystal wherever it rests.' },
  },
  {
    key: 'eclipse', name: 'Eclipse Sprite Puffle', icon: '🌙', group: 'chapter', rarity: 'celestial', kingdom: 'twilight',
    body: '#4527A0', light: '#B39DDB', deep: '#12005E', accent: '#FFB300', eye: '#FFEB3B',
    build: 'orb', traits: ['eclipse-disc', 'corona'], voice: 'cosmos',
    personality: 'Still · Dramatic · Two moods at once',
    lore: 'Half day, half night, entirely smug about it. It arrives exactly when the light changes and leaves before questions.',
    ability: { name: 'Umbra', icon: '🌙', desc: 'Bends light around itself, hiding friends in a perfect ring of shade.' },
  },
  {
    key: 'solar', name: 'Solar Sprite Puffle', icon: '☀️', group: 'chapter', rarity: 'celestial', kingdom: 'meteor',
    body: '#FFB300', light: '#FFF8E1', deep: '#E65100', accent: '#FF7043', eye: '#3E2723',
    build: 'sphere', traits: ['sun-rays', 'solar-flare'], voice: 'fire',
    personality: 'Radiant · Warm · Up far too early',
    lore: 'A small sun with a nap schedule. Solar Sprite Puffles warm entire rooms and forget to charge themselves.',
    ability: { name: 'Solar Flare', icon: '☀️', desc: 'A burst of daylight that melts gloom and recharges every friend.' },
  },
  {
    key: 'lunar', name: 'Lunar Sprite Puffle', icon: '🌑', group: 'chapter', rarity: 'celestial', kingdom: 'twilight',
    body: '#7986CB', light: '#E8EAF6', deep: '#1A237E', accent: '#FFF59D', eye: '#FFEB3B',
    build: 'orb', traits: ['crescent', 'star-veil'], voice: 'dream',
    personality: 'Quiet · Nocturnal · Excellent listener',
    lore: 'It only speaks at night and only in questions. The moon follows it around like a very large, very proud parent.',
    ability: { name: 'Moon Tide', icon: '🌑', desc: 'Pulls calm across the Hollow and makes midnight feel like a hug.' },
  },
  {
    key: 'starfall', name: 'Starfall Sprite Puffle', icon: '🌠', group: 'chapter', rarity: 'divine', kingdom: 'cosmos',
    body: '#5C6BC0', light: '#E8EAF6', deep: '#1A237E', accent: '#FFEB3B', eye: '#FFFFFF',
    build: 'comet', traits: ['comet-trail', 'star-crown'], voice: 'cosmos',
    personality: 'Brief · Brilliant · Always arriving',
    lore: 'A wish that got tired of waiting. It falls across the sky every night and lands in the same warm spot.',
    ability: { name: 'Wishfall', icon: '🌠', desc: 'Turns one small wish per day into something real, if a little crooked.' },
  },
  {
    key: 'prism', name: 'Prism Sprite Puffle', icon: '🌈', group: 'chapter', rarity: 'cosmic', kingdom: 'prism',
    body: '#CE93D8', light: '#F3E5F5', deep: '#6A1B9A', accent: '#B2FF59', eye: '#4A148C',
    build: 'crystal', traits: ['prism-facets', 'rainbow-arc'], voice: 'air',
    personality: 'Colourful · Vain · Refracts compliments',
    lore: 'A puffle that is technically several puffles, depending on the angle. It insists every colour is its favourite.',
    ability: { name: 'Spectrum', icon: '🌈', desc: 'Splits light into a rainbow that reveals hidden paths and hidden loot.' },
  },
  {
    key: 'dragon', name: 'Dragon Sprite Puffle', icon: '🐉', group: 'chapter', rarity: 'infinite', kingdom: 'dragon',
    body: '#2E7D32', light: '#C8E6C9', deep: '#1B5E20', accent: '#FFD54F', eye: '#FFEB3B',
    build: 'dragon', traits: ['dragon-horns', 'dragon-wings', 'dragon-tail'], voice: 'ember',
    personality: 'Proud · Warm · Hoards pillows',
    lore: 'A dragon that decided treasure was uncomfortable and switched to soft furnishings. Its hoard is legendary and very nap-able.',
    ability: { name: 'Dragon Hoard', icon: '🐉', desc: 'Massive stat scaling and a hoard that somehow always has room for one more.' },
  },
  {
    key: 'emperor', name: 'Emperor Sprite Puffle', icon: '👑', group: 'chapter', rarity: 'nexus', kingdom: 'nexus',
    body: '#FFB86B', light: '#FFF3E0', deep: '#E65100', accent: '#7C4DFF', eye: '#4A148C',
    build: 'tank', traits: ['emperor-crown', 'robe', 'scepter'], voice: 'royal',
    personality: 'Grand · Ancient · Secretly soft',
    lore: 'The ruler of the Nexus and every puffle that ever crossed it. It has a throne, a robe, and a hidden drawer full of candy.',
    ability: { name: 'Nexus Decree', icon: '👑', desc: 'Reality bending on a royal scale: every realm opens its doors at once.' },
  },
  /* ---- family flagships -------------------------------------------------
     Nine families had no named resident in the first catalogue. Each flagship
     brings its own silhouette, surface, accessory language and ability. */
  {
    key: 'squishy', name: 'Mochi Squishy Puffle', icon: '🍡', group: 'advanced', rarity: 'uncommon', kingdom: 'aura',
    family: 'squishy', texture: 'mochi',
    body: '#FFB7C5', light: '#FFF0F5', deep: '#C96A87', accent: '#FFF3B0', eye: '#6A2C44',
    build: 'squish', traits: ['mochi-squish', 'squishy-shine'], voice: 'dream',
    personality: 'Soft · Squeezable · Never in a hurry',
    lore: 'A rice-dough puffle that folds into any lap. It has never been in a hurry and does not understand why anyone else is.',
    ability: { name: 'Squish Therapy', icon: '🍡', desc: 'A hug that slowly lets go of every tight feeling in the room.' },
  },
  {
    key: 'fluffy', name: 'Cotton Cloud Puffle', icon: '☁️', group: 'advanced', rarity: 'rare', kingdom: 'sky',
    family: 'fluffy', texture: 'cotton',
    body: '#F8F4FF', light: '#FFFFFF', deep: '#B8A8D9', accent: '#FFD1E8', eye: '#5E4B8B',
    build: 'cloud', traits: ['fluff-tufts', 'cotton-puffs'], voice: 'air',
    personality: 'Dreamy · Warm · Always slightly airborne',
    lore: 'A cloud that decided to be a pet. It sheds tiny warm tufts that smell like clean laundry and afternoon sun.',
    ability: { name: 'Cloud Nap', icon: '☁️', desc: 'Wraps a friend in a nap that restores twice as much energy.' },
  },
  {
    key: 'circuit', name: 'Circuit Byte Puffle', icon: '🤖', group: 'advanced', rarity: 'rare', kingdom: 'storm',
    family: 'cyber', texture: 'holographic',
    body: '#7DE3FF', light: '#E0FBFF', deep: '#0B3D5C', accent: '#FF4FD8', eye: '#041C2C',
    build: 'cube', traits: ['circuit-visor', 'antenna'], voice: 'storm',
    personality: 'Curious · Precise · Boots up affectionate',
    lore: 'A pocket computer that grew a personality and immediately used it to ask for snacks. Its tail lights blink in binary compliments.',
    ability: { name: 'Overclock', icon: '🤖', desc: 'Speeds up every friendly machine and slows down every unfriendly one.' },
  },
  {
    key: 'seraph', name: 'Seraph Wing Puffle', icon: '🪽', group: 'advanced', rarity: 'epic', kingdom: 'aura',
    family: 'angel', texture: 'rainbow',
    body: '#FFF4D6', light: '#FFFFFF', deep: '#C9A227', accent: '#BFE9FF', eye: '#6B4E00',
    build: 'wisp', traits: ['angel-wings', 'feather-halo'], voice: 'royal',
    personality: 'Gentle · Watchful · Hums in harmony',
    lore: 'A guardian that arrived with the first kind thought. It pretends not to notice when you need it, then sits exactly where you can see it.',
    ability: { name: 'Guardian Halo', icon: '🪽', desc: 'A ring of warm light that softens the next bad thing headed your way.' },
  },
  {
    key: 'button', name: 'Button Plush Puffle', icon: '🧸', group: 'advanced', rarity: 'rare', kingdom: 'dream',
    family: 'plushie', texture: 'plush',
    body: '#E8C39E', light: '#FFF3E4', deep: '#8A5A3B', accent: '#FF8FA3', eye: '#3E2723',
    build: 'plush', traits: ['stitch-seams', 'button-eye'], voice: 'dream',
    personality: 'Loyal · Mended · Smells of cedar',
    lore: 'A handmade puffle with one button eye and a patchwork heart. Every stitch was sewn by someone who wanted it to be loved.',
    ability: { name: 'Comfort Hug', icon: '🧸', desc: 'Holds on until the shaking stops, then asks if you want a snack.' },
  },
  {
    key: 'jelly', name: 'Jelly Drop Puffle', icon: '🍮', group: 'advanced', rarity: 'uncommon', kingdom: 'prism',
    family: 'jelly', texture: 'jelly',
    body: '#FF9AD5', light: '#FFE3F4', deep: '#B03A78', accent: '#FFF59D', eye: '#5E1039',
    build: 'droplet', traits: ['jelly-wobble', 'fruit-bits'], voice: 'water',
    personality: 'Bouncy · Sweet · Slightly translucent',
    lore: 'A fruit jelly that grew a face and a sense of humour. It wobbles when it laughs and laughs when it wobbles.',
    ability: { name: 'Jelly Bounce', icon: '🍮', desc: 'Turns every fall into a bounce and every bounce into a giggle.' },
  },
  {
    key: 'tinytot', name: 'Tiny Tot Puffle', icon: '🍼', group: 'advanced', rarity: 'common', kingdom: 'aura',
    family: 'baby', texture: 'marshmallow',
    body: '#FFD6E0', light: '#FFFFFF', deep: '#D98BA3', accent: '#A8E6FF', eye: '#5A2A3A',
    build: 'orb', traits: ['pacifier', 'tiny-curl'], voice: 'dream',
    personality: 'Small · Sleepy · Enormously loved',
    lore: 'A puffle that stayed small on purpose. It has a pacifier, a curl, and a laugh that makes every adult in the room go quiet.',
    ability: { name: 'Nap Time', icon: '🍼', desc: 'Anyone who cuddles it immediately remembers they needed a nap.' },
  },
  {
    key: 'toonstar', name: 'Toon Star Puffle', icon: '⭐', group: 'advanced', rarity: 'rare', kingdom: 'prism',
    family: 'cartoon', texture: 'glitter-slime',
    body: '#FFE066', light: '#FFF9C4', deep: '#C49A00', accent: '#FF6B6B', eye: '#2D1B00',
    build: 'bean', traits: ['cartoon-gloves', 'star-tip'], voice: 'duck',
    personality: 'Theatrical · Rubber-limbed · Never off-book',
    lore: 'A cartoon that walked out of the screen and into the garden. Its gloves are too big, its smile is too wide, and it times every fall perfectly.',
    ability: { name: 'Punchline', icon: '⭐', desc: 'Defuses any tense moment with a pratfall timed to the exact frame.' },
  },
  {
    key: 'pixel', name: '8-Bit Sprite Puffle', icon: '🕹️', group: 'advanced', rarity: 'rare', kingdom: 'zero',
    family: 'pixel', texture: 'silicone',
    body: '#7CFFB2', light: '#D6FFE8', deep: '#146B42', accent: '#FF6BD6', eye: '#052E1C',
    build: 'pixel', traits: ['pixel-blocks', 'pixel-eyes'], voice: 'storm',
    personality: 'Chunky · Determined · Counts in whole pixels',
    lore: 'A puffle rendered at the lowest resolution love allows. It still moves in eight directions and insists every corner is round.',
    ability: { name: 'Extra Life', icon: '🕹️', desc: 'Gives a friend one more try, no matter how many continues they have used.' },
  },
  /* ---- Out of Time -------------------------------------------------------
     Three families from beyond the calendar, drawn from the reference sheet:
     a purple singularity, a smug swamp bloom and a pale thrifty butterfly. */
  {
    key: 'blackhole', name: 'Black Hole Hollow Puffle', icon: '🕳️', group: 'advanced', rarity: 'legendary', kingdom: 'cosmos',
    family: 'blackhole', texture: 'liquid-galaxy', collection: 'outoftime',
    body: '#3B1470', light: '#C9A6FF', deep: '#080010', accent: '#E6B8FF', eye: '#F4D9FF',
    build: 'singularity', traits: ['accretion-ring', 'gravity-drips', 'void-stars'], voice: 'cosmos',
    personality: 'Gravitational · Quietly dramatic · Collects secrets · Loyal to a fault',
    personalities: ['Gravitational', 'Quietly dramatic', 'Collects secrets', 'Loyal to a fault'],
    lore: 'A soft little event horizon with a ring of stolen starlight. It pulls loose threads, lost moods and interesting pebbles into a safe, warm orbit around its feet.',
    ability: { name: 'Gravity Well', icon: '🕳️', desc: 'Gently pulls friends out of trouble and keeps every promise in orbit.' },
    skills: [
      { name: 'Event Horizon', icon: '🕳️', desc: 'Catches falling things and lost moods before they hit the floor.' },
      { name: 'Time Dilation', icon: '⏳', desc: 'Stretches one perfect moment so it lasts a little longer.' },
      { name: 'Star Song', icon: '🌌', desc: 'Hums a low cosmic note that settles every other puffle.' },
    ],
    likes: ['Eclipse walks', 'Warm blankets', 'Being called a good void', 'Tiny telescopes'],
    dislikes: ['Vacuum cleaners', 'Sudden lights', 'Being called empty'],
    foods: ['Blueberry mooncakes', 'Charcoal marshmallows', 'Starfruit tea'],
    toys: ['Glow-in-the-dark yo-yo', 'Orbit puzzle', 'Pocket telescope'],
    affection: [
      { level: 1, name: 'Curious Pull', need: 0, gift: 'A tiny orbit; it leans toward you.' },
      { level: 2, name: 'Warm Singularity', need: 8, gift: 'It shares its quiet with you.' },
      { level: 3, name: 'Event Horizon', need: 20, gift: 'It lets you see the stars inside.' },
      { level: 4, name: 'Timebound', need: 36, gift: 'It waits at the same hour every day.' },
      { level: 5, name: 'Out of Time', need: 56, gift: 'It bends a little time so you can stay longer.' },
    ],
    rainbow: ['#7C4DFF', '#C77DFF', '#FF6FD8', '#7FE0FF', '#B8FFE3', '#FFF0B8'],
  },
  {
    key: 'swampy', name: 'Smug Swampy Puffle', icon: '🪷', group: 'advanced', rarity: 'rare', kingdom: 'earth',
    family: 'swampy', texture: 'jelly', collection: 'outoftime',
    body: '#6D8F2E', light: '#D9F0A3', deep: '#2F4A12', accent: '#F7A8C4', eye: '#12301A',
    build: 'swamp', traits: ['swamp-cap', 'moss-drips', 'lotus-bloom'], voice: 'earth',
    personality: 'Smug · Patient · Secretly sentimental · Loves gossip',
    personalities: ['Smug', 'Patient', 'Secretly sentimental', 'Loves gossip'],
    lore: 'A bog-bottom optimist wearing a whole lily pad for a hat. It pretends not to care, then quietly moves the best frog to your side of the pond.',
    ability: { name: 'Lotus Luck', icon: '🪷', desc: 'Turns a muddy day into a bloom and always finds one extra snack.' },
    skills: [
      { name: 'Bloom Brew', icon: '🪷', desc: 'Coaxes flowers and good moods out of the dampest places.' },
      { name: 'Bog Step', icon: '🐸', desc: 'Never sinks, never slips and never hurries.' },
      { name: 'Lotus Ward', icon: '🌿', desc: 'Wraps a friend in a calm, clean-smelling leaf.' },
    ],
    likes: ['Warm rain', 'Mud baths', 'Compliments', 'Frog choirs'],
    dislikes: ['Dry rooms', 'Being rushed', 'Spotless shoes'],
    foods: ['Lilypad dumplings', 'Mushroom stew', 'Honeydew cubes'],
    toys: ['Squeaky frog', 'Watering can', 'Mud puzzle'],
    affection: [
      { level: 1, name: 'Smug Nod', need: 0, gift: 'It acknowledges your existence. Generously.' },
      { level: 2, name: 'Muddy Truce', need: 8, gift: 'It shares the dry half of its lily pad.' },
      { level: 3, name: 'Lotus Bloom', need: 20, gift: 'A flower opens wherever it sits beside you.' },
      { level: 4, name: 'Swamp Confidant', need: 36, gift: 'It tells you the pond’s best gossip.' },
      { level: 5, name: 'Forever Bog', need: 56, gift: 'It saves you the warmest, softest patch of moss.' },
    ],
    rainbow: ['#6D8F2E', '#B8E986', '#F7A8C4', '#FFF0B8', '#8FE3C2', '#7C4DFF'],
  },
  {
    key: 'butterfly', name: 'Thrifty Butterflies Puffle', icon: '🦋', group: 'advanced', rarity: 'rare', kingdom: 'aura',
    family: 'butterfly', texture: 'rainbow', collection: 'outoftime',
    body: '#F8F5EA', light: '#FFFFFF', deep: '#8A7A5A', accent: '#9FE7F5', eye: '#C77A1E',
    build: 'butterfly', traits: ['butterfly-wings', 'antennae-buds', 'pollen-dust'], voice: 'air',
    personality: 'Thrifty · Fluttery · Brave · Sentimental',
    personalities: ['Thrifty', 'Fluttery', 'Brave', 'Sentimental'],
    lore: 'A pale-winged bargain hunter with a purse full of ribbon ends. It will trade a found button for a flower, then give both away before sunset.',
    ability: { name: 'Thrifty Flutter', icon: '🦋', desc: 'Finds the best value in any shop and shares the change.' },
    skills: [
      { name: 'Thrift Sense', icon: '🪙', desc: 'Sniffs out a bargain three stalls away.' },
      { name: 'Pollen Path', icon: '🌸', desc: 'Always finds the shortest route to something sweet.' },
      { name: 'Wing Whisper', icon: '🦋', desc: 'Settles nervous friends with a soft wingbeat.' },
    ],
    likes: ['Bargains', 'Flower markets', 'Shiny buttons', 'Warm windowsills'],
    dislikes: ['Waste', 'Cold wind', 'Being called a moth'],
    foods: ['Nectar drops', 'Honey toast', 'Berry preserves'],
    toys: ['Ribbon spool', 'Bottle-cap spinner', 'Flower press'],
    affection: [
      { level: 1, name: 'First Flutter', need: 0, gift: 'It lands on your hand for exactly one second.' },
      { level: 2, name: 'Bargain Buddy', need: 8, gift: 'It brings you a very good button.' },
      { level: 3, name: 'Pollen Promise', need: 20, gift: 'It marks a safe path home with flower dust.' },
      { level: 4, name: 'Wing and Wing', need: 36, gift: 'It flies beside you instead of ahead.' },
      { level: 5, name: 'Keepsake Flight', need: 56, gift: 'It keeps every small thing you ever gave it.' },
    ],
    rainbow: ['#9FE7F5', '#FFF0B8', '#F7A8C4', '#B8FFE3', '#C9A6FF', '#FFFFFF'],
  },
  /* ---- Out of Time colourways --------------------------------------------
     Three more coats for each family, so a keeper can own a black hole, a bog
     and a butterfly in their own colours. Every row keeps its family silhouette
     and gains one power of its own. */
  {
    key: 'voidrose', name: 'Rose Event Horizon Puffle', icon: '🌺', group: 'advanced', rarity: 'legendary', kingdom: 'cosmos',
    family: 'blackhole', texture: 'liquid-galaxy', collection: 'outoftime',
    body: '#7A1F55', light: '#FFD4EE', deep: '#1E0016', accent: '#FF9ADC', eye: '#FFE9FA',
    build: 'singularity', traits: ['accretion-ring', 'photon-ring', 'gravity-drips'], voice: 'cosmos',
    personality: 'Romantic · Gentle · Keeps every card · Slightly dramatic',
    personalities: ['Romantic', 'Gentle', 'Keeps every card', 'Slightly dramatic'],
    lore: 'A pink event horizon that hoards warm words instead of starlight. It pulls every kind sentence into orbit and gives one back on a bad day.',
    ability: { name: 'Rose Gravity', icon: '🌺', desc: 'Pulls kind words and lost smiles into a warm orbit, then hands them out again.' },
    skills: [
      { name: 'Petal Pull', icon: '🌸', desc: 'Draws a friend closer without ever touching them.' },
      { name: 'Soft Horizon', icon: '💗', desc: 'Catches a bad mood before it lands.' },
      { name: 'Card Keeper', icon: '💌', desc: 'Remembers every gift and returns it twice.' },
    ],
    likes: ['Rose tea', 'Handwritten notes', 'Pink sunsets', 'Quiet orbits'],
    dislikes: ['Harsh lights', 'Cold goodbyes', 'Being called empty'],
    foods: ['Rosewater candy', 'Berry mooncake', 'Pink pepper buns'],
    toys: ['Ribbon ring', 'Card box', 'Glass marble'],
    affection: [
      { level: 1, name: 'First Orbit', need: 0, gift: 'It turns its ring toward you.' },
      { level: 2, name: 'Soft Pull', need: 8, gift: 'It saves you a warm spot.' },
      { level: 3, name: 'Petal Ring', need: 20, gift: 'A petal drifts out of its ring for you.' },
      { level: 4, name: 'Kept Card', need: 36, gift: 'It shows you the note it kept.' },
      { level: 5, name: 'Rose Horizon', need: 56, gift: 'It bends time just to hear the end of your story.' },
    ],
    rainbow: ['#7A1F55', '#FF9ADC', '#FFD4EE', '#C77DFF', '#7FE0FF', '#FFF0B8'],
  },
  {
    key: 'voidtide', name: 'Tidal Singularity Puffle', icon: '🌊', group: 'advanced', rarity: 'epic', kingdom: 'cosmos',
    family: 'blackhole', texture: 'liquid-galaxy', collection: 'outoftime',
    body: '#0E3B72', light: '#BFE6FF', deep: '#02091C', accent: '#6FE7FF', eye: '#DCF6FF',
    build: 'singularity', traits: ['accretion-ring', 'photon-ring', 'void-stars'], voice: 'cosmos',
    personality: 'Calm · Steady · Pulls like the moon · Hums at low tide',
    personalities: ['Calm', 'Steady', 'Pulls like the moon', 'Hums at low tide'],
    lore: 'A blue singularity with a tide in it. It drags the day in and out on schedule and leaves every shell exactly where you can find it.',
    ability: { name: 'Tidal Pull', icon: '🌊', desc: 'Draws in the tide and floats a lost thing back to the shore for you.' },
    skills: [
      { name: 'Low Tide', icon: '🐚', desc: 'Reveals what the water hid.' },
      { name: 'Moon Pull', icon: '🌙', desc: 'Moves heavy things without lifting a paw.' },
      { name: 'Deep Hum', icon: '🎵', desc: 'Settles a room to the rhythm of the sea.' },
    ],
    likes: ['Low tide', 'Wet sand', 'Moonlight', 'Shell hunting'],
    dislikes: ['Still air', 'Loud alarms', 'Dry heat'],
    foods: ['Sea-salt taffy', 'Blueberry mooncake', 'Kelp chips'],
    toys: ['Shell spinner', 'Tide chart', 'Glass float'],
    affection: [
      { level: 1, name: 'First Wave', need: 0, gift: 'Its ring rocks gently at you.' },
      { level: 2, name: 'Shallow Water', need: 8, gift: 'It leaves a shell on your step.' },
      { level: 3, name: 'High Tide', need: 20, gift: 'It hums until your shoulders drop.' },
      { level: 4, name: 'Moonbound', need: 36, gift: 'It keeps your schedule like the tide.' },
      { level: 5, name: 'Deep Current', need: 56, gift: 'It carries you the long way home, slowly.' },
    ],
    rainbow: ['#0E3B72', '#6FE7FF', '#BFE6FF', '#7FE0FF', '#B8FFE3', '#C9A6FF'],
  },
  {
    key: 'voiddawn', name: 'Dawn Singularity Puffle', icon: '🌅', group: 'advanced', rarity: 'epic', kingdom: 'cosmos',
    family: 'blackhole', texture: 'glow', collection: 'outoftime',
    body: '#7A3B0E', light: '#FFE6B8', deep: '#2A0E02', accent: '#FFC15E', eye: '#FFF3D6',
    build: 'singularity', traits: ['photon-ring', 'gravity-drips', 'zero-ring'], voice: 'cosmos',
    personality: 'Bright · Early · Warms slowly · Never misses sunrise',
    personalities: ['Bright', 'Early', 'Warms slowly', 'Never misses sunrise'],
    lore: 'A golden event horizon that swallowed one sunrise and kept it. It glows a little warmer each morning and never lets the room go cold.',
    ability: { name: 'Sunrise Orbit', icon: '🌅', desc: 'Holds one sunrise in orbit and shares the warmth all day.' },
    skills: [
      { name: 'First Light', icon: '🌄', desc: 'Wakes a sleepy friend without a sound.' },
      { name: 'Warm Ring', icon: '☀️', desc: 'Takes the chill out of a room in one pass.' },
      { name: 'Slow Sunrise', icon: '⏳', desc: 'Stretches a good morning a little longer.' },
    ],
    likes: ['Sunrise', 'Warm windows', 'Honey toast', 'Slow mornings'],
    dislikes: ['Cold floors', 'Late nights', 'Grey weather'],
    foods: ['Honey mooncake', 'Apricot buns', 'Amber tea'],
    toys: ['Sun catcher', 'Orbit lamp', 'Brass compass'],
    affection: [
      { level: 1, name: 'First Light', need: 0, gift: 'It warms the spot beside you.' },
      { level: 2, name: 'Morning Ring', need: 8, gift: 'It waits for you at dawn.' },
      { level: 3, name: 'Golden Orbit', need: 20, gift: 'It lends you its sunrise for a minute.' },
      { level: 4, name: 'Daybreak', need: 36, gift: 'It wakes you gently, every day.' },
      { level: 5, name: 'Endless Dawn', need: 56, gift: 'It keeps the morning until you are ready.' },
    ],
    rainbow: ['#7A3B0E', '#FFC15E', '#FFE6B8', '#FFF0B8', '#FF9ADC', '#7FE0FF'],
  },
  {
    key: 'miregold', name: 'Golden Mire Puffle', icon: '🌾', group: 'advanced', rarity: 'rare', kingdom: 'earth',
    family: 'swampy', texture: 'jelly', collection: 'outoftime',
    body: '#A88A1F', light: '#FFF3C4', deep: '#3F3200', accent: '#FFC85C', eye: '#2A2200',
    build: 'swamp', traits: ['swamp-cap', 'firefly-lights', 'lotus-bloom'], voice: 'earth',
    personality: 'Proud · Warm · Golden at dusk · Wrong about the weather',
    personalities: ['Proud', 'Warm', 'Golden at dusk', 'Wrong about the weather'],
    lore: 'The bog at its sunniest. A golden lily pad, a pocket of fireflies and a very smug opinion about which puddle is best.',
    ability: { name: 'Golden Mire', icon: '🌾', desc: 'Turns the muddiest day into a harvest and always finds the ripest snack.' },
    skills: [
      { name: 'Reed Gold', icon: '🌾', desc: 'Finds the one ripe berry in a whole marsh.' },
      { name: 'Warm Mud', icon: '♨️', desc: 'Makes a cold bog feel like a bath.' },
      { name: 'Lily Crown', icon: '🪷', desc: 'Makes any puddle worth sitting in.' },
    ],
    likes: ['Golden hour', 'Warm mud', 'Reed flutes', 'Fireflies'],
    dislikes: ['Cold rain', 'Dry air', 'Being rushed'],
    foods: ['Honeydew cubes', 'Reed-seed cakes', 'Mushroom stew'],
    toys: ['Reed whistle', 'Mud puzzle', 'Copper scoop'],
    affection: [
      { level: 1, name: 'Golden Nod', need: 0, gift: 'It approves of you. Loudly.' },
      { level: 2, name: 'Warm Bank', need: 8, gift: 'It saves you the sunny half of the pond.' },
      { level: 3, name: 'Harvest', need: 20, gift: 'It shares its best find of the day.' },
      { level: 4, name: 'Dusk Pair', need: 36, gift: 'It sits with you until the fireflies come.' },
      { level: 5, name: 'Golden Bog', need: 56, gift: 'It keeps a warm, dry spot open for you always.' },
    ],
    rainbow: ['#A88A1F', '#FFC85C', '#FFF3C4', '#B8E986', '#F7A8C4', '#7FE0FF'],
  },
  {
    key: 'bogtide', name: 'Blue Bog Puffle', icon: '💧', group: 'advanced', rarity: 'rare', kingdom: 'earth',
    family: 'swampy', texture: 'gelatin', collection: 'outoftime',
    body: '#2F6D7A', light: '#CFF6FF', deep: '#0E2E36', accent: '#8FE3F5', eye: '#0A2630',
    build: 'swamp', traits: ['swamp-cap', 'firefly-lights', 'moss-drips'], voice: 'earth',
    personality: 'Cool · Damp · Quietly funny · Knows every frog',
    personalities: ['Cool', 'Damp', 'Quietly funny', 'Knows every frog'],
    lore: 'A rainy bog with a smile. It keeps the pond topped up, the frogs in order and a very dry joke ready for every visitor.',
    ability: { name: 'Bog Tide', icon: '💧', desc: 'Raises the pond when it is low and lowers the mood when it is high.' },
    skills: [
      { name: 'Rain Call', icon: '🌧️', desc: 'Brings a soft shower exactly where it is needed.' },
      { name: 'Frog Roll', icon: '🐸', desc: 'Calls every frog in the marsh by name.' },
      { name: 'Peat Step', icon: '🌿', desc: 'Crosses any bog without sinking.' },
    ],
    likes: ['Warm rain', 'Frog choirs', 'Cool shade', 'Wet stones'],
    dislikes: ['Dry spells', 'Loud boots', 'Empty ponds'],
    foods: ['Mushroom stew', 'Blue lily tea', 'Dewdrop candy'],
    toys: ['Squeaky frog', 'Watering can', 'Rain gauge'],
    affection: [
      { level: 1, name: 'Cool Nod', need: 0, gift: 'It blinks slowly at you.' },
      { level: 2, name: 'Shared Shade', need: 8, gift: 'It keeps a cool spot for you.' },
      { level: 3, name: 'Rain Gift', need: 20, gift: 'It brings a small shower for your flowers.' },
      { level: 4, name: 'Pond Keeper', need: 36, gift: 'It tells you every frog’s name.' },
      { level: 5, name: 'Still Water', need: 56, gift: 'It sits with you in the rain and says nothing.' },
    ],
    rainbow: ['#2F6D7A', '#8FE3F5', '#CFF6FF', '#B8FFE3', '#B8E986', '#C9A6FF'],
  },
  {
    key: 'lilacmire', name: 'Lilac Mire Puffle', icon: '🪻', group: 'advanced', rarity: 'epic', kingdom: 'earth',
    family: 'swampy', texture: 'jelly', collection: 'outoftime',
    body: '#6A5A9E', light: '#E6DEFF', deep: '#251C42', accent: '#F0B8FF', eye: '#211636',
    build: 'swamp', traits: ['firefly-lights', 'moss-drips', 'sprout'], voice: 'earth',
    personality: 'Dreamy · Damp · Poetic · Smells of violets',
    personalities: ['Dreamy', 'Damp', 'Poetic', 'Smells of violets'],
    lore: 'The bog at dusk, when the lilac blooms open. It writes very short poems about puddles and reads them to the fireflies.',
    ability: { name: 'Lilac Bloom', icon: '🪻', desc: 'Opens a flower wherever it rests and makes the damp smell sweet.' },
    skills: [
      { name: 'Violet Mist', icon: '🌫️', desc: 'Softens a hard day into a sleepy one.' },
      { name: 'Night Bloom', icon: '🌙', desc: 'Coaxes flowers open after dark.' },
      { name: 'Short Poem', icon: '📜', desc: 'Says the exact right thing in four words.' },
    ],
    likes: ['Dusk', 'Violets', 'Fireflies', 'Quiet poems'],
    dislikes: ['Noon heat', 'Harsh words', 'Cut flowers'],
    foods: ['Violet candy', 'Mushroom stew', 'Lavender buns'],
    toys: ['Poem book', 'Glass jar', 'Petal press'],
    affection: [
      { level: 1, name: 'First Bloom', need: 0, gift: 'A violet opens near your foot.' },
      { level: 2, name: 'Dusk Share', need: 8, gift: 'It saves you the violet hour.' },
      { level: 3, name: 'Poem', need: 20, gift: 'It recites four words about you.' },
      { level: 4, name: 'Night Garden', need: 36, gift: 'It lights your path with fireflies.' },
      { level: 5, name: 'Lilac Bog', need: 56, gift: 'It keeps a bloom open until you come back.' },
    ],
    rainbow: ['#6A5A9E', '#F0B8FF', '#E6DEFF', '#C9A6FF', '#B8E986', '#FFF0B8'],
  },
  {
    key: 'paruparo', name: 'Golden Paruparo Puffle', icon: '🌼', group: 'advanced', rarity: 'legendary', kingdom: 'aura',
    family: 'butterfly', texture: 'rainbow', collection: 'outoftime',
    body: '#E0A31B', light: '#FFF6D2', deep: '#5A3A00', accent: '#FF8A5C', eye: '#3A2400',
    build: 'butterfly', traits: ['butterfly-wings', 'wing-eyespots', 'pollen-dust'], voice: 'air',
    personality: 'Sunny · Thrifty · Generous · Always has change',
    personalities: ['Sunny', 'Thrifty', 'Generous', 'Always has change'],
    lore: 'A golden-winged paruparo from the warm markets of the islands. It counts every coin twice and gives the second count away.',
    ability: { name: 'Golden Wings', icon: '🌼', desc: 'Spots the best bargain in the market and pays the difference for a friend.' },
    skills: [
      { name: 'Market Eye', icon: '🪙', desc: 'Sees a fair price before the stall opens.' },
      { name: 'Sun Flutter', icon: '☀️', desc: 'Warms a whole stall with one pass.' },
      { name: 'Change Purse', icon: '👛', desc: 'Always has exactly enough for a friend.' },
    ],
    likes: ['Sunny markets', 'New coins', 'Mango stalls', 'Warm tiles'],
    dislikes: ['Waste', 'Grey skies', 'Being called a moth'],
    foods: ['Mango nectar', 'Honey toast', 'Coconut candy'],
    toys: ['Coin purse', 'Ribbon spool', 'Woven fan'],
    affection: [
      { level: 1, name: 'First Landing', need: 0, gift: 'It lands on your hand and counts your fingers.' },
      { level: 2, name: 'Fair Trade', need: 8, gift: 'It brings you a very good coin.' },
      { level: 3, name: 'Sun Path', need: 20, gift: 'It marks the warmest way home.' },
      { level: 4, name: 'Shared Purse', need: 36, gift: 'It splits its change without being asked.' },
      { level: 5, name: 'Golden Flight', need: 56, gift: 'It keeps the first coin you ever gave it.' },
    ],
    rainbow: ['#E0A31B', '#FF8A5C', '#FFF6D2', '#FFC85C', '#F7A8C4', '#9FE7F5'],
  },
  {
    key: 'mariposa', name: 'Rose Mariposa Puffle', icon: '🌸', group: 'advanced', rarity: 'epic', kingdom: 'aura',
    family: 'butterfly', texture: 'rainbow', collection: 'outoftime',
    body: '#F2A7C3', light: '#FFF0F6', deep: '#7A2A48', accent: '#9FE7F5', eye: '#5A1B32',
    build: 'butterfly', traits: ['butterfly-wings', 'wing-eyespots', 'antennae-buds'], voice: 'air',
    personality: 'Sweet · Sentimental · Brave · Keeps ribbon ends',
    personalities: ['Sweet', 'Sentimental', 'Brave', 'Keeps ribbon ends'],
    lore: 'A rose-winged mariposa that trades ribbon ends for stories. It has a purse of small keepsakes and will show you every one.',
    ability: { name: 'Rose Pollen', icon: '🌸', desc: 'Dusts a friend with calm and makes every kind gesture count twice.' },
    skills: [
      { name: 'Keepsake', icon: '🎀', desc: 'Remembers the story behind every ribbon.' },
      { name: 'Soft Wing', icon: '🦋', desc: 'Settles a frightened friend in one beat.' },
      { name: 'Rose Path', icon: '🌺', desc: 'Leaves a sweet trail home.' },
    ],
    likes: ['Ribbon ends', 'Rose gardens', 'Warm windowsills', 'Old stories'],
    dislikes: ['Waste', 'Cold wind', 'Rushed goodbyes'],
    foods: ['Rose nectar', 'Berry preserves', 'Pink sugar buns'],
    toys: ['Ribbon spool', 'Keepsake box', 'Flower press'],
    affection: [
      { level: 1, name: 'First Flutter', need: 0, gift: 'It lands beside you, just once.' },
      { level: 2, name: 'Ribbon Gift', need: 8, gift: 'It brings you a ribbon end.' },
      { level: 3, name: 'Story Trade', need: 20, gift: 'It tells you the story of its purse.' },
      { level: 4, name: 'Wing and Wing', need: 36, gift: 'It flies at your shoulder, not ahead.' },
      { level: 5, name: 'Keepsake Heart', need: 56, gift: 'It keeps a place in the purse for you.' },
    ],
    rainbow: ['#F2A7C3', '#9FE7F5', '#FFF0F6', '#F7A8C4', '#C9A6FF', '#FFF0B8'],
  },
  {
    key: 'anahaw', name: 'Jade Anahaw Puffle', icon: '🍃', group: 'advanced', rarity: 'rare', kingdom: 'aura',
    family: 'butterfly', texture: 'cotton', collection: 'outoftime',
    body: '#4FA37A', light: '#DDFBEC', deep: '#12462F', accent: '#FFE08A', eye: '#0D3323',
    build: 'butterfly', traits: ['wing-eyespots', 'antennae-buds', 'pollen-dust'], voice: 'air',
    personality: 'Cool · Thrifty · Patient · Sits in the shade',
    personalities: ['Cool', 'Thrifty', 'Patient', 'Sits in the shade'],
    lore: 'A jade-winged anahaw that folds its wings like a palm leaf. It finds the coolest corner of any market and waits for the good prices.',
    ability: { name: 'Jade Fan', icon: '🍃', desc: 'Fans a hot day cool and finds the shade that everyone else missed.' },
    skills: [
      { name: 'Leaf Shade', icon: '🍃', desc: 'Makes a cool spot out of thin air.' },
      { name: 'Patience', icon: '⏳', desc: 'Waits for the price to drop, every time.' },
      { name: 'Green Sense', icon: '🌿', desc: 'Knows which plants are thirsty.' },
    ],
    likes: ['Cool shade', 'Green markets', 'Rain on leaves', 'Good prices'],
    dislikes: ['Noon glare', 'Waste', 'Impatience'],
    foods: ['Pandan candy', 'Coconut nectar', 'Green mango'],
    toys: ['Woven fan', 'Leaf press', 'Bottle-cap spinner'],
    affection: [
      { level: 1, name: 'Shade Offer', need: 0, gift: 'It fans you once, politely.' },
      { level: 2, name: 'Cool Corner', need: 8, gift: 'It shows you the best seat in the shade.' },
      { level: 3, name: 'Green Path', need: 20, gift: 'It marks a cool route through town.' },
      { level: 4, name: 'Patient Pair', need: 36, gift: 'It waits with you for the price to drop.' },
      { level: 5, name: 'Jade Grove', need: 56, gift: 'It keeps a shaded spot for you forever.' },
    ],
    rainbow: ['#4FA37A', '#FFE08A', '#DDFBEC', '#B8FFE3', '#9FE7F5', '#C9A6FF'],
  },
  /* ---- Rainbow Out of Time ------------------------------------------------
     Three more families drawn from the neon reference sheet: a star-milk
     nebula, a flower-crowned lotus bog and a glass-winged glow moth. */
  {
    key: 'nebula', name: 'Rainbow Nebula Puffle', icon: '🌌', group: 'advanced', rarity: 'celestial', kingdom: 'cosmos',
    family: 'nebula', texture: 'liquid-galaxy', collection: 'outoftime',
    body: '#4A1D8C', light: '#E6D4FF', deep: '#120029', accent: '#B388FF', eye: '#FFE9FF',
    build: 'nebula', traits: ['vortex-swirl', 'star-spray', 'accretion-ring'], voice: 'cosmos',
    personality: 'Dreamy · Glittery · Spins when happy · Loses track of time',
    personalities: ['Dreamy', 'Glittery', 'Spins when happy', 'Loses track of time'],
    lore: 'A cup of star milk that learned to purr. It turns slowly all day, throws off glitter when it is pleased and leaves a soft trail of dust wherever it goes.',
    ability: { name: 'Star Milk', icon: '🌌', desc: 'Spins up a warm spiral of starlight that carries friends along with it.' },
    skills: [
      { name: 'Glitter Spin', icon: '✨', desc: 'Throws a ring of glitter that lights a dark room.' },
      { name: 'Dust Trail', icon: '🌟', desc: 'Leaves a path of small stars that always leads home.' },
      { name: 'Slow Spiral', icon: '🌀', desc: 'Stretches a happy moment into a long, lazy turn.' },
    ],
    likes: ['Star milk', 'Glitter jars', 'Slow spins', 'Purple sunsets'],
    dislikes: ['Loud noise', 'Still air', 'Being hurried'],
    foods: ['Glitter candy', 'Blueberry mooncake', 'Star-sugar buns'],
    toys: ['Glitter jar', 'Spinning top', 'Pocket prism'],
    affection: [
      { level: 1, name: 'First Turn', need: 0, gift: 'It spins once for you.' },
      { level: 2, name: 'Glitter Gift', need: 8, gift: 'It leaves a little star on your hand.' },
      { level: 3, name: 'Warm Spiral', need: 20, gift: 'It pulls you into a slow, gentle turn.' },
      { level: 4, name: 'Star Milk', need: 36, gift: 'It shares the warm light inside its swirl.' },
      { level: 5, name: 'Nebula Rest', need: 56, gift: 'It makes time slow down for as long as you need.' },
    ],
    rainbow: ['#4A1D8C', '#B388FF', '#E6D4FF', '#FF9ADC', '#7FE0FF', '#FFF0B8'],
  },
  {
    key: 'lotus', name: 'Rainbow Lotus Puffle', icon: '🪷', group: 'advanced', rarity: 'mythical', kingdom: 'aura',
    family: 'lotus', texture: 'rainbow', collection: 'outoftime',
    body: '#7FBF4A', light: '#F0FFD6', deep: '#2A4A12', accent: '#FF9AD5', eye: '#1E3A12',
    build: 'bloom', traits: ['lotus-crown', 'petal-mane', 'firefly-lights'], voice: 'earth',
    personality: 'Sweet · Damp · Smells of flowers · Slightly sticky',
    personalities: ['Sweet', 'Damp', 'Smells of flowers', 'Slightly sticky'],
    lore: 'A garden that grew one very happy face. Every colour of the flowerbed runs through its fur, and a new bloom opens on its crown each morning.',
    ability: { name: 'Petalfall', icon: '🪷', desc: 'Rains soft petals that heal a sad mood and sweeten the air.' },
    skills: [
      { name: 'Bloom Crown', icon: '🌸', desc: 'Opens a fresh flower for every new friend.' },
      { name: 'Petal Rain', icon: '🌺', desc: 'Drops warm petals on anyone having a bad day.' },
      { name: 'Garden Sense', icon: '🌿', desc: 'Knows which plant needs water and which needs a song.' },
    ],
    likes: ['Warm rain', 'Flower markets', 'Wet leaves', 'Bees'],
    dislikes: ['Dry rooms', 'Cut flowers', 'Loud boots'],
    foods: ['Honeydew cubes', 'Lotus-seed buns', 'Rose nectar'],
    toys: ['Watering can', 'Petal press', 'Squeaky bee'],
    affection: [
      { level: 1, name: 'First Bloom', need: 0, gift: 'A petal drops on your shoe.' },
      { level: 2, name: 'Flower Share', need: 8, gift: 'It tucks a flower behind your ear.' },
      { level: 3, name: 'Petal Rain', need: 20, gift: 'It rains petals when you laugh.' },
      { level: 4, name: 'Garden Pair', need: 36, gift: 'It grows your favourite flower on its crown.' },
      { level: 5, name: 'Forever Bloom', need: 56, gift: 'It keeps one bloom open only for you.' },
    ],
    rainbow: ['#7FBF4A', '#FF9AD5', '#F0FFD6', '#FFC85C', '#7FE0FF', '#C9A6FF'],
  },
  {
    key: 'moth', name: 'Rainbow Glow Moth Puffle', icon: '🦋', group: 'advanced', rarity: 'divine', kingdom: 'aura',
    family: 'glowmoth', texture: 'glow', collection: 'outoftime',
    body: '#FFD9EC', light: '#FFFFFF', deep: '#8A5A7A', accent: '#9FE7F5', eye: '#C77A1E',
    build: 'moth', traits: ['glow-wings', 'dust-trail', 'antennae-buds'], voice: 'air',
    personality: 'Gentle · Glowing · Drawn to warm lamps · Sleeps at noon',
    personalities: ['Gentle', 'Glowing', 'Drawn to warm lamps', 'Sleeps at noon'],
    lore: 'A peach-soft moth with wings made of coloured glass. It follows the warmest light in the room and leaves a little glow on everything it touches.',
    ability: { name: 'Lampglow', icon: '🦋', desc: 'Lights a soft lamp of colour that keeps the dark gentle.' },
    skills: [
      { name: 'Glass Wing', icon: '✨', desc: 'Splits light into rainbows across a whole room.' },
      { name: 'Warm Lamp', icon: '🕯️', desc: 'Finds the warmest, safest light in any place.' },
      { name: 'Glow Trail', icon: '🌟', desc: 'Marks a safe path with soft glowing dust.' },
    ],
    likes: ['Warm lamps', 'Glass windows', 'Soft dust', 'Quiet nights'],
    dislikes: ['Cold wind', 'Bright noon', 'Moth jokes'],
    foods: ['Nectar drops', 'Honey toast', 'Vanilla pollen cakes'],
    toys: ['Glass prism', 'Paper lantern', 'Ribbon spool'],
    affection: [
      { level: 1, name: 'First Light', need: 0, gift: 'Its wings flash one soft colour.' },
      { level: 2, name: 'Warm Lamp', need: 8, gift: 'It glows a little brighter near you.' },
      { level: 3, name: 'Glass Rainbow', need: 20, gift: 'It throws a rainbow on your wall.' },
      { level: 4, name: 'Night Light', need: 36, gift: 'It keeps a soft glow on until you sleep.' },
      { level: 5, name: 'Everglow', need: 56, gift: 'It saves its brightest colour for your return.' },
    ],
    rainbow: ['#FFD9EC', '#9FE7F5', '#FFFFFF', '#FFC85C', '#B8FFE3', '#C9A6FF'],
  },
];

const SP_TRACKS = [
  { key: 'element', name: 'Element Sprites', icon: '💧', blurb: 'Meet all four core element puffles.' },
  { key: 'season', name: 'Season Sprites', icon: '🎃', blurb: 'Find every seasonal visitor.' },
  { key: 'chapter', name: 'Chapter Sprites', icon: '📖', blurb: 'Discover all ten Chapter 8 Nexus puffles.' },
  { key: 'event', name: 'Event Sprites', icon: '🎉', blurb: 'Own a special variant of every seasonal puffle.' },
  { key: 'legendary', name: 'Legendary Sprites', icon: '🌟', blurb: 'Collect fifty Legendary-or-better puffles.' },
  { key: 'mythic', name: 'Mythical Sprites', icon: '🔮', blurb: 'Collect thirty Mythical-or-better puffles.' },
  { key: 'variant', name: 'Variant Completion', icon: '🪩', blurb: 'Own at least one of all twenty-three variants.' },
  { key: 'evolution', name: 'Evolution Completion', icon: '🧬', blurb: 'Raise all fifty-seven species to Legendary stage.' },
  { key: 'kingdom', name: 'Kingdom Completion', icon: '🏰', blurb: 'Meet a puffle from every kingdom and realm.' },
  { key: 'biome', name: 'Biome Completion', icon: '🗺️', blurb: 'Find a resident of all seven biomes.' },
  { key: 'family', name: 'Family Completion', icon: '🐾', blurb: 'Meet a puffle from all twenty-six families.' },
  { key: 'texture', name: 'Squishy Textures', icon: '🍡', blurb: 'Collect every one of the fourteen squishy surfaces.' },
];

const SP_REWARDS = [
  { need: 10, name: 'Rift Scout', icon: '🔭', blurb: 'A scout badge for your first ten finds.' },
  { need: 25, name: 'Variant Hunter', icon: '🧿', blurb: 'Twenty-five finds and a new title.' },
  { need: 50, name: 'Kingdom Cartographer', icon: '🗺️', blurb: 'Fifty finds; the map starts to look familiar.' },
  { need: 100, name: 'Freebuff Collector', icon: '🏅', blurb: 'One hundred finds. The collection is real now.' },
  { need: 250, name: 'Nexus Wanderer', icon: '🌀', blurb: 'Two hundred and fifty finds across the realms.' },
  { need: 500, name: 'Collection Champion', icon: '🏆', blurb: 'Five hundred finds. Very few keepers get here.' },
  { need: SP_SPECIES.length * SP_VARIANTS.length, name: 'Ultimate Freebuff', icon: '👑', blurb: 'Every Sprite Puffle, every variant, every story.' },
];

const SP_MASTERY_THRESHOLDS = [0, 20, 50, 90, 140, 200, 270, 350, 440, 550];
const SP_MASTERY_REWARDS = { 3: 'Ribbon', 6: 'Sigil', 10: 'Crown' };

function spHash(text) {
  let h = 2166136261;
  const s = String(text || '');
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/* Face and posture read the row id, so two rows of the same species still have
   different expressions. */
function spVariantOf(id) {
  const h = spHash(id);
  const pick = (list, shift) => list[(h >>> shift) % list.length];
  return {
    /* No random "sleepy": every catalogue row needs a big, awake face. Sleepy
       remains an expression, never a species' default. */
    eyes: pick(['round', 'sparkle', 'star', 'wide', 'anime', 'gem', 'heart'], 2),
    mouth: pick(['smile', 'cat', 'open', 'tongue', 'pout', 'wavy'], 7),
    posture: pick(['upright', 'tilt-left', 'tilt-right'], 11),
    spot: pick(['forehead', 'cheek', 'ear'], 14),
  };
}

const SP_RARITY_BY_KEY = SP_RARITIES.reduce((map, row) => { map[row.key] = row; return map; }, {});
const SP_VARIANT_BY_KEY = SP_VARIANTS.reduce((map, row) => { map[row.key] = row; return map; }, {});
const SP_KINGDOM_BY_KEY = SP_KINGDOMS.reduce((map, row) => { map[row.key] = row; return map; }, {});
const SP_SPECIES_BY_KEY = SP_SPECIES.reduce((map, row) => { map[row.key] = row; return map; }, {});
const SP_FAMILY_BY_KEY = SP_FAMILIES.reduce((map, row) => { map[row.key] = row; return map; }, {});
const SP_COLLECTION_BY_KEY = SP_COLLECTIONS.reduce((map, row) => { map[row.key] = row; return map; }, {});
const SP_TEXTURE_BY_KEY = SP_SQUISHY_TEXTURES.reduce((map, row) => { map[row.key] = row; return map; }, {});

/* Older species used a different rarity vocabulary. Keep their saved rows and
   story positions stable while presenting the requested twelve-tier ladder. */
const SP_RARITY_ALIAS = {
  mythic: 'mythical', ancient: 'epic', cosmic: 'ultimate', infinite: 'ultimate', nexus: 'transcendent',
};

const SP_CREATURES = [];
SP_SPECIES.forEach((species, speciesIndex) => {
  const family = SP_FAMILY_BY_KEY[species.family || SP_SPECIES_FAMILY[species.key] || 'classic'] || SP_FAMILIES[0];
  const texture = SP_TEXTURE_BY_KEY[species.texture || SP_SPECIES_TEXTURE[species.key] || 'silicone'] || SP_SQUISHY_TEXTURES[0];
  const collection = SP_COLLECTION_BY_KEY[species.collection || 'freebuff'] || SP_COLLECTIONS[0];
  const speciesRarity = SP_RARITY_ALIAS[species.rarity] || species.rarity;
  const baseRarity = SP_RARITIES.findIndex((row) => row.key === speciesRarity);
  SP_VARIANTS.forEach((variant, variantIndex) => {
    const id = `sp_${species.key}_${variant.key}`;
    const rarityIndex = Math.max(0, baseRarity, Number(variant.rarity) || 0);
    const rarity = SP_RARITIES[rarityIndex];
    const kingdom = SP_KINGDOM_BY_KEY[species.kingdom] || SP_KINGDOMS[0];
    const fullName = variant.key === 'normal' ? species.name : `${variant.name} ${species.name}`;
    SP_CREATURES.push({
      id, species: species.key, speciesName: species.name, speciesIcon: species.icon,
      variant: variant.key, variantName: variant.name, variantIcon: variant.icon,
      fullName, name: fullName,
      rarity: rarity.key, rarityName: rarity.name, rarityIndex, stars: rarity.stars,
      kingdom: kingdom.key, kingdomName: kingdom.name, kingdomIcon: kingdom.icon,
      realm: kingdom.group === 'realm', biome: kingdom.biome,
      family: family.key, familyName: family.name, familyIcon: family.icon,
      collection: collection.key, collectionName: collection.name, collectionIcon: collection.icon,
      squishy: family.key === 'squishy',
      texture: texture.key, textureName: texture.name, textureIcon: texture.icon,
      group: species.group, build: species.build, traits: species.traits,
      body: species.body, light: species.light, deep: species.deep, accent: species.accent, eye: species.eye,
      personality: species.personality, lore: species.lore, ability: { ...species.ability },
      personalities: species.personalities || null, skills: species.skills || null,
      likes: species.likes || null, dislikes: species.dislikes || null,
      foods: species.foods || null, toys: species.toys || null,
      affection: species.affection || null, rainbow: species.rainbow || null,
      voice: species.voice, face: spVariantOf(id), index: speciesIndex * SP_VARIANTS.length + variantIndex,
      discoverable: true,
    });
  });
});

const SP_BY_ID = SP_CREATURES.reduce((map, creature) => { map[creature.id] = creature; return map; }, {});

const SP_TRACK_TOTALS = {
  element: SP_SPECIES.filter((row) => row.group === 'core').length,
  season: SP_SPECIES.filter((row) => row.group === 'seasonal').length,
  chapter: SP_SPECIES.filter((row) => row.group === 'chapter').length,
  event: SP_SPECIES.filter((row) => row.group === 'seasonal').length,
  legendary: 50,
  mythic: 30,
  variant: SP_VARIANTS.length,
  evolution: SP_SPECIES.length,
  kingdom: SP_KINGDOMS.length,
  biome: SP_BIOMES.length,
  family: SP_FAMILIES.length,
  texture: SP_SQUISHY_TEXTURES.length,
};

const SP_COMBOS_READY = SP_COMBOS.map((combo) => ({ ...combo, targetId: `sp_${combo.target}` }));

window.SPRITE_PUFFLES = {
  rarities: SP_RARITIES,
  rarityByKey: SP_RARITY_BY_KEY,
  variants: SP_VARIANTS,
  variantByKey: SP_VARIANT_BY_KEY,
  stages: SP_STAGES,
  kingdoms: SP_KINGDOMS,
  kingdomByKey: SP_KINGDOM_BY_KEY,
  biomes: SP_BIOMES,
  families: SP_FAMILIES,
  familyByKey: SP_FAMILY_BY_KEY,
  collections: SP_COLLECTIONS,
  collectionByKey: SP_COLLECTION_BY_KEY,
  textures: SP_SQUISHY_TEXTURES,
  textureByKey: SP_TEXTURE_BY_KEY,
  customize: SP_CUSTOMIZE,
  combos: SP_COMBOS_READY,
  species: SP_SPECIES,
  speciesByKey: SP_SPECIES_BY_KEY,
  creatures: SP_CREATURES,
  byId: SP_BY_ID,
  tracks: SP_TRACKS,
  trackTotals: SP_TRACK_TOTALS,
  rewards: SP_REWARDS,
  mastery: SP_MASTERY_THRESHOLDS,
  masteryRewards: SP_MASTERY_REWARDS,
  hash: spHash,
  variantOf: spVariantOf,
  total: SP_CREATURES.length,
};
