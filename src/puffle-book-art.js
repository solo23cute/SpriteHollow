/* Puffle book artwork.

   Every creature is drawn from its family silhouette plus its own tier
   ornaments, variant face and chosen texture. There is one SVG builder and no
   recoloured bitmap: two puffles never share a build unless they really are the
   same catalogue row. All ids are per-instance so a shelf of 48 cards cannot
   collide. */

(function registerPuffleBookArt() {
  let seq = 0;
  const has = (value) => value !== undefined && value !== null && value !== '';

  /* Photo fur skins. Four painted coats the book and the Sprite Puffles
     screen both wear: the picture is clipped to the same body path as the
     pom-pom silhouette, so a skin changes the coat, not the creature. */
  const SKINS = [
    { key: 'aurora', name: 'Aurora Fur', icon: '🌈', accent: '#ff6fb0', src: 'assets/skins/aurora-fur.jpg', blurb: 'Deep rainbow strands that shift from plum to gold.' },
    { key: 'pastel', name: 'Pastel Fur', icon: '🌸', accent: '#ffb3d9', src: 'assets/skins/pastel-fur.jpg', blurb: 'Soft rainbow fur washed down to candy pastels.' },
    { key: 'silk', name: 'Silk Mist', icon: '☁️', accent: '#a7e8ff', src: 'assets/skins/silk-mist.jpg', blurb: 'Pale mint and rose silk that drifts like morning fog.' },
    { key: 'nebula', name: 'Nebula Cloud', icon: '🌌', accent: '#b48bff', src: 'assets/skins/nebula-cloud.jpg', blurb: 'A cloud of starlight, coloured like a distant galaxy.' },
  ];

  function skinFor(key) {
    return SKINS.find((row) => row.key === key) || null;
  }

  /* One clipped coat. The image fills the body box; the two soft ellipses
     keep the fur from reading flat, and the spark keeps a little sprite magic
     on every coat. */
  function skinMarkup(key, clipId) {
    const skin = skinFor(key);
    if (!skin || !clipId) return '';
    return `<g class="fur-photo fur-photo-${skin.key}" data-skin="${skin.key}" clip-path="url(#${clipId})" pointer-events="none">
      <image href="${skin.src}" x="0" y="0" width="120" height="120" preserveAspectRatio="xMidYMid slice"/>
      <ellipse cx="46" cy="44" rx="21" ry="13" fill="#ffffff" opacity=".16"/>
      <ellipse cx="60" cy="90" rx="24" ry="12" fill="${skin.accent}" opacity=".12"/>
      <path d="M31 33l1.2 3.3 3.3 1.2-3.3 1.2L31 42l-1.2-3.3L26.5 37.5l3.3-1.2Z" fill="#ffffff" opacity=".5"/>
    </g>`;
  }

  window.PUFFLE_SKINS = SKINS;
  window.PUFFLE_SKIN_KEYS = SKINS.map((row) => row.key);
  window.puffleSkinFor = skinFor;
  window.puffleSkinMarkup = skinMarkup;

  function esc(value) {
    return String(value === undefined || value === null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* Body builds. Every path lives in the shared 120 x 120 space with the body
     centred on (60, 66), so ears, faces and accessories line up everywhere. */
  const BODIES = {
    orb: 'M60 28c20 0 36 16 36 36S80 102 60 102 24 84 24 64s16-36 36-36Z',
    pear: 'M60 26c-12 0-20 8-20 18 0 8 4 12 3 20-2 12 7 22 17 22s19-10 17-22c-1-8 3-12 3-20 0-10-8-18-20-18Z',
    bean: 'M42 34c12-10 32-9 40 4 9 14 1 31-12 38-14 8-33 2-38-13-4-12 1-21 10-29Z',
    tall: 'M60 24c18 0 30 13 30 32 0 16-6 28-14 38-4 5-10 7-16 7s-12-2-16-7c-8-10-14-22-14-38 0-19 12-32 30-32Z',
    squat: 'M60 34c22 0 38 13 38 27 0 16-15 27-38 27S22 77 22 61c0-14 16-27 38-27Z',
    loaf: 'M36 44c0-12 10-20 24-20s24 8 24 20v18c0 12-10 20-24 20s-24-8-24-20Z',
    teardrop: 'M60 20c5 0 9 4 13 10 9 13 15 22 15 33 0 15-12 27-28 27S32 78 32 63c0-11 6-20 15-33 4-6 8-10 13-10Z',
    star: 'M60 24l8 18 20 2-15 14 4 20-17-10-17 10 4-20-15-14 20-2Z',
    block: 'M38 36h44c4 0 6 3 6 7v38c0 5-3 8-8 8H40c-5 0-8-3-8-8V43c0-4 2-7 6-7Z',
    puff: 'M60 28c13 0 22 6 28 15 7 2 11 8 9 15-1 7-6 10-8 16-2 10-14 18-29 18s-27-8-29-18c-2-6-7-9-8-16-2-7 2-13 9-15 6-9 15-15 28-15Z',
    singularity: 'M60 24c19 0 35 15 35 34 0 11-4 19-10 25 2 8-5 13-11 9-4 7-13 8-17 1-6 5-14 1-12-6-7-5-10-14-10-23 0-22 10-40 25-40Z',
    swamp: 'M60 32c24 0 39 14 39 31 0 15-13 26-30 26-6 0-9 3-15 3s-9-3-15-3c-17 0-28-11-28-26 0-17 25-31 49-31Z',
    butterfly: 'M60 30c18 0 30 13 30 30 0 18-13 29-30 29S30 78 30 60c0-17 12-30 30-30Z',
  };

  const BODY_CENTER = {
    orb: [60, 66, 37, 36], pear: [60, 66, 38, 38], bean: [60, 66, 37, 36],
    tall: [60, 64, 31, 40], squat: [60, 66, 38, 28], loaf: [60, 64, 31, 31],
    teardrop: [60, 66, 30, 39], star: [60, 64, 36, 34], block: [60, 64, 30, 31],
    puff: [60, 65, 39, 38],
    singularity: [60, 64, 35, 37], swamp: [60, 66, 39, 29], butterfly: [60, 62, 31, 31],
  };

  function mix(hex, other, amount) {
    const parse = (value) => {
      const text = String(value || '').replace('#', '');
      const full = text.length === 3 ? text.split('').map((ch) => ch + ch).join('') : text.padEnd(6, '0').slice(0, 6);
      return [parseInt(full.slice(0, 2), 16) || 0, parseInt(full.slice(2, 4), 16) || 0, parseInt(full.slice(4, 6), 16) || 0];
    };
    const a = parse(hex);
    const b = parse(other);
    const out = a.map((value, index) => Math.round(value + (b[index] - value) * amount));
    return '#' + out.map((value) => value.toString(16).padStart(2, '0')).join('');
  }

  function bodyShape(shape, attrs) {
    const key = BODIES[shape] ? shape : 'orb';
    return `<path d="${BODIES[key]}" ${attrs || ''}/>`;
  }

  function bodyEllipse(shape) {
    const c = BODY_CENTER[shape] || BODY_CENTER.orb;
    return { cx: c[0], cy: c[1], rx: c[2], ry: c[3] };
  }

  /* Signature features for the Out of Time builds. They sit over the body so
     the accretion ring, lily cap and wing dust read at card size. */
  function familyMarkup(shape, palette) {
    if (shape === 'singularity') {
      return `<g opacity=".94">
        <ellipse cx="60" cy="64" rx="47" ry="14" transform="rotate(-17 60 64)" fill="none" stroke="${palette.light}" stroke-width="3.2" opacity=".82"/>
        <ellipse cx="60" cy="64" rx="40" ry="10" transform="rotate(-17 60 64)" fill="none" stroke="${palette.accent}" stroke-width="1.8"/>
        <circle cx="17" cy="53" r="2.4" fill="${palette.accent}"/><circle cx="101" cy="76" r="1.9" fill="${palette.light}"/>
        <circle cx="27" cy="22" r="1.3" fill="#fff" opacity=".8"/><circle cx="92" cy="35" r="1.1" fill="#fff" opacity=".7"/>
        <circle cx="75" cy="14" r="1.5" fill="${palette.light}" opacity=".8"/>
      </g>`;
    }
    if (shape === 'swamp') {
      return `<g stroke="${palette.deep}" stroke-width="1.1" stroke-linejoin="round">
        <ellipse cx="60" cy="31" rx="29" ry="12" fill="#6F9B35"/>
        <path d="M31 31c7-8 20-12 29-12s22 4 29 12c-8 7-20 10-29 10s-21-3-29-10Z" fill="#86B545"/>
        <path d="M60 20v20M45 24c3 4 4 8 4 14M75 24c-3 4-4 8-4 14" fill="none" opacity=".45"/>
        <circle cx="45" cy="27" r="4" fill="#FFF6FB"/><circle cx="45" cy="27" r="1.5" fill="#F7A8C4" stroke="none"/>
        <circle cx="77" cy="30" r="3.4" fill="#FFE6F2"/><circle cx="77" cy="30" r="1.2" fill="#F7A8C4" stroke="none"/>
        <path d="M36 40c-3 7-2 13 1 17M47 41c2 6 2 10 1 14M82 40c3 6 3 12 0 16" fill="none" stroke="#C9EFA8" stroke-width="2" opacity=".7"/>
        <circle cx="29" cy="58" r="2" fill="#C9EFA8" opacity=".7"/><circle cx="93" cy="52" r="2.4" fill="#C9EFA8" opacity=".55"/>
      </g>`;
    }
    if (shape === 'butterfly') {
      return `<g fill="#fff" opacity=".75"><circle cx="24" cy="43" r="1.3"/><circle cx="98" cy="50" r="1.5"/><circle cx="35" cy="87" r="1.1"/><circle cx="86" cy="90" r="1.2"/></g>
        <g fill="${palette.accent}" opacity=".55"><circle cx="29" cy="52" r="1.7"/><circle cx="93" cy="64" r="1.4"/></g>`;
    }
    return '';
  }

  /* ---- family shape language -------------------------------------------- */

  function earsMarkup(ears, palette, uid) {
    const dark = palette.deep;
    const fill = palette.body;
    switch (ears) {
      case 'point':
        return `<g stroke="${dark}" stroke-width="1.4" stroke-linejoin="round">
          <path d="M36 42L30 17l20 11Z" fill="${fill}"/><path d="M84 42l6-25-20 11Z" fill="${fill}"/>
          <path d="M38 36l-3-11 9 6Z" fill="${palette.light}" opacity=".75"/><path d="M82 36l3-11-9 6Z" fill="${palette.light}" opacity=".75"/></g>`;
      case 'flop':
        return `<g stroke="${dark}" stroke-width="1.4" fill="${fill}">
          <ellipse cx="31" cy="52" rx="12" ry="18" transform="rotate(-18 31 52)"/>
          <ellipse cx="89" cy="52" rx="12" ry="18" transform="rotate(18 89 52)"/></g>
          <ellipse cx="31" cy="55" rx="6" ry="10" fill="${palette.light}" opacity=".5" transform="rotate(-18 31 55)"/>`;
      case 'tuft':
        return `<g stroke="${dark}" stroke-width="1.2" stroke-linejoin="round" fill="${fill}">
          <path d="M38 36c-7-5-10-12-7-17 6 1 10 6 12 13Z"/>
          <path d="M47 30c-4-7-4-14 0-18 5 4 6 11 5 18Z" fill="${palette.light}"/>
          <path d="M58 28c-1-8 2-14 7-16 3 6 1 12-2 17Z"/>
          <path d="M70 30c4-7 11-10 16-7-1 6-6 10-13 12Z" fill="${palette.light}"/>
          <path d="M80 36c7-4 13-4 17 0-4 5-10 6-16 5Z"/></g>`;
      case 'fin':
        return `<g stroke="${dark}" stroke-width="1.3" fill="${fill}">
          <path d="M34 46c-11-8-17-2-14 8 2 8 10 11 18 8Z"/>
          <path d="M86 46c11-8 17-2 14 8-2 8-10 11-18 8Z"/></g>
          <path d="M33 50c-5-2-7 1-6 5M87 50c5-2 7 1 6 5" stroke="${palette.light}" stroke-width="1.6" fill="none"/>`;
      case 'antenna':
        return `<g stroke="${dark}" stroke-width="2" fill="none"><path d="M46 31c-4-9-1-16 4-19"/><path d="M74 31c4-9 1-16-4-19"/></g>
          <circle cx="50" cy="10" r="5" fill="${palette.accent}" stroke="${dark}" stroke-width="1.2"/>
          <circle cx="70" cy="10" r="5" fill="${palette.accent}" stroke="${dark}" stroke-width="1.2"/>
          <circle cx="48.6" cy="8.6" r="1.6" fill="#fff" opacity=".8"/><circle cx="68.6" cy="8.6" r="1.6" fill="#fff" opacity=".8"/>`;
      case 'horns':
        return `<g stroke="${dark}" stroke-width="1.4" fill="${palette.light}">
          <path d="M42 37c-9-3-15-10-14-19 7 2 13 7 17 14Z"/>
          <path d="M78 37c9-3 15-10 14-19-7 2-13 7-17 14Z"/></g>`;
      case 'none':
        return '';
      case 'round':
      default:
        return `<g stroke="${dark}" stroke-width="1.4" fill="${fill}">
          <circle cx="36" cy="38" r="13"/><circle cx="84" cy="38" r="13"/></g>
          <circle cx="36" cy="38" r="7" fill="${palette.light}" opacity=".7"/>
          <circle cx="84" cy="38" r="7" fill="${palette.light}" opacity=".7"/>`;
    }
  }

  function tailMarkup(tail, palette) {
    const dark = palette.deep;
    switch (tail) {
      case 'curl':
        return `<path d="M92 76c14 2 18 12 12 19-5 6-15 4-16-3-1-5 4-8 8-6" fill="none" stroke="${dark}" stroke-width="7" stroke-linecap="round"/>
          <path d="M92 76c14 2 18 12 12 19-5 6-15 4-16-3-1-5 4-8 8-6" fill="none" stroke="${palette.light}" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>`;
      case 'puff':
        return `<circle cx="99" cy="79" r="14" fill="${palette.light}" stroke="${dark}" stroke-width="1.4"/>
          <circle cx="96" cy="75" r="6" fill="#fff" opacity=".55"/>`;
      case 'flame':
        return `<path d="M92 78c10-3 12-12 10-20 9 6 14 18 6 27-4 5-12 5-16 1Z" fill="${palette.accent}" stroke="${dark}" stroke-width="1.3" opacity=".95"/>
          <path d="M98 74c4-5 3-9 2-12 5 5 5 11 1 15Z" fill="${palette.light}" opacity=".9"/>`;
      case 'sparkle':
        return `<g fill="${palette.accent}" stroke="${dark}" stroke-width="1"><path d="M96 66l2.6 6.4L105 75l-6.4 2.6L96 84l-2.6-6.4L87 75l6.4-2.6Z"/><path d="M104 86l1.5 3.6L109 91l-3.5 1.4L104 96l-1.5-3.6L99 91l3.5-1.4Z" opacity=".8"/></g>`;
      case 'ribbon':
        return `<g stroke="${dark}" stroke-width="1.2" fill="${palette.accent}"><path d="M90 76l12-8 3 10-12 4Z"/><path d="M90 82l12 8 3-10-12-4Z"/></g><circle cx="92" cy="79" r="4" fill="${palette.light}"/>`;
      case 'none':
        return '';
      case 'stub':
      default:
        return `<ellipse cx="96" cy="84" rx="9" ry="8" fill="${palette.light}" stroke="${dark}" stroke-width="1.3"/>`;
    }
  }

  function wingsMarkup(level, custom, palette) {
    const kind = custom && custom !== 'auto' ? custom : (level >= 4 ? 'energy' : level === 3 ? 'feather' : level === 2 ? 'feather' : 'butterfly');
    if (level <= 0 && (!custom || custom === 'auto' || custom === 'none')) return '';
    if (kind === 'none') return '';
    const dark = palette.deep;
    const fill = palette.light;
    const w = level <= 1 ? 0.7 : level === 2 ? 0.88 : level === 3 ? 1 : 1.12;
    const left = (kind === 'bat')
      ? `<path d="M34 58c-16-10-26-5-28 6 6 1 8 5 8 9 4-3 8-2 10 2 3-5 8-6 12-3Z"/>`
      : (kind === 'crystal')
        ? `<path d="M34 56L10 46l6 18-6 6 14 6 10-12Z"/>`
        : (kind === 'energy')
          ? `<path d="M34 58c-14-14-30-10-32 4 8-2 12 2 14 8 4-6 10-7 16-4Z"/>`
          : `<path d="M34 58C22 40 4 38 6 56c1 10 10 15 18 20 4-8 7-13 10-18Z"/>`;
    const right = `<g transform="translate(120 0) scale(-1 1)">${left}</g>`;
    const veins = kind === 'crystal'
      ? `<g stroke="${palette.accent}" stroke-width="1.2" opacity=".8"><path d="M20 54l10 10M16 66l8-2"/></g>`
      : `<g stroke="${dark}" stroke-width="1" opacity=".35" fill="none"><path d="M30 62c-6-6-12-8-18-6M30 68c-6 2-11 6-13 11"/></g>`;
    return `<g class="pb-wings" transform="translate(60 64) scale(${w}) translate(-60 -64)" fill="${fill}" stroke="${dark}" stroke-width="1.3" opacity=".92">${left}${right}${veins}</g>`;
  }

  function hornMarkup(kind, palette) {
    if (!kind || kind === 'none') return '';
    const dark = palette.deep;
    const gold = palette.accent;
    switch (kind) {
      case 'unicorn':
        return `<path d="M60 8l7 22-7 10-7-10Z" fill="${gold}" stroke="${dark}" stroke-width="1.2" stroke-linejoin="round"/>
          <path d="M56 18c2.6 2 5.4 2 8 0M57 24c2 1.6 4 1.6 6 0" stroke="${dark}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
      case 'antler':
        return `<g stroke="${gold}" stroke-width="3" fill="none" stroke-linecap="round">
          <path d="M44 36c-8-8-10-16-7-22M44 36c-10 0-16 3-19 8M76 36c8-8 10-16 7-22M76 36c10 0 16 3 19 8"/></g>`;
      case 'demon':
        return `<g stroke="${dark}" stroke-width="1.3" fill="${palette.accent}">
          <path d="M44 36c-10-4-15-13-11-21 6 3 10 9 12 16Z"/><path d="M76 36c10-4 15-13 11-21-6 3-10 9-12 16Z"/></g>`;
      case 'spike':
        return `<g stroke="${dark}" stroke-width="1.2" fill="${palette.light}">
          <path d="M50 30l4-14 4 14Z"/><path d="M62 30l4-14 4 14Z"/></g>`;
      case 'curl':
      default:
        return `<g stroke="${dark}" stroke-width="3.4" fill="none" stroke-linecap="round">
          <path d="M44 38c-9-2-13-9-11-15M76 38c9-2 13-9 11-15"/></g>
          <circle cx="33" cy="22" r="3" fill="${palette.accent}"/><circle cx="87" cy="22" r="3" fill="${palette.accent}"/>`;
    }
  }

  function crownMarkup(palette, big, top) {
    const h = big ? 1 : 0.82;
    const dy = (Number(top) || 28) - 28;
    return `<g transform="translate(0 ${dy}) translate(60 22) scale(${h}) translate(-60 -22)" stroke="${palette.deep}" stroke-width="1.2" stroke-linejoin="round">
      <path d="M44 20l4-13 6 8 6-12 6 12 6-8 4 13Z" fill="${palette.accent}"/>
      <circle cx="48" cy="10" r="2" fill="#fff" opacity=".85"/><circle cx="60" cy="5" r="2.2" fill="#fff" opacity=".9"/><circle cx="72" cy="10" r="2" fill="#fff" opacity=".85"/>
      <path d="M44 20h32" stroke-width="1.4" opacity=".6"/></g>`;
  }

  function haloMarkup(palette, uid, top) {
    const dy = (Number(top) || 28) - 28;
    return `<g transform="translate(0 ${dy})"><ellipse cx="60" cy="16" rx="20" ry="5.6" fill="none" stroke="${palette.accent}" stroke-width="3.2" opacity=".95" filter="url(#${uid}-glow)"/>
      <ellipse cx="60" cy="16" rx="20" ry="5.6" fill="none" stroke="#fff" stroke-width="1" opacity=".8"/></g>`;
  }

  function hatMarkup(hat, palette, uid, top) {
    const dy = (Number(top) || 28) - 28;
    switch (hat) {
      case 'crown': return crownMarkup(palette, false, top);
      case 'beanie':
        return `<g transform="translate(0 ${dy})"><path d="M38 32c0-14 10-22 22-22s22 8 22 22Z" fill="${palette.accent}" stroke="${palette.deep}" stroke-width="1.3"/>
          <path d="M36 31h48" stroke="${palette.deep}" stroke-width="4" stroke-linecap="round"/>
          <circle cx="60" cy="8" r="5" fill="${palette.light}" stroke="${palette.deep}" stroke-width="1.2"/></g>`;
      case 'bow':
        return `<g transform="translate(0 ${dy})" stroke="${palette.deep}" stroke-width="1.1" fill="${palette.accent}"><path d="M58 26l-14-8 2 12-2 6 14-6Z"/><path d="M62 26l14-8-2 12 2 6-14-6Z"/><circle cx="60" cy="26" r="4" fill="${palette.light}"/></g>`;
      case 'halo': return haloMarkup(palette, uid, top);
      case 'wizard':
        return `<g transform="translate(0 ${dy})"><path d="M42 32L60 2l18 30Z" fill="${palette.accent}" stroke="${palette.deep}" stroke-width="1.3" stroke-linejoin="round"/>
          <path d="M40 31h40" stroke="${palette.deep}" stroke-width="4.4" stroke-linecap="round"/>
          <circle cx="54" cy="20" r="2" fill="#fff" opacity=".9"/><circle cx="66" cy="14" r="1.6" fill="#fff" opacity=".85"/></g>`;
      case 'flower':
        return `<g transform="translate(0 ${dy})" fill="${palette.accent}" stroke="${palette.deep}" stroke-width=".9">
          <circle cx="54" cy="20" r="5"/><circle cx="66" cy="20" r="5"/><circle cx="60" cy="14" r="5"/><circle cx="60" cy="26" r="5"/><circle cx="60" cy="20" r="3" fill="${palette.light}"/></g>`;
      case 'propeller':
        return `<g transform="translate(0 ${dy})"><path d="M44 32c0-8 7-14 16-14s16 6 16 14Z" fill="${palette.accent}" stroke="${palette.deep}" stroke-width="1.2"/>
          <path d="M60 18v-7" stroke="${palette.deep}" stroke-width="2"/><path d="M44 11h32" stroke="${palette.light}" stroke-width="3.4" stroke-linecap="round"/></g>`;
      case 'none': return '';
      default: return '';
    }
  }

  function glassesMarkup(kind, palette) {
    switch (kind) {
      case 'round':
        return `<g fill="none" stroke="${palette.deep}" stroke-width="2"><circle cx="48" cy="62" r="9"/><circle cx="72" cy="62" r="9"/><path d="M57 62h6"/></g>
          <circle cx="48" cy="62" r="9" fill="#dff6ff" opacity=".22"/><circle cx="72" cy="62" r="9" fill="#dff6ff" opacity=".22"/>`;
      case 'star':
        return `<g fill="${palette.accent}" stroke="${palette.deep}" stroke-width="1" opacity=".9"><path d="M48 53l2.6 6 6.4.6-4.8 4.4 1.4 6.4L48 67l-5.6 3.4 1.4-6.4-4.8-4.4 6.4-.6Z"/><path d="M72 53l2.6 6 6.4.6-4.8 4.4 1.4 6.4L72 67l-5.6 3.4 1.4-6.4-4.8-4.4 6.4-.6Z"/></g>`;
      case 'visor':
        return `<path d="M35 58h50c2 0 2 3 0 3H35c-2 0-2-3 0-3Z" fill="${palette.accent}" opacity=".85" stroke="${palette.deep}" stroke-width="1"/>
          <rect x="40" y="53" width="40" height="11" rx="5.5" fill="${palette.light}" opacity=".32" stroke="${palette.deep}" stroke-width="1.2"/>`;
      case 'heart':
        return `<g fill="#ff7aa8" opacity=".75"><path d="M48 56c-4-4-9-1-9 4 0 5 9 9 9 9s9-4 9-9c0-5-5-8-9-4Z"/><path d="M72 56c-4-4-9-1-9 4 0 5 9 9 9 9s9-4 9-9c0-5-5-8-9-4Z"/></g>`;
      case 'monocle':
        return `<circle cx="72" cy="62" r="10" fill="#dff6ff" opacity=".2" stroke="${palette.accent}" stroke-width="2.2"/><path d="M82 68c4 4 5 9 4 13" fill="none" stroke="${palette.accent}" stroke-width="1.4"/>`;
      case 'none': default: return '';
    }
  }

  function neckMarkup(clothing, bow, jewelry, palette) {
    let out = '';
    if (clothing === 'scarf') out += `<path d="M40 80c8 6 32 6 40 0l-2 8c-10 5-26 5-36 0Z" fill="${palette.accent}" stroke="${palette.deep}" stroke-width="1.1"/>`;
    if (clothing === 'collar') out += `<path d="M42 82c8 5 28 5 36 0l3 6c-10 6-32 6-42 0Z" fill="${palette.light}" stroke="${palette.deep}" stroke-width="1.1"/>`;
    if (clothing === 'cape') out += `<path d="M38 62c-10 16-12 32-6 44 8-6 18-9 28-9s20 3 28 9c6-12 4-28-6-44Z" fill="${palette.accent}" opacity=".5" stroke="${palette.deep}" stroke-width="1"/>`;
    if (clothing === 'hoodie') out += `<path d="M38 78c8 8 36 8 44 0l4 14c-14 8-38 8-52 0Z" fill="${palette.light}" stroke="${palette.deep}" stroke-width="1.1"/><path d="M56 84v10M64 84v10" stroke="${palette.deep}" stroke-width="1.4"/>`;
    if (clothing === 'dress') out += `<path d="M44 82c2 10-4 18-8 24 8 3 40 3 48 0-4-6-10-14-8-24Z" fill="${palette.accent}" opacity=".85" stroke="${palette.deep}" stroke-width="1.1"/>`;
    if (clothing === 'armor') out += `<path d="M38 76c10-5 34-5 44 0l2 18c-14 7-34 7-48 0Z" fill="${palette.light}" stroke="${palette.deep}" stroke-width="1.3"/><path d="M60 78v18M46 82l6 8M74 82l-6 8" stroke="${palette.deep}" stroke-width="1" opacity=".55"/>`;
    if (bow && bow !== 'none' && bow !== 'sparkle') {
      out += `<g transform="translate(60 84)" stroke="${palette.deep}" stroke-width="1" fill="${palette.accent}"><path d="M-2 0l-8-5 1 9-1 4 8-4Z"/><path d="M2 0l8-5-1 9 1 4-8-4Z"/></g><circle cx="60" cy="84" r="2.6" fill="${palette.light}"/>`;
    }
    if (bow === 'sparkle') out += `<g fill="${palette.accent}"><path d="M60 74l1.8 4.2L66 80l-4.2 1.8L60 86l-1.8-4.2L54 80l4.2-1.8Z"/></g>`;
    if (jewelry === 'necklace') out += `<path d="M46 82c4 8 24 8 28 0" fill="none" stroke="${palette.accent}" stroke-width="1.6"/><circle cx="60" cy="89" r="3" fill="${palette.accent}" stroke="${palette.deep}" stroke-width=".8"/>`;
    if (jewelry === 'gem') out += `<path d="M60 76l5 6-5 8-5-8Z" fill="${palette.accent}" stroke="${palette.deep}" stroke-width="1"/>`;
    if (jewelry === 'bracelet') out += `<path d="M38 88c1 3 4 5 7 5" fill="none" stroke="${palette.accent}" stroke-width="2.4" stroke-linecap="round"/>`;
    return out;
  }

  /* ---- face -------------------------------------------------------------- */

  const EYE_STYLES = {
    round: (x, y, p) => `<circle cx="${x}" cy="${y}" r="6.4" fill="${p.deep}"/><circle cx="${x + 2.2}" cy="${y - 2.4}" r="2.1" fill="#fff"/><circle cx="${x - 2.2}" cy="${y + 2.2}" r="1" fill="#fff" opacity=".6"/>`,
    sparkle: (x, y, p) => `<circle cx="${x}" cy="${y}" r="6.6" fill="${p.deep}"/><circle cx="${x + 2}" cy="${y - 2.4}" r="2.6" fill="#fff"/><circle cx="${x - 2.4}" cy="${y + 2}" r="1.2" fill="#fff"/><circle cx="${x + 3}" cy="${y + 3}" r=".9" fill="#fff" opacity=".8"/>`,
    sleepy: (x, y) => `<path d="M${x - 6} ${y}c2 3 10 3 12 0" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>`,
    star: (x, y, p) => `<path d="M${x} ${y - 6.4}l1.9 4 4.5.4-3.4 3 1 4.4-4-2.4-4 2.4 1-4.4-3.4-3 4.5-.4Z" fill="${p.deep}"/><circle cx="${x - 1}" cy="${y - 2}" r="1.2" fill="#fff"/>`,
    heart: (x, y, p) => `<path d="M${x} ${y + 5}c-7-4-8-10-4-12 3-1.5 4 1 4 1s1-2.5 4-1c4 2 3 8-4 12Z" fill="${p.deep}"/><circle cx="${x - 2}" cy="${y - 3}" r="1.3" fill="#fff"/>`,
    pixel: (x, y, p) => `<g fill="${p.deep}"><rect x="${x - 6}" y="${y - 5}" width="12" height="10"/></g><rect x="${x - 1}" y="${y - 3}" width="4" height="4" fill="#fff"/>`,
    spiral: (x, y, p) => `<path d="M${x} ${y - 5}c4 0 6 3 6 6s-4 5-7 4-3-6 1-7 4 2 2 4" fill="none" stroke="${p.deep}" stroke-width="2" stroke-linecap="round"/>`,
    closed: (x, y) => `<path d="M${x - 6} ${y + 1}c3-4 9-4 12 0" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>`,
    wide: (x, y, p) => `<circle cx="${x}" cy="${y}" r="8" fill="#fff" stroke="${p.deep}" stroke-width="1.4"/><circle cx="${x}" cy="${y}" r="4.4" fill="${p.deep}"/><circle cx="${x + 1.6}" cy="${y - 1.6}" r="1.4" fill="#fff"/>`,
    anime: (x, y, p) => `<path d="M${x - 7} ${y - 2}c2-5 12-5 14 0 1 3-2 6-7 6s-8-3-7-6Z" fill="${p.deep}"/><circle cx="${x + 2}" cy="${y - 2}" r="2.2" fill="#fff"/>`,
    gem: (x, y, p) => `<path d="M${x - 6} ${y}l6-6 6 6-6 6Z" fill="${p.accent || p.deep}" stroke="${p.deep}" stroke-width="1.2"/><path d="M${x - 2} ${y - 2}l2-2 2 2-2 2Z" fill="#fff"/>`,
  };

  function eyesMarkup(style, palette, expression) {
    const color = palette.eye;
    const p = { deep: palette.eye, accent: palette.accent };
    let resolved = style;
    if (expression === 'sleepy') resolved = 'sleepy';
    else if (expression === 'excited') resolved = 'star';
    else if (expression === 'shy') resolved = 'closed';
    else if (expression === 'surprised') resolved = 'wide';
    else if (expression === 'angry') resolved = 'round';
    const draw = EYE_STYLES[resolved] || EYE_STYLES.round;
    const left = draw(47, 62, p);
    const right = draw(73, 62, p);
    return `<g style="color:${color}">${left}${right}</g>`;
  }

  function browsMarkup(style, expression, palette) {
    let kind = style;
    if (expression === 'angry') kind = 'furrowed';
    else if (expression === 'surprised') kind = 'raised';
    else if (expression === 'worried' || expression === 'shy') kind = 'worried';
    if (kind === 'none') return '';
    const d = {
      soft: 'M40 51c4-2 8-2 11 0M69 51c3-2 7-2 11 0',
      raised: 'M40 48c4-4 9-4 12 0M68 48c4-4 9-4 12 0',
      furrowed: 'M40 47l11 4M69 51l11-4',
      worried: 'M40 50l11-3M69 47l11 3',
      bold: 'M39 51c5-3 10-3 14 0M67 51c4-3 9-3 14 0',
    }[kind] || '';
    return `<path d="${d}" fill="none" stroke="${palette.deep}" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>`;
  }

  function mouthMarkup(style, expression, palette) {
    let kind = style;
    if (expression === 'happy') kind = 'smile';
    else if (expression === 'excited') kind = 'open';
    else if (expression === 'surprised') kind = 'open';
    else if (expression === 'sleepy') kind = 'tiny';
    else if (expression === 'angry') kind = 'pout';
    else if (expression === 'proud') kind = 'smirk';
    const stroke = palette.deep;
    switch (kind) {
      case 'cat': return `<path d="M54 76c2 2 4 2 6 0M60 76c2 2 4 2 6 0" fill="none" stroke="${stroke}" stroke-width="2.2" stroke-linecap="round"/>`;
      case 'open': return `<path d="M53 74c2 6 12 6 14 0Z" fill="${stroke}" opacity=".85"/><path d="M56 78c2 3 6 3 8 0" fill="#ff8fa8"/>`;
      case 'pout': return `<path d="M54 79c3-3 9-3 12 0" fill="none" stroke="${stroke}" stroke-width="2.2" stroke-linecap="round"/>`;
      case 'tongue': return `<path d="M54 75c2 4 10 4 12 0" fill="none" stroke="${stroke}" stroke-width="2.2" stroke-linecap="round"/><path d="M58 78c0 4 4 4 4 0Z" fill="#ff8fa8"/>`;
      case 'wavy': return `<path d="M53 77c2-3 4 3 6 0s4 3 6 0" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round"/>`;
      case 'tiny': return `<circle cx="60" cy="77" r="1.8" fill="${stroke}"/>`;
      case 'smirk': return `<path d="M54 76c3 3 8 3 11-1" fill="none" stroke="${stroke}" stroke-width="2.2" stroke-linecap="round"/>`;
      case 'smile':
      default: return `<path d="M53 75c2 4 12 4 14 0" fill="none" stroke="${stroke}" stroke-width="2.4" stroke-linecap="round"/>`;
    }
  }

  function faceMarkup(creature, options, palette) {
    const variant = creature.variant || {};
    const custom = options.custom || {};
    const expression = custom.expression && custom.expression !== 'auto' ? custom.expression : null;
    const eyes = custom.eyes && custom.eyes !== 'auto' ? custom.eyes : variant.eye;
    const brows = custom.brows && custom.brows !== 'auto' ? custom.brows : (expression ? 'auto' : variant.brow);
    const mouth = custom.mouth && custom.mouth !== 'auto' ? custom.mouth : variant.mouth;
    const blush = expression === 'shy' || expression === 'excited';
    return `<g class="pb-face">
      ${blush ? `<ellipse cx="37" cy="72" rx="6" ry="3.4" fill="#ff8fa8" opacity=".45"/><ellipse cx="83" cy="72" rx="6" ry="3.4" fill="#ff8fa8" opacity=".45"/>` : ''}
      ${browsMarkup(brows, expression, palette)}
      ${eyesMarkup(eyes, palette, expression)}
      ${mouthMarkup(mouth, expression, palette)}
    </g>`;
  }

  /* ---- textures and patterns -------------------------------------------- */

  function textureFill(texture, palette, uid) {
    switch (texture) {
      case 'rainbow':
        if (palette.rainbow && palette.rainbow.length >= 2) {
          const stops = palette.rainbow.map((color, index) => `<stop offset="${(index / Math.max(1, palette.rainbow.length - 1)).toFixed(3)}" stop-color="${color}"/>`).join('');
          return `<linearGradient id="${uid}-body" x1="0" y1="0" x2="1" y2="1">${stops}</linearGradient>`;
        }
        return `<linearGradient id="${uid}-body" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${palette.light}"/><stop offset=".35" stop-color="${palette.body}"/><stop offset=".65" stop-color="${palette.accent}"/><stop offset="1" stop-color="${palette.light}"/></linearGradient>`;
      case 'crystal':
        return `<linearGradient id="${uid}-body" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".9"/><stop offset=".5" stop-color="${palette.body}"/><stop offset="1" stop-color="${palette.deep}" stop-opacity=".85"/></linearGradient>`;
      case 'metal':
        return `<linearGradient id="${uid}-body" x1="0" y1="0" x2="0.7" y2="1"><stop offset="0" stop-color="${palette.light}"/><stop offset=".35" stop-color="${palette.body}"/><stop offset=".5" stop-color="#ffffff"/><stop offset=".62" stop-color="${palette.body}"/><stop offset="1" stop-color="${palette.deep}"/></linearGradient>`;
      case 'holographic':
        return `<linearGradient id="${uid}-body" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a8fff0"/><stop offset=".3" stop-color="#b8c9ff"/><stop offset=".55" stop-color="#ffb8e6"/><stop offset=".78" stop-color="#fff3b0"/><stop offset="1" stop-color="#a8fff0"/></linearGradient>`;
      case 'galaxy':
        return `<radialGradient id="${uid}-body" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="${palette.light}"/><stop offset=".45" stop-color="${palette.body}"/><stop offset="1" stop-color="#120a2e"/></radialGradient>`;
      case 'glow':
        return `<radialGradient id="${uid}-body" cx=".4" cy=".32" r=".85"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="${palette.body}"/><stop offset="1" stop-color="${palette.light}"/></radialGradient>`;
      default:
        return `<radialGradient id="${uid}-body" cx=".36" cy=".28" r=".92"><stop offset="0" stop-color="${palette.light}"/><stop offset=".6" stop-color="${palette.body}"/><stop offset="1" stop-color="${palette.body}"/></radialGradient>`;
    }
  }

  function patternMarkup(pattern, palette, clip) {
    const ink = palette.deep;
    const light = '#ffffff';
    const wrap = `<g clip-path="url(#${clip})" pointer-events="none">`;
    switch (pattern) {
      case 'spots':
        return `${wrap}${[[40, 54], [78, 50], [56, 86], [88, 76], [28, 76]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${4.4 - i * 0.4}" fill="${ink}" opacity=".22"/>`).join('')}</g>`;
      case 'stripes':
        return `${wrap}${[36, 50, 64, 78, 92].map((y) => `<path d="M20 ${y}h80" stroke="${ink}" stroke-width="4.4" opacity=".16"/>`).join('')}</g>`;
      case 'hearts':
        return `${wrap}${[[42, 56, 0.72], [76, 62, 0.62], [58, 88, 0.52], [86, 84, 0.46]].map(([x, y, s]) => `<path d="M0 6c-6-4-8-8-4-10 2.4-1.2 3.4.8 4 .8s1.6-2 4-.8c4 2 2 6-4 10Z" transform="translate(${x} ${y}) scale(${s})" fill="${light}" opacity=".3"/>`).join('')}</g>`;
      case 'stars':
        return `${wrap}${[[36, 52, 3.6], [74, 48, 4.2], [58, 84, 3], [88, 72, 2.6], [28, 74, 2.4]].map(([x, y, r]) => `<path d="M${x} ${y - r}l${r * 0.3} ${r * 0.6} ${r * 0.7} ${r * 0.1} -${r * 0.5} ${r * 0.5} ${r * 0.15} ${r * 0.7} -${r * 0.65} -${r * 0.35} -${r * 0.65} ${r * 0.35} ${r * 0.15} -${r * 0.7} -${r * 0.5} -${r * 0.5} ${r * 0.7} -${r * 0.1}Z" fill="${light}" opacity=".38"/>`).join('')}</g>`;
      case 'clouds':
        return `${wrap}<g fill="${light}" opacity=".24"><path d="M30 62c0-5 5-8 9-6 2-5 9-5 11 0 4-2 8 1 8 6Z"/><path d="M62 90c0-4 4-7 8-5 2-4 7-4 9 0 3-2 7 1 7 5Z"/></g></g>`;
      case 'checks':
        return `${wrap}<g fill="${ink}" opacity=".12">${[0, 1, 2, 3, 4].map((row) => [0, 1, 2, 3, 4].map((col) => (row + col) % 2 === 0 ? `<rect x="${18 + col * 18}" y="${28 + row * 16}" width="18" height="16"/>` : '').join('')).join('')}</g></g>`;
      case 'swirls':
        return `${wrap}<g fill="none" stroke="${light}" stroke-width="2" opacity=".32"><path d="M32 78c-4-8 4-14 10-10s2 12-5 11"/><path d="M72 52c4-6 12-3 11 3s-10 6-10-1"/></g></g>`;
      case 'scales':
        return `${wrap}<g fill="none" stroke="${ink}" stroke-width="1.4" opacity=".2">${[0, 1, 2, 3].map((row) => [0, 1, 2, 3, 4].map((col) => `<path d="M${20 + col * 18 + (row % 2) * 9} ${40 + row * 14}c4-4 10-4 14 0"/>`).join('')).join('')}</g></g>`;
      case 'pixels':
        return `${wrap}<g fill="${ink}" opacity=".18">${[[30, 46], [46, 58], [72, 48], [86, 64], [40, 84], [62, 90], [78, 82]].map(([x, y]) => `<rect x="${x}" y="${y}" width="6" height="6"/>`).join('')}</g></g>`;
      default:
        return '';
    }
  }

  function textureOverlay(texture, palette, clip) {
    const wrap = `<g clip-path="url(#${clip})" pointer-events="none">`;
    switch (texture) {
      case 'marshmallow':
        return `${wrap}<ellipse cx="44" cy="44" rx="16" ry="10" fill="#fff" opacity=".34"/><g fill="${palette.deep}" opacity=".1">${[[36, 82], [52, 92], [78, 88], [88, 68]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2"/>`).join('')}</g></g>`;
      case 'gelatin':
        return `${wrap}<ellipse cx="46" cy="42" rx="18" ry="11" fill="#fff" opacity=".42" transform="rotate(-14 46 42)"/><path d="M26 76c10 6 58 6 68 0" stroke="#fff" stroke-width="3" opacity=".2" fill="none"/></g>`;
      case 'jelly':
        return `${wrap}<ellipse cx="46" cy="42" rx="15" ry="9" fill="#fff" opacity=".4"/><g fill="#fff" opacity=".55">${[[38, 70], [58, 84], [76, 66], [66, 92], [84, 82]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8"/>`).join('')}</g></g>`;
      case 'silicone':
        return `${wrap}<ellipse cx="46" cy="43" rx="16" ry="10" fill="#fff" opacity=".22"/><path d="M28 88c12 5 52 5 64 0" stroke="${palette.light}" stroke-width="2.4" opacity=".3" fill="none"/></g>`;
      case 'cotton':
        return `${wrap}<path d="M28 58c-4 10 2 26 12 32M92 58c4 10-2 26-12 32" stroke="#fff" stroke-width="2" opacity=".3" fill="none" stroke-dasharray="1 5"/><g fill="#fff" opacity=".3">${[[40, 76], [52, 88], [72, 84], [84, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3"/>`).join('')}</g></g>`;
      case 'mochi':
        return `${wrap}<ellipse cx="46" cy="43" rx="17" ry="10" fill="#fff" opacity=".3"/><g fill="#fff" opacity=".5">${[[34, 80], [48, 90], [66, 92], [80, 78], [60, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2"/>`).join('')}</g></g>`;
      case 'glitter-slime':
        return `${wrap}<ellipse cx="46" cy="42" rx="17" ry="10" fill="#fff" opacity=".42"/><g fill="#fff">${[[36, 76], [54, 88], [70, 72], [82, 84], [62, 96], [44, 66]].map(([x, y], i) => `<path d="M${x} ${y - 2}l.7 1.4 1.4.7-1.4.7-.7 1.4-.7-1.4-1.4-.7 1.4-.7Z" opacity="${0.5 + (i % 3) * 0.15}"/>`).join('')}</g></g>`;
      case 'crystal':
        return `${wrap}<g fill="#fff" opacity=".22"><path d="M34 44l18-8 6 22-22 4Z"/><path d="M64 58l22-8 6 20-24 6Z"/><path d="M46 82l18-4 4 16-20 2Z"/></g><path d="M30 50l10 32M74 44l8 40" stroke="#fff" stroke-width="1.2" opacity=".4"/></g>`;
      case 'glow':
        return `${wrap}<ellipse cx="60" cy="64" rx="34" ry="32" fill="#fff" opacity=".16"/><ellipse cx="46" cy="44" rx="14" ry="9" fill="#fff" opacity=".4"/></g>`;
      case 'metal':
        return `${wrap}<path d="M30 40l18 56M48 34l14 62M70 38l10 52" stroke="#fff" stroke-width="3" opacity=".26"/><ellipse cx="44" cy="42" rx="12" ry="7" fill="#fff" opacity=".34"/></g>`;
      case 'holographic':
        return `${wrap}<path d="M26 50l30-22 4 66-34-6Z" fill="#fff" opacity=".16"/><path d="M62 34l26 14-6 44-18-4Z" fill="#fff" opacity=".12"/></g>`;
      case 'plush':
        return `${wrap}<path d="M60 30v66" stroke="${palette.deep}" stroke-width="1.4" stroke-dasharray="3 4" opacity=".3"/><path d="M30 62c8 4 12 12 12 22" stroke="${palette.deep}" stroke-width="1.2" stroke-dasharray="3 4" opacity=".26" fill="none"/><path d="M90 62c-8 4-12 12-12 22" stroke="${palette.deep}" stroke-width="1.2" stroke-dasharray="3 4" opacity=".26" fill="none"/><circle cx="42" cy="48" r="2.6" fill="${palette.deep}" opacity=".3"/><circle cx="78" cy="48" r="2.6" fill="${palette.deep}" opacity=".3"/></g>`;
      case 'galaxy':
        return `${wrap}<g fill="#fff">${[[36, 48], [52, 42], [74, 52], [88, 68], [44, 78], [60, 88], [80, 86], [30, 66]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 === 0 ? 1.8 : 1.1}" opacity="${0.5 + (i % 4) * 0.12}"/>`).join('')}</g><ellipse cx="62" cy="66" rx="22" ry="9" fill="${palette.accent}" opacity=".18" transform="rotate(-22 62 66)"/></g>`;
      case 'rainbow':
        return `${wrap}<path d="M24 56c14-14 58-14 72 0" stroke="#fff" stroke-width="7" opacity=".18" fill="none"/></g>`;
      default:
        return '';
    }
  }

  function tierOverlay(tier, palette, clip) {
    if (!tier) return '';
    const wrap = `<g clip-path="url(#${clip})" pointer-events="none">`;
    switch (tier.pattern) {
      case 'freckles':
        return `${wrap}<g fill="${palette.accent}" opacity=".5">${[[36, 84], [46, 92], [74, 88], [84, 78]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.7"/>`).join('')}</g></g>`;
      case 'runes':
        return `${wrap}<g fill="none" stroke="${palette.accent}" stroke-width="1.4" opacity=".5"><circle cx="60" cy="66" r="30" stroke-dasharray="3 6"/><path d="M60 40v8M60 84v8M34 66h8M78 66h8"/></g></g>`;
      case 'royal':
        return `${wrap}<path d="M32 84c8 6 48 6 56 0" stroke="${palette.accent}" stroke-width="2.4" opacity=".55" fill="none"/></g>`;
      case 'scales':
        return `${wrap}<g fill="${palette.accent}" opacity=".16">${[0, 1, 2, 3].map((row) => [0, 1, 2, 3].map((col) => `<circle cx="${32 + col * 18 + (row % 2) * 9}" cy="${46 + row * 13}" r="6"/>`).join('')).join('')}</g></g>`;
      case 'stars':
        return `${wrap}<g fill="#fff" opacity=".5">${[[34, 50], [78, 44], [50, 86], [86, 72], [28, 72]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 2 ? 1.2 : 2}"/>`).join('')}</g></g>`;
      case 'rays':
        return `${wrap}<g stroke="${palette.accent}" stroke-width="2" opacity=".3"><path d="M60 32v-8M34 46l-6-6M86 46l6-6M28 68h-8M92 68h8"/></g></g>`;
      case 'veil':
        return `${wrap}<path d="M24 58c12 8 60 8 72 0l-4 12c-14 8-50 8-64 0Z" fill="${palette.deep}" opacity=".45"/></g>`;
      case 'armor':
        return `${wrap}<g fill="${palette.accent}" opacity=".28"><path d="M40 60l8-6 8 6v14l-8 6-8-6Z"/><path d="M64 60l8-6 8 6v14l-8 6-8-6Z"/></g></g>`;
      case 'prism':
        return `${wrap}<g opacity=".35">${['#ff8fb8', '#ffd166', '#8fe3ff', '#a8ffcf'].map((color, i) => `<path d="M${20 + i * 18} 24l8 62h-14Z" fill="${color}"/>`).join('')}</g></g>`;
      default:
        return '';
    }
  }

  function particlesMarkup(tier, palette, uid, kind) {
    const count = Math.min(9, Number(tier && tier.particles) || 0);
    if (!count) return '';
    const chosen = kind && kind !== 'auto' ? kind : null;
    const spots = [[26, 40], [96, 38], [18, 70], [104, 66], [32, 100], [90, 98], [14, 52], [108, 52], [60, 112]];
    const marks = spots.slice(0, count).map(([x, y], i) => {
      const delay = (i * 0.24).toFixed(2);
      if (chosen === 'hearts') return `<path d="M${x} ${y + 3}c-4-3-5-6-2.6-7.4 1.6-.8 2.2.6 2.6.6s1-1.4 2.6-.6C${x + 5} ${y - 3} ${x + 4} ${y} ${x} ${y + 3}Z" fill="${palette.accent}" opacity=".8"/>`;
      if (chosen === 'bubbles') return `<circle cx="${x}" cy="${y}" r="${2 + (i % 3)}" fill="none" stroke="${palette.accent}" stroke-width="1.2" opacity=".6"/>`;
      if (chosen === 'embers') return `<circle cx="${x}" cy="${y}" r="${1.4 + (i % 2)}" fill="${palette.accent}" opacity=".75"/>`;
      if (chosen === 'snowflakes') return `<path d="M${x - 3} ${y}h6M${x} ${y - 3}v6M${x - 2} ${y - 2}l4 4M${x + 2} ${y - 2}l-4 4" stroke="#e8fbff" stroke-width="1" opacity=".8"/>`;
      if (chosen === 'notes') return `<path d="M${x} ${y}v-6l5-1v6" fill="none" stroke="${palette.accent}" stroke-width="1.4"/><circle cx="${x - 0.6}" cy="${y}" r="1.6" fill="${palette.accent}"/><circle cx="${x + 4.4}" cy="${y - 1}" r="1.6" fill="${palette.accent}"/>`;
      if (chosen === 'leaves') return `<path d="M${x} ${y}c4-3 6 0 3 3s-5 1-3-3Z" fill="${palette.accent}" opacity=".7"/>`;
      if (chosen === 'stars' || !chosen) return `<path d="M${x} ${y - 3}l.9 2 2.1.2-1.6 1.4.5 2.1-1.9-1.1-1.9 1.1.5-2.1-1.6-1.4 2.1-.2Z" fill="${palette.accent}" opacity=".8"/>`;
      return `<circle cx="${x}" cy="${y}" r="1.6" fill="${palette.accent}" opacity=".7"/>`;
    }).join('');
    return `<g class="pb-particles" filter="url(#${uid}-glow)">${marks}</g>`;
  }

  function auraMarkup(tier, stage, palette, uid) {
    const level = Math.max(Number(tier && tier.aura) || 0, stage >= 4 ? 2 : 0);
    if (!level) return '';
    const rings = level >= 4 ? 2 : 1;
    let out = '';
    for (let i = 0; i < rings; i += 1) {
      const r = 42 + i * 7 + level;
      out += `<circle class="pb-aura" cx="60" cy="66" r="${r}" fill="none" stroke="${palette.accent}" stroke-width="${1.2 + level * 0.2}" opacity="${0.3 - i * 0.08}" stroke-dasharray="${level >= 5 ? '2 5' : '12 7'}" filter="url(#${uid}-glow)"/>`;
    }
    return out;
  }

  function effectMarkup(effect, palette, uid) {
    if (!effect || effect === 'none' || effect === 'auto') return '';
    if (effect === 'snow') return `<g class="pb-fx-snow" fill="#eafcff" opacity=".85">${[[30, 34], [88, 30], [104, 78], [16, 86], [70, 108]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${1.6 + (i % 2)}"/>`).join('')}</g>`;
    if (effect === 'flame') return `<g class="pb-fx-flame" fill="${palette.accent}" opacity=".6">${[[34, 106], [86, 106], [60, 114]].map(([x, y], i) => `<path d="M${x} ${y}c-3-5 1-9 3-11 0 4 4 5 3 9-1 3-4 4-6 2Z"/>`).join('')}</g>`;
    if (effect === 'bubble') return `<g fill="none" stroke="${palette.light}" stroke-width="1.2" opacity=".55">${[[28, 44, 4], [94, 50, 3], [20, 78, 2.4], [100, 84, 3.6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;
    if (effect === 'pixel') return `<g fill="${palette.accent}" opacity=".5">${[[24, 52], [30, 46], [96, 60], [90, 54], [60, 112], [54, 106]].map(([x, y]) => `<rect x="${x}" y="${y}" width="3" height="3"/>`).join('')}</g>`;
    if (effect === 'sparkle') return `<g fill="#fff" opacity=".7">${[[26, 46], [98, 42], [40, 108], [84, 104]].map(([x, y]) => `<path d="M${x} ${y - 4}l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z"/>`).join('')}</g>`;
    return `<circle cx="60" cy="66" r="46" fill="none" stroke="${palette.accent}" stroke-width="2" opacity=".25" filter="url(#${uid}-glow)"/>`;
  }

  /* ---- public builder ---------------------------------------------------- */

  function legacySVG(creature, options) {
    const opts = options || {};
    if (!creature) return '';
    if (opts.locked) return lockedSVG(creature, opts);
    const book = window.PUFFLE_BOOK;
    const tier = (book.tierByKey && book.tierByKey[creature.tier]) || {};
    const stageIndex = Math.max(0, Math.min(6, Number(opts.stage) || 0));
    const stage = (book.stages && book.stages[stageIndex]) || { scale: 1 };
    const custom = opts.custom || {};
    const uid = `pb${++seq}`;
    const palette = {
      body: creature.body, light: creature.light, deep: creature.deep,
      accent: creature.accent, eye: creature.eye, rainbow: creature.rainbow || null,
    };
    if (custom.bodyColor) {
      palette.body = custom.bodyColor;
      palette.light = mix(custom.bodyColor, '#ffffff', 0.58);
      palette.deep = mix(custom.bodyColor, '#120a1e', 0.52);
      palette.eye = mix(custom.bodyColor, '#120a1e', 0.7);
    }
    if (custom.accentColor) palette.accent = custom.accentColor;
    const shape = custom.body && custom.body !== 'auto' ? custom.body : creature.silhouette;
    const ears = custom.ears && custom.ears !== 'auto' ? custom.ears : creature.ears;
    const tail = custom.tail && custom.tail !== 'auto' ? custom.tail : creature.tail;
    const texture = creature.texture;
    const pattern = custom.pattern && custom.pattern !== 'auto' ? custom.pattern : (tier.pattern === 'scales' ? 'scales' : creature.variant.pattern);
    const wingsLevel = custom.wings && custom.wings !== 'auto'
      ? (custom.wings === 'none' ? 0 : custom.wings === 'energy' ? 4 : 2)
      : Math.max(Number(tier.wings) || 0, Number(creature.familyWings) || 0, stageIndex >= 5 ? 2 : 0);
    const wingsKind = custom.wings && custom.wings !== 'auto' ? custom.wings : (creature.familyWingKind || 'auto');
    const hornKind = custom.horns && custom.horns !== 'auto' ? custom.horns : (tier.horns === 1 ? 'demon' : tier.horns >= 2 ? 'curl' : 'none');
    const hat = custom.hat || 'none';
    const glasses = custom.glasses || 'none';
    const bow = custom.bow || 'none';
    const jewelry = custom.jewelry || 'none';
    const clothing = custom.clothing || 'none';
    const effect = custom.effect || 'auto';
    const particleKind = custom.particles || 'auto';
    const sizeKey = custom.size || 'auto';
    const size = (book.sizeScale && book.sizeScale[sizeKey]) || 1;
    /* `size` is a pixel box from older callers, but the book passes a small
       multiplier. Only values that could be a box (over 4) divide by 120. */
    const boxed = Number(opts.size) > 4 ? Number(opts.size) / 120 : 1;
    const scale = (stage.scale || 1) * size * boxed;
    const showHalo = tier.halo || stageIndex >= 5;
    const showCrown = tier.crown || stageIndex >= 6;
    const showMask = tier.mask;
    const bodyBox = bodyEllipse(shape);
    const headTop = bodyBox.cy - bodyBox.ry - 1;
    const animation = opts.animation || 'idle';
    const posture = creature.variant.posture || 'upright';
    const tilt = posture === 'tilt-left' ? -5 : posture === 'tilt-right' ? 5 : 0;
    const expression = custom.expression && custom.expression !== 'auto' ? custom.expression : null;

    return `<svg viewBox="0 0 120 120" class="pb-svg${opts.still ? ' pb-still' : ''}" role="img" aria-label="${esc(creature.name)}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        ${textureFill(texture, palette, uid)}
        <radialGradient id="${uid}-belly" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="${palette.light}" stop-opacity=".85"/><stop offset="1" stop-color="${palette.light}" stop-opacity="0"/></radialGradient>
        <filter id="${uid}-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${tier.stars >= 8 ? 3.4 : 2.2}" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <clipPath id="${uid}-clip">${bodyShape(shape)}</clipPath>
      </defs>
      <g transform="translate(60 66) scale(${scale.toFixed(3)}) rotate(${tilt}) translate(-60 -66)">
      <g class="pb-creature pb-anim-${esc(animation)} pb-tex-${esc(texture)}">
        ${auraMarkup(tier, stageIndex, palette, uid)}
        ${tailMarkup(tail, palette)}
        ${wingsMarkup(wingsLevel, wingsKind, palette)}
        ${earsMarkup(ears, palette, uid)}
        ${bodyShape(shape, `fill="url(#${uid}-body)" stroke="${palette.deep}" stroke-width="2"`)}
        ${familyMarkup(shape, palette)}
        <g clip-path="url(#${uid}-clip)">
          <ellipse cx="51" cy="80" rx="26" ry="20" fill="url(#${uid}-belly)"/>
          ${textureOverlay(texture, palette, `${uid}-clip`)}
          ${patternMarkup(pattern, palette, `${uid}-clip`)}
          ${tierOverlay(tier, palette, `${uid}-clip`)}
        </g>
        ${showMask ? `<path d="M34 56c8-4 44-4 52 0l-2 10c-10 4-38 4-48 0Z" fill="${palette.deep}" opacity=".55"/><circle cx="47" cy="62" r="2.4" fill="${palette.accent}"/><circle cx="73" cy="62" r="2.4" fill="${palette.accent}"/>` : ''}
        ${faceMarkup(creature, { ...opts, custom }, palette)}
        ${neckMarkup(clothing, bow, jewelry, palette)}
        ${hornMarkup(hornKind, palette)}
        ${showHalo ? haloMarkup(palette, uid, headTop) : ''}
        ${showCrown ? crownMarkup(palette, stageIndex >= 6, headTop) : ''}
        ${hat && hat !== 'none' ? hatMarkup(hat, palette, uid, headTop) : ''}
        ${glasses && glasses !== 'none' ? glassesMarkup(glasses, palette) : ''}
        ${effectMarkup(effect, palette, uid)}
        ${particlesMarkup(tier, palette, uid, particleKind)}
        ${expression === 'sleepy' ? `<g fill="${palette.light}" opacity=".7"><text x="86" y="40" font-size="9" font-family="system-ui">z</text><text x="94" y="30" font-size="7" font-family="system-ui">z</text></g>` : ''}
      </g>
      </g>
    </svg>`;
  }

  /* ---- in-game pom-pom renderer -----------------------------------------
     The book now wears the same round, fur-edged body as the live puffles.
     Every tier keeps its palette, pattern and crown/wing language, while the
     silhouette and pompom coat come from the game's own spriteSVG. The old
     builder remains as a fallback for tools that load this module alone. */
  const PB_STAGE_KEYS = ['baby', 'child', 'juvenile', 'sprite', 'youngadult', 'elder', 'ancient'];
  const PB_PATTERN_KEYS = {
    none: 'plain', spots: 'spots', stripes: 'stripes', hearts: 'hearts', stars: 'star',
    clouds: 'clouds', checks: 'checkers', swirls: 'swirls', scales: 'spots', pixels: 'checkers',
    royal: 'plain', runes: 'star', armor: 'checkers', prism: 'prism', veil: 'plain',
    sparkle: 'sparkle', flame: 'flame', zigzag: 'zigzag', snow: 'snow', petals: 'petals',
    glitter: 'glitter', belly: 'belly', patch: 'patch', checkers: 'checkers',
    rainbow: 'rainbow', facets: 'facets', nebula: 'nebula', rune: 'rune', bubble: 'bubble',
  };
  const PB_WING_KEYS = { butterfly: 'butterfly', feather: 'feather', bat: 'bat', crystal: 'crystal', energy: 'round' };
  const PB_HAT_KEYS = { none: 'none', crown: 'crown', beanie: 'beanie', bow: 'bow', halo: 'halo', wizard: 'wizard', flower: 'flower', propeller: 'propeller' };
  const PB_EXPR = {
    idle: 'idle', walk: 'idle', run: 'idle', jump: 'idle', sleep: 'sleep', dance: 'happy',
    eat: 'eat', play: 'happy', excited: 'happy', surprised: 'idle', angry: 'sad', pet: 'love',
    squash: 'idle', wobble: 'idle',
  };

  function pomPomSVG(creature, options) {
    if (!creature || typeof spriteSVG !== 'function') return null;
    const opts = options || {};
    const book = window.PUFFLE_BOOK;
    const custom = opts.custom || {};
    const tier = (book.tierByKey && book.tierByKey[creature.tier]) || {};
    const stageIndex = Math.max(0, Math.min(6, Number(opts.stage) || 0));
    let body = creature.body;
    let light = creature.light;
    let deep = creature.deep;
    let accent = creature.accent;
    if (custom.bodyColor) {
      body = custom.bodyColor;
      light = mix(custom.bodyColor, '#ffffff', 0.58);
      deep = mix(custom.bodyColor, '#120a1e', 0.52);
    }
    if (custom.accentColor) accent = custom.accentColor;
    const pattern = custom.pattern && custom.pattern !== 'auto' ? custom.pattern : (creature.variant.pattern || 'none');
    const family = (book.familyByKey && book.familyByKey[creature.family]) || {};
    const wings = custom.wings && custom.wings !== 'auto'
      ? (PB_WING_KEYS[custom.wings] || 'round')
      : (family.key === 'butterfly' ? 'butterfly' : tier.wings ? 'round' : 'none');
    const hat = custom.hat && custom.hat !== 'none'
      ? (PB_HAT_KEYS[custom.hat] || 'none')
      : (tier.crown ? 'crown' : (PB_HAT_KEYS[creature.variant.hat] || 'none'));
    const sprite = {
      id: String(creature.id || 'pb').replace(/[^a-zA-Z0-9_-]/g, ''),
      element: 'bloom',
      stage: PB_STAGE_KEYS[stageIndex] || 'sprite',
      palette: 'custom',
      custom: { body, light, deep, accent, belly: light, skin: custom.skin || null },
      fur: 'pompom',
      furCover: 72,
      pattern: PB_PATTERN_KEYS[pattern] || (pattern !== 'none' ? pattern : 'plain'),
      eyes: custom.eyes && custom.eyes !== 'auto' ? custom.eyes : creature.variant.eye,
      mouth: custom.mouth && custom.mouth !== 'auto' ? custom.mouth : creature.variant.mouth,
      wings,
      hat,
      accessory: 'none',
    };
    const expr = opts.animation && opts.animation !== 'auto' ? (PB_EXPR[opts.animation] || 'idle') : 'idle';
    try {
      const art = spriteSVG(sprite, { still: opts.still !== false, expr });
      if (!art || art.indexOf('undefined') !== -1 || art.indexOf('NaN') !== -1) return null;
      return art
        .replace('class="sprite-motion', `class="pb-svg pb-pom pb-anim-${esc(opts.animation || 'idle')} sprite-motion`)
        .replace('aria-hidden="true"', `role="img" aria-label="${esc(creature.name)}"`);
    } catch (err) {
      return null;
    }
  }

  function svg(creature, options) {
    return pomPomSVG(creature, options) || legacySVG(creature, options);
  }

  function lockedSVG(creature, options) {
    const opts = options || {};
    const shape = (creature && creature.silhouette) || 'orb';
    return `<svg viewBox="0 0 120 120" class="pb-svg pb-locked" role="img" aria-label="Undiscovered puffle" xmlns="http://www.w3.org/2000/svg">
      <g transform="translate(60 66) scale(${((opts.size || 1) * 0.94).toFixed(2)}) translate(-60 -66)">
        ${bodyShape(shape, 'fill="#2a2438" stroke="#3f3654" stroke-width="2"')}
        <text x="60" y="76" text-anchor="middle" font-size="30" font-family="system-ui" font-weight="700" fill="#6b6285">?</text>
      </g>
    </svg>`;
  }

  function portrait(creature, options) {
    return svg(creature, { ...(options || {}), still: false });
  }

  window.PuffleBookArt = { svg, legacySVG, pomPomSVG, lockedSVG, portrait, textures: BODIES, skins: SKINS, skinFor, skinMarkup, esc };
})();
