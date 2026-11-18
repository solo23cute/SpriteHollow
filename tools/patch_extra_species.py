import io
import json
import re


def read(p):
    return io.open(p, encoding='utf-8', newline='').read()


def write(p, text):
    io.open(p, 'w', encoding='utf-8', newline='').write(text)


def js(value):
    return json.dumps(value, ensure_ascii=False, indent=2)


# ---------------------------------------------------------------- new species
# Every entry carries the fields the wave registrations already read, so the
# additions behave exactly like the shipped creatures (gene, Titan, price, home).
EXTRA = {
    'src/data-events.js': {
        'const': 'EXTRA_EVENT_SPECIES',
        'label': 'Admin and special-event',
        'footer': """
Object.entries(EXTRA_EVENT_SPECIES).forEach(([key, meta]) => {
  ELEMENTS[key] = {
    name: meta.name, primary: meta.primary, light: meta.light, deep: meta.deep,
    accent: meta.accent, trait: meta.trait, blurb: meta.blurb, greeting: meta.greeting,
    likes: meta.likes, eventOnly: true, admin: !!meta.admin,
  };
  GENE_POWERS[key] = meta.gene;
  TITAN_NAMES[key] = meta.titan;
  NAME_START[key] = [meta.name.split(' ')[0], 'Event', 'Weekend', 'Admin', 'Patch', 'Root'];
  TYPE_EGG_BASE_PRICE[key] = meta.price;
  TYPE_EGG_PRICE[key] = discountedEggPrice(meta.price);
  meta.homes.forEach((scene) => {
    if (SCENES[scene] && !SCENES[scene].species.includes(key)) SCENES[scene].species.push(key);
  });
  (meta.admin ? ADMIN_KEYS : EVENT_KEYS).push(key);
  ELEMENT_KEYS.push(key);
  if (typeof TYPE_EGG_SPECIES !== 'undefined' && !TYPE_EGG_SPECIES.includes(key)) TYPE_EGG_SPECIES.push(key);
  if (typeof WILD_SPECIES !== 'undefined' && !WILD_SPECIES.includes(key)) WILD_SPECIES.push(key);
});
""",
        'entries': {
            'adminaegis': {
                'name': 'Admin Aegis', 'primary': '#7fd8ff', 'light': '#e6f8ff', 'deep': '#123a4a', 'accent': '#ffd166',
                'trait': 'Shielding — stands between the save file and anything unhandled.', 'likes': 'Star Cookie',
                'blurb': 'A floating shield-sprite that guards the console and quietly rolls back a bad afternoon.',
                'greeting': 'Nothing got through. Nothing ever gets through.', 'admin': True, 'price': 420,
                'homes': ['cybergrid', 'starlit'], 'titan': 'Aegis Console',
                'gene': {'name': 'Firewall', 'icon': '🛡️', 'desc': 'Needs fade 20% slower and gifts arrive 15% sooner.', 'effect': {'needSlow': 0.8, 'giftSpeed': 1.15}},
            },
            'commitcrow': {
                'name': 'Commit Crow', 'primary': '#5a6a8a', 'light': '#dbe4f5', 'deep': '#1d2436', 'accent': '#8fe07a',
                'trait': 'Versioned — narrates every change in one short, tidy line.', 'likes': 'Warm Tea',
                'blurb': 'A tidy black bird that keeps the whole Hollow in version control and refuses to commit on a Friday.',
                'greeting': 'One logical change. One clear message. That is the whole rule.', 'admin': True, 'price': 385,
                'homes': ['cybergrid', 'night'], 'titan': 'Merge Sovereign',
                'gene': {'name': 'Clean History', 'icon': '🌿', 'desc': 'Tasks pay +5 coins and +10% XP.', 'effect': {'taskCoins': 5, 'xp': 1.1}},
            },
            'scriptsquirrel': {
                'name': 'Script Squirrel', 'primary': '#e0a45a', 'light': '#fff0d6', 'deep': '#5a3a12', 'accent': '#7fd8ff',
                'trait': 'Automating — has already done tomorrow’s chores, twice.', 'likes': 'Trail Mix',
                'blurb': 'A bushy-tailed squirrel that hoards cron jobs instead of acorns and wakes up before the sun does.',
                'greeting': 'It runs at 4am. You do not need to be there. That is the beauty of it.', 'admin': True, 'price': 375,
                'homes': ['mycelium', 'cybergrid'], 'titan': 'Daemon Squirrel',
                'gene': {'name': 'Cron Fluff', 'icon': '⚙️', 'desc': 'Gifts arrive 25% sooner and checks pay +3 coins.', 'effect': {'giftSpeed': 1.25, 'checkinCoins': 3}},
            },
            'uptimeowl': {
                'name': 'Uptime Owl', 'primary': '#b8c6d9', 'light': '#f2f8ff', 'deep': '#33404f', 'accent': '#5ee0a0',
                'trait': 'Unblinking — has not missed a night in nine hundred days.', 'likes': 'Moon Berry',
                'blurb': 'A night-shift owl with a status page for eyes who only relaxes when everything is green.',
                'greeting': 'All systems nominal. Stay a while.', 'admin': True, 'price': 400,
                'homes': ['night', 'cybergrid'], 'titan': 'Nines Sovereign',
                'gene': {'name': 'Five Nines', 'icon': '🟢', 'desc': 'Night games pay +6 coins and +12% XP.', 'effect': {'nightCoins': 6, 'xp': 1.12}},
            },
            'lanternlop': {
                'name': 'Lantern Lop', 'primary': '#ffb35c', 'light': '#fff2d6', 'deep': '#6b3a08', 'accent': '#ff7ac8',
                'trait': 'Glowing — carries a paper lantern between its ears.', 'likes': 'Honey Drop',
                'blurb': 'A long-eared event rabbit that appears when the lantern parade begins and leaves a warm trail of light.',
                'greeting': 'The parade is starting. I brought you a lantern.', 'admin': False, 'price': 270,
                'homes': ['sakura', 'starlit'], 'titan': 'Lantern Hare',
                'gene': {'name': 'Paper Glow', 'icon': '🏮', 'desc': 'Joy fades 20% slower and gifts arrive 20% sooner.', 'effect': {'joyDecay': 0.8, 'giftSpeed': 1.2}},
            },
            'paradepangolin': {
                'name': 'Parade Pangolin', 'primary': '#ffd166', 'light': '#fff7d6', 'deep': '#6b4a08', 'accent': '#5ad6ff',
                'trait': 'Sweeping — rolls through the street leaving confetti in its scales.', 'likes': 'Candyfloss',
                'blurb': 'A tidy little pangolin with sequinned scales that only unrolls for a festival weekend.',
                'greeting': 'Stand back. I am about to make it festive.', 'admin': False, 'price': 265,
                'homes': ['memecore', 'sugar'], 'titan': 'Confetti Sovereign',
                'gene': {'name': 'Scale Shine', 'icon': '✨', 'desc': 'Coins +15% and joy +12%.', 'effect': {'coins': 1.15, 'joy': 1.12}},
            },
            'fireworkferret': {
                'name': 'Firework Ferret', 'primary': '#ff7a8a', 'light': '#ffe0e6', 'deep': '#5a1420', 'accent': '#ffd166',
                'trait': 'Sparkling — every sneeze is a small, beautiful explosion.', 'likes': 'Berry Fizz',
                'blurb': 'A long event ferret with a sparkler tail that shows up for the closing night and stays for the clean-up.',
                'greeting': 'Cover your ears. This one is going to be good.', 'admin': False, 'price': 275,
                'homes': ['ember', 'starlit'], 'titan': 'Firework Ferret Prime',
                'gene': {'name': 'Spark Tail', 'icon': '🎆', 'desc': 'Games pay +5 coins and joy +10%.', 'effect': {'gameCoins': 5, 'joy': 1.1}},
            },
            'masquerademink': {
                'name': 'Masquerade Mink', 'primary': '#b69cff', 'light': '#f0e9ff', 'deep': '#33204a', 'accent': '#ffd166',
                'trait': 'Mysterious — wears a mask and refuses to confirm it is the same mink.', 'likes': 'Moon Cake',
                'blurb': 'A masked event mink that arrives for the masquerade, bows once, and is gone before the last dance.',
                'greeting': 'We have met. You simply do not remember it.', 'admin': False, 'price': 285,
                'homes': ['dream', 'sakura'], 'titan': 'Masque Sovereign',
                'gene': {'name': 'Velvet Mask', 'icon': '🎭', 'desc': 'Chats pay +5 coins and petting builds +20% bond.', 'effect': {'chatCoins': 5, 'petBond': 1.2}},
            },
        },
    },
    'src/data-memes.js': {
        'const': 'EXTRA_MEME_SPECIES',
        'label': 'meme',
        'footer': """
Object.entries(EXTRA_MEME_SPECIES).forEach(([key, meta]) => {
  ELEMENTS[key] = {
    name: meta.name, primary: meta.primary, light: meta.light, deep: meta.deep,
    accent: meta.accent, trait: meta.trait, blurb: meta.blurb, greeting: meta.greeting,
    likes: meta.likes, meme: true,
  };
  GENE_POWERS[key] = meta.gene;
  TITAN_NAMES[key] = meta.titan;
  NAME_START[key] = [meta.name.split(' ')[0], 'Meme', 'Zoom', 'Loop', 'Post', 'Clip'];
  TYPE_EGG_BASE_PRICE[key] = meta.price;
  TYPE_EGG_PRICE[key] = discountedEggPrice(meta.price);
  meta.homes.forEach((scene) => {
    if (SCENES[scene] && !SCENES[scene].species.includes(key)) SCENES[scene].species.push(key);
  });
  MEME_KEYS.push(key);
  ELEMENT_KEYS.push(key);
  if (typeof TYPE_EGG_SPECIES !== 'undefined' && !TYPE_EGG_SPECIES.includes(key)) TYPE_EGG_SPECIES.push(key);
  if (typeof WILD_SPECIES !== 'undefined' && !WILD_SPECIES.includes(key)) WILD_SPECIES.push(key);
});
""",
        'entries': {
            'sigmawolf': {
                'name': 'Sigma Wolf', 'primary': '#7a8fa8', 'light': '#e6eef5', 'deep': '#26313d', 'accent': '#ffd166',
                'trait': 'Independent — walks alone, then follows you home anyway.', 'likes': 'Trail Mix',
                'blurb': 'A lone wolf with a very serious stare and a playlist nobody else is allowed to hear.',
                'greeting': 'I do not need a pack. I need one friend. That is you.', 'price': 145,
                'homes': ['night', 'memecore'], 'titan': 'Sigma Sovereign',
                'gene': {'name': 'Lone Focus', 'icon': '🐺', 'desc': '+18% XP and night games pay +3 coins.', 'effect': {'xp': 1.18, 'nightCoins': 3}},
            },
            'ohiocat': {
                'name': 'Ohio Cat', 'primary': '#b98ad9', 'light': '#f2e6ff', 'deep': '#3d1e5a', 'accent': '#8be9ff',
                'trait': 'Unsettling — the Hollow is normal here, and that is the strange part.', 'likes': 'Moon Cake',
                'blurb': 'A cat from a place where the weather is wrong and the trees have opinions.',
                'greeting': 'Do not go past the third fence. Trust me.', 'price': 150,
                'homes': ['dream', 'memecore'], 'titan': 'Ohio Titan',
                'gene': {'name': 'Wrong Weather', 'icon': '🌪️', 'desc': 'Gifts arrive 25% sooner and joy fades 15% slower.', 'effect': {'giftSpeed': 1.25, 'joyDecay': 0.85}},
            },
            'touchgrassturtle': {
                'name': 'Touch Grass Turtle', 'primary': '#7ed957', 'light': '#eaffd6', 'deep': '#2a5a1e', 'accent': '#ffd166',
                'trait': 'Grounding — hands out leaves and unsolicited perspective.', 'likes': 'Trail Mix',
                'blurb': 'A calm turtle with moss on its shell and a gentle suggestion to go outside.',
                'greeting': 'Have you been outside today? The grass is right there.', 'price': 135,
                'homes': ['grove', 'memecore'], 'titan': 'Grass Sovereign',
                'gene': {'name': 'Fresh Air', 'icon': '🌱', 'desc': 'All needs fade 12% slower and +10% XP.', 'effect': {'decay': 0.88, 'xp': 1.1}},
            },
            'npcsprite': {
                'name': 'NPC Sprite', 'primary': '#a8b8c8', 'light': '#eef4fa', 'deep': '#3a4652', 'accent': '#b69cff',
                'trait': 'Looping — repeats the same three lines with total confidence.', 'likes': 'Star Pop',
                'blurb': 'A friendly background character who has one quest and will offer it forever.',
                'greeting': 'Hello, traveller. Have you heard about the quest?', 'price': 125,
                'homes': ['memecore', 'neon'], 'titan': 'Quest Giver Prime',
                'gene': {'name': 'Quest Marker', 'icon': '❗', 'desc': 'Tasks pay +6 coins and bond builds 15% faster.', 'effect': {'taskCoins': 6, 'petBond': 1.15}},
            },
            'mewingcat': {
                'name': 'Mewing Cat', 'primary': '#d9c2a8', 'light': '#fff3e6', 'deep': '#5a4632', 'accent': '#8be9ff',
                'trait': 'Jawline — has been holding this expression since Tuesday.', 'likes': 'Warm Milk',
                'blurb': 'A cat with an impeccable profile, a silent routine, and absolutely no explanation.',
                'greeting': '...', 'price': 140,
                'homes': ['neon', 'memecore'], 'titan': 'Mewing Titan',
                'gene': {'name': 'Quiet Confidence', 'icon': '😼', 'desc': 'Chats pay +4 coins and joy fades 20% slower.', 'effect': {'chatCoins': 4, 'joyDecay': 0.8}},
            },
        },
    },
    'src/data-showcase-wave.js': {
        'const': 'EXTRA_SHOWCASE_SPECIES',
        'label': 'games, TV and pet',
        'footer': """
Object.entries(EXTRA_SHOWCASE_SPECIES).forEach(([key, meta]) => {
  ELEMENTS[key] = {
    name: meta.name, primary: meta.primary, light: meta.light, deep: meta.deep,
    accent: meta.accent, trait: meta.trait, blurb: meta.blurb, greeting: meta.greeting,
    likes: meta.likes,
  };
  GENE_POWERS[key] = meta.gene;
  TITAN_NAMES[key] = meta.titan;
  NAME_START[key] = [meta.name.split(' ')[0], 'Theme', 'Show', 'Screen', 'Arcade', 'Pet'];
  TYPE_EGG_BASE_PRICE[key] = meta.price;
  TYPE_EGG_PRICE[key] = discountedEggPrice(meta.price);
  meta.homes.forEach((scene) => {
    if (SCENES[scene] && !SCENES[scene].species.includes(key)) SCENES[scene].species.push(key);
  });
  SHOWCASE_THEME_KEYS.push(key);
  ELEMENT_KEYS.push(key);
  if (typeof TYPE_EGG_SPECIES !== 'undefined' && !TYPE_EGG_SPECIES.includes(key)) TYPE_EGG_SPECIES.push(key);
  if (typeof WILD_SPECIES !== 'undefined' && !WILD_SPECIES.includes(key)) WILD_SPECIES.push(key);
});
""",
        'entries': {
            'speedrunfox': {
                'name': 'Speedrun Fox', 'primary': '#ff8a3c', 'light': '#ffe6cc', 'deep': '#6b2f08', 'accent': '#5ad6ff',
                'trait': 'Optimal — takes the shortest route even when it is through a wall.', 'likes': 'Star Pop',
                'blurb': 'A fox with a stopwatch, a route plan, and a personal record it will mention unprompted.',
                'greeting': 'Any% no glitches. Watch the frame count.', 'price': 210,
                'homes': ['neon', 'savanna'], 'titan': 'Frame Perfect',
                'gene': {'name': 'Frame Skip', 'icon': '⏱️', 'desc': 'Games pay +6 coins and +12% XP.', 'effect': {'gameCoins': 6, 'xp': 1.12}},
            },
            'bossrushbear': {
                'name': 'Boss Rush Bear', 'primary': '#a85a5a', 'light': '#f2d6d6', 'deep': '#4a1e1e', 'accent': '#ffd166',
                'trait': 'Relentless — treats every room as the penultimate boss.', 'likes': 'Ember Steak',
                'blurb': 'A broad-shouldered bear with a gauntlet on one paw and a health bar for a mood ring.',
                'greeting': 'One more phase. There is always one more phase.', 'price': 215,
                'homes': ['ember', 'crystal'], 'titan': 'Final Phase',
                'gene': {'name': 'Second Wind', 'icon': '🔥', 'desc': 'Energy fades 20% slower and games pay +3 coins.', 'effect': {'energyDecay': 0.8, 'gameCoins': 3}},
            },
            'lootgoblin': {
                'name': 'Loot Goblin', 'primary': '#7ed957', 'light': '#eaffd6', 'deep': '#2a5a1e', 'accent': '#ffd166',
                'trait': 'Collecting — anything not nailed down is loot, and nails are negotiable.', 'likes': 'Trail Mix',
                'blurb': 'A small green hoarder with a sack of common drops and a suspicious amount of confidence.',
                'greeting': 'Rare drop? No. But look at all this stuff.', 'price': 190,
                'homes': ['mycelium', 'memecore'], 'titan': 'Loot Sovereign',
                'gene': {'name': 'Drop Rate', 'icon': '🎁', 'desc': 'Gifts arrive 25% sooner and coins +10%.', 'effect': {'giftSpeed': 1.25, 'coins': 1.1}},
            },
            'sitcomcat': {
                'name': 'Sitcom Cat', 'primary': '#d9a86b', 'light': '#fff0d6', 'deep': '#5a3a12', 'accent': '#5ad6ff',
                'trait': 'Timing — pauses for a laugh that is not there.', 'likes': 'Honeycomb Cake',
                'blurb': 'A TV cat who delivers one-liners to an invisible studio audience and waits for the applause.',
                'greeting': 'So no one told you life was gonna be this way. ...Anyone?', 'price': 195,
                'homes': ['sugar', 'dream'], 'titan': 'Studio Sovereign',
                'gene': {'name': 'Laugh Track', 'icon': '🎙️', 'desc': 'Joy fades 25% slower and chats pay +3 coins.', 'effect': {'joyDecay': 0.75, 'chatCoins': 3}},
            },
            'petrock': {
                'name': 'Pet Rock', 'primary': '#a8a29a', 'light': '#e6e2da', 'deep': '#4a463f', 'accent': '#8fe07a',
                'trait': 'Low maintenance — has needs, just never mentions them.', 'likes': 'Warm Tea',
                'blurb': 'A perfectly ordinary rock with a tiny painted face and an unshakeable calm.',
                'greeting': '... (It is very pleased to see you.)', 'price': 120,
                'homes': ['grove', 'memecore'], 'titan': 'Stone Companion',
                'gene': {'name': 'Steady Rock', 'icon': '🪨', 'desc': 'All needs fade 15% slower.', 'effect': {'decay': 0.85}},
            },
        },
    },
    'src/data-retro-wave.js': {
        'const': 'EXTRA_RETRO_SPECIES',
        'label': 'retro, emote and legendary-pet',
        'footer': """
Object.entries(EXTRA_RETRO_SPECIES).forEach(([key, meta]) => {
  ELEMENTS[key] = {
    name: meta.name, primary: meta.primary, light: meta.light, deep: meta.deep,
    accent: meta.accent, trait: meta.trait, blurb: meta.blurb, greeting: meta.greeting,
    likes: meta.likes,
  };
  GENE_POWERS[key] = meta.gene;
  TITAN_NAMES[key] = meta.titan;
  NAME_START[key] = [meta.name.split(' ')[0], 'Retro', 'Arcade', 'Emote', 'Legend'];
  TYPE_EGG_BASE_PRICE[key] = meta.price;
  TYPE_EGG_PRICE[key] = discountedEggPrice(meta.price);
  meta.homes.forEach((scene) => {
    if (SCENES[scene] && !SCENES[scene].species.includes(key)) SCENES[scene].species.push(key);
  });
  RETRO_THEME_KEYS.push(key);
  ELEMENT_KEYS.push(key);
  if (typeof TYPE_EGG_SPECIES !== 'undefined' && !TYPE_EGG_SPECIES.includes(key)) TYPE_EGG_SPECIES.push(key);
  if (typeof WILD_SPECIES !== 'undefined' && !WILD_SPECIES.includes(key)) WILD_SPECIES.push(key);
});
""",
        'entries': {
            'boomboxbear': {
                'name': 'Boombox Bear', 'primary': '#e8c07a', 'light': '#fff2d2', 'deep': '#5a3a0a', 'accent': '#ff7ac8',
                'trait': 'Bass-heavy — carries a stereo and a strong opinion about volume.', 'likes': 'Berry Fizz',
                'blurb': 'A bear with a boombox on one shoulder and a mixtape for every possible mood.',
                'greeting': 'This one is for the Hollow. Turn it up.', 'price': 200,
                'homes': ['neon', 'memecore'], 'titan': 'Boombox Sovereign',
                'gene': {'name': 'Bass Drop', 'icon': '📻', 'desc': 'Games pay +5 coins and joy +12%.', 'effect': {'gameCoins': 5, 'joy': 1.12}},
            },
            'vaporwaveviper': {
                'name': 'Vaporwave Viper', 'primary': '#8fe3ff', 'light': '#eefbff', 'deep': '#1f3d6b', 'accent': '#ff8fc8',
                'trait': 'Aesthetic — everything it touches gains a sunset gradient.', 'likes': 'Moon Cake',
                'blurb': 'A pastel snake that moves in smooth slow waves and leaves a soft grid behind it.',
                'greeting': 'A E S T H E T I C. Come sit in the gradient.', 'price': 205,
                'homes': ['dream', 'neon'], 'titan': 'Vaporwave Sovereign',
                'gene': {'name': 'Sunset Grid', 'icon': '🌅', 'desc': '+16% XP and gifts arrive 15% sooner.', 'effect': {'xp': 1.16, 'giftSpeed': 1.15}},
            },
            'emotegremlin': {
                'name': 'Emote Gremlin', 'primary': '#b69cff', 'light': '#f0e9ff', 'deep': '#33204a', 'accent': '#ffd166',
                'trait': 'Expressive — has an emote for every emotion and three for winning.', 'likes': 'Candy Apple',
                'blurb': 'A tiny purple gremlin that communicates entirely in dances and victory poses.',
                'greeting': 'GG! GG! Look at this one — it is called “well played”.', 'price': 175,
                'homes': ['memecore', 'neon'], 'titan': 'Emote Prime',
                'gene': {'name': 'Emote Chain', 'icon': '💃', 'desc': 'Chats pay +4 coins and bond builds 20% faster.', 'effect': {'chatCoins': 4, 'petBond': 1.2}},
            },
            'griddygremlin': {
                'name': 'Griddy Gremlin', 'primary': '#7ee787', 'light': '#e2ffe6', 'deep': '#1d4a24', 'accent': '#8be9ff',
                'trait': 'Celebrating — performs the same victory slide after every minor success.', 'likes': 'Star Pop',
                'blurb': 'A grinning gremlin with a signature sidestep and absolutely no sense of occasion.',
                'greeting': 'We won! We won a snack! This calls for the move.', 'price': 170,
                'homes': ['memecore', 'neon'], 'titan': 'Griddy Titan',
                'gene': {'name': 'Victory Slide', 'icon': '🕺', 'desc': 'Tasks pay +4 coins and joy fades 20% slower.', 'effect': {'taskCoins': 4, 'joyDecay': 0.8}},
            },
            'cassettekitten': {
                'name': 'Cassette Kitten', 'primary': '#ffb35c', 'light': '#fff0d6', 'deep': '#5a3a08', 'accent': '#5ad6ff',
                'trait': 'Rewinding — insists on playing the B-side first.', 'likes': 'Warm Milk',
                'blurb': 'A legendary pocket kitten with a cassette for a tail and a purr that hisses like tape.',
                'greeting': 'Side B is better. Trust me, I have listened to both.', 'price': 300,
                'homes': ['dream', 'neon'], 'titan': 'Mixtape Kitten',
                'gene': {'name': 'Side B', 'icon': '📼', 'desc': '+22% XP and gifts arrive 20% sooner.', 'effect': {'xp': 1.22, 'giftSpeed': 1.2}},
            },
            'neonaxolotl': {
                'name': 'Neon Axolotl', 'primary': '#5ad6ff', 'light': '#e6fbff', 'deep': '#123a4a', 'accent': '#ff7ac8',
                'trait': 'Glowing — frills light up in time with the arcade cabinet.', 'likes': 'Lemonade',
                'blurb': 'A legendary arcade axolotl that only hatches beside a humming cabinet at closing time.',
                'greeting': 'One more credit. Then we go home. Probably.', 'price': 310,
                'homes': ['neon', 'tide'], 'titan': 'Neon Axolotl Prime',
                'gene': {'name': 'High Score', 'icon': '🕹️', 'desc': 'Games pay +8 coins and night games +3.', 'effect': {'gameCoins': 8, 'nightCoins': 3}},
            },
        },
    },
    'src/data-game-sprites.js': {
        'const': 'EXTRA_GAME_SPRITE_SPECIES',
        'label': 'game-genre',
        'footer': """
Object.entries(EXTRA_GAME_SPRITE_SPECIES).forEach(([key, meta]) => {
  ELEMENTS[key] = {
    name: meta.name, primary: meta.primary, light: meta.light, deep: meta.deep,
    accent: meta.accent, trait: meta.trait, blurb: meta.blurb, greeting: meta.greeting,
    likes: meta.likes,
  };
  GENE_POWERS[key] = meta.gene;
  TITAN_NAMES[key] = meta.titan;
  TYPE_EGG_BASE_PRICE[key] = meta.price;
  TYPE_EGG_PRICE[key] = discountedEggPrice(meta.price);
  meta.homes.forEach((scene) => {
    if (SCENES[scene] && !SCENES[scene].species.includes(key)) SCENES[scene].species.push(key);
  });
  ELEMENT_KEYS.push(key);
  if (typeof TYPE_EGG_SPECIES !== 'undefined' && !TYPE_EGG_SPECIES.includes(key)) TYPE_EGG_SPECIES.push(key);
  if (typeof WILD_SPECIES !== 'undefined' && !WILD_SPECIES.includes(key)) WILD_SPECIES.push(key);
});
""",
        'entries': {
            'stealthrogue': {
                'name': 'Stealth Rogue', 'primary': '#5a6a7a', 'light': '#dbe4ee', 'deep': '#1d2430', 'accent': '#7ee787',
                'trait': 'Unseen — completes the objective without ever entering the room.', 'likes': 'Warm Tea',
                'blurb': 'A hooded sneak who treats every locked door as a suggestion and every shadow as a doorway.',
                'greeting': 'You did not see me. That is how you know it went well.', 'price': 155,
                'homes': ['night', 'neon'], 'titan': 'Shadow Step',
                'gene': {'name': 'Sneak', 'icon': '🥷', 'desc': 'Night games pay +5 coins and joy fades 15% slower.', 'effect': {'nightCoins': 5, 'joyDecay': 0.85}},
            },
            'farmingfriend': {
                'name': 'Farm Friend', 'primary': '#9ed96b', 'light': '#f2ffe0', 'deep': '#33521e', 'accent': '#ffd166',
                'trait': 'Patient — plants in spring, celebrates in autumn.', 'likes': 'Honey Drop',
                'blurb': 'A little overalls-wearing friend with a watering can and a four-season plan.',
                'greeting': 'The turnips are up! Well. One turnip. It counts.', 'price': 135,
                'homes': ['grove', 'savanna'], 'titan': 'Harvest Sovereign',
                'gene': {'name': 'Good Harvest', 'icon': '🌾', 'desc': 'Snacks give +25% XP and needs fade 10% slower.', 'effect': {'snackXp': 1.25, 'decay': 0.9}},
            },
            'survivorscout': {
                'name': 'Survivor Scout', 'primary': '#b8a06b', 'light': '#f5ebd6', 'deep': '#4a3a1e', 'accent': '#ff5e5e',
                'trait': 'Prepared — has three plans and a backup snack for each.', 'likes': 'Trail Mix',
                'blurb': 'A resourceful scout with a map, a torch, and a calm approach to very bad weather.',
                'greeting': 'Storm coming. I have shelter, water, and crackers. Sit.', 'price': 160,
                'homes': ['mycelium', 'ember'], 'titan': 'Last Light',
                'gene': {'name': 'Ration', 'icon': '🎒', 'desc': 'Needs fade 18% slower and gifts arrive 15% sooner.', 'effect': {'needSlow': 0.82, 'giftSpeed': 1.15}},
            },
            'racingrival': {
                'name': 'Racing Rival', 'primary': '#ff5e5e', 'light': '#ffe0e0', 'deep': '#5a1212', 'accent': '#5ad6ff',
                'trait': 'Competitive — turns a walk to the shops into a grudge match.', 'likes': 'Star Pop',
                'blurb': 'A helmeted rival with a go-kart and a running tally of every race you have ever had.',
                'greeting': 'Best of three? Best of five. Best of seven.', 'price': 175,
                'homes': ['savanna', 'neon'], 'titan': 'Final Lap',
                'gene': {'name': 'Slipstream', 'icon': '🏁', 'desc': 'Games pay +6 coins and energy fades 15% slower.', 'effect': {'gameCoins': 6, 'energyDecay': 0.85}},
            },
            'horrorhollow': {
                'name': 'Horror Hollow', 'primary': '#5a4a6b', 'light': '#e0d9ea', 'deep': '#1a1220', 'accent': '#8be9ff',
                'trait': 'Eerie — the lights flicker when it is happy, which is often.', 'likes': 'Moon Cake',
                'blurb': 'A quiet survival-horror sprite that collects flashlight batteries and stories about the basement.',
                'greeting': 'Do you hear that? ...No? Good. That is good.', 'price': 185,
                'homes': ['night', 'dream'], 'titan': 'Nightmare Sovereign',
                'gene': {'name': 'Low Battery', 'icon': '🔦', 'desc': 'Night games pay +7 coins and gifts arrive 20% sooner.', 'effect': {'nightCoins': 7, 'giftSpeed': 1.2}},
            },
        },
    },
    'src/data-pet-classics.js': {
        'const': 'EXTRA_PET_CLASSICS_SPECIES',
        'label': 'virtual-pet',
        'footer': """
Object.entries(EXTRA_PET_CLASSICS_SPECIES).forEach(([key, meta]) => {
  ELEMENTS[key] = {
    name: meta.name, primary: meta.primary, light: meta.light, deep: meta.deep,
    accent: meta.accent, trait: meta.trait, blurb: meta.blurb, greeting: meta.greeting,
    likes: meta.likes,
  };
  GENE_POWERS[key] = meta.gene;
  TITAN_NAMES[key] = meta.titan;
  TYPE_EGG_BASE_PRICE[key] = meta.price;
  TYPE_EGG_PRICE[key] = discountedEggPrice(meta.price);
  meta.homes.forEach((scene) => {
    if (SCENES[scene] && !SCENES[scene].species.includes(key)) SCENES[scene].species.push(key);
  });
  ELEMENT_KEYS.push(key);
  if (typeof TYPE_EGG_SPECIES !== 'undefined' && !TYPE_EGG_SPECIES.includes(key)) TYPE_EGG_SPECIES.push(key);
  if (typeof WILD_SPECIES !== 'undefined' && !WILD_SPECIES.includes(key)) WILD_SPECIES.push(key);
});
""",
        'entries': {
            'neopetfaerie': {
                'name': 'Faerie Neopet', 'primary': '#c9a8ff', 'light': '#f4ecff', 'deep': '#3d2a6b', 'accent': '#8be9ff',
                'trait': 'Dreaming — spends its day planning a customisation it will never finish.', 'likes': 'Moon Cake',
                'blurb': 'A soft pastel virtual pet with tiny wings and a long list of paint brushes it still wants.',
                'greeting': 'I found the perfect background. Now I need the perfect hat.', 'price': 260,
                'homes': ['dream', 'skyisles'], 'titan': 'Faerie Brush',
                'gene': {'name': 'Customise', 'icon': '🎨', 'desc': '+20% XP and gifts arrive 20% sooner.', 'effect': {'xp': 1.2, 'giftSpeed': 1.2}},
            },
            'digipetegg': {
                'name': 'Digi Pet Egg', 'primary': '#8be9ff', 'light': '#e8fbff', 'deep': '#123a4a', 'accent': '#ffd166',
                'trait': 'Beeping — asks for a snack in three notes and never in words.', 'likes': 'Star Cookie',
                'blurb': 'A keychain egg with a pixel face that beeps when it needs care and hums when it does not.',
                'greeting': 'Beep! Beep beep! (That means hello, and also snack.)', 'price': 230,
                'homes': ['neon', 'sugar'], 'titan': 'Pocket Egg',
                'gene': {'name': 'Pocket Care', 'icon': '🥚', 'desc': 'Checks pay +5 coins and needs fade 12% slower.', 'effect': {'checkinCoins': 5, 'decay': 0.88}},
            },
            'talkingpup': {
                'name': 'Talking Pup', 'primary': '#d9b06b', 'light': '#fff0d6', 'deep': '#5a3a12', 'accent': '#5ad6ff',
                'trait': 'Repeating — echoes your last word with enormous enthusiasm.', 'likes': 'Honey Drop',
                'blurb': 'A chatty virtual pup who repeats everything back and genuinely believes it is helping.',
                'greeting': 'Hello! Hello! Hello! ...I am very good at this.', 'price': 220,
                'homes': ['grove', 'sugar'], 'titan': 'Echo Pup',
                'gene': {'name': 'Echo', 'icon': '🗣️', 'desc': 'Chats pay +5 coins and bond builds 20% faster.', 'effect': {'chatCoins': 5, 'petBond': 1.2}},
            },
            'runnerpanda': {
                'name': 'Runner Panda', 'primary': '#e8e8ee', 'light': '#ffffff', 'deep': '#2f2f3a', 'accent': '#7ee787',
                'trait': 'Dashing — treats every hallway as a downhill slope.', 'likes': 'Trail Mix',
                'blurb': 'A parkour panda with sneakers, a headband, and no memory of ever slowing down.',
                'greeting': 'Jump, slide, jump! Try to keep up!', 'price': 225,
                'homes': ['neon', 'savanna'], 'titan': 'Endless Runner',
                'gene': {'name': 'Sprint', 'icon': '🏃', 'desc': 'Games pay +5 coins and energy fades 20% slower.', 'effect': {'gameCoins': 5, 'energyDecay': 0.8}},
            },
        },
    },
}

