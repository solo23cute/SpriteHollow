from pathlib import Path

def sub(path, old, new, count=1):
    p = Path(path)
    t = p.read_text(encoding='utf-8')
    found = t.count(old)
    if found != count:
        raise SystemExit(f'{path}: expected {count} match(es), found {found} for {old[:70]!r}')
    p.write_text(t.replace(old, new, count), encoding='utf-8')

# ---------------------------------------------------------------- sprites.js
sub('src/sprites.js',
    "const TRAIT_MOUTHS = ['cat', 'open', 'blep', 'fang', 'wave', 'dot'];",
    "const TRAIT_MOUTHS = ['cat', 'open', 'blep', 'fang', 'wave', 'dot'];\n"
    "\n"
    "/* The mouth is a player choice as well as a roll: 'breed' means \"use the\n"
    "   rolled face\", every other key pins that expression until it is reset. */\n"
    "const MOUTH_STYLES = {\n"
    "  breed: { name: 'Rolled', icon: '\\u{1F3B2}' },\n"
    "  cat: { name: 'Cat', icon: '\\u{1F431}' },\n"
    "  open: { name: 'Open', icon: '\\u{1F62E}' },\n"
    "  blep: { name: 'Blep', icon: '\\u{1F61C}' },\n"
    "  fang: { name: 'Fangs', icon: '\\u{1F9B7}' },\n"
    "  wave: { name: 'Wavy', icon: '\\u{3030}' },\n"
    "  dot: { name: 'Dot', icon: '\\u2022' },\n"
    "};\n"
    "const MOUTH_STYLE_KEYS = Object.keys(MOUTH_STYLES);")

sub('src/sprites.js',
    "  return {\n"
    "    seed,\n"
    "    iris: TRAIT_IRISES[seed % TRAIT_IRISES.length],\n"
    "    eyeStyle: eyes[(seed >>> 3) % eyes.length],\n",
    "  /* Player choices beat the roll. Studio writes eyes, mouth and iris onto the\n"
    "     sprite, and every face consumer (card, sheet, vector art) reads them back\n"
    "     through this one function, so a custom face never drifts out of sync. */\n"
    "  const chosenEyes = sprite && typeof sprite.eyes === 'string' && sprite.eyes !== 'breed' && EYE_STYLE_KEYS.includes(sprite.eyes) ? sprite.eyes : null;\n"
    "  const chosenMouth = sprite && typeof sprite.mouth === 'string' && TRAIT_MOUTHS.includes(sprite.mouth) ? sprite.mouth : null;\n"
    "  const chosenIris = sprite && typeof sprite.iris === 'string' && /^#[0-9a-f]{6}$/i.test(sprite.iris) ? sprite.iris : null;\n"
    "  return {\n"
    "    seed,\n"
    "    iris: chosenIris || TRAIT_IRISES[seed % TRAIT_IRISES.length],\n"
    "    eyeStyle: chosenEyes || eyes[(seed >>> 3) % eyes.length],\n")

sub('src/sprites.js',
    "    mouth: TRAIT_MOUTHS[(seed >>> 5) % TRAIT_MOUTHS.length],",
    "    mouth: chosenMouth || TRAIT_MOUTHS[(seed >>> 5) % TRAIT_MOUTHS.length],")

sub('src/sprites.js',
    "  const starlitEyes = typeof starlitEyesMarkup === 'function' ? starlitEyesMarkup(expr, baby, delay, c) : null;",
    "  const starlitEyes = typeof starlitEyesMarkup === 'function' ? starlitEyesMarkup(expr, baby, delay, c, eyeStyle) : null;")

