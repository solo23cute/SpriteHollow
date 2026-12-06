/* Sprite Puffles artwork.

   Sixteen body builds, thirty-three species trait sets and twenty-three variant
   finishes. Every row is drawn from its species build plus its variant, so the
   catalogue never recolours one creature into another. All gradient and clip ids
   are per-instance: a grid of 60 cards cannot collide. */

(function registerSpritePufflesArt() {
  let seq = 0;

  const BODIES = {
    orb: 'M60 30c19 0 34 15 34 34S79 100 60 100 26 85 26 64s15-34 34-34Z',
    droplet: 'M60 24c6 0 11 5 17 14 8 12 13 21 13 30 0 15-13 27-30 27S30 83 30 68c0-9 5-18 13-30 6-9 11-14 17-14Z',
    boulder: 'M60 32l16 4 10 12 2 15-7 14-12 7-17 2-15-7-9-13 1-17 11-13Z',
    flame: 'M60 22c9 8 15 14 18 22 4 10 10 15 10 24 0 15-13 25-28 25S32 83 32 68c0-8 5-13 10-21 5-9 10-17 18-25Z',
    cloud: 'M42 40c2-10 12-16 22-13 4-6 14-7 20-2 8 1 13 8 11 15 8 4 9 16 2 21-3 8-12 12-21 10-3 7-13 10-20 6-9 2-18-3-20-12-8-4-9-16-2-21 1-3 4-5 8-4Z',
    wisp: 'M60 26c17 0 30 13 30 30 0 10-4 15-4 23 0 9-11 13-16 6-4-6-10-6-14 0-5 8-16 4-16-5 0-9-4-14-4-24 0-17 7-30 24-30Z',
    bean: 'M44 34c12-9 31-8 39 5 8 14 0 30-13 37-13 7-31 2-36-12-4-12 1-21 10-30Z',
    sphere: 'M60 26c20 0 35 16 35 37S80 101 60 101 25 86 25 63 40 26 60 26Z',
    peanut: 'M42 30c12-5 24 2 26 13 1 7 9 8 13 14 8 13 0 31-15 34-12 3-24-4-26-15-1-7-8-10-10-18-3-11 2-24 12-28Z',
    teardrop: 'M60 24c8 0 15 8 21 19 6 11 9 19 9 27 0 14-13 24-30 24S30 84 30 70c0-8 3-16 9-27 6-11 13-19 21-19Z',
    tank: 'M34 36h52c5 0 8 4 8 9v34c0 9-6 14-15 14H41c-9 0-15-5-15-14V45c0-5 3-9 8-9Z',
    llama: 'M44 30c6 0 10 4 10 10 0 4-2 7-5 9 8 2 13 9 13 17v20c0 6-4 10-10 10H40c-6 0-10-4-10-10V56c0-9 6-16 14-18-2-2-3-5-3-8 0-6 5-10 11-10Z',
    banana: 'M40 30c10-8 25-7 34 3 8 9 9 22 3 32-5 10-16 15-27 13-11-2-19-11-20-22-1-7 2-14 7-19 1-1 2-4 3-7Z',
    crystal: 'M60 20l20 12 10 22-8 26-22 18-22-18-8-26 10-22Z',
    comet: 'M45 26c15-5 31 4 34 19 3 14-8 27-22 28-14 1-26-10-26-24 0-10 6-19 14-23Z',
    dragon: 'M48 30c10-6 24-4 32 5 6 7 8 16 6 25-2 10-9 18-19 22l-13 5-13-8c-9-6-14-16-12-27 1-9 8-17 19-22Z',
  };

  const CENTERS = {
    orb: [60, 66, 34, 34], droplet: [60, 68, 30, 33], boulder: [60, 66, 35, 31],
    flame: [60, 67, 28, 34], cloud: [60, 64, 38, 30], wisp: [60, 65, 30, 35],
    bean: [60, 66, 34, 31], sphere: [60, 64, 35, 36], peanut: [60, 64, 29, 35],
    teardrop: [60, 66, 30, 34], tank: [60, 65, 31, 29], llama: [52, 66, 24, 30],
    banana: [60, 64, 31, 33], crystal: [60, 64, 30, 40], comet: [60, 64, 33, 33],
    dragon: [60, 66, 33, 34],
  };

  function esc(value) {
    return String(value === undefined || value === null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function mix(hex, other, amount) {
    const parse = (value) => {
      const text = String(value || '').replace('#', '');
      const full = text.length === 3 ? text.split('').map((ch) => ch + ch).join('') : text.padEnd(6, '0').slice(0, 6);
      return [parseInt(full.slice(0, 2), 16) || 0, parseInt(full.slice(2, 4), 16) || 0, parseInt(full.slice(4, 6), 16) || 0];
    };
    const a = parse(hex);
    const b = parse(other);
    return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * amount).toString(16).padStart(2, '0')).join('');
  }

  const VARIANT_TINT = {
    normal: null, shiny: '#FFF6C9', gold: '#FFD24A', gummy: '#FF9AD5', quack: '#FFD54F',
    rainbow: '#FFFFFF', crystal: '#B3F7FF', neon: '#39FF88', shadow: '#2A1840',
    radioactive: '#9CFF3B', gem: '#C77DFF', holofoil: '#BFE9FF', galaxy: '#241447',
    cube: '#9FD8FF', diamond: '#DFFBFF', prismatic: '#FFB3F0', corrupted: '#6B0F1A',
    void: '#0B0618', celestial: '#9AD9FF', cosmic: '#3B1E78', divine: '#FFF0B8',
    infinite: '#6DFFE3', nexus: '#FFB86B',
  };

  function paletteFor(creature, variantKey) {
    const tint = VARIANT_TINT[variantKey];
    if (!tint) return { body: creature.body, light: creature.light, deep: creature.deep, accent: creature.accent, eye: creature.eye, variant: variantKey };
    let body = creature.body;
    let light = creature.light;
    let deep = creature.deep;
    let accent = creature.accent;
    if (variantKey === 'gold') { body = '#F4C542'; light = '#FFF3C4'; deep = '#8A5A00'; accent = '#FFEA9E'; }
    else if (variantKey === 'shadow' || variantKey === 'void') { body = mix(creature.body, '#160C28', 0.72); light = mix(creature.light, '#4A3F6B', 0.6); deep = '#080410'; accent = variantKey === 'void' ? '#B388FF' : mix(creature.accent, '#9B6BFF', 0.5); }
    else if (variantKey === 'corrupted') { body = mix(creature.body, '#3A0A14', 0.6); light = '#FF8A80'; deep = '#1A0208'; accent = '#FF1744'; }
    else if (variantKey === 'radioactive') { body = '#8BC34A'; light = '#F1FFB8'; deep = '#33691E'; accent = '#C6FF00'; }
    else if (variantKey === 'galaxy' || variantKey === 'cosmic') { body = mix(creature.body, '#241447', 0.78); light = '#C9B8FF'; deep = '#0B0618'; accent = variantKey === 'cosmic' ? '#7CFFEA' : '#FFD166'; }
    else if (variantKey === 'divine' || variantKey === 'celestial') { body = mix(creature.body, '#FFF6D8', 0.45); light = '#FFFFFF'; deep = mix(creature.deep, '#B08A20', 0.35); accent = '#FFE79A'; }
    else if (variantKey === 'crystal' || variantKey === 'diamond' || variantKey === 'gem') { body = mix(creature.body, '#E8FFFF', 0.55); light = '#FFFFFF'; deep = mix(creature.deep, '#5AC8D8', 0.35); accent = '#E1BEE7'; }
    else if (variantKey === 'neon') { body = mix(creature.body, '#0D1B1E', 0.42); light = mix(creature.light, '#39FF88', 0.5); deep = '#04120C'; accent = '#39FF88'; }
    return { body, light, deep, accent, eye: creature.eye, variant: variantKey };
  }

  function bodyFor(build) {
    const key = BODIES[build] ? build : 'orb';
    return `<path d="${BODIES[key]}" fill="url(#BODY)" stroke="DEEP" stroke-width="2.1"/>`;
  }

  function bodyShape(build, attrs) {
    const key = BODIES[build] ? build : 'orb';
    return `<path d="${BODIES[key]}" ${attrs || ''}/>`;
  }

  function centerFor(build) {
    return CENTERS[build] || CENTERS.orb;
  }

  /* ---- species traits ---------------------------------------------------- */

  function traitBack(key, p, head) {
    switch (key) {
      case 'wing-nubs':
        return `<g fill="${p.light}" stroke="${p.deep}" stroke-width="1.2"><path d="M30 58c-9-3-14 2-13 9 6 4 11 3 15-2Z"/><path d="M90 58c9-3 14 2 13 9-6 4-11 3-15-2Z"/></g>`;
      case 'dragon-wings':
        return `<g fill="${p.accent}" opacity=".55" stroke="${p.deep}" stroke-width="1.4"><path d="M34 52C16 30 0 36 0 56c12 0 18 9 20 20 4-9 8-12 14-8Z"/><path d="M86 52c18-22 34-16 34 4-12 0-18 9-20 20-4-9-8-12-14-8Z"/><path d="M14 52c6 8 8 15 6 22M106 52c-6 8-8 15-6 22" fill="none" stroke="${p.deep}" stroke-width=".9" opacity=".7"/></g>`;
      case 'sheet-drape':
        return `<path d="M32 84c6 12 14 18 28 18s22-6 28-18c-8 4-18 6-28 6s-20-2-28-6Z" fill="${p.light}" stroke="${p.deep}" stroke-width="1.4"/>`;
      case 'wisp-tail':
        return `<path d="M60 92c-6 8-14 12-20 9 3-4 3-8 1-12 6 1 13-1 19-7Z" fill="${p.body}" stroke="${p.deep}" stroke-width="1.4"/>`;
      case 'spade-tail':
        return `<path d="M92 84c9 1 14 6 12 12-3-2-7-2-10 0 1-5-1-8-4-10Z" fill="${p.accent}" stroke="${p.deep}" stroke-width="1.2"/>`;
      case 'cape':
      case 'robe':
        return `<path d="M36 48c-7 16-9 30-8 46 10 7 54 7 64 0 1-16-1-30-8-46-10 8-38 8-48 0Z" fill="${p.accent}" opacity=".72" stroke="${p.deep}" stroke-width="1.4"/>`;
      case 'demon-wings':
        return `<g fill="${p.deep}" opacity=".85" stroke="${p.deep}" stroke-width="1.2"><path d="M36 54C22 40 10 42 6 52c10 2 14 8 16 16 5-4 9-4 14 0Z"/><path d="M84 54c14-14 26-12 30-2-10 2-14 8-16 16-5-4-9-4-14 0Z"/></g>`;
      case 'comet-trail':
        return `<g fill="${p.accent}" opacity=".55"><path d="M30 74L4 88l26-4Z"/><path d="M34 84L10 104l28-8Z"/><circle cx="18" cy="96" r="2.6"/></g>`;
      case 'orbit-orbs':
        return `<g fill="${p.accent}" stroke="${p.deep}" stroke-width=".8"><circle cx="24" cy="52" r="4"/><circle cx="97" cy="70" r="3.2"/><circle cx="30" cy="90" r="2.6"/></g>`;
      case 'zero-ring':
        return `<ellipse cx="60" cy="66" rx="47" ry="15" fill="none" stroke="${p.accent}" stroke-width="2" opacity=".7" transform="rotate(-14 60 66)"/>`;
      case 'rune-ring':
        return `<g fill="none" stroke="${p.accent}" stroke-width="1.4" opacity=".8"><circle cx="60" cy="64" r="44" stroke-dasharray="3 7"/><circle cx="60" cy="64" r="50" stroke-dasharray="1 12"/></g>`;
      case 'hex-halo':
        return `<g fill="none" stroke="${p.accent}" stroke-width="1.6" opacity=".85">${Array.from({ length: 6 }, (_, i) => {
          const a = (Math.PI / 3) * i;
          const x = 60 + Math.cos(a) * 34;
          const y = 64 + Math.sin(a) * 24;
          return `<path d="M${x} ${y - 4}l4 2v4l-4 2-4-2v-4Z"/>`;
        }).join('')}</g>`;
      case 'eclipse-disc':
        return `<circle cx="60" cy="64" r="46" fill="${p.deep}" opacity=".35"/><circle cx="72" cy="58" r="42" fill="#0B0618" opacity=".55"/>`;
      case 'sun-rays':
        return `<g stroke="${p.accent}" stroke-width="2.4" stroke-linecap="round" opacity=".85">${Array.from({ length: 12 }, (_, i) => {
          const a = (Math.PI / 6) * i;
          return `<path d="M${60 + Math.cos(a) * 42} ${64 + Math.sin(a) * 42}L${60 + Math.cos(a) * 50} ${64 + Math.sin(a) * 50}"/>`;
        }).join('')}</g>`;
      case 'crescent':
        return `<path d="M96 40a34 34 0 1 0 0 52 28 28 0 1 1 0-52Z" fill="${p.light}" opacity=".8"/>`;
      case 'rainbow-arc':
      case 'star-veil':
        return `<g opacity=".55">${['#FF6FA8', '#FFD166', '#7FE0FF', '#B388FF'].map((color, i) => `<path d="M${22 + i * 3} 70a${38 - i * 3} ${38 - i * 3} 0 0 1 ${76 - i * 6} 0" fill="none" stroke="${color}" stroke-width="2.4"/>`).join('')}</g>`;
      case 'dragon-tail':
        return `<path d="M86 86c16 4 22 0 24-8-6 1-11-1-14-5-2 6-6 10-10 13Z" fill="${p.body}" stroke="${p.deep}" stroke-width="1.3"/>`;
      case 'hood':
        return `<path d="M28 56c2-22 15-32 32-32s30 10 32 32c-8 12-19 18-32 18S36 68 28 56Z" fill="${p.deep}" opacity=".9"/>`;
      case 'prism-facets':
        return `<g fill="${p.accent}" opacity=".28"><path d="M60 22l18 40-18-8-18 8Z"/><path d="M28 60l32 8-14 26Z"/><path d="M92 60L60 68l14 26Z"/></g>`;
      default:
        return '';
    }
  }

  function traitFront(key, p, head, uid) {
    switch (key) {
      case 'crest-fin':
        return `<path d="M60 ${head - 2}c-2-10 0-16 7-20 2 8 0 14-3 20Z" fill="${p.accent}" stroke="${p.deep}" stroke-width="1.2"/>`;
      case 'bubbles':
        return `<g fill="#C9F2FF" opacity=".75"><circle cx="27" cy="48" r="4"/><circle cx="20" cy="60" r="2.6"/><circle cx="95" cy="54" r="3"/></g>`;
      case 'rock-tufts':
        return `<g fill="${p.deep}" opacity=".85"><path d="M38 ${head + 2}l7-11 6 9 7-13 6 12 8-8 5 11Z"/></g>`;
      case 'sprout':
        return `<g stroke="${p.deep}" stroke-width="1.2"><path d="M60 ${head + 2}v-12" fill="none"/><path d="M60 ${head - 6}c-8-8-14-4-12 2 4 3 9 3 12-2Z" fill="${p.accent}"/><path d="M60 ${head - 8}c8-8 14-4 12 2-4 3-9 3-12-2Z" fill="${p.accent}"/></g>`;
      case 'flame-tuft':
        return `<path d="M48 ${head + 4}c-2-10 4-14 6-20 2 6 4 8 6 6 3-8 8-10 10-4 3 8-1 14-5 18Z" fill="${p.accent}" stroke="${p.deep}" stroke-width="1.2"/>`;
      case 'ember-freckles':
        return `<g fill="${p.accent}"><circle cx="36" cy="72" r="1.6"/><circle cx="41" cy="77" r="1.2"/><circle cx="84" cy="72" r="1.6"/><circle cx="79" cy="77" r="1.2"/></g>`;
      case 'swirl-tuft':
        return `<path d="M60 ${head + 4}c-10-2-12-12-4-14 6-1 8 4 4 7-2 2-5 0-4-3" fill="none" stroke="${p.accent}" stroke-width="3" stroke-linecap="round"/>`;
      case 'cloud-puffs':
        return `<g fill="${p.light}" stroke="${p.deep}" stroke-width="1"><circle cx="30" cy="62" r="10"/><circle cx="90" cy="62" r="10"/></g>`;
      case 'bill':
        return `<path d="M46 77c8-5 20-5 28 0 2 8-3 13-14 13s-16-5-14-13Z" fill="#FFB300" stroke="#6D4C00" stroke-width="1.5"/><path d="M47 82h27" stroke="#6D4C00" stroke-width="1"/>`;
      case 'demon-horns':
      case 'dragon-horns':
        return `<g fill="${p.accent}" stroke="${p.deep}" stroke-width="1.3"><path d="M42 ${head + 6}c-6-10-3-17 3-20 1 8 3 12 6 14Z"/><path d="M78 ${head + 6}c6-10 3-17-3-20-1 8-3 12-6 14Z"/></g>`;
      case 'crown':
      case 'facet-crown':
      case 'star-crown':
      case 'emperor-crown':
        return `<g fill="${key === 'emperor-crown' ? '#FFD24A' : p.accent}" stroke="${p.deep}" stroke-width="1.2"><path d="M42 ${head + 2}l3-14 8 7 7-11 7 11 8-7 3 14Z"/><circle cx="60" cy="${head - 12}" r="2.4"/></g>`;
      case 'scepter':
        return `<g stroke="${p.deep}" stroke-width="1.4"><path d="M96 92V52" fill="none" stroke="${p.accent}" stroke-width="3"/><circle cx="96" cy="48" r="5" fill="${p.accent}"/><circle cx="96" cy="48" r="2" fill="${p.light}"/></g>`;
      case 'nightcap':
        return `<path d="M40 ${head + 5}c0-14 8-20 22-20 8 0 12 3 12 6-10-1-16 4-19 14Z" fill="${p.accent}" stroke="${p.deep}" stroke-width="1.3"/><circle cx="34" cy="${head - 8}" r="4" fill="${p.light}" stroke="${p.deep}" stroke-width="1"/>`;
      case 'dream-bubbles':
        return `<g fill="#E1D8FF" opacity=".7"><circle cx="92" cy="38" r="6"/><circle cx="101" cy="28" r="3.4"/><circle cx="86" cy="27" r="2.2"/></g>`;
      case 'mohawk':
        return `<path d="M50 ${head + 6}c0-12 4-18 10-18s10 6 10 18c-3-4-6-4-10-1-4-3-7-3-10 1Z" fill="${p.accent}" stroke="${p.deep}" stroke-width="1.2"/>`;
      case 'guitar':
        return `<g transform="rotate(-18 96 80)" stroke="${p.deep}" stroke-width="1.2"><path d="M90 74c6-4 12 0 12 6s-6 10-12 6-4-8 0-12Z" fill="${p.accent}"/><path d="M99 72l10-18" fill="none" stroke="${p.deep}" stroke-width="3"/><circle cx="96" cy="80" r="2" fill="${p.deep}"/></g>`;
      case 'fracture':
        return `<g stroke="${p.accent}" stroke-width="1.3" opacity=".8" fill="none"><path d="M60 30l-6 20 10 12-6 24"/><path d="M78 38l-10 14 8 10-4 18"/></g>`;
      case 'shell-ridges':
        return `<g stroke="${p.deep}" stroke-width="1" opacity=".45" fill="none"><path d="M36 46c8 8 8 30 0 38"/><path d="M46 38c8 10 8 40 0 50"/><path d="M74 38c-8 10-8 40 0 50"/><path d="M84 46c-8 8-8 30 0 38"/></g>`;
      case 'burnt-patch':
        return `<path d="M64 84c8-6 16-2 17 5-7 3-14 3-19 0Z" fill="${p.deep}" opacity=".55"/>`;
      case 'bolt-crest':
        return `<path d="M66 ${head + 4}l-12 14h8l-6 14 16-18h-9Z" fill="${p.accent}" stroke="${p.deep}" stroke-width="1.1"/>`;
      case 'sport-band':
        return `<path d="M30 74c8 4 14 4 20 0" fill="none" stroke="${p.accent}" stroke-width="4" stroke-linecap="round"/><path d="M70 74c8 4 14 4 20 0" fill="none" stroke="${p.accent}" stroke-width="4" stroke-linecap="round"/>`;
      case 'fish-fins':
        return `<g fill="${p.accent}" stroke="${p.deep}" stroke-width="1.1"><path d="M30 62c-10-6-14 2-10 10 5 2 9 0 12-5Z"/><path d="M90 62c10-6 14 2 10 10-5 2-9 0-12-5Z"/><path d="M60 ${head + 4}c-4-8 0-14 6-14-3 5-3 9-2 14Z"/></g>`;
      case 'bubble-trail':
        return `<g fill="#B3F7FF" opacity=".7"><circle cx="94" cy="46" r="3"/><circle cx="101" cy="36" r="2"/><circle cx="88" cy="34" r="1.6"/></g>`;
      case 'halo-braid':
        return `<path d="M38 ${head + 8}c4 8 10 10 16 8M82 ${head + 8}c-4 8-10 10-16 8" fill="none" stroke="${p.accent}" stroke-width="2.4" stroke-linecap="round"/>`;
      case 'armor-plates':
        return `<g fill="${p.accent}" stroke="${p.deep}" stroke-width="1.1" opacity=".9"><path d="M40 73l20 5-7 12-15-5Z"/><path d="M80 73l-20 5 7 12 15-5Z"/></g>`;
      case 'shoulder-pads':
        return `<g fill="${p.deep}" stroke="${p.accent}" stroke-width="1.2"><circle cx="31" cy="62" r="9"/><circle cx="89" cy="62" r="9"/></g>`;
      case 'scythe':
        return `<g stroke="${p.deep}" stroke-width="1.3"><path d="M92 96V34" fill="none" stroke="${p.accent}" stroke-width="3"/><path d="M92 34c10-6 18-2 20 6-8-4-14-2-20 2Z" fill="${p.light}"/></g>`;
      case 'seven-mask':
        return `<path d="M38 56c8-5 36-5 44 0l-2 12c-10 5-30 5-40 0Z" fill="${p.deep}" opacity=".65"/><g fill="${p.accent}"><circle cx="47" cy="62" r="2"/><circle cx="60" cy="60" r="2"/><circle cx="73" cy="62" r="2"/></g>`;
      case 'seven-dots':
        return `<g fill="${p.accent}">${Array.from({ length: 7 }, (_, i) => `<circle cx="${34 + i * 8.6}" cy="${94 + (i % 2) * 3}" r="1.8"/>`).join('')}</g>`;
      case 'bat-ears':
        return `<g fill="${p.deep}" stroke="${p.accent}" stroke-width="1"><path d="M40 ${head + 8}c-2-14 2-20 8-22-1 8 1 13 4 16Z"/><path d="M80 ${head + 8}c2-14-2-20-8-22 1 8-1 13-4 16Z"/></g>`;
      case 'utility-belt':
        return `<path d="M36 88h48" stroke="${p.accent}" stroke-width="4"/><circle cx="60" cy="88" r="4" fill="${p.deep}" stroke="${p.accent}" stroke-width="1.4"/>`;
      case 'long-ears':
        return `<g fill="${p.body}" stroke="${p.deep}" stroke-width="1.2"><path d="M44 ${head + 6}c-6-16-4-26 4-28 5 8 5 18 4 26Z"/><path d="M60 ${head + 6}c-4-16-1-26 7-28 4 9 2 19 0 26Z"/></g>`;
      case 'scarf':
        return `<path d="M38 82c12 6 32 6 44 0" fill="none" stroke="${p.accent}" stroke-width="7" stroke-linecap="round"/><path d="M80 84l8 14-8 2-4-12Z" fill="${p.accent}" stroke="${p.deep}" stroke-width="1"/>`;
      case 'supply-pack':
        return `<rect x="84" y="70" width="16" height="16" rx="3" fill="${p.deep}" stroke="${p.accent}" stroke-width="1.4"/><path d="M88 70v-5h8v5" fill="none" stroke="${p.accent}" stroke-width="1.4"/>`;
      case 'peel-hat':
        return `<g fill="#FFEB3B" stroke="${p.deep}" stroke-width="1.2"><path d="M60 ${head + 4}c-4-14 2-22 8-22 4 8 2 16-2 22Z"/><path d="M58 ${head - 6}c-10 2-14-4-12-10 7 0 11 4 12 8Z"/><path d="M66 ${head - 10}c8-4 14 0 13 7-7 2-11-1-13-4Z"/></g>`;
      case 'peel-body':
        return `<path d="M34 78c-6 10-8 16-6 20 8-2 13-7 16-14M86 78c6 10 8 16 6 20-8-2-13-7-16-14" fill="#FFEB3B" stroke="${p.deep}" stroke-width="1.3"/>`;
      case 'suit':
        return `<path d="M40 50l20 10 20-10v32c-10 7-30 7-40 0Z" fill="#1A1A1A" opacity=".85"/><path d="M54 54l6 8 6-8" fill="none" stroke="#FFF" stroke-width="1.4"/>`;
      case 'tie':
        return `<path d="M58 58l4-6 4 6-2 18-2 4-2-4Z" fill="#B0BEC5"/>`;
      case 'pencil':
        return `<g transform="rotate(16 92 76)"><rect x="88" y="62" width="5" height="24" fill="#FFC107" stroke="${p.deep}" stroke-width="1"/><path d="M88 86h5l-2.5 6Z" fill="#FFE0B2"/></g>`;
      case 'mouse-ears':
        return `<g fill="${p.body}" stroke="${p.deep}" stroke-width="1.3"><circle cx="34" cy="${head + 4}" r="11"/><circle cx="86" cy="${head + 4}" r="11"/></g><g fill="${p.accent}"><circle cx="34" cy="${head + 4}" r="5"/><circle cx="86" cy="${head + 4}" r="5"/></g>`;
      case 'heart-bow':
        return `<g fill="${p.accent}" stroke="${p.deep}" stroke-width="1"><path d="M60 ${head + 8}c-8-4-10-10-5-12 4-1 5 3 5 3s1-4 5-3c5 2 3 8-5 12Z"/></g>`;
      case 'mic':
        return `<g stroke="${p.deep}" stroke-width="1.3"><rect x="92" y="60" width="8" height="14" rx="4" fill="${p.accent}"/><path d="M96 74v12M90 86h12" fill="none" stroke="${p.deep}" stroke-width="2"/></g>`;
      case 'rift-slash':
        return `<path d="M76 ${head + 2}c6 10 4 20-4 26-4-8-2-18 4-26Z" fill="${p.accent}" opacity=".8"/><path d="M28 40l12 6M92 32l-10 8" stroke="${p.accent}" stroke-width="1.6"/>`;
      case 'void-fringe':
        return `<g fill="${p.deep}" opacity=".8"><path d="M36 92c4-8 10-8 12 0 3-9 9-9 12 0 3-8 9-8 12 0 3-7 8-7 12 0-8 6-40 6-48 0Z"/></g>`;
      case 'crystal-shards':
        return `<g fill="${p.light}" stroke="${p.deep}" stroke-width="1" opacity=".9"><path d="M30 56l-8-12 10 2 4 10Z"/><path d="M90 56l8-12-10 2-4 10Z"/><path d="M60 24l-5-10 8 2 3 9Z"/></g>`;
      case 'corona':
        return `<g stroke="${p.accent}" stroke-width="2" stroke-linecap="round" opacity=".8"><path d="M28 40l-10-6M92 40l10-6M30 92l-10 6M90 92l10 6"/></g>`;
      case 'solar-flare':
        return `<g fill="${p.accent}" opacity=".6"><path d="M20 60l-14-4 14-4Z"/><path d="M100 60l14-4-14-4Z"/></g>`;
      case 'prism-facets':
        return `<path d="M60 28l14 12-6 12H52l-6-12Z" fill="${p.accent}" opacity=".32"/>`;
      default:
        return '';
    }
  }

  /* ---- variant finishes -------------------------------------------------- */

  function variantDefs(variant, p, uid) {
    if (variant === 'gold') {
      return `<linearGradient id="${uid}-v" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF3C4"/><stop offset=".35" stop-color="#F4C542"/><stop offset=".6" stop-color="#8A5A00"/><stop offset=".82" stop-color="#FFE082"/><stop offset="1" stop-color="#C68A00"/></linearGradient>`;
    }
    if (variant === 'galaxy' || variant === 'cosmic' || variant === 'void') {
      return `<radialGradient id="${uid}-v" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="${variant === 'void' ? '#4A2A7A' : '#6D4CFF'}"/><stop offset=".55" stop-color="#241447"/><stop offset="1" stop-color="#0B0618"/></radialGradient>`;
    }
    if (variant === 'holofoil' || variant === 'rainbow' || variant === 'prismatic') {
      return `<linearGradient id="${uid}-v" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF6FA8"/><stop offset=".25" stop-color="#FFD166"/><stop offset=".5" stop-color="#7FE0FF"/><stop offset=".75" stop-color="#B388FF"/><stop offset="1" stop-color="#FF6FA8"/></linearGradient>`;
    }
    if (variant === 'neon' || variant === 'radioactive' || variant === 'infinite') {
      const c = variant === 'neon' ? '#39FF88' : variant === 'radioactive' ? '#C6FF00' : '#6DFFE3';
      return `<linearGradient id="${uid}-v" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c}"/><stop offset=".5" stop-color="${mix(c, '#0B0618', 0.55)}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
    }
    if (variant === 'crystal' || variant === 'diamond' || variant === 'gem') {
      return `<linearGradient id="${uid}-v" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".42" stop-color="${p.body}"/><stop offset=".7" stop-color="${p.accent}"/><stop offset="1" stop-color="#FFFFFF"/></linearGradient>`;
    }
    if (variant === 'celestial' || variant === 'divine') {
      return `<linearGradient id="${uid}-v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="${p.body}"/><stop offset="1" stop-color="${p.accent}"/></linearGradient>`;
    }
    return `<linearGradient id="${uid}-v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.light}"/><stop offset=".55" stop-color="${p.body}"/><stop offset="1" stop-color="${mix(p.body, p.deep, 0.35)}"/></linearGradient>`;
  }

  function variantOverlay(variant, p, uid) {
    switch (variant) {
      case 'shiny':
        return `<g fill="#FFF9C4"><path d="M40 36l2.6 7 7 2.6-7 2.6-2.6 7-2.6-7-7-2.6 7-2.6Z"/><path d="M84 76l2 5.6 5.6 2-5.6 2-2 5.6-2-5.6-5.6-2 5.6-2Z"/><path d="M80 44l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6Z"/></g><ellipse cx="46" cy="48" rx="9" ry="5" fill="#FFFFFF" opacity=".38" transform="rotate(-24 46 48)"/>`;
      case 'gold':
        return `<path d="M30 50c10-8 20-10 30-8" stroke="#FFF3C4" stroke-width="3" fill="none" opacity=".85"/><g fill="#FFEA9E"><circle cx="38" cy="78" r="2"/><circle cx="84" cy="52" r="2.4"/></g>`;
      case 'gummy':
        return `<g opacity=".38" fill="#FFFFFF"><ellipse cx="48" cy="46" rx="10" ry="6" transform="rotate(-20 48 46)"/><circle cx="80" cy="82" r="5"/></g><path d="M34 72c8 8 24 12 38 8" stroke="#FFFFFF" stroke-width="2" fill="none" opacity=".3"/>`;
      case 'rainbow':
      case 'holofoil':
      case 'prismatic':
        return `<g opacity="${variant === 'prismatic' ? 0.62 : 0.55}"><path d="M20 48c20 8 60 8 80 0v10c-20 8-60 8-80 0Z" fill="#FF6FA8"/><path d="M20 58c20 8 60 8 80 0v10c-20 8-60 8-80 0Z" fill="#FFD166"/><path d="M20 68c20 8 60 8 80 0v10c-20 8-60 8-80 0Z" fill="#7FE0FF"/><path d="M20 78c20 8 60 8 80 0v10c-20 8-60 8-80 0Z" fill="#B388FF"/></g>`;
      case 'crystal':
      case 'diamond':
      case 'gem':
        return `<g fill="#FFFFFF" opacity=".42"><path d="M60 30l18 32H42Z"/><path d="M42 62h36l-18 32Z"/></g><g stroke="#FFFFFF" stroke-width="1.2" opacity=".75"><path d="M60 30v64M42 62h36M60 30l-18 32M60 30l18 32M42 62l18 32M78 62L60 94" fill="none"/></g>`;
      case 'neon':
        return `<g fill="none" stroke="#39FF88" stroke-width="2" opacity=".85"><ellipse cx="60" cy="66" rx="35" ry="36"/><path d="M30 84c14 10 46 10 60 0"/></g>`;
      case 'shadow':
        return `<g fill="#9B6BFF" opacity=".22"><ellipse cx="60" cy="94" rx="34" ry="8"/></g>`;
      case 'void':
        return `<circle cx="60" cy="66" r="17" fill="#050208"/><circle cx="60" cy="66" r="22" fill="none" stroke="#B388FF" stroke-width="2" opacity=".7"/><g fill="#FFFFFF" opacity=".8"><circle cx="24" cy="40" r="1.4"/><circle cx="97" cy="52" r="1.2"/><circle cx="34" cy="92" r="1"/></g>`;
      case 'corrupted':
        return `<g fill="#FF1744" opacity=".75"><rect x="41" y="50" width="10" height="4"/><rect x="70" y="76" width="14" height="3"/><rect x="52" y="88" width="7" height="3"/></g><g fill="#00E5FF" opacity=".6"><rect x="76" y="42" width="5" height="3"/><rect x="34" y="84" width="4" height="2"/></g>`;
      case 'radioactive':
        return `<g opacity=".8"><circle cx="40" cy="50" r="2.2" fill="#C6FF00"/><circle cx="82" cy="58" r="1.8" fill="#C6FF00"/><circle cx="68" cy="88" r="2" fill="#C6FF00"/></g><path d="M60 76l3 6h-6Z" fill="#1B5E20"/>`;
      case 'galaxy':
      case 'cosmic':
        return `<g fill="#FFFFFF"><circle cx="38" cy="46" r="1.4"/><circle cx="78" cy="40" r="1"/><circle cx="88" cy="72" r="1.6"/><circle cx="44" cy="82" r="1.2"/><circle cx="64" cy="58" r="1"/><circle cx="58" cy="88" r="0.9"/></g><ellipse cx="60" cy="66" rx="42" ry="12" fill="none" stroke="${p.accent}" stroke-width="1.2" opacity=".55" transform="rotate(-18 60 66)"/>`;
      case 'celestial':
        return `<g fill="#FFFFFF"><circle cx="36" cy="44" r="1.6"/><circle cx="78" cy="38" r="1.2"/><circle cx="88" cy="76" r="1.4"/><circle cx="42" cy="88" r="1"/></g>`;
      case 'infinite':
        return `<g fill="none" stroke="#6DFFE3" opacity=".45"><path d="M34 48c-16 18 8 44 26 30 16-12 0-34-14-22"/><path d="M86 84c16-18-8-44-26-30-16 12 0 34 14 22"/></g>`;
      default:
        return '';
    }
  }

  /* ---- face -------------------------------------------------------------- */

  const EYES = {
    round: (x, y, p) => `<circle cx="${x}" cy="${y}" r="6.6" fill="${p.eye}"/><circle cx="${x + 2}" cy="${y - 2.4}" r="2.2" fill="#fff"/><circle cx="${x - 2}" cy="${y + 2}" r="1" fill="#fff" opacity=".65"/>`,
    sparkle: (x, y, p) => `<circle cx="${x}" cy="${y}" r="6.8" fill="${p.eye}"/><circle cx="${x + 2}" cy="${y - 2.4}" r="2.8" fill="#fff"/><circle cx="${x - 2.4}" cy="${y + 2}" r="1.3" fill="#fff"/>`,
    star: (x, y, p) => `<path d="M${x} ${y - 6.6}l2 4.2 4.6.4-3.5 3 1 4.4-4.1-2.4-4.1 2.4 1-4.4-3.5-3 4.6-.4Z" fill="${p.eye}"/><circle cx="${x - 1}" cy="${y - 2}" r="1.2" fill="#fff"/>`,
    wide: (x, y, p) => `<circle cx="${x}" cy="${y}" r="8" fill="#fff" stroke="${p.eye}" stroke-width="1.4"/><circle cx="${x}" cy="${y}" r="4.4" fill="${p.eye}"/><circle cx="${x + 1.6}" cy="${y - 1.6}" r="1.4" fill="#fff"/>`,
    anime: (x, y, p) => `<path d="M${x - 7} ${y - 2}c2-5 12-5 14 0 1 3-2 6-7 6s-8-3-7-6Z" fill="${p.eye}"/><circle cx="${x + 2}" cy="${y - 2}" r="2.2" fill="#fff"/>`,
    gem: (x, y, p) => `<path d="M${x - 6} ${y}l6-6 6 6-6 6Z" fill="${p.accent}" stroke="${p.eye}" stroke-width="1.2"/><path d="M${x - 2} ${y - 2}l2-2 2 2-2 2Z" fill="#fff"/>`,
    heart: (x, y, p) => `<path d="M${x} ${y + 5}c-7-4-8-10-4-12 3-1.5 4 1 4 1s1-2.5 4-1c4 2 3 8-4 12Z" fill="${p.eye}"/><circle cx="${x - 2}" cy="${y - 3}" r="1.2" fill="#fff"/>`,
    sleepy: (x, y, p) => `<path d="M${x - 6} ${y}c2 3 10 3 12 0" fill="none" stroke="${p.eye}" stroke-width="2.6" stroke-linecap="round"/>`,
  };

  /* Evolution ornaments: later stages add a halo, energy wings and a crown, so
     growing a Sprite Puffle changes its silhouette as well as its scale. */
  function stageWings(p) {
    return `<g fill="${p.accent}" opacity=".3" stroke="${p.deep}" stroke-width="1"><path d="M38 54C22 38 8 42 5 55c12 0 17 8 19 17 4-7 8-10 14-6Z"/><path d="M82 54c16-16 30-12 33 1-12 0-17 8-19 17-4-7-8-10-14-6Z"/></g>`;
  }
  function stageHalo(p, head) {
    return `<ellipse cx="60" cy="${head - 7}" rx="19" ry="4.2" fill="none" stroke="${p.accent}" stroke-width="2.4" opacity=".8"/>`;
  }
  function stageCrown(p, head) {
    return `<g fill="${p.accent}" stroke="${p.deep}" stroke-width="1.1"><path d="M44 ${head + 2}l3-12 7 6 6-10 6 10 7-6 3 12Z"/><circle cx="60" cy="${head - 9}" r="2" fill="${p.light}"/></g>`;
  }

  function faceMarkup(creature, p) {
    const face = creature.face || { eyes: 'round', mouth: 'smile' };
    const eye = EYES[face.eyes] || EYES.round;
    const mouth = {
      smile: `<path d="M52 76c4 5 12 5 16 0" fill="none" stroke="${p.deep}" stroke-width="2.2" stroke-linecap="round"/>`,
      cat: `<path d="M52 75c3 4 5 4 8 0 3 4 5 4 8 0" fill="none" stroke="${p.deep}" stroke-width="2" stroke-linecap="round"/>`,
      open: `<ellipse cx="60" cy="78" rx="6.5" ry="5" fill="${p.deep}"/><ellipse cx="60" cy="80" rx="3.6" ry="2.4" fill="#FF8A9A"/>`,
      tongue: `<path d="M52 75c4 6 12 6 16 0" fill="none" stroke="${p.deep}" stroke-width="2" stroke-linecap="round"/><path d="M57 79c0 5 6 5 6 0Z" fill="#FF8A9A"/>`,
      pout: `<ellipse cx="60" cy="78" rx="4" ry="3.4" fill="${p.deep}" opacity=".8"/>`,
      wavy: `<path d="M52 77c3-3 6 3 9 0s6 3 8 0" fill="none" stroke="${p.deep}" stroke-width="2" stroke-linecap="round"/>`,
    }[face.mouth] || '';
    return `<g class="sp-face">${eye(47, 62, p)}${eye(73, 62, p)}${mouth}
      <g fill="#FF8A9A" opacity=".35"><ellipse cx="36" cy="72" rx="4.6" ry="2.6"/><ellipse cx="84" cy="72" rx="4.6" ry="2.6"/></g>
      <path d="M57 70h6" stroke="${p.deep}" stroke-width="1.4" stroke-linecap="round" opacity=".5"/>
    </g>`;
  }

  function svg(creature, options) {
    const opts = options || {};
    const variant = opts.variant || creature.variant || 'normal';
    const p = paletteFor(creature, variant);
    const uid = `sp${++seq}`;
    const shapes = window.SPRITE_PUFFLES;
    const stageIndex = Math.max(0, Math.min(shapes.stages.length - 1, Number(opts.stage) || 0));
    const stage = shapes.stages[stageIndex];
    const c = centerFor(creature.build);
    const head = c[1] - c[3] - 2;
    const scale = stage.scale;
    const animation = opts.animation || 'idle';
    const posture = (creature.face && creature.face.posture) || 'upright';
    const tilt = posture === 'tilt-left' ? -4 : posture === 'tilt-right' ? 4 : 0;
    const back = (creature.traits || []).map((t) => traitBack(t, p, head)).join('');
    const front = (creature.traits || []).map((t) => traitFront(t, p, head, uid)).join('');
    return `<svg viewBox="0 0 120 120" class="sp-svg sp-vr-${esc(variant)} sp-anim-${esc(animation)}${opts.still ? ' sp-still' : ''}" role="img" aria-label="${esc(creature.fullName || creature.name)}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        ${variantDefs(variant, p, uid)}
        <clipPath id="${uid}-clip">${bodyShape(creature.build)}</clipPath>
        <radialGradient id="${uid}-belly" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="${p.light}" stop-opacity=".8"/><stop offset="1" stop-color="${p.light}" stop-opacity="0"/></radialGradient>
        <filter id="${uid}-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <g transform="translate(60 66) scale(${scale.toFixed(3)}) rotate(${tilt}) translate(-60 -66)">
        <g class="sp-creature">
          ${back}
          ${stageIndex >= 3 && !(creature.traits || []).includes('dragon-wings') && variant !== 'divine' ? stageWings(p) : ''}
          ${bodyShape(creature.build, `fill="url(#${uid}-v)" stroke="${p.deep}" stroke-width="2.1"`)}
          ${variant === 'neon' ? bodyShape(creature.build, 'fill="none" stroke="#39FF88" stroke-width="2.8" opacity=".95"') : ''}
          <g clip-path="url(#${uid}-clip)">
            <ellipse cx="51" cy="80" rx="26" ry="20" fill="url(#${uid}-belly)"/>
            ${variantOverlay(variant, p, uid)}
            ${variant === 'crystal' || variant === 'gem' || variant === 'diamond' ? `<g fill="#fff" opacity=".7"><circle cx="44" cy="42" r="2"/><circle cx="80" cy="50" r="1.4"/></g>` : ''}
          </g>
          ${faceMarkup(creature, p)}
          ${front}
          ${stageIndex >= 2 ? `<g fill="${p.accent}" opacity=".8"><path d="M28 44l1.6 4.4 4.4 1.6-4.4 1.6L28 56l-1.6-4.4L22 50l4.4-1.6Z"/><path d="M94 72l1.2 3.4 3.4 1.2-3.4 1.2L94 81l-1.2-3.4L89 76l3.4-1.2Z"/></g>` : ''}
          ${stageIndex >= 3 ? stageHalo(p, head) : ''}
          ${stageIndex >= 5 && !(creature.traits || []).some((trait) => trait.includes('crown')) ? stageCrown(p, head) : ''}
          ${variant === 'quack' ? `<path d="M45 77c8-6 22-6 30 0 3 8-2 13-15 13s-18-5-15-13Z" fill="#FFB300" stroke="#6D4C00" stroke-width="1.5"/><path d="M46 83h29" stroke="#6D4C00" stroke-width="1"/>` : ''}
          ${variant === 'cube' ? `<rect x="25" y="30" width="70" height="68" rx="18" fill="none" stroke="#9FD8FF" stroke-width="2" opacity=".85"/><path d="M25 48h70M60 30v68" stroke="#9FD8FF" stroke-width="1" opacity=".4"/>` : ''}
          ${variant === 'divine' ? `<g fill="#FFF6D8" opacity=".9"><path d="M30 52c-10-16-3-26 7-28 0 12 5 19 12 21Z"/><path d="M90 52c10-16 3-26-7-28 0 12-5 19-12 21Z"/></g><ellipse cx="60" cy="${head - 8}" rx="17" ry="3.8" fill="none" stroke="#FFE79A" stroke-width="2.4"/>` : ''}
          ${variant === 'cosmic' ? `<ellipse cx="60" cy="66" rx="46" ry="14" fill="none" stroke="#7CFFEA" stroke-width="1.6" opacity=".7" transform="rotate(-16 60 66)"/><circle cx="102" cy="56" r="3.4" fill="#FFD166"/>` : ''}
          ${variant === 'infinite' ? `<g fill="none" stroke="#6DFFE3" stroke-width="1.6" opacity=".55"><ellipse cx="60" cy="66" rx="49" ry="38"/><ellipse cx="60" cy="66" rx="43" ry="32"/></g>` : ''}
          ${variant === 'nexus' ? `<g fill="none" stroke="#FFB86B" stroke-width="1.4" opacity=".8">${Array.from({ length: 6 }, (_, i) => {
            const a = (Math.PI / 3) * i;
            const x = 60 + Math.cos(a) * 40;
            const y = 66 + Math.sin(a) * 40;
            return `<path d="M${x} ${y - 5}l4.5 2.5v5L${x} ${y + 5}l-4.5-2.5v-5Z"/>`;
          }).join('')}<circle cx="60" cy="66" r="47" stroke-dasharray="2 9"/></g>` : ''}
          ${variant === 'celestial' ? `<ellipse cx="60" cy="${head - 6}" rx="18" ry="4" fill="none" stroke="#FFF1B8" stroke-width="2.2"/>` : ''}
        </g>
      </g>
    </svg>`;
  }

  function lockedSVG(creature) {
    return `<svg viewBox="0 0 120 120" class="sp-svg sp-locked" role="img" aria-label="Undiscovered Sprite Puffle" xmlns="http://www.w3.org/2000/svg">
      <g transform="translate(60 64) scale(.92) translate(-60 -64)">
        ${bodyShape((creature && creature.build) || 'orb', 'fill="#241F38" stroke="#3E365A" stroke-width="2"')}
        <text x="60" y="78" text-anchor="middle" font-size="30" font-family="system-ui" font-weight="800" fill="#6E6390">?</text>
      </g>
    </svg>`;
  }

  window.SpritePufflesArt = { svg, lockedSVG, paletteFor, esc, bodies: BODIES };
})();
