/* One shared table for every ability the sprite species files name.
   `mods` uses the keys BREEDS already understands (bondMod, xpMod, joyMod,
   hungerMod, cleanMod, energyMod), so a species breed perks automatically in
   the existing care math. `aura` names the sprite-sheet effect it paints. */

const ABILITY_TABLE = {
  /* the ten species shipped before the lists existed */
  float: { name: 'Float', icon: '🪶', blurb: 'Hovers a thumb above the floor, so hunger fades slower.', aura: 'wingGlow', mods: { hungerMod: 0.94 } },
  sparkle: { name: 'Sparkle', icon: '✨', blurb: 'Leaves tiny sparks that keep the mood warm.', aura: 'sparkles', mods: { joyMod: 0.94 } },
  cute_blink: { name: 'Cute Blink', icon: '😊', blurb: 'Blinks slowly at you until your bond grows faster.', aura: 'sparkles', mods: { bondMod: 1.06 } },
  tiny_jump: { name: 'Tiny Jump', icon: '🐣', blurb: 'Hops in place, spending less energy than it looks.', aura: 'trailEffect', mods: { energyMod: 0.94 } },
  royal_glow: { name: 'Royal Glow', icon: '👑', blurb: 'Wears its light like a crown and learns faster for it.', aura: 'wingGlow', mods: { xpMod: 1.06 } },
  crown_spark: { name: 'Crown Spark', icon: '💫', blurb: 'A spark above the brow that makes every hello warmer.', aura: 'sparkles', mods: { bondMod: 1.08 } },
  dark_dash: { name: 'Dark Dash', icon: '🌑', blurb: 'Crosses the room in one shadow and gains XP doing it.', aura: 'shadowAura', mods: { xpMod: 1.08 } },
  shadow_blink: { name: 'Shadow Blink', icon: '🕶️', blurb: 'Vanishes for a blink and comes back calmer than it left.', aura: 'shadowAura', mods: { joyMod: 0.92 } },
  star_trail: { name: 'Star Trail', icon: '🌠', blurb: 'Drags a line of stars that brightens every lesson.', aura: 'trailEffect', mods: { xpMod: 1.07 } },
  supernova: { name: 'Supernova', icon: '💥', blurb: 'Flare-ups that turn ordinary care into real progress.', aura: 'sparkles', mods: { xpMod: 1.1 } },
  glitch_hop: { name: 'Glitch Hop', icon: '📺', blurb: 'Skips a frame between hops, so it spends less energy getting anywhere.', aura: 'lightningAura', mods: { energyMod: 0.92 } },
  patch_stitch: { name: 'Patch Stitch', icon: '🧵', blurb: 'Re-stitches its own seams and sheds dust while it works.', aura: 'sparkles', mods: { cleanMod: 0.9 } },
  crystal_shield: { name: 'Crystal Shield', icon: '🛡️', blurb: 'A clear shell that keeps dust and grime off.', aura: 'wingGlow', mods: { cleanMod: 0.9 } },
  gem_burst: { name: 'Gem Burst', icon: '💎', blurb: 'Sheds cut facets when it is happy to see you.', aura: 'sparkles', mods: { bondMod: 1.07 } },
  lightning_dash: { name: 'Lightning Dash', icon: '⚡', blurb: 'Runs on static and barely tires.', aura: 'lightningAura', mods: { energyMod: 0.9 } },
  thunder_wings: { name: 'Thunder Wings', icon: '🌩️', blurb: 'Wings that rumble softly and push it to learn faster.', aura: 'lightningAura', mods: { xpMod: 1.09 } },
  fire_trail: { name: 'Fire Trail', icon: '🔥', blurb: 'Warm footprints that keep it fed longer.', aura: 'fireAura', mods: { hungerMod: 0.9 } },
  phoenix_jump: { name: 'Phoenix Jump', icon: '🐦‍🔥', blurb: 'Leaps and re-forms brighter every time.', aura: 'fireAura', mods: { joyMod: 0.9 } },
  ice_wings: { name: 'Ice Wings', icon: '🧊', blurb: 'Cold wings that hold energy in longer.', aura: 'snowAura', mods: { energyMod: 0.92 } },
  snow_burst: { name: 'Snow Burst', icon: '❄️', blurb: 'A puff of clean snow that settles the dust.', aura: 'snowAura', mods: { cleanMod: 0.9 } },
  vine_heal: { name: 'Vine Heal', icon: '🌿', blurb: 'Green threads that mend a mood quickly.', aura: 'sparkles', mods: { bondMod: 1.09 } },
  leaf_storm: { name: 'Leaf Storm', icon: '🍃', blurb: 'A swirl of leaves that keeps it cheerful.', aura: 'sparkles', mods: { joyMod: 0.9 } },

  /* seasonal species */
  spooky_glow: { name: 'Spooky Glow', icon: '🎃', blurb: 'A lantern glow that never quite goes out.', aura: 'shadowAura', mods: { joyMod: 0.92 } },
  treat_rush: { name: 'Treat Rush', icon: '🍬', blurb: 'First to the snack bowl: 4 extra game coins and 2 extra on every pet.', aura: 'sparkles', mods: { bondMod: 1.08 }, effect: { gameCoins: 4, petCoins: 2 } },
  frost_gift: { name: 'Frost Gift', icon: '🎁', blurb: 'Wraps small presents in window frost.', aura: 'snowAura', mods: { bondMod: 1.1 } },
  jingle_dash: { name: 'Jingle Dash', icon: '🔔', blurb: 'Runs on bells and never seems to tire.', aura: 'snowAura', mods: { energyMod: 0.9 } },
  heart_aura: { name: 'Heart Aura', icon: '💗', blurb: 'Fills the room with pink haze: petting pays 3 extra coins and bonds 12% faster.', aura: 'sparkles', mods: { bondMod: 1.12 }, effect: { petCoins: 3, petBond: 1.12 } },
  cupid_shot: { name: 'Cupid Shot', icon: '🏹', blurb: 'A tiny arrow of affection that teaches fast.', aura: 'trailEffect', mods: { xpMod: 1.08 } },
  sunbeam: { name: 'Sunbeam', icon: '☀️', blurb: 'Burns energy slower and banks 8 extra coins in daytime games.', aura: 'sparkles', mods: { energyMod: 0.9 }, effect: { dayCoins: 8 } },
  wave_dash: { name: 'Wave Dash', icon: '🌊', blurb: 'Rides an invisible wave and works up less hunger.', aura: 'trailEffect', mods: { hungerMod: 0.92 } },
  blossom_burst: { name: 'Blossom Burst', icon: '🌸', blurb: 'Petals every time it is pleased.', aura: 'sparkles', mods: { joyMod: 0.9 } },
  petal_dance: { name: 'Petal Dance', icon: '🌷', blurb: 'Dances in a slow circle and stays close.', aura: 'trailEffect', mods: { bondMod: 1.07 } },

  /* variant species */
  neon_glow: { name: 'Neon Glow', icon: '🟣', blurb: 'Buzzing outline that lights up the lesson.', aura: 'wingGlow', mods: { xpMod: 1.08 } },
  light_beam: { name: 'Light Beam', icon: '🔆', blurb: 'Fires a clean line of light and keeps going.', aura: 'rainbowAura', mods: { energyMod: 0.9 } },
  data_spike: { name: 'Data Spike', icon: '📈', blurb: 'Runs numbers in its head and learns faster.', aura: 'lightningAura', mods: { xpMod: 1.1 } },
  cyber_cloak: { name: 'Cyber Cloak', icon: '🖥️', blurb: 'A mesh coat that sheds dust and rain.', aura: 'shadowAura', mods: { cleanMod: 0.88 } },
  gold_rush: { name: 'Gold Rush', icon: '🪙', blurb: 'Games pay 10 extra coins, and 3 more while the sun is up.', aura: 'sparkles', mods: { xpMod: 1.12 }, effect: { gameCoins: 10, dayCoins: 3 } },
  gilded_aura: { name: 'Gilded Aura', icon: '🏆', blurb: 'A warm gold halo that makes visits feel valuable.', aura: 'wingGlow', mods: { bondMod: 1.1 } },
  prism_cut: { name: 'Prism Cut', icon: '🔷', blurb: 'Splits light into colour and turns it into 14 extra coins per game.', aura: 'rainbowAura', mods: { xpMod: 1.14 }, effect: { gameCoins: 14 } },
  hard_shine: { name: 'Hard Shine', icon: '✨', blurb: 'Nothing sticks to a surface that polished.', aura: 'wingGlow', mods: { cleanMod: 0.86 } },
  rainbow_beam: { name: 'Rainbow Beam', icon: '🌈', blurb: 'Bends a rainbow wherever it walks.', aura: 'rainbowAura', mods: { joyMod: 0.86 } },
  color_burst: { name: 'Colour Burst', icon: '🎨', blurb: 'A splash of new colour on every good day.', aura: 'rainbowAura', mods: { xpMod: 1.12 } },

  /* creature species */
  crystal_shard: { name: 'Crystal Shard', icon: '🔮', blurb: 'Keeps a splinter of home in its pocket and remembers you by it.', aura: 'wingGlow', mods: { bondMod: 1.05 } },
  glint_step: { name: 'Glint Step', icon: '🫧', blurb: 'Each step leaves a fleck of light.', aura: 'sparkles', mods: { energyMod: 0.94 } },
  ember_breath: { name: 'Ember Breath', icon: '🐲', blurb: 'Warm breath that keeps its belly full longer.', aura: 'fireAura', mods: { hungerMod: 0.88 } },
  wing_flap: { name: 'Wing Flap', icon: '🪽', blurb: 'Flaps once and coasts on the lift.', aura: 'wingGlow', mods: { energyMod: 0.88 } },
  cloud_hop: { name: 'Cloud Hop', icon: '☁️', blurb: 'Hops between cushions of its own weather.', aura: 'trailEffect', mods: { joyMod: 0.92 } },
  fluff_puff: { name: 'Fluff Puff', icon: '🫧', blurb: 'A puff of down that softens every landing.', aura: 'sparkles', mods: { bondMod: 1.06 } },
  star_pounce: { name: 'Star Pounce', icon: '⭐', blurb: 'Pounces at the first glint: 6 extra coins per game, 2 more at night.', aura: 'trailEffect', mods: { xpMod: 1.08 }, effect: { gameCoins: 6, nightCoins: 2 } },
  tail_glow: { name: 'Tail Glow', icon: '🦊', blurb: 'A tail tip that lights the way home.', aura: 'sparkles', mods: { bondMod: 1.07 } },
  spooky_wail: { name: 'Spooky Wail', icon: '👻', blurb: 'A long soft note that settles the room.', aura: 'shadowAura', mods: { joyMod: 0.9 } },
  phase_step: { name: 'Phase Step', icon: '💨', blurb: 'Steps through walls and saves its energy.', aura: 'shadowAura', mods: { energyMod: 0.9 } },
  void_purr: { name: 'Void Purr', icon: '🌌', blurb: 'A purr from far away: night games pay 5 more and petting bonds 10% faster.', aura: 'shadowAura', mods: { bondMod: 1.12 }, effect: { nightCoins: 5, petBond: 1.1 } },
  comet_nap: { name: 'Comet Nap', icon: '☄️', blurb: 'Sleeps in an orbit and wakes up rested.', aura: 'trailEffect', mods: { energyMod: 0.86 } },
  moon_glide: { name: 'Moon Glide', icon: '🌙', blurb: 'Glides on moonlight and earns 8 extra coins in night games.', aura: 'wingGlow', mods: { energyMod: 0.88 }, effect: { nightCoins: 8 } },
  night_eye: { name: 'Night Eye', icon: '🦉', blurb: 'Sees in the dark and remembers every detail.', aura: 'shadowAura', mods: { xpMod: 1.08 } },
  static_peck: { name: 'Static Peck', icon: '🐤', blurb: 'A tiny zap that sharpens its attention.', aura: 'lightningAura', mods: { xpMod: 1.06 } },
  thunder_cheep: { name: 'Thunder Cheep', icon: '⛈️', blurb: 'A cheep loud enough to scare off rain.', aura: 'lightningAura', mods: { hungerMod: 0.92 } },

  /* Lumi outfit abilities: one per kit family, so every breed in a family can
     carry a different perk without inventing anything impossible to test. */
  dew_step: { name: 'Dew Step', icon: '💧', blurb: 'Leaves cool footprints that keep it fresh.', aura: 'snowAura', mods: { cleanMod: 0.93 } },
  moss_patch: { name: 'Moss Patch', icon: '🌱', blurb: 'Grows a soft green patch to rest on.', aura: 'sparkles', mods: { energyMod: 0.93 } },
  amber_spark: { name: 'Amber Spark', icon: '🟠', blurb: 'A warm spark that keeps the mood steady.', aura: 'fireAura', mods: { joyMod: 0.93 } },
  hush_wing: { name: 'Hush Wing', icon: '🪶', blurb: 'Moves without a sound and never startles.', aura: 'wingGlow', mods: { bondMod: 1.05 } },
  tide_turn: { name: 'Tide Turn', icon: '🌊', blurb: 'Turns with the tide and works up less hunger.', aura: 'trailEffect', mods: { hungerMod: 0.93 } },
  pearl_gleam: { name: 'Pearl Gleam', icon: '🫧', blurb: 'A pearl shine that pays 3 extra coins per game.', aura: 'wingGlow', mods: { xpMod: 1.05 }, effect: { gameCoins: 3 } },
  dusk_veil: { name: 'Dusk Veil', icon: '🌆', blurb: 'A soft veil that soothes after a long day.', aura: 'shadowAura', mods: { joyMod: 0.91 } },
  lark_song: { name: 'Lark Song', icon: '🎵', blurb: 'Sings the room into a better mood.', aura: 'trailEffect', mods: { joyMod: 0.9 } },
  pebble_roll: { name: 'Pebble Roll', icon: '🪨', blurb: 'Trundles along and barely tires.', aura: 'trailEffect', mods: { energyMod: 0.92 } },
  willow_sway: { name: 'Willow Sway', icon: '🌿', blurb: 'Sways gently and keeps its coat tidy.', aura: 'sparkles', mods: { cleanMod: 0.92 } },
  moonbeam: { name: 'Moonbeam', icon: '🌙', blurb: 'A narrow beam that pays 5 extra coins at night.', aura: 'wingGlow', mods: { xpMod: 1.06 }, effect: { nightCoins: 5 } },
  sun_spot: { name: 'Sun Spot', icon: '☀️', blurb: 'Finds the warmest patch and naps better there.', aura: 'sparkles', mods: { energyMod: 0.91 } },
  frost_petal: { name: 'Frost Petal', icon: '❄️', blurb: 'A cold petal that keeps dust from settling.', aura: 'snowAura', mods: { cleanMod: 0.91 } },
  ember_dance: { name: 'Ember Dance', icon: '🔥', blurb: 'Dances in place and stays cheerful.', aura: 'fireAura', mods: { joyMod: 0.89 } },
  prism_shine: { name: 'Prism Shine', icon: '🔷', blurb: 'Splits light and turns it into 4 game coins.', aura: 'rainbowAura', mods: { xpMod: 1.05 }, effect: { gameCoins: 4 } },
  reed_wave: { name: 'Reed Wave', icon: '🌾', blurb: 'Bends with the wind and keeps steady.', aura: 'trailEffect', mods: { hungerMod: 0.9 } },
  thistle_tuft: { name: 'Thistle Tuft', icon: '🌵', blurb: 'A prickly tuft nobody can ignore.', aura: 'lightningAura', mods: { bondMod: 1.04 } },
  honey_drop: { name: 'Honey Drop', icon: '🍯', blurb: 'Naps check-ins pay 4 extra coins.', aura: 'sparkles', mods: { bondMod: 1.05 }, effect: { checkinCoins: 4 } },
  cinder_puff: { name: 'Cinder Puff', icon: '💨', blurb: 'A puff of warm ash that softens every landing.', aura: 'fireAura', mods: { energyMod: 0.9 } },
  star_leap: { name: 'Star Leap', icon: '🌟', blurb: 'Leaps once and learns from the view.', aura: 'trailEffect', mods: { xpMod: 1.07 } },
  mist_step: { name: 'Mist Step', icon: '🌫️', blurb: 'Steps out of a little fog and back in.', aura: 'shadowAura', mods: { energyMod: 0.91 } },
  bloom_burst: { name: 'Bloom Burst', icon: '🌺', blurb: 'Flowers open wherever it sits.', aura: 'sparkles', mods: { joyMod: 0.91 } },
  spark_kick: { name: 'Spark Kick', icon: '⚡', blurb: 'A static kick that sharpens the mind.', aura: 'lightningAura', mods: { xpMod: 1.04 } },
  glitter_hop: { name: 'Glitter Hop', icon: '✨', blurb: 'Hops in a trail of glitter, bonding faster.', aura: 'sparkles', mods: { bondMod: 1.06 } },
  cloud_drift: { name: 'Cloud Drift', icon: '☁️', blurb: 'Drifts a thumb above the ground.', aura: 'trailEffect', mods: { hungerMod: 0.91 } },
  twig_snaps: { name: 'Twig Snap', icon: '🪵', blurb: 'Alert ears that hear you coming.', aura: 'wingGlow', mods: { bondMod: 1.04 } },
  night_lantern: { name: 'Night Lantern', icon: '🏮', blurb: 'Lights the room and pays 4 extra night coins.', aura: 'shadowAura', mods: { joyMod: 0.92 }, effect: { nightCoins: 4 } },
  day_glow: { name: 'Day Glow', icon: '🔆', blurb: 'Brightens the morning: 4 extra day coins.', aura: 'rainbowAura', mods: { xpMod: 1.04 }, effect: { dayCoins: 4 } },
  petal_rain: { name: 'Petal Rain', icon: '🌸', blurb: 'Petals fall and the coat stays clean.', aura: 'sparkles', mods: { cleanMod: 0.89 } },
  tide_belly: { name: 'Tide Belly', icon: '🐚', blurb: 'A shell belly that holds food longer.', aura: 'wingGlow', mods: { hungerMod: 0.89 } },
  wind_fluff: { name: 'Wind Fluff', icon: '🌬️', blurb: 'Fluff that cushions every nap.', aura: 'trailEffect', mods: { energyMod: 0.89 } },
  warm_paw: { name: 'Warm Paw', icon: '🐾', blurb: 'Warm paws that bond 7% faster.', aura: 'fireAura', mods: { bondMod: 1.07 } },

  /* The honey, smoked honey and marshmallow order: a helper set that pays the
     keeper, and a shadow set with its own shadowAura that nothing else carries. */
  honey_drizzle: { name: 'Honey Drizzle', icon: '🍯', blurb: 'Check-ins pay 5 extra coins and joy fades 12% slower.', aura: 'sparkles', mods: { joyMod: 0.88 }, effect: { checkinCoins: 5 } },
  helper_hive: { name: 'Hive Ledger', icon: '📒', blurb: 'Completed tasks pay 6 extra coins and gifts arrive 18% sooner.', aura: 'sparkles', effect: { taskCoins: 6, giftSpeed: 1.18 } },
  helper_mallow: { name: 'Mallow Hand', icon: '🧺', blurb: 'Every pet pays 3 coins and builds 15% more bond.', aura: 'sparkles', effect: { petCoins: 3, petBond: 1.15 } },
  helper_pantry: { name: 'Wax Pantry', icon: '🫙', blurb: 'Food holds longer and completed tasks pay 4 extra coins.', aura: 'fireAura', mods: { hungerMod: 0.9 }, effect: { taskCoins: 4 } },
  smoke_veil: { name: 'Smoke Veil', icon: '🌫️', blurb: 'Smoked-honey haze: night games pay 5 coins and dust settles slower.', aura: 'shadowAura', mods: { cleanMod: 0.88 }, effect: { nightCoins: 5 } },
  shadow_melt: { name: 'Shadow Melt', icon: '🫠', blurb: 'Melts into the dark: night games pay 4 and energy fades 15% slower.', aura: 'shadowAura', mods: { energyMod: 0.85 }, effect: { nightCoins: 4 } },
  umbra_drizzle: { name: 'Umbra Drizzle', icon: '🌑', blurb: 'A dark drizzle that keeps worry away and pays 3 coins per pet.', aura: 'shadowAura', mods: { joyMod: 0.88 }, effect: { petCoins: 3 } },
  shade_nap: { name: 'Shade Nap', icon: '💤', blurb: 'Sleeps where the light does not reach: hunger and joy fade 10% slower.', aura: 'shadowAura', mods: { hungerMod: 0.9, joyMod: 0.9 } },
  dusk_drizzle: { name: 'Dusk Drizzle', icon: '🌆', blurb: 'Gifts arrive 20% sooner and night games pay 3 coins.', aura: 'shadowAura', effect: { giftSpeed: 1.2, nightCoins: 3 } },
  honey_shade: { name: 'Honey Shade', icon: '🍯', blurb: 'Dark honey: night games pay 6 coins and XP gains 10%.', aura: 'shadowAura', mods: { xpMod: 1.1 }, effect: { nightCoins: 6 } },
  ember_shade: { name: 'Ember Shade', icon: '🔥', blurb: 'A shadow that still smoulders: completed tasks pay 5 coins.', aura: 'shadowAura', effect: { taskCoins: 5 } },
  mallow_shade: { name: 'Mallow Shade', icon: '🫧', blurb: 'A soft shadow that bonds 12% faster and pays 2 coins per game.', aura: 'shadowAura', mods: { bondMod: 1.12 }, effect: { gameCoins: 2 } },
  night_syrup: { name: 'Night Syrup', icon: '🖤', blurb: 'Thick dark syrup: XP gains 12% and joy fades 10% slower.', aura: 'shadowAura', mods: { xpMod: 1.12, joyMod: 0.9 } },
  smoke_puff: { name: 'Smoke Puff', icon: '💨', blurb: 'A puff of smoke keeps the coat clean and tasks paying 3 coins.', aura: 'shadowAura', mods: { cleanMod: 0.9 }, effect: { taskCoins: 3 } },
  /* Ruffles: forty-one family signatures, one per family, reserved for their
     own breed rows. `clan` keeps them out of the breed hash plans so shipping a
     kingdom cannot re-roll an existing species' perks. */
  ruffle_tiny_heal: { clan: true, name: 'Tiny Heal', icon: '🩹', blurb: 'Mends a scrape with a petal and a hum: bond builds 6% faster.', aura: 'sparkles', mods: { bondMod: 1.06 } },
  ruffle_pebble_hop: { clan: true, name: 'Speed Hop', icon: '🐇', blurb: 'Crosses a scree slope in three bounds and spends less energy.', aura: 'trailEffect', mods: { energyMod: 0.93 } },
  ruffle_dew_step: { clan: true, name: 'Dew Step', icon: '💧', blurb: 'Walks on dew without breaking it, so the coat stays clean.', aura: 'sparkles', mods: { cleanMod: 0.92 } },
  ruffle_sun_warmth: { clan: true, name: 'Sun Warmth', icon: '☀️', blurb: 'Banks daylight: joy fades 7% slower.', aura: 'rainbowAura', mods: { joyMod: 0.93 } },
  ruffle_seed_toss: { clan: true, name: 'Seed Toss', icon: '🌱', blurb: 'Plants a seed where it lands, and snacks while it works.', aura: 'sparkles', mods: { hungerMod: 0.93 } },
  ruffle_friendly_aura: { clan: true, name: 'Friendly Aura', icon: '💛', blurb: 'Nobody feels alone within a hop: bond 8% faster.', aura: 'sparkles', mods: { bondMod: 1.08 } },
  ruffle_crystal_ward: { clan: true, name: 'Crystal Ward', icon: '🛡️', blurb: 'Facets a blow into harmless light and keeps grime off.', aura: 'wingGlow', mods: { cleanMod: 0.9 } },
  ruffle_lightning_sprint: { clan: true, name: 'Lightning Sprint', icon: '⚡', blurb: 'Outruns its own echo on almost no energy.', aura: 'lightningAura', mods: { energyMod: 0.88 } },
  ruffle_flame_puff: { clan: true, name: 'Flame Puff', icon: '🔥', blurb: 'A warm breath that keeps the belly full longer.', aura: 'fireAura', mods: { hungerMod: 0.9 } },
  ruffle_ice_wall: { clan: true, name: 'Ice Wall', icon: '🧱', blurb: 'Raises clear ice that nothing dirty gets past.', aura: 'snowAura', mods: { cleanMod: 0.88 } },
  ruffle_wave_crash: { clan: true, name: 'Wave Crash', icon: '🌊', blurb: 'Rides a wave into a tackle: 4 extra game coins.', aura: 'trailEffect', mods: { energyMod: 0.9 }, effect: { gameCoins: 4 } },
  ruffle_thorn_trap: { clan: true, name: 'Thorn Trap', icon: '🌵', blurb: 'Grows a thorn ring and feels very pleased about it.', aura: 'sparkles', mods: { joyMod: 0.9 } },
  ruffle_teleport_hop: { clan: true, name: 'Teleport Hop', icon: '✨', blurb: 'Skips the space between heartbeats: night games pay 4.', aura: 'trailEffect', mods: { energyMod: 0.87 }, effect: { nightCoins: 4 } },
  ruffle_lunar_blessing: { clan: true, name: 'Lunar Blessing', icon: '🌙', blurb: 'A moonlit ward: joy fades slower and night pays 5.', aura: 'wingGlow', mods: { joyMod: 0.88 }, effect: { nightCoins: 5 } },
  ruffle_star_barrage: { clan: true, name: 'Star Barrage', icon: '🌠', blurb: 'A fistful of small stars that makes every lesson stick.', aura: 'trailEffect', mods: { xpMod: 1.1 } },
  ruffle_dream_shield: { clan: true, name: 'Dream Shield', icon: '💤', blurb: 'Wraps a sleeper in a soft wall and rests properly.', aura: 'wingGlow', mods: { energyMod: 0.88 } },
  ruffle_invisibility: { clan: true, name: 'Invisibility', icon: '👻', blurb: 'Steps out of sight: calm, and 5 coins at night.', aura: 'shadowAura', mods: { joyMod: 0.9 }, effect: { nightCoins: 5 } },
  ruffle_aurora_beam: { clan: true, name: 'Aurora Beam', icon: '🌈', blurb: 'A ribbon of light that follows its gaze and teaches fast.', aura: 'rainbowAura', mods: { xpMod: 1.1 } },
  ruffle_portal_creation: { clan: true, name: 'Portal Creation', icon: '🌀', blurb: 'Opens a door that was not there: 6 game coins.', aura: 'shadowAura', mods: { energyMod: 0.84 }, effect: { gameCoins: 6 } },
  ruffle_weather_control: { clan: true, name: 'Weather Control', icon: '⛈️', blurb: 'Borrows a storm for a minute and learns from it.', aura: 'lightningAura', mods: { xpMod: 1.12 } },
  ruffle_void_pulse: { clan: true, name: 'Void Pulse', icon: '🌌', blurb: 'A quiet pulse that clears a room and pays 6 at night.', aura: 'shadowAura', mods: { joyMod: 0.88 }, effect: { nightCoins: 6 } },
  ruffle_ancient_magic: { clan: true, name: 'Ancient Magic', icon: '📜', blurb: 'Reads a rune older than the Hollow: XP 12%, tasks +4.', aura: 'wingGlow', mods: { xpMod: 1.12 }, effect: { taskCoins: 4 } },
  ruffle_spirit_summon: { clan: true, name: 'Spirit Summon', icon: '🍃', blurb: 'A leaf-spirit keeps it company, so bond grows 12% faster.', aura: 'sparkles', mods: { bondMod: 1.12 } },
  ruffle_freeze_time: { clan: true, name: 'Freeze Time', icon: '⏳', blurb: 'Holds a heartbeat still and saves the effort for later.', aura: 'snowAura', mods: { energyMod: 0.86 } },
  ruffle_supernova_burst: { clan: true, name: 'Supernova Burst', icon: '💥', blurb: 'A small, careful star goes off: XP 14% and 8 game coins.', aura: 'rainbowAura', mods: { xpMod: 1.14 }, effect: { gameCoins: 8 } },
  ruffle_earthquake_roar: { clan: true, name: 'Earthquake Roar', icon: '🏔️', blurb: 'A shout the mountain repeats: tasks pay 6.', aura: 'trailEffect', mods: { hungerMod: 0.88 }, effect: { taskCoins: 6 } },
  ruffle_tsunami_call: { clan: true, name: 'Tsunami Call', icon: '🌊', blurb: 'Asks the sea for one wave: spotless coat, 7 night coins.', aura: 'wingGlow', mods: { cleanMod: 0.84 }, effect: { nightCoins: 7 } },
  ruffle_meteor_shower: { clan: true, name: 'Meteor Shower', icon: '☄️', blurb: 'Calls down warm stones: XP 12% and 9 game coins.', aura: 'fireAura', mods: { xpMod: 1.12 }, effect: { gameCoins: 9 } },
  ruffle_solar_eclipse: { clan: true, name: 'Solar Eclipse', icon: '🌗', blurb: 'Turns the day down for a moment: day games pay 10.', aura: 'rainbowAura', mods: { joyMod: 0.82, xpMod: 1.14 }, effect: { dayCoins: 10 } },
  ruffle_moonfall: { clan: true, name: 'Moonfall', icon: '🌙', blurb: 'Brings a little moon down: restful, and 9 night coins.', aura: 'wingGlow', mods: { energyMod: 0.82, bondMod: 1.12 }, effect: { nightCoins: 9 } },
  ruffle_gravity_shift: { clan: true, name: 'Gravity Shift', icon: '🪐', blurb: 'Decides which way is down: XP 14% and 10 game coins.', aura: 'shadowAura', mods: { xpMod: 1.14 }, effect: { gameCoins: 10 } },
  ruffle_create_species: { clan: true, name: 'Create New Species', icon: '🧬', blurb: 'Draws a creature and lets it stay: XP 16%, bond 14%, 12 coins.', aura: 'rainbowAura', mods: { xpMod: 1.16, bondMod: 1.14 }, effect: { gameCoins: 12 } },
  ruffle_shadow_realm: { clan: true, name: 'Shadow Realm Travel', icon: '🚪', blurb: 'Walks the realm behind the walls: 12 night coins.', aura: 'shadowAura', mods: { energyMod: 0.8 }, effect: { nightCoins: 12 } },
  ruffle_instant_forest: { clan: true, name: 'Instant Forest Growth', icon: '🌳', blurb: 'A forest in a blink: fed, cheerful, and tasks pay 8.', aura: 'sparkles', mods: { hungerMod: 0.84, joyMod: 0.86 }, effect: { taskCoins: 8 } },
  ruffle_data_corruption: { clan: true, name: 'Data Corruption', icon: '🟥', blurb: 'Makes a rule stutter: XP 10% and 5 game coins.', aura: 'lightningAura', mods: { xpMod: 1.1 }, effect: { gameCoins: 5 } },
  ruffle_dimensional_tear: { clan: true, name: 'Dimensional Tear', icon: '🕳️', blurb: 'Opens a seam that should not open: 7 night coins.', aura: 'shadowAura', mods: { energyMod: 0.87 }, effect: { nightCoins: 7 } },
  ruffle_spirit_possession: { clan: true, name: 'Spirit Possession', icon: '👻', blurb: 'Borrows a body for a polite minute: 4 coins per pet.', aura: 'shadowAura', mods: { joyMod: 0.88 }, effect: { petCoins: 4 } },
  ruffle_craft_boost: { clan: true, name: 'Craft Boost', icon: '🛠️', blurb: 'Makes the next thing better: 5 game coins and tasks +4.', aura: 'sparkles', effect: { gameCoins: 5, taskCoins: 4 } },
  ruffle_hidden_treasure: { clan: true, name: 'Hidden Treasure', icon: '💰', blurb: 'Knows when a wall is hiding something: 7 game coins.', aura: 'trailEffect', effect: { gameCoins: 7 } },
  ruffle_shield_dome: { clan: true, name: 'Shield Dome', icon: '🛡️', blurb: 'A dome over everyone behind it, and nothing gets through.', aura: 'wingGlow', mods: { cleanMod: 0.88 } },
  ruffle_faster_learning: { clan: true, name: 'Faster Learning', icon: '📚', blurb: 'Reads a page in the time it takes to turn it.', aura: 'sparkles', mods: { xpMod: 1.12 } },

  /* Sprite Muffles: nine clan signatures and the first rung of each clan's
     skill ladder. Every one uses a care key or a coin effect the game already
     reads, so a Muffle perks exactly like any other species. */
  star_dash: { clan: true, name: 'Star Dash', icon: '🌠', blurb: 'Dashes along a constellation line: energy fades 12% slower and night games pay 4 coins.', aura: 'trailEffect', mods: { energyMod: 0.88 }, effect: { nightCoins: 4 } },
  flame_burst: { clan: true, name: 'Flame Burst', icon: '🔥', blurb: 'A burst of clan-fire: completed tasks pay 5 coins and hunger fades 10% slower.', aura: 'fireAura', mods: { hungerMod: 0.9 }, effect: { taskCoins: 5 } },
  healing_bloom: { clan: true, name: 'Healing Bloom', icon: '🌸', blurb: 'A petal bloom that mends a mood: bond builds 14% faster.', aura: 'sparkles', mods: { bondMod: 1.14 } },
  prism_shield: { clan: true, name: 'Prism Shield', icon: '💎', blurb: 'A faceted shell keeps grime off and turns light into 4 game coins.', aura: 'wingGlow', mods: { cleanMod: 0.88 }, effect: { gameCoins: 4 } },
  shadow_slip: { clan: true, name: 'Shadow Slip', icon: '🌑', blurb: 'Slips through a shadow and comes back calm: joy fades 12% slower.', aura: 'shadowAura', mods: { joyMod: 0.88 }, effect: { nightCoins: 5 } },
  splash_bounce: { clan: true, name: 'Splash Bounce', icon: '💧', blurb: 'Bounces off springwater: energy fades 12% slower and pets pay 3 coins.', aura: 'trailEffect', mods: { energyMod: 0.88 }, effect: { petCoins: 3 } },
  bolt_rush: { clan: true, name: 'Bolt Rush', icon: '⚡', blurb: 'Runs the front edge of the storm: 6 game coins and XP gains 8%.', aura: 'lightningAura', mods: { xpMod: 1.08 }, effect: { gameCoins: 6 } },
  aurora_blessing: { clan: true, name: 'Aurora Blessing', icon: '🌈', blurb: 'A ribbon of vale-light: joy fades 12% slower and night games pay 5.', aura: 'rainbowAura', mods: { joyMod: 0.88 }, effect: { nightCoins: 5 } },
  constellation_map: { clan: true, name: 'Constellation Map', icon: '🗺️', blurb: 'Reads the sky for the way home: XP gains 8%.', aura: 'trailEffect', mods: { xpMod: 1.08 } },
  ember_lantern: { clan: true, name: 'Ember Lantern', icon: '🏮', blurb: 'Carries a coal light: night games pay 5 coins.', aura: 'fireAura', effect: { nightCoins: 5 } },
  petal_ward: { clan: true, name: 'Petal Ward', icon: '🌷', blurb: 'Petals soften every landing, so joy fades 8% slower.', aura: 'sparkles', mods: { joyMod: 0.92 } },
  gem_ledger: { clan: true, name: 'Gem Ledger', icon: '📒', blurb: 'Keeps the hoard’s books: every game pays 4 extra coins.', aura: 'wingGlow', effect: { gameCoins: 4 } },
  wisp_whisper: { clan: true, name: 'Wisp Whisper', icon: '🫧', blurb: 'The orbiting wisps carry worries away: joy fades 10% slower.', aura: 'shadowAura', mods: { joyMod: 0.9 } },
  spring_tide: { clan: true, name: 'Spring Tide', icon: '🌊', blurb: 'Rides the spring current: hunger fades 8% slower.', aura: 'trailEffect', mods: { hungerMod: 0.92 } },
  storm_chase: { clan: true, name: 'Storm Chase', icon: '🌪️', blurb: 'Chases the storm front and learns from it: XP gains 9%.', aura: 'lightningAura', mods: { xpMod: 1.09 } },
  prism_veil: { clan: true, name: 'Prism Veil', icon: '🌈', blurb: 'A veil of shifting colour: check-ins pay 4 coins and the mood lifts.', aura: 'rainbowAura', mods: { joyMod: 0.92 }, effect: { checkinCoins: 4 } },
  /* One Kingdom: the Lanternmere puffle house, muffle clan and ruffle kingdom
     keep one hearth, so each of the three new close families carries a lantern
     signature of its own rather than borrowing a clan's. */
  lantern_gleam: { clan: true, name: 'Lantern Gleam', icon: '🏮', blurb: 'Holds the hearth light steady: night games pay 5 coins and joy fades 10% slower.', aura: 'fireAura', effect: { nightCoins: 5, joyMod: 0.9 } },
  hearthlight: { clan: true, name: 'Hearthlight', icon: '🔥', blurb: 'Banks the hearth for the whole clan: hunger fades 10% slower and tasks pay 4 coins.', aura: 'sparkles', effect: { hungerMod: 0.9, taskCoins: 4 } },
  lantern_court: { clan: true, name: 'Lantern Court', icon: '🕯️', blurb: 'Opens the court doors at dusk: XP gains 9% and every game pays 3 coins.', aura: 'wingGlow', effect: { xpMod: 1.09, gameCoins: 3 } },
};


const ABILITY_KEYS = Object.keys(ABILITY_TABLE);
const SPRITE_EFFECT_KEYS = ['sparkles', 'wingGlow', 'trailEffect', 'shadowAura', 'lightningAura', 'snowAura', 'fireAura', 'rainbowAura'];

function abilityInfo(name) {
  return ABILITY_TABLE[name] || null;
}

function abilityAura(name) {
  const info = ABILITY_TABLE[name];
  return info && info.aura ? info.aura : null;
}

function abilityLabel(name) {
  const info = ABILITY_TABLE[name];
  return info ? `${info.icon} ${info.name}` : String(name || '');
}

function abilitySummary(names) {
  return (Array.isArray(names) ? names : [])
    .map((name) => abilityLabel(name))
    .filter(Boolean)
    .join(' · ');
}

/* Unknown ability names are a data bug, so report them instead of guessing. */
function abilityUnknown(names) {
  return (Array.isArray(names) ? names : []).filter((name) => !ABILITY_TABLE[name]);
}