# ------------------------------------------------------------------ puffles
PUFFLE_ROWS = [
    {
        'key': 'sp_admin', 'element': 'sp_admin', 'name': 'Admin Puffle', 'short': 'Admin', 'icon': '🛠️',
        'tier': 'epic', 'rarity': 'epic', 'rarityLabel': 'Epic', 'stars': 4, 'color': '#9A5CFF',
        'puffleElement': 'Admin', 'habitatLabel': 'Console Grove', 'habitats': ['cybergrid', 'starlit'],
        'likes': 'Star Cookie', 'price': 210, 'titan': 'Console Sovereign',
        'style': {'primary': '#D9C2FF', 'secondary': '#B8E8FF', 'belly': '#FFFFFF', 'ear': '#E6D9FF', 'iris': '#5AD6FF', 'eyeShadow': '#2F2A6E', 'leaf': '#8BE9FF', 'leafGlow': '#E6FBFF', 'pads': '#F4C9D4'},
        'personality': ['🛠️ Watchful', '🔐 Careful', '📋 Precise', '🌙 Night-shift'],
        'lore': 'Admin Puffles keep the console warm. They sit on the edge of the save file with a tiny clipboard, watching for anything unhandled, and they will absolutely roll back a bad afternoon if you ask nicely.',
        'stats': {'fluffiness': 78, 'cuddliness': 70, 'magic': 88, 'joy': 74, 'luck': 82},
        'gene': {'name': 'Firewall Fluff', 'icon': '🛡️', 'desc': 'Needs fade 15% slower and gifts arrive 15% sooner.', 'effect': {'needSlow': 0.85, 'giftSpeed': 1.15}},
        'traits': [
            {'name': 'Console Nap', 'icon': '💤', 'level': 1, 'bond': 0},
            {'name': 'Patch Paw', 'icon': '🩹', 'level': 5, 'bond': 10},
            {'name': 'Root Access', 'icon': '🔑', 'level': 12, 'bond': 30},
            {'name': 'Uptime', 'icon': '🟢', 'level': 20, 'bond': 60},
        ],
        'locked': [
            {'name': 'Rollback', 'icon': '⏪', 'level': 30, 'bond': 0},
            {'name': 'Deploy Night', 'icon': '🚀', 'level': 45, 'bond': 90},
        ],
    },
    {
        'key': 'sp_festival', 'element': 'sp_festival', 'name': 'Festival Puffle', 'short': 'Festival', 'icon': '🎪',
        'tier': 'rare', 'rarity': 'rare', 'rarityLabel': 'Rare', 'stars': 3, 'color': '#3E89FF',
        'puffleElement': 'Festival', 'habitatLabel': 'Lantern Parade', 'habitats': ['sakura', 'starlit'],
        'likes': 'Candyfloss', 'price': 150, 'titan': 'Parade Sovereign',
        'style': {'primary': '#FFD3E8', 'secondary': '#FFE9B8', 'belly': '#FFFFFF', 'ear': '#FFE0F0', 'iris': '#FF8FC8', 'eyeShadow': '#8C2B5F', 'leaf': '#FFD166', 'leafGlow': '#FFF4C4', 'pads': '#FFE1EC'},
        'personality': ['🎪 Festive', '🏮 Glowing', '🎆 Loud', '💫 Delighted'],
        'lore': 'Festival Puffles arrive with the lantern parade and refuse to leave until the last sparkler is out. Their fluff holds confetti for weeks, and shaking one is considered a celebration.',
        'stats': {'fluffiness': 86, 'cuddliness': 84, 'magic': 68, 'joy': 94, 'luck': 72},
        'gene': {'name': 'Parade Glow', 'icon': '🏮', 'desc': 'Joy fades 20% slower and coins +10%.', 'effect': {'joyDecay': 0.8, 'coins': 1.1}},
        'traits': [
            {'name': 'Confetti Coat', 'icon': '🎊', 'level': 1, 'bond': 0},
            {'name': 'Lantern Ear', 'icon': '🏮', 'level': 5, 'bond': 10},
            {'name': 'Parade Step', 'icon': '🥁', 'level': 12, 'bond': 30},
            {'name': 'Closing Night', 'icon': '🎆', 'level': 20, 'bond': 60},
        ],
        'locked': [
            {'name': 'Grand Finale', 'icon': '✨', 'level': 30, 'bond': 0},
            {'name': 'Carnival Heart', 'icon': '💖', 'level': 45, 'bond': 90},
        ],
    },
    {
        'key': 'sp_retro', 'element': 'sp_retro', 'name': 'Retro Puffle', 'short': 'Retro', 'icon': '👾',
        'tier': 'epic', 'rarity': 'epic', 'rarityLabel': 'Epic', 'stars': 4, 'color': '#9A5CFF',
        'puffleElement': 'Retro', 'habitatLabel': 'Arcade Corner', 'habitats': ['neon', 'dream'],
        'likes': 'Star Pop', 'price': 195, 'titan': 'High Score Sovereign',
        'style': {'primary': '#8FE3FF', 'secondary': '#FFB3D1', 'belly': '#FFFDF5', 'ear': '#B8F0FF', 'iris': '#FF7AC8', 'eyeShadow': '#2A1A5A', 'leaf': '#B69CFF', 'leafGlow': '#F0E9FF', 'pads': '#FFD1E8'},
        'personality': ['👾 Arcade-raised', '🕹️ Competitive', '📼 Nostalgic', '🔊 Loud'],
        'lore': 'Retro Puffles smell faintly of arcade carpet and warm electronics. They queue up for a turn they will not get, cheer at screens nobody else can see, and keep a high-score list in their fluff.',
        'stats': {'fluffiness': 74, 'cuddliness': 72, 'magic': 76, 'joy': 90, 'luck': 78},
        'gene': {'name': 'High Score', 'icon': '🕹️', 'desc': 'Games pay +6 coins and night games +3.', 'effect': {'gameCoins': 6, 'nightCoins': 3}},
        'traits': [
            {'name': 'Pixel Tuft', 'icon': '👾', 'level': 1, 'bond': 0},
            {'name': 'Coin Op', 'icon': '🪙', 'level': 5, 'bond': 10},
            {'name': 'Combo Fluff', 'icon': '✨', 'level': 12, 'bond': 30},
            {'name': 'Extra Life', 'icon': '💚', 'level': 20, 'bond': 60},
        ],
        'locked': [
            {'name': 'Perfect Run', 'icon': '🏆', 'level': 30, 'bond': 0},
            {'name': 'Arcade Legend', 'icon': '👑', 'level': 45, 'bond': 90},
        ],
    },
    {
        'key': 'sp_meme', 'element': 'sp_meme', 'name': 'Meme Puffle', 'short': 'Meme', 'icon': '🌐',
        'tier': 'legendary', 'rarity': 'legendary', 'rarityLabel': 'Legendary', 'stars': 5, 'color': '#FFB62E',
        'puffleElement': 'Meme', 'habitatLabel': 'Meme Core', 'habitats': ['memecore', 'neon'],
        'likes': 'Berry Fizz', 'price': 260, 'titan': 'Viral Sovereign',
        'style': {'primary': '#FFE0B8', 'secondary': '#C9F2FF', 'belly': '#FFFFFF', 'ear': '#FFEED6', 'iris': '#5AD6FF', 'eyeShadow': '#5A3A12', 'leaf': '#FFD166', 'leafGlow': '#FFF7D6', 'pads': '#FFD1E8'},
        'personality': ['🌐 Online', '😹 Reactive', '📈 Trending', '🎭 Dramatic'],
        'lore': 'Meme Puffles speak in captions. They arrive already aware of the joke, laugh a half-second before the punchline, and are deeply offended when nobody reposts them.',
        'stats': {'fluffiness': 80, 'cuddliness': 78, 'magic': 84, 'joy': 96, 'luck': 88},
        'gene': {'name': 'Trending', 'icon': '📈', 'desc': 'XP +18% and chats pay +4 coins.', 'effect': {'xp': 1.18, 'chatCoins': 4}},
        'traits': [
            {'name': 'Caption Fluff', 'icon': '💬', 'level': 1, 'bond': 0},
            {'name': 'Reaction Paw', 'icon': '😹', 'level': 5, 'bond': 10},
            {'name': 'Viral Tuft', 'icon': '📈', 'level': 12, 'bond': 30},
            {'name': 'Repost', 'icon': '🔁', 'level': 20, 'bond': 60},
        ],
        'locked': [
            {'name': 'Main Character', 'icon': '✨', 'level': 30, 'bond': 0},
            {'name': 'Timeline Sovereign', 'icon': '👑', 'level': 45, 'bond': 90},
        ],
    },
    {
        'key': 'sp_showcase', 'element': 'sp_showcase', 'name': 'Showcase Puffle', 'short': 'Showcase', 'icon': '🕹️',
        'tier': 'legendary', 'rarity': 'legendary', 'rarityLabel': 'Legendary', 'stars': 5, 'color': '#FFB62E',
        'puffleElement': 'Showcase', 'habitatLabel': 'Studio Shelf', 'habitats': ['memecore', 'skyisles'],
        'likes': 'Honeycomb Cake', 'price': 255, 'titan': 'Season Sovereign',
        'style': {'primary': '#FFC9A8', 'secondary': '#C9E8FF', 'belly': '#FFFFFF', 'ear': '#FFE0CC', 'iris': '#7EE787', 'eyeShadow': '#3A2A10', 'leaf': '#FFD166', 'leafGlow': '#FFF4C4', 'pads': '#FFD1E8'},
        'personality': ['🕹️ Media-raised', '📺 Dramatic', '🐾 Pet-hearted', '⭐ Ambitious'],
        'lore': 'Showcase Puffles grew up between channels. They know the theme song to everything, treat every hallway as a set, and will absolutely hold for applause that is not coming.',
        'stats': {'fluffiness': 82, 'cuddliness': 80, 'magic': 80, 'joy': 92, 'luck': 84},
        'gene': {'name': 'Prime Time', 'icon': '📺', 'desc': '+20% XP and gifts arrive 20% sooner.', 'effect': {'xp': 1.2, 'giftSpeed': 1.2}},
        'traits': [
            {'name': 'Theme Song', 'icon': '🎵', 'level': 1, 'bond': 0},
            {'name': 'Studio Light', 'icon': '💡', 'level': 5, 'bond': 10},
            {'name': 'Canned Laugh', 'icon': '😄', 'level': 12, 'bond': 30},
            {'name': 'Season Finale', 'icon': '🎬', 'level': 20, 'bond': 60},
        ],
        'locked': [
            {'name': 'Prime Time', 'icon': '⭐', 'level': 30, 'bond': 0},
            {'name': 'Network Sovereign', 'icon': '👑', 'level': 45, 'bond': 90},
        ],
    },
]

