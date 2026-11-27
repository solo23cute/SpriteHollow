/* The Rarity Atlas: a static page built from the live tables.

   The game is the only source of truth here. Every tier, breed, egg price, egg
   band, mutation and growth stage below is read from the registries the Nest,
   the Hatch Codex and the breeding code read, so the page cannot disagree with
   them. `python tools/build-atlas.py` writes atlas.html from this function, and
   the atlas_page suite fails when the committed page and a fresh build differ —
   edit a table without regenerating and the gate goes red.

   Nothing in here may read the clock, the save or the locale: a build has to
   be byte-identical on every machine, or the drift guard would fight itself. */

/* Share cards need absolute URLs, and a link preview is built by a crawler that
   never runs this page. The origin is rewritten from site.json by
   tools/site-origin.py, the same way the shell's head is. */
const ATLAS_ORIGIN = 'https://www.spritehollowsgame.com';
const ATLAS_CARD = ATLAS_ORIGIN + '/assets/brand/atlas-card-1200x630.png';
const ATLAS_DESCRIPTION = "Every rarity tier in Sprite Hollow with its breeds, tier egg price and egg band, plus every mutation and growth stage. Generated from the game's own tables.";

function atlasEscape(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function atlasCount(value) {
  return String(Math.round(Number(value) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/* Mutation odds ship in one table with two units: 1 or less is a percentage,
   anything above it is "1 in N". Printing both as a percentage would read the
   rare ones as 0%. */
function atlasOdds(odds) {
  const value = Number(odds) || 0;
  if (value <= 0) return '—';
  return value > 1 ? `1 in ${atlasCount(value)}` : `${value}%`;
}

function atlasBreedsForTier(key) {
  const rows = typeof SPRITE_PUFFLE_FAMILY !== 'undefined' && Array.isArray(SPRITE_PUFFLE_FAMILY) ? SPRITE_PUFFLE_FAMILY : [];
  return rows.filter((row) => (row.eggRarity || row.rarity) === key);
}

/* A tier owns a band egg only when a band names its rarity. hatchBandFor()
   falls back to the Common Egg for anything it does not know, which would
   print a common band beside every tier above the ladder's first seven. */
function atlasBandForTier(key) {
  const bands = typeof HATCH_EGG_BANDS !== 'undefined' && Array.isArray(HATCH_EGG_BANDS) ? HATCH_EGG_BANDS : [];
  return bands.find((band) => band.rarity === key) || null;
}

function atlasTierRowHTML(key, index) {
  const spec = typeof RARITY_SPEC === 'object' && RARITY_SPEC ? (RARITY_SPEC[key] || {}) : {};
  const tier = typeof puffleRarityTier === 'function' ? puffleRarityTier(key) : null;
  const meta = typeof TIER_EGG_META === 'object' && TIER_EGG_META ? TIER_EGG_META[key] : null;
  const band = atlasBandForTier(key);
  const breeds = atlasBreedsForTier(key);
  const stars = tier && tier.stars ? '★'.repeat(Math.min(12, Math.max(0, Number(tier.stars) || 0))) : '';
  const price = meta && Number.isFinite(Number(meta.price)) ? `${atlasCount(meta.price)} 🪙` : '—';
  return `<tr id="tier-${atlasEscape(key)}" data-tier="${atlasEscape(key)}">
      <td class="n">${index + 1}</td>
      <td><span class="icon">${atlasEscape(spec.icon || '⭐')}</span> <b>${atlasEscape(spec.name || key)}</b>${stars ? `<span class="stars" title="${tier.stars} stars">${stars}</span>` : ''}<br><code>${atlasEscape(key)}</code></td>
      <td class="breeds">${breeds.length
        ? breeds.map((row) => `<span>${atlasEscape(row.icon)} ${atlasEscape(row.name)}</span>`).join('')
        : '<span class="muted">no breed owns this tier yet</span>'}</td>
      <td class="price" data-tier-price="${atlasEscape(meta && meta.price != null ? meta.price : '')}">${price}</td>
      <td>${band
        ? `<a href="#band-${atlasEscape(band.key)}">${atlasEscape(band.icon)} ${atlasEscape(String(band.name).replace(/ Egg$/, ''))}</a><span class="muted"> · ${atlasEscape(band.chance)}%</span>`
        : '<span class="muted">no band egg</span>'}</td>
    </tr>`;
}

/* One row per breed, alphabetical, each linked back to the rung it hatches on.
   The ladder is ordered by rarity, which is the right order for a player
   hunting a tier and the wrong one for someone checking whether a breed exists,
   so the names get their own index. Compared by code unit rather than
   localeCompare: the page has to build byte-identically on every machine. */
function atlasBreedRowHTML(row) {
  const key = row.eggRarity || row.rarity;
  const tier = typeof RARITY_SPEC === 'object' && RARITY_SPEC ? (RARITY_SPEC[key] || {}) : {};
  const band = atlasBandForTier(key);
  const stars = '★'.repeat(Math.min(12, Math.max(0, Number(row.stars) || 0)));
  return `<tr id="breed-${atlasEscape(row.key)}" data-breed="${atlasEscape(row.key)}">
      <td class="n"><span class="icon">${atlasEscape(row.icon)}</span></td>
      <td><b>${atlasEscape(row.name)}</b><br><code>${atlasEscape(row.key)}</code></td>
      <td>${key && tier.name ? `<a href="#tier-${atlasEscape(key)}">${atlasEscape(tier.name)}</a>` : `<code>${atlasEscape(key)}</code>`}</td>
      <td>${stars}</td>
      <td>${band ? `<a href="#band-${atlasEscape(band.key)}">${atlasEscape(String(band.name).replace(/ Egg$/, ''))}</a>` : '<span class="muted">—</span>'}</td>
    </tr>`;
}

function atlasBandSectionHTML(band) {
  const breeds = typeof hatchBandBreeds === 'function' ? hatchBandBreeds(band.key) : [];
  const tiers = (typeof RARITY_TIER_ORDER !== 'undefined' && Array.isArray(RARITY_TIER_ORDER) ? RARITY_TIER_ORDER : [])
    .filter((key) => atlasBandForTier(key) && atlasBandForTier(key).key === band.key);
  return `<section id="band-${atlasEscape(band.key)}" data-band="${atlasEscape(band.key)}">
      <h2>${atlasEscape(band.icon)} ${atlasEscape(band.name)} <span class="muted">${atlasEscape(band.chance)}%${band.hidden ? ' · hidden' : ''}</span></h2>
      <p class="muted">${band.bonuses.map((bonus) => atlasEscape(bonus)).join(' · ')}</p>
      <p class="muted">Drops: ${band.contents.map((entry) => `${atlasEscape(entry.name)} ${atlasEscape(entry.weight)}%`).join(' · ')}</p>
      <p class="breeds"><b>${breeds.length}</b> breed${breeds.length === 1 ? '' : 's'} hatch here · ${tiers.length} tier${tiers.length === 1 ? '' : 's'}: ${tiers.map((key) => `<a href="#tier-${atlasEscape(key)}">${atlasEscape((RARITY_SPEC[key] || {}).name || key)}</a>`).join(' · ')}</p>
      <p class="breeds">${breeds.length ? breeds.map((row) => `<span>${atlasEscape(row.icon)} ${atlasEscape(row.name)}</span>`).join('') : '<span class="muted">no breed yet</span>'}</p>
    </section>`;
}

function atlasMutationRowHTML(mutation) {
  return `<tr id="mutation-${atlasEscape(mutation.key)}" data-mutation="${atlasEscape(mutation.key)}">
      <td class="n">${atlasEscape(mutation.icon)}</td>
      <td><b>${atlasEscape(mutation.name)}</b><br><code>${atlasEscape(mutation.key)}</code></td>
      <td>${atlasEscape(mutation.tier)}</td>
      <td class="price" data-mutation-odds="${atlasEscape(mutation.odds)}">${atlasOdds(mutation.odds)}</td>
      <td>${atlasEscape(mutation.effect)}</td>
    </tr>`;
}

function atlasGrowthRowHTML(stage) {
  const levels = typeof hatchGrowthStageLevels === 'function' ? hatchGrowthStageLevels(stage) : { min: 0, max: 0 };
  const span = typeof hatchGrowthStageSpan === 'function' ? hatchGrowthStageSpan(stage) : '';
  const range = levels && levels.max ? `Lv ${levels.min}–${levels.max}` : 'Hatch';
  return `<tr id="stage-${atlasEscape(stage.tier)}" data-stage="${atlasEscape(stage.tier)}">
      <td class="n">${atlasEscape(stage.tier)}</td>
      <td><span class="icon">${atlasEscape(stage.icon)}</span> <b>${atlasEscape(stage.name)}</b></td>
      <td>${atlasEscape(range)}${span ? `<br><span class="muted">${atlasEscape(span)}</span>` : ''}</td>
      <td class="breeds">${stage.stages.length ? stage.stages.map((key) => `<code>${atlasEscape(key)}</code>`).join(' ') : '<span class="muted">the egg itself</span>'}</td>
      <td class="breeds">${stage.unlocks.map((unlock) => `<span>${atlasEscape(unlock)}</span>`).join('')}</td>
      <td>${atlasEscape(stage.notes)}</td>
    </tr>`;
}

/* One WebPage node with the site and the game it documents. The atlas is the
   only page with real body text, so it is the one worth a structured-data node:
   it lets a result show the page as part of the game instead of as a stray URL. */
function atlasJsonLd() {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        name: 'Sprite Hollow — Rarity Atlas',
        description: ATLAS_DESCRIPTION,
        url: ATLAS_ORIGIN + '/atlas',
        isPartOf: { '@type': 'WebSite', name: 'Sprite Hollow', url: ATLAS_ORIGIN + '/' },
        about: { '@type': 'VideoGame', name: 'Sprite Hollow' },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Sprite Hollow', item: ATLAS_ORIGIN + '/' },
          { '@type': 'ListItem', position: 2, name: 'Rarity Atlas', item: ATLAS_ORIGIN + '/atlas' },
        ],
      },
    ],
  });
}