# ----------------------------------------------------------- starlit-look.js
old_starlit = """function starlitEyesMarkup(expr, baby, delay, c) {
  const rx = baby ? 9 : 8.4;
  const ry = baby ? 11.4 : 10.8;
  const eye = (x) => `
    <g class="b-eye" style="animation-delay:${delay}s">
      <ellipse cx="${x}" cy="59.5" rx="${rx}" ry="${ry}" fill="#fdfbff"/>
      <ellipse cx="${x}" cy="59.5" rx="${rx}" ry="${ry}" fill="none" stroke="#241540" stroke-width="1.7"/>
      <ellipse cx="${x}" cy="60.4" rx="${rx - 2.2}" ry="${ry - 2}" fill="${STARLIT.mid}"/>
      <ellipse cx="${x}" cy="61.4" rx="${rx - 4.2}" ry="${ry - 4}" fill="#1c1030"/>
      <circle cx="${x + 2.8}" cy="54" r="${baby ? 3.2 : 2.9}" fill="#ffffff"/>
      <circle cx="${x - 2.8}" cy="65.2" r="1.6" fill="${STARLIT.light}" opacity=".8"/>
      <path d="M${x + 5.6} 49.6l.8 2.1 2.1.8-2.1.8-.8 2.1-.8-2.1-2.1-.8 2.1-.8Z" fill="#ffffff" opacity=".95"/>
    </g>`;
  if (expr === 'sleep') {
    return `<path d="M38 59q9 7 17 0" stroke="#241540" stroke-width="3.4" fill="none" stroke-linecap="round"/>
      <path d="M65 59q9 7 17 0" stroke="#241540" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
  }
  if (expr === 'love') {
    const heart = (x) => `<path d="M${x} 53.5c-4-5.3-11-2.3-11 3.2 0 5.4 11 10.9 11 10.9s11-5.5 11-10.9c0-5.5-7-8.5-11-3.2Z" fill="${STARLIT.pink}" stroke="#241540" stroke-width="1.6"/>`;
    return heart(47) + heart(73);
  }
  return eye(47) + eye(73);
}"""