PUFFLE_MOTIFS = {'sp_admin': 'gear', 'sp_festival': 'lantern', 'sp_retro': 'pixel', 'sp_meme': 'meme', 'sp_showcase': 'screen'}


def add_block(path, spec):
    s = read(path)
    anchor = '\n/* ' + spec['label'] + ' additions'
    if spec['const'] in s:
        return False
    block = (
        '\n/* Extra ' + spec['label'] + ' additions: registered through the same maps\n'
        '   as the rest of this wave, so counts, eggs and homes pick them up. */\n'
        'const ' + spec['const'] + ' = ' + js(spec['entries']) + ';\n' + spec['footer']
    )
    write(path, s.rstrip('\n') + '\n' + block)
    return True


changed = []
for file_path, spec in EXTRA.items():
    if add_block(file_path, spec):
        changed.append(file_path)

# Puffle rows and motifs.
puffle_path = 'src/data-sprite-puffle-family.js'
s = read(puffle_path)
if 'sp_admin' not in s:
    rows = ',\n'.join('  ' + js(row) for row in PUFFLE_ROWS)
    marker = '\n];\n\nSPRITE_PUFFLE_FAMILY.forEach'
    if marker not in s:
        raise SystemExit('puffle array marker not found')
    s = s.replace(marker, ',\n' + rows + marker, 1)
    motif_anchor = "  sp_dream: 'halo', sp_rainbow: 'rainbow', sp_ancient: 'star',\n};"
    motif_new = ("  sp_dream: 'halo', sp_rainbow: 'rainbow', sp_ancient: 'star',\n"
                 "  sp_admin: 'gear', sp_festival: 'lantern', sp_retro: 'pixel',\n"
                 "  sp_meme: 'meme', sp_showcase: 'screen',\n};")
    if motif_anchor not in s:
        raise SystemExit('motif anchor not found')
    s = s.replace(motif_anchor, motif_new, 1)
    write(puffle_path, s)
    changed.append(puffle_path)

# Version bumps for every changed asset.
index_path = 'index.html'
html = read(index_path)
for path in changed:
    name = path.replace('src/', '')
    pattern = re.compile(r'(src/' + re.escape(name) + r')(\?v=([^"]+))?')

    def repl(match):
        if not match.group(2):
            return match.group(1) + '?v=2'
        ver = match.group(3)
        if re.fullmatch(r'\d+', ver):
            return match.group(1) + '?v=' + str(int(ver) + 1)
        if re.fullmatch(r'[\d.]+', ver):
            parts = ver.split('.')
            parts[-1] = str(int(parts[-1]) + 1)
            return match.group(1) + '?v=' + '.'.join(parts)
        return match.group(1) + '?v=' + ver

    html = pattern.sub(repl, html, count=1)
write(index_path, html)

print('changed:', changed)
print('puffle families:', read(puffle_path).count('key: \'sp_') + read(puffle_path).count('"key": "sp_'))
for path in changed:
    text = read(path)
    print(path, 'braces', text.count('{') - text.count('}'))
print('versions:', re.findall(r'(data-events|data-memes|data-showcase-wave|data-retro-wave|data-game-sprites|data-pet-classics|data-sprite-puffle-family)\.js\?v=[^"]+', read(index_path)))