function atlasPageHTML() {
  const order = typeof RARITY_TIER_ORDER !== 'undefined' && Array.isArray(RARITY_TIER_ORDER) ? RARITY_TIER_ORDER : [];
  const rows = typeof SPRITE_PUFFLE_FAMILY !== 'undefined' && Array.isArray(SPRITE_PUFFLE_FAMILY) ? SPRITE_PUFFLE_FAMILY : [];
  const bands = typeof HATCH_EGG_BANDS !== 'undefined' && Array.isArray(HATCH_EGG_BANDS) ? HATCH_EGG_BANDS : [];
  const mutations = typeof HATCH_MUTATIONS !== 'undefined' && Array.isArray(HATCH_MUTATIONS) ? HATCH_MUTATIONS : [];
  const stages = typeof HATCH_GROWTH_STAGES !== 'undefined' && Array.isArray(HATCH_GROWTH_STAGES) ? HATCH_GROWTH_STAGES : [];
  const priced = order.filter((key) => typeof TIER_EGG_META === 'object' && TIER_EGG_META && TIER_EGG_META[key]);
  /* A breed whose rarity key is not a rung cannot sit under any tier. It is
     listed here instead of vanishing: two breeds ship on `ultra_secret`, which
     the ladder does not carry, and a silently missing breed is worse than a
     visible gap. */
  const orderKeys = new Set(order);
  const unplaced = rows.filter((row) => !orderKeys.has(row.eggRarity || row.rarity));
  const nav = [
    ...bands.map((band) => `<a href="#band-${atlasEscape(band.key)}">${atlasEscape(band.icon)} ${atlasEscape(band.name)}</a>`),
    '<a href="#breeds">📚 Breeds A–Z</a>',
    '<a href="#mutations">🧬 Mutations</a>',
    '<a href="#growth">🌳 Growth stages</a>',
  ].join('');
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Sprite Hollow — Rarity Atlas</title>
<meta name="description" content="${atlasEscape(ATLAS_DESCRIPTION)}">
<link rel="canonical" href="${atlasEscape(ATLAS_ORIGIN)}/atlas">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Sprite Hollow">
<meta property="og:url" content="${atlasEscape(ATLAS_ORIGIN)}/atlas">
<meta property="og:title" content="Sprite Hollow — Rarity Atlas">
<meta property="og:description" content="${atlasEscape(ATLAS_DESCRIPTION)}">
<meta property="og:image" content="${atlasEscape(ATLAS_CARD)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="A blue Sprite Hollow puffle beside the rarity arc: a seven-rung ladder climbing from common to legendary.">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image:alt" content="A blue Sprite Hollow puffle beside the rarity arc: a seven-rung ladder climbing from common to legendary.">
<script type="application/ld+json">${atlasJsonLd()}</script>
<style>
  :root { color-scheme: dark; --bg:#140f22; --card:#1d1730; --line:#332a4d; --ink:#ece7fb; --muted:#a99fc4; --accent:#b98cff; --gold:#ffd166; }
  * { box-sizing: border-box; }
  body { margin:0; background:var(--bg); color:var(--ink); font:15px/1.55 system-ui, -apple-system, Segoe UI, Roboto, sans-serif; }
  a { color:var(--accent); text-decoration:none; }
  a:hover { text-decoration:underline; }
  header, main, footer { max-width:1180px; margin:0 auto; padding:0 20px; }
  header { padding-top:44px; }
  h1 { margin:0 0 6px; font-size:clamp(26px, 4vw, 38px); letter-spacing:-.02em; }
  .lede { color:var(--muted); max-width:70ch; margin:0 0 18px; }
  .play { display:inline-block; margin:0 0 14px; padding:8px 16px; border-radius:999px; background:var(--accent); color:#1a1030; font-weight:700; }
  .play:hover { text-decoration:none; filter:brightness(1.08); }
  .counts { display:flex; flex-wrap:wrap; gap:8px; margin:0 0 20px; padding:0; list-style:none; }
  .counts li { background:var(--card); border:1px solid var(--line); border-radius:999px; padding:5px 12px; font-size:13px; }
  nav { display:flex; flex-wrap:wrap; gap:6px; padding:12px 0 18px; border-top:1px solid var(--line); border-bottom:1px solid var(--line); }
  nav a { background:var(--card); border:1px solid var(--line); border-radius:999px; padding:4px 11px; font-size:13px; }
  h2 { margin:34px 0 8px; font-size:20px; }
  .muted { color:var(--muted); }
  .icon { font-size:17px; }
  .stars { color:var(--gold); font-size:11px; letter-spacing:1px; margin-left:6px; }
  code { background:#0f0b1a; border:1px solid var(--line); border-radius:5px; padding:1px 5px; font-size:11.5px; color:#c9bdf0; }
  table { width:100%; border-collapse:collapse; margin-top:10px; background:var(--card); border:1px solid var(--line); border-radius:14px; overflow:hidden; }
  caption { text-align:left; color:var(--muted); padding:0 0 8px; font-size:13px; }
  th, td { text-align:left; padding:9px 12px; border-bottom:1px solid var(--line); vertical-align:top; font-size:13.5px; }
  thead th { position:sticky; top:0; background:#241c3b; font-size:11.5px; letter-spacing:.09em; text-transform:uppercase; color:#c9bdf0; z-index:1; }
  tbody tr:last-child td { border-bottom:0; }
  tbody tr:hover { background:#241c3b; }
  td.n { color:var(--muted); width:54px; font-variant-numeric:tabular-nums; }
  td.price { white-space:nowrap; font-variant-numeric:tabular-nums; }
  td.breeds { display:block; }
  td.breeds > span { display:inline-block; margin:0 10px 2px 0; }
  section { margin-top:26px; }
  section p { margin:4px 0; font-size:13.5px; }
  .note { background:var(--card); border:1px solid var(--line); border-radius:14px; padding:14px 16px; margin-top:22px; font-size:13.5px; color:var(--muted); }
  footer { padding-top:22px; padding-bottom:56px; color:var(--muted); font-size:12.5px; }
  @media (max-width:720px) {
    table, thead, tbody, tr, td, th { display:block; }
    thead { display:none; }
    tbody tr { border-bottom:1px solid var(--line); padding:10px 0; }
    td { border:0; padding:3px 14px; }
    td.n::before { content:"#"; }
  }
</style>
</head>
<body data-atlas-tiers="${order.length}" data-atlas-breeds="${rows.length}" data-atlas-mutations="${mutations.length}" data-atlas-stages="${stages.length}">
<header>
  <a class="play" href="index.html">← Play Sprite Hollow</a>
  <h1>Sprite Hollow — Rarity Atlas</h1>
  <p class="lede">Every rung of the rarity ladder with the breeds that hatch there, the tier egg's price and the egg band it rolls from, plus every mutation and growth stage. Read straight from the game's tables, so nothing here can drift from what the Nest sells.</p>
  <ul class="counts">
    <li><b>${order.length}</b> rarity tiers</li>
    <li><b>${rows.length}</b> breeds</li>
    <li><b>${priced.length}</b> priced tier eggs</li>
    <li><b>${bands.length}</b> egg bands</li>
    <li><b>${mutations.length}</b> mutations</li>
    <li><b>${stages.length}</b> growth tiers</li>
  </ul>
  <nav>${nav}</nav>
</header>
<main>
  <h2 id="tiers">The rarity ladder</h2>
  <table>
    <caption>Ordered from the bottom of the ladder to the top. A dash means no breed or no tier egg sits on that rung yet.</caption>
    <thead><tr><th scope="col">#</th><th scope="col">Tier</th><th scope="col">Breeds</th><th scope="col">Egg price</th><th scope="col">Egg band</th></tr></thead>
    <tbody>${order.map((key, index) => atlasTierRowHTML(key, index)).join('\n')}</tbody>
  </table>

  <h2 id="breeds">Breeds A–Z</h2>
  <table data-breeds="${rows.length}">
    <caption>Every breed the game ships, alphabetical. The ladder above is ordered by rarity; this index is for looking one up by name.</caption>
    <thead><tr><th scope="col"></th><th scope="col">Breed</th><th scope="col">Tier</th><th scope="col">Stars</th><th scope="col">Egg band</th></tr></thead>
    <tbody>${[...rows]
      .sort((a, b) => (String(a.name) < String(b.name) ? -1 : String(a.name) > String(b.name) ? 1 : 0))
      .map(atlasBreedRowHTML).join('\n')}</tbody>
  </table>

  ${unplaced.length ? `<h2 id="unplaced">Not on the ladder</h2>
  <p class="muted">These breeds name a rarity key the ladder does not carry, so no tier egg can hatch them yet. They are listed rather than dropped.</p>
  <table data-unplaced="${unplaced.length}">
    <thead><tr><th scope="col">Breed</th><th scope="col">Rarity key</th><th scope="col">Stars</th></tr></thead>
    <tbody>${unplaced.map((row) => `<tr data-unplaced-breed="${atlasEscape(row.key)}"><td>${atlasEscape(row.icon)} ${atlasEscape(row.name)}</td><td><code>${atlasEscape(row.eggRarity || row.rarity)}</code></td><td>${'★'.repeat(Math.min(12, Math.max(0, Number(row.stars) || 0)))}</td></tr>`).join('\n')}</tbody>
  </table>` : ''}

  <h2 id="bands">Egg bands</h2>
  ${bands.map((band) => atlasBandSectionHTML(band)).join('\n')}

  <h2 id="mutations">Mutations</h2>
  <table>
    <caption>Rolled when a sprite hatches. Odds are per hatch, as the game prints them.</caption>
    <thead><tr><th scope="col"></th><th scope="col">Mutation</th><th scope="col">Ladder tier</th><th scope="col">Odds</th><th scope="col">Effect</th></tr></thead>
    <tbody>${mutations.map((mutation) => atlasMutationRowHTML(mutation)).join('\n')}</tbody>
  </table>

  <h2 id="growth">Growth stages</h2>
  <table>
    <caption>Each growth tier names the age stages it covers; the levels are those stages' own levels.</caption>
    <thead><tr><th scope="col">#</th><th scope="col">Growth tier</th><th scope="col">Levels</th><th scope="col">Age stages</th><th scope="col">Unlocks</th><th scope="col">Notes</th></tr></thead>
    <tbody>${stages.map((stage) => atlasGrowthRowHTML(stage)).join('\n')}</tbody>
  </table>

  <p class="note">Generated by <code>python tools/build-atlas.py</code> from the live tables — do not edit this file by hand. The <code>atlas_page</code> suite rebuilds the page in the gate and fails when the committed copy is stale.</p>
</main>
<footer>Sprite Hollow · ${order.length} tiers · ${rows.length} breeds · ${mutations.length} mutations · ${stages.length} growth tiers</footer>
</body>
</html>
`;
}