new_starlit = """function starlitEyesMarkup(expr, baby, delay, c, style) {
  const st = style || 'classic';
  const rx = baby ? 9 : 8.4;
  const ry = baby ? 11.4 : 10.8;
  const ink = '#241540';
  const mid = STARLIT.mid;
  const light = STARLIT.light;
  const sclera = (x, w = rx, h = ry) => `<ellipse cx="${x}" cy="59.5" rx="${w}" ry="${h}" fill="#fdfbff"/>`;
  const rim = (x, w = rx, h = ry) => `<ellipse cx="${x}" cy="59.5" rx="${w}" ry="${h}" fill="none" stroke="${ink}" stroke-width="1.7"/>`;
  const glossy = (x) => `<ellipse cx="${x}" cy="60.4" rx="${rx - 2.2}" ry="${ry - 2}" fill="${mid}"/>`
    + `<ellipse cx="${x}" cy="61.4" rx="${rx - 4.2}" ry="${ry - 4}" fill="#1c1030"/>`
    + `<circle cx="${x + 2.8}" cy="54" r="${baby ? 3.2 : 2.9}" fill="#ffffff"/>`
    + `<circle cx="${x - 2.8}" cy="65.2" r="1.6" fill="${light}" opacity=".8"/>`;
  const spark = (x) => `<path d="M${x + 5.6} 49.6l.8 2.1 2.1.8-2.1.8-.8 2.1-.8-2.1-2.1-.8 2.1-.8Z" fill="#ffffff" opacity=".95"/>`;
  const white = (x) => sclera(x) + glossy(x) + rim(x) + spark(x);
  /* Every Studio eye style is drawn here, because this is the face the vector
     sprites actually wear. A style the studio does not know falls back to the
     glossy default rather than drawing nothing. */
  const shape = (x) => {
    switch (st) {
      case 'button':
        return sclera(x) + `<circle cx="${x}" cy="60" r="${rx - 1.9}" fill="${mid}"/><circle cx="${x + 2.3}" cy="55.8" r="2" fill="#fff"/>` + rim(x);
      case 'dot':
        return `<circle cx="${x}" cy="60" r="3.2" fill="${ink}"/><circle cx="${x + 1}" cy="58.6" r=".9" fill="#fff" opacity=".9"/>`;
      case 'spiral':
        return sclera(x) + `<path d="M${x} 60a5 5 0 1 0 4-4 3 3 0 1 0 2 3" fill="none" stroke="${ink}" stroke-width="1.9" stroke-linecap="round"/>` + rim(x);
      case 'glow':
        return `<ellipse cx="${x}" cy="59.5" rx="${rx + 1.6}" ry="${ry + 1.4}" fill="${light}" opacity=".22"/>`
          + `<ellipse cx="${x}" cy="59.5" rx="${rx - .6}" ry="${ry - .4}" fill="${light}" opacity=".92"/>`
          + `<ellipse cx="${x}" cy="59.8" rx="${rx - 3.6}" ry="${ry - 3.4}" fill="#fff"/>` + rim(x);
      case 'ring':
        return sclera(x) + `<ellipse cx="${x}" cy="60" rx="${rx - 2.6}" ry="${ry - 2.4}" fill="none" stroke="${mid}" stroke-width="2.8"/>`
          + `<circle cx="${x}" cy="60.2" r="1.9" fill="${ink}"/><circle cx="${x + 1.6}" cy="56.6" r="1.5" fill="#fff"/>` + rim(x);
      case 'wink':
        return x < 60 ? white(x) : `<path d="M${x - 6} 60q6 6 12 0" stroke="${ink}" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M${x + 6} 58.6l3.4-2.4" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>`;
      case 'sparkle':
        return white(x) + `<path d="M${x - 6.4} 53.4l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6Z" fill="#fff"/>`;
      case 'sleepy':
        return sclera(x) + `<ellipse cx="${x}" cy="62.5" rx="${rx - 2.6}" ry="${ry - 4.4}" fill="${mid}"/><circle cx="${x}" cy="62.5" r="2.4" fill="#1c1030"/>`
          + `<path d="M${x - rx - .4} 57.6q${rx + .4} ${-ry * .9} ${rx * 2 + .8} 0" fill="none" stroke="${ink}" stroke-width="3.2" stroke-linecap="round"/>` + rim(x);
      case 'wide':
        return sclera(x, rx + 1.3, ry + 1.1) + glossy(x) + `<circle cx="${x - 1.6}" cy="63" r="2.2" fill="#fff" opacity=".5"/>` + rim(x, rx + 1.3, ry + 1.1);
      case 'star':
        return sclera(x) + `<path d="M${x} 52.4l2.9 5.4 5.9.7-4.3 4.1 1.1 5.9-5.6-2.9-5.6 2.9 1.1-5.9-4.3-4.1 5.9-.7Z" fill="${mid}" stroke="${ink}" stroke-width="1.2"/>` + rim(x);
      case 'heart':
        return sclera(x) + `<path d="M${x} 56.2c-3.4-4.6-9.4-2-9.4 2.7 0 4.6 9.4 9.3 9.4 9.3s9.4-4.7 9.4-9.3c0-4.7-6-7.3-9.4-2.7Z" fill="${STARLIT.pink}" stroke="${ink}" stroke-width="1.5"/><circle cx="${x + 2.6}" cy="56" r="1.5" fill="#fff" opacity=".9"/>` + rim(x);
      case 'anime':
        return sclera(x, rx + .6, ry + .8) + glossy(x) + `<path d="M${x - rx} 50.6q${rx} -4.4 ${rx * 2} .8" fill="none" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/>` + rim(x, rx + .6, ry + .8);
      case 'lashes':
        return white(x) + `<path d="M${x + 6.4} 51.4l3.6-2.2M${x + 7.6} 55.4l3.8-1M${x + 7.4} 59.6l3.6 2" stroke="${ink}" stroke-width="1.7" stroke-linecap="round"/>`;
      case 'pixel':
        return `<rect x="${x - 5}" y="54" width="10" height="11" fill="${ink}"/><rect x="${x - 3}" y="56" width="4" height="4" fill="#fff"/><rect x="${x + 1}" y="61" width="2" height="2" fill="${light}"/>`;
      case 'teary':
        return white(x) + `<path d="M${x - 3} 70c-2.4 3.2-2.2 5.4.2 5.4s2.8-2.2.2-5.4Z" fill="#9fdcff" opacity=".9" stroke="${ink}" stroke-width=".7"/>`;
      case 'cross':
        return `<path d="M${x - 5.4} 55.4l10.8 9.2M${x + 5.4} 55.4l-10.8 9.2" stroke="${ink}" stroke-width="2.8" stroke-linecap="round"/>`;
      case 'galaxy':
        return `<ellipse cx="${x}" cy="60" rx="${rx - 1}" ry="${ry - 1.4}" fill="#1b0f3a"/><circle cx="${x - 2.6}" cy="56.4" r="1" fill="#fff"/><circle cx="${x + 2.8}" cy="62.6" r=".9" fill="${light}"/><circle cx="${x + .8}" cy="59" r=".7" fill="${STARLIT.tip}"/>` + rim(x);
      case 'flame':
        return `<path d="M${x} 51.6c3.6 4 5 6.6 5 9.2a5 5 0 0 1-10 0c0-2.2 1-3.4 2-4.6.4 1.4 1 2 2 2.2-.6-2.4-.4-4.4 1-6.8Z" fill="${STARLIT.tip}" stroke="${ink}" stroke-width="1.3"/><path d="M${x} 60.8c1.6 1.6 2 2.6 2 3.6a2 2 0 0 1-4 0c0-1 .4-1.8 1-2.6Z" fill="#fff" opacity=".8"/>` + rim(x);
      case 'lens':
        return sclera(x) + `<ellipse cx="${x}" cy="60.4" rx="${rx - 2.2}" ry="${ry - 2}" fill="${mid}"/><circle cx="${x}" cy="60.4" r="3.4" fill="#1c1030"/><circle cx="${x}" cy="60.4" r="6" fill="none" stroke="${light}" stroke-width="1" opacity=".8"/><circle cx="${x}" cy="60.4" r="8" fill="none" stroke="${light}" stroke-width=".8" opacity=".5"/><circle cx="${x + 3.4}" cy="55.2" r="2" fill="#fff"/>` + rim(x);
      case 'half':
        return white(x) + `<path d="M${x - rx - .4} 57.2q${rx + .4} -4.6 ${rx * 2 + .8} 0" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>`;
      case 'cat':
        return sclera(x) + `<ellipse cx="${x}" cy="60.2" rx="${rx - 3.6}" ry="${ry - 2.4}" fill="${mid}"/><ellipse cx="${x}" cy="60.4" rx="1.7" ry="${ry - 3.2}" fill="#0b0618"/><circle cx="${x + 2.4}" cy="53.8" r="2.2" fill="#fff"/>` + rim(x);
      case 'gleam':
        return `<ellipse cx="${x}" cy="59.4" rx="${rx - .6}" ry="3.4" fill="${ink}"/><ellipse cx="${x - 1}" cy="58.2" rx="3.2" ry="1.5" fill="#fff" opacity=".92"/><circle cx="${x + 5.6}" cy="52" r="1.5" fill="#fff" opacity=".8"/>`;
      default:
        return white(x);
    }
  };
  const eye = (x) => `<g class="b-eye" style="animation-delay:${delay}s">${shape(x)}</g>`;
  if (expr === 'sleep') {
    return `<path d="M38 59q9 7 17 0" stroke="#241540" stroke-width="3.4" fill="none" stroke-linecap="round"/>
      <path d="M65 59q9 7 17 0" stroke="#241540" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
  }
  if (expr === 'love') {
    const heart = (x) => `<path d="M${x} 53.5c-4-5.3-11-2.3-11 3.2 0 5.4 11 10.9 11 10.9s11-5.5 11-10.9c0-5.5-7-8.5-11-3.2Z" fill="${STARLIT.pink}" stroke="#241540" stroke-width="1.6"/>`;
    return heart(47) + heart(73);
  }
  return eye(47) + eye(73);
}"""
sub('src/starlit-look.js', old_starlit, new_starlit)

# ----------------------------------------------------------------- state.js
sub('src/state.js',
    "    eyes: typeof EYE_STYLES !== 'undefined' && EYE_STYLES[s.eyes] ? s.eyes : 'classic',\n"
    "    nose:",
    "    eyes: s.eyes === 'breed' || (typeof EYE_STYLES !== 'undefined' && EYE_STYLES[s.eyes]) ? s.eyes : 'breed',\n"
    "    mouth: typeof MOUTH_STYLES !== 'undefined' && MOUTH_STYLES[s.mouth] ? s.mouth : 'breed',\n"
    "    iris: typeof s.iris === 'string' && /^#[0-9a-f]{6}$/i.test(s.iris) ? s.iris : null,\n"
    "    nose:")

sub('src/state.js',
    "    if (patch.eyes && typeof EYE_STYLES !== 'undefined' && EYE_STYLES[patch.eyes]) s.eyes = patch.eyes;",
    "    if (patch.eyes !== undefined) {\n"
    "      if (patch.eyes === null || patch.eyes === 'breed') delete s.eyes;\n"
    "      else if (typeof EYE_STYLES !== 'undefined' && EYE_STYLES[patch.eyes]) s.eyes = patch.eyes;\n"
    "    }\n"
    "    if (patch.mouth !== undefined) {\n"
    "      if (patch.mouth === null || patch.mouth === 'breed') delete s.mouth;\n"
    "      else if (typeof MOUTH_STYLES !== 'undefined' && MOUTH_STYLES[patch.mouth]) s.mouth = patch.mouth;\n"
    "    }\n"
    "    if (patch.iris !== undefined) {\n"
    "      const iris = safeHexColor(patch.iris, null);\n"
    "      if (iris) s.iris = iris;\n"
    "      else delete s.iris;\n"
    "    }")

# ---------------------------------------------------------- screens/studio.js
sub('src/screens/studio.js',
    "    <div class=\"section-title\"><h2>Eyes</h2></div>\n"
    "    <div class=\"style-picker\" data-eyes></div>\n",
    "    <div class=\"section-title\"><h2>Eyes</h2><span>shape, iris colour, or the rolled face</span></div>\n"
    "    <div class=\"style-picker\" data-eyes></div>\n"
    "    <div class=\"custom-maker-row\" style=\"margin:2px 0 12px;align-items:center\">\n"
    "      <label class=\"color-field\"><input type=\"color\" data-iris><span class=\"cf-meta\"><b>Iris</b><i data-iris-hex></i></span></label>\n"
    "      <button class=\"btn btn-ghost btn-sm\" type=\"button\" data-face-reset>\\u{1F3B2} Rolled face</button>\n"
    "    </div>\n"
    "\n"
    "    <div class=\"section-title\"><h2>Mouth</h2><span>expression you choose</span></div>\n"
    "    <div class=\"style-picker\" data-mouths></div>\n")

sub('src/screens/studio.js',
    "        root.querySelector('[data-eyes]').innerHTML = EYE_STYLE_KEYS.map((k) => `\n"
    "          <button class=\"style-opt ${(t.eyes || 'classic') === k ? 'on' : ''}\" data-eye-style=\"${k}\"><span class=\"sw acc\">${EYE_STYLES[k].icon}</span>${EYE_STYLES[k].name}</button>`).join('');\n"
    "        root.querySelectorAll('[data-eye-style]').forEach((b) => {\n"
    "          b.addEventListener('click', () => { Actions.customize(t.id, { eyes: b.dataset.eyeStyle }); paint(); Sfx.pop(); });\n"
    "        });\n",
    "        const chosenEyes = t.eyes && EYE_STYLES[t.eyes] ? t.eyes : 'breed';\n"
    "        root.querySelector('[data-eyes]').innerHTML = `<button class=\"style-opt ${chosenEyes === 'breed' ? 'on' : ''}\" data-eye-style=\"breed\"><span class=\"sw acc\">\\u{1F3B2}</span>Rolled</button>` + EYE_STYLE_KEYS.map((k) => `\n"
    "          <button class=\"style-opt ${chosenEyes === k ? 'on' : ''}\" data-eye-style=\"${k}\"><span class=\"sw acc\">${EYE_STYLES[k].icon}</span>${EYE_STYLES[k].name}</button>`).join('');\n"
    "        root.querySelectorAll('[data-eye-style]').forEach((b) => {\n"
    "          b.addEventListener('click', () => { Actions.customize(t.id, { eyes: b.dataset.eyeStyle }); paint(); Sfx.pop(); });\n"
    "        });\n"
    "        /* Iris colour is its own choice, so a custom face survives a dye job. */\n"
    "        const faceRoll = spriteTraits(t);\n"
    "        const irisInput = root.querySelector('[data-iris]');\n"
    "        const irisHexOut = root.querySelector('[data-iris-hex]');\n"
    "        if (irisInput) {\n"
    "          irisInput.value = faceRoll.iris;\n"
    "          if (irisHexOut) irisHexOut.textContent = String(faceRoll.iris).toUpperCase();\n"
    "          irisInput.onchange = () => { Actions.customize(t.id, { iris: irisInput.value }); paint(); Sfx.pop(); };\n"
    "        }\n"
    "        const chosenMouth = t.mouth && MOUTH_STYLES[t.mouth] ? t.mouth : 'breed';\n"
    "        root.querySelector('[data-mouths]').innerHTML = MOUTH_STYLE_KEYS.map((k) => `\n"
    "          <button class=\"style-opt ${chosenMouth === k ? 'on' : ''}\" data-mouth-style=\"${k}\"><span class=\"sw acc\">${MOUTH_STYLES[k].icon}</span>${MOUTH_STYLES[k].name}</button>`).join('');\n"
    "        root.querySelectorAll('[data-mouth-style]').forEach((b) => {\n"
    "          b.addEventListener('click', () => { Actions.customize(t.id, { mouth: b.dataset.mouthStyle }); paint(); Sfx.pop(); });\n"
    "        });\n"
    "        root.querySelector('[data-face-reset]').addEventListener('click', () => {\n"
    "          Actions.customize(t.id, { eyes: 'breed', mouth: 'breed', iris: null });\n"
    "          paint();\n"
    "          Sfx.pop();\n"
    "        });\n")

# ------------------------------------------------------------- data-stats.js
sub('src/data-stats.js',
    "window.PUFFLE_BRUTE_PROFILE = { hp: 200, atk: 44, def: 30, mag: 24, spd: 30, family: null, level: 8, tier: 'brute' };",
    "window.PUFFLE_BRUTE_PROFILE = { hp: 200, atk: 44, def: 30, mag: 24, spd: 30, family: null, level: 8, tier: 'brute', crit: 0.14, dodge: 0.08, winChance: 0 };")

# ----------------------------------------------------------- games-arcade.js
sub('src/games-arcade.js',
    "  const opponentButton = (s) => {\n"
    "    const tier = typeof spriteRarity === 'function' ? spriteRarity(s) : null;\n"
    "    const odds = oddsFor(typeof puffleBattleProfile === 'function' ? puffleBattleProfile(s) : null);\n"
    "    const win = winFor(s);",
    "  /* Trait chips for the picker: every rival shows its own crit and dodge so a\n"
    "     Brave or Playful opponent reads differently before the fight starts. */\n"
    "  const traitChips = (profile) => {\n"
    "    const crit = typeof puffleCritChance === 'function' ? puffleCritChance(profile) : 0;\n"
    "    const dodge = typeof puffleDodgeChance === 'function' ? puffleDodgeChance(profile) : 0;\n"
    "    return `${crit ? `<span class=\"chip\" style=\"font-size:10px\" title=\"Chance this rival crits you for double hearts\">\\u26A1 ${Math.round(crit * 100)}% crit</span>` : ''}`\n"
    "      + `${dodge ? `<span class=\"chip\" style=\"font-size:10px\" title=\"Chance this rival slips your clean strike\">\\u{1F4A8} ${Math.round(dodge * 100)}% dodge</span>` : ''}`;\n"
    "  };\n"
    "  const opponentButton = (s) => {\n"
    "    const tier = typeof spriteRarity === 'function' ? spriteRarity(s) : null;\n"
    "    const profile = typeof puffleBattleProfile === 'function' ? puffleBattleProfile(s) : null;\n"
    "    const odds = oddsFor(profile);\n"
    "    const win = winFor(s);")

sub('src/games-arcade.js',
    "<span class=\"duel-pick-odds\" style=\"display:flex;flex-wrap:wrap;gap:4px;margin-top:4px\">${odds}</span>",
    "<span class=\"duel-pick-odds\" style=\"display:flex;flex-wrap:wrap;gap:4px;margin-top:4px\">${odds}${traitChips(profile)}</span>")

sub('src/games-arcade.js',
    "<div class=\"row\" style=\"justify-content:center;gap:5px;margin-bottom:4px\" data-duel-brute-odds>${oddsFor(window.PUFFLE_BRUTE_PROFILE)}</div>",
    "<div class=\"row\" style=\"justify-content:center;gap:5px;margin-bottom:4px;flex-wrap:wrap\" data-duel-brute-odds>${oddsFor(window.PUFFLE_BRUTE_PROFILE)}${traitChips(window.PUFFLE_BRUTE_PROFILE)}</div>")

sub('src/games-arcade.js',
    "    const oppArt = opponent.brute\n"
    "      ? '<span class=\"duel-art duel-brute\">\\u{1F479}</span>'\n"
    "      : `<span class=\"duel-art duel-rival\">${spriteSVG(opponent, { expr: 'happy' })}</span>`;\n"
    "    board.innerHTML = `<div class=\"duel-stage\">",
    "    const oppArt = opponent.brute\n"
    "      ? '<span class=\"duel-art duel-brute\">\\u{1F479}</span>'\n"
    "      : `<span class=\"duel-art duel-rival\">${spriteSVG(opponent, { expr: 'happy' })}</span>`;\n"
    "    /* Profiles are read before the stage is drawn so the HUD can name the\n"
    "       rival's own crit and dodge chances. */\n"
    "    const playerProfile = typeof puffleBattleProfile === 'function' ? puffleBattleProfile(player) : null;\n"
    "    const enemyProfile = opponent.brute ? window.PUFFLE_BRUTE_PROFILE : (typeof puffleBattleProfile === 'function' ? puffleBattleProfile(opponent) : null);\n"
    "    const critChance = typeof puffleCritChance === 'function' ? puffleCritChance(playerProfile) : 0;\n"
    "    const dodgeChance = typeof puffleDodgeChance === 'function' ? puffleDodgeChance(playerProfile) : 0;\n"
    "    const enemyCritChance = typeof puffleCritChance === 'function' ? puffleCritChance(enemyProfile) : 0;\n"
    "    const enemyDodgeChance = typeof puffleDodgeChance === 'function' ? puffleDodgeChance(enemyProfile) : 0;\n"
    "    board.innerHTML = `<div class=\"duel-stage\">")

sub('src/games-arcade.js',
    "          <span class=\"duel-label\">${esc(oppName)}</span>\n"
    "          ${oppArt}",
    "          <span class=\"duel-label\">${esc(oppName)}</span>\n"
    "          <span class=\"duel-traits tiny\">${enemyCritChance ? `\\u26A1 ${Math.round(enemyCritChance * 100)}% crit` : ''}${enemyCritChance && enemyDodgeChance ? ' \\u00B7 ' : ''}${enemyDodgeChance ? `\\u{1F4A8} ${Math.round(enemyDodgeChance * 100)}% dodge` : ''}</span>\n"
    "          ${oppArt}")

sub('src/games-arcade.js',
    "    const ENEMY_MAX = 100;\n"
    "    /* The bar is the opponent's resolve pool, the strike is this sprite's power\n"
    "       against it, and the family chart decides whether that lands hard. */\n"
    "    const playerProfile = typeof puffleBattleProfile === 'function' ? puffleBattleProfile(player) : null;\n"
    "    const enemyProfile = opponent.brute ? window.PUFFLE_BRUTE_PROFILE : (typeof puffleBattleProfile === 'function' ? puffleBattleProfile(opponent) : null);\n"
    "    const strikePercent = typeof puffleStrikePercent === 'function' ? puffleStrikePercent(playerProfile, enemyProfile) : 22;\n"
    "    /* Trait rolls: a Brave puffle's crits land, a Playful one slips hits. */\n"
    "    const critChance = typeof puffleCritChance === 'function' ? puffleCritChance(playerProfile) : 0;\n"
    "    const dodgeChance = typeof puffleDodgeChance === 'function' ? puffleDodgeChance(playerProfile) : 0;\n"
    "    const withCrit = (amount) => (Math.random() < critChance ? Math.round(amount * 1.6) : amount);",
    "    const ENEMY_MAX = 100;\n"
    "    /* The bar is the opponent's resolve pool, the strike is this sprite's power\n"
    "       against it, and the family chart decides whether that lands hard. */\n"
    "    const strikePercent = typeof puffleStrikePercent === 'function' ? puffleStrikePercent(playerProfile, enemyProfile) : 22;\n"
    "    /* Trait rolls: a Brave puffle's crits land, a Playful one slips hits. */\n"
    "    const withCrit = (amount) => (Math.random() < critChance ? Math.round(amount * 1.6) : amount);\n"
    "    /* The rival's own dodge: a clean strike can be slipped entirely. */\n"
    "    const enemyDodges = () => {\n"
    "      if (Math.random() >= enemyDodgeChance) return false;\n"
    "      score += 2;\n"
    "      charge(4);\n"
    "      pulse(`${oppName} slips the hit \\u2014 dodged!`, 'bad');\n"
    "      Sfx.tick();\n"
    "      return true;\n"
    "    };")

sub('src/games-arcade.js',
    "        const perfectHit = Math.round(strikePercent * 1.4);\n"
    "        if (Math.random() < critChance) {",
    "        const perfectHit = Math.round(strikePercent * 1.4);\n"
    "        if (enemyDodges()) {\n"
    "          /* the rival read it and slipped away */\n"
    "        } else if (Math.random() < critChance) {")

sub('src/games-arcade.js',
    "        damage(withCrit(Math.max(6, Math.round(strikePercent * 0.8))));",
    "        if (!enemyDodges()) damage(withCrit(Math.max(6, Math.round(strikePercent * 0.8))));")

sub('src/games-arcade.js',
    "      } else {\n"
    "        playerHp -= 1;\n"
    "        pulse(`${oppName} lands a heavy hit!`, 'bad');\n"
    "        Sfx.error();\n"
    "        tapHaptic(24);\n"
    "      }",
    "      } else if (Math.random() < enemyCritChance) {\n"
    "        /* The rival's crit takes two hearts: fights cut both ways. */\n"
    "        playerHp -= 2;\n"
    "        score = Math.max(0, score - 2);\n"
    "        pulse(`\\u{1F4A5} ${oppName} lands a critical hit!`, 'bad');\n"
    "        burstOn(heartsEl, ['\\u{1F4A5}', '\\u{1F494}'], 6);\n"
    "        Sfx.error();\n"
    "        tapHaptic(34);\n"
    "      } else {\n"
    "        playerHp -= 1;\n"
    "        pulse(`${oppName} lands a heavy hit!`, 'bad');\n"
    "        Sfx.error();\n"
    "        tapHaptic(24);\n"
    "      }")

# --------------------------------------------------------------- index.html
sub('index.html', 'src/data-stats.js?v=9', 'src/data-stats.js?v=10')
sub('index.html', 'src/sprites.js?v=5.3.5', 'src/sprites.js?v=5.3.6')
sub('index.html', 'src/starlit-look.js?v=4.9.80', 'src/starlit-look.js?v=4.9.81')
sub('index.html', 'src/state.js?v=5.4.10', 'src/state.js?v=5.4.11')
sub('index.html', 'src/games-arcade.js?v=80', 'src/games-arcade.js?v=81')
sub('index.html', 'src/screens/studio.js?v=4.9.77', 'src/screens/studio.js?v=4.9.78')

print('patched ok')
