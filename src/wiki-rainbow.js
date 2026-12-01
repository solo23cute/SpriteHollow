/* Codex guide: the Rainbow Egg Conservatory.
   Lazy route only. The page is a live coverage view over the real families,
   egg bands and shelves, with no generated catalog or duplicate species. */

const RAINBOW_CSS = `<style>
  .rainbow-conservatory{--rw-ink:#21153A;--rw-muted:#6B5B86;--rw-line:#E7DDF8;--rw-card:#FFFFFF;--rw-accent:#B69CFF}
  .rw-hero{position:relative;overflow:hidden;border-radius:18px;padding:20px;background:linear-gradient(135deg,#FFF6FB,#F4F0FF 45%,#EAFBFF);border:1px solid var(--rw-line)}
  .rw-hero:after{content:"🌈";position:absolute;right:-8px;bottom:-26px;font-size:120px;opacity:.18;transform:rotate(-12deg)}
  .rw-kicker{font-size:11px;letter-spacing:.14em;text-transform:uppercase;font-weight:800;color:#8B5CF6}
  .rw-title{margin:.2em 0 .35em;font-size:26px;line-height:1.05;color:var(--rw-ink)}
  .rw-lede{margin:0;max-width:680px;color:var(--rw-muted);line-height:1.55}
  .rw-stats{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px;position:relative;z-index:1}
  .rw-stats span{border:1px solid #E9D5FF;background:#fff;border-radius:999px;padding:5px 10px;font-size:12px;font-weight:700;color:#5B21B6}
  .rw-rule{margin:16px 0 0;padding:12px 14px;border-left:4px solid #C4B5FD;background:#FAF7FF;border-radius:0 10px 10px 0;color:#4C1D95;font-size:13px;line-height:1.5}
  .rw-section{margin-top:22px}
  .rw-section h3{margin:0 0 4px;color:var(--rw-ink);font-size:18px}
  .rw-section > p{margin:0 0 12px;color:var(--rw-muted);font-size:13px;line-height:1.5}
  .rw-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px}
  .rw-prism-card,.rw-shelf-card{border:1px solid var(--rw-line);border-top:5px solid var(--rw-accent);border-radius:14px;background:var(--rw-card);padding:13px;box-shadow:0 3px 12px rgba(76,29,149,.05)}
  .rw-prism-head,.rw-shelf-head{display:flex;align-items:center;gap:9px}
  .rw-prism-icon,.rw-shelf-icon{font-size:28px;line-height:1}
  .rw-prism-head > div,.rw-shelf-head > div{flex:1;min-width:0}
  .rw-prism-head b,.rw-shelf-head b{display:block;color:var(--rw-ink);font-size:15px;overflow-wrap:anywhere}
  .rw-prism-head small,.rw-shelf-head small{display:block;color:var(--rw-muted);font-size:10px;overflow-wrap:anywhere}
  .rw-band{font-size:10px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:#6D28D9;background:#F5F0FF;border-radius:999px;padding:3px 7px;white-space:nowrap}
  .rw-prism-art{width:92px;height:92px;margin:9px auto 2px;border-radius:50%;display:grid;place-items:center;overflow:hidden;background:radial-gradient(circle at 50% 40%,#fff,rgba(245,240,255,.72));border:1px solid color-mix(in srgb,var(--rw-accent) 35%,#fff)}
  .rw-prism-art svg{width:100%;height:100%;display:block}
  .rw-prism-open{display:block;width:100%;margin-top:9px;border:1px solid #E9D5FF;border-radius:8px;background:#FAF7FF;color:#5B21B6;font:inherit;font-size:10px;font-weight:800;padding:5px 7px;cursor:pointer}
  .rw-prism-open:hover,.rw-prism-open:focus-visible{background:#F3E8FF;outline:2px solid #C4B5FD;outline-offset:1px}
  .rw-facts{margin:10px 0 0;display:grid;gap:5px}
  .rw-facts div{display:grid;grid-template-columns:62px 1fr;gap:7px;font-size:11px}
  .rw-facts dt{font-weight:800;color:#7C3AED;text-transform:uppercase;letter-spacing:.04em;font-size:9px;padding-top:2px}
  .rw-facts dd{margin:0;color:var(--rw-ink)}
  .rw-shelf-card p{margin:8px 0;color:var(--rw-muted);font-size:11px;line-height:1.5}
  .rw-shelf-members{display:flex;flex-wrap:wrap;gap:4px}
  .rw-shelf-members span{font-size:10px;border-radius:999px;padding:2px 6px;background:#F5F0FF;color:#5B21B6;overflow-wrap:anywhere}
  .rw-shelf-members small{color:#8B5CF6;margin-left:3px}
  .rw-tier-search{display:flex;align-items:center;gap:7px;margin:0 0 7px;border:1px solid var(--rw-line);border-radius:10px;background:#FCFAFF;padding:6px 9px}
  .rw-tier-search span{font-size:10px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#7C3AED}
  .rw-tier-search input{flex:1;min-width:0;border:0;background:transparent;color:var(--rw-ink);font:inherit;font-size:11px;outline:none}
  .rw-tier-search input::placeholder{color:#9A8BB4}
  .rw-tier-picker{display:flex;align-items:center;gap:8px;margin:0 0 9px;border:1px solid var(--rw-line);border-radius:10px;background:#FCFAFF;padding:7px 10px}
  .rw-tier-picker span{font-size:10px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#7C3AED}
  .rw-tier-picker select{flex:1;min-width:0;border:0;background:transparent;color:var(--rw-ink);font:inherit;font-size:12px;outline:none}
  .rw-tier-detail{border:1px solid var(--rw-line);border-radius:12px;background:#FCFAFF;padding:11px}
  .rw-tier-head{display:flex;align-items:center;gap:8px;margin-bottom:6px}
  .rw-tier-head > span{font-size:24px}
  .rw-tier-head b{display:block;color:var(--rw-ink);font-size:14px}
  .rw-tier-head small{display:block;color:var(--rw-muted);font-size:10px}
  .rw-tier-meta{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:8px}
  .rw-tier-meta span{font-size:9px;border-radius:999px;padding:2px 6px;background:#F5F0FF;color:#5B21B6}
  .rw-tier-sub{font-size:10px;font-weight:800;color:#7C3AED;text-transform:uppercase;letter-spacing:.05em;margin:9px 0 4px}
  .rw-tier-shells,.rw-tier-species{display:flex;flex-wrap:wrap;gap:4px}
  .rw-tier-shells span,.rw-tier-species span,.rw-tier-species button{font-size:10px;border-radius:999px;padding:2px 6px;background:#fff;border:1px solid #E9D5FF;color:#4C1D95;overflow-wrap:anywhere}
  .rw-tier-species button{font:inherit;font-size:10px;cursor:pointer;text-align:left}
  .rw-tier-species button:hover,.rw-tier-species button:focus-visible{background:#F3E8FF;border-color:#C4B5FD;outline:2px solid #DDD6FE;outline-offset:1px}
  .rw-more{display:block;margin-top:5px;color:var(--rw-muted);font-size:10px}
  .rw-more-btn{display:block;width:100%;margin-top:8px;border:1px solid #E9D5FF;border-radius:8px;background:#fff;color:#5B21B6;font:inherit;font-size:10px;font-weight:800;padding:6px 8px;cursor:pointer}
  .rw-more-btn:hover,.rw-more-btn:focus-visible{background:#F3E8FF;outline:2px solid #C4B5FD;outline-offset:1px}
  .rw-note{margin-top:18px;padding:11px 13px;border-radius:10px;background:#F8FAFC;border:1px solid #E2E8F0;color:#475569;font-size:11px;line-height:1.55}
  @media (max-width:420px){.rw-hero{padding:16px}.rw-grid{grid-template-columns:1fr}.rw-title{font-size:22px}.rw-prism-art{width:86px;height:86px}.rw-tier-picker{align-items:flex-start;flex-direction:column;gap:4px}.rw-tier-picker select{width:100%}}
</style>`;

function rainbowSafe(value) {
  return typeof esc === 'function' ? esc(value) : String(value == null ? '' : value);
}

function rainbowColor(value) {
  return /^#[0-9a-f]{6}$/i.test(String(value || '')) ? value : '#B69CFF';
}

function rainbowFamilySample(family) {
  const { style } = family;
  return {
    id: `rainbow-prism-${family.key}`, element: family.key, faceKey: 'sp_sprite',
    breed: 'sp_sprite', stage: 'sprite', name: family.name, gene: family.key,
    pattern: 'plain', palette: 'custom', fur: 'plush', eyes: 'sparkle', mouth: 'open',
    iris: style.iris, wings: 'none', accessory: 'none', level: 3, size: 'standard',
    custom: { body: style.primary, light: style.belly, deep: style.eyeShadow, accent: style.iris, belly: style.belly },
  };
}

function rainbowPrismCard(family) {
  const bandName = rainbowFamilyBandName(family);
  const traits = family.traits.map((trait) => trait.name);
  const art = spriteSVG(rainbowFamilySample(family), { expr: 'idle', still: true, vectorOnly: true });
  return `<article class="rw-new-family rw-prism-card" style="--rw-accent:${rainbowColor(family.style.primary)}">
    <div class="rw-prism-head"><span class="rw-prism-icon">${family.icon}</span><div><b>${rainbowSafe(family.name)}</b><small>${rainbowSafe(family.habitatLabel)} · ${rainbowSafe(family.puffleElement)}</small></div><span class="rw-band">${rainbowSafe(bandName)}</span></div>
    <div class="rw-prism-art" aria-hidden="true">${art}</div>
    <dl class="rw-facts">
      <div><dt>Type egg</dt><dd>${rainbowFamilyPrice(family)} 🪙 · ${rainbowSafe(bandName)} band</dd></div>
      <div><dt>Ability</dt><dd>${rainbowSafe((family.gene && family.gene.name) || 'Live species')}</dd></div>
      <div><dt>Traits</dt><dd>${traits.map(rainbowSafe).join(' · ') || '—'}</dd></div>
    </dl>
    <button type="button" class="rw-prism-open" data-wiki-type="${rainbowSafe(family.key)}">Open ${rainbowSafe(family.name)} ›</button>
  </article>`;
}

function rainbowShelfCard(shelf) {
  return `<article class="rw-shelf-card">
    <div class="rw-shelf-head"><span class="rw-shelf-icon">${shelf.icon}</span><div><b>${rainbowSafe(shelf.name)}</b><small>${shelf.price} coins · ${shelf.members.length} live species</small></div></div>
    <p>${rainbowSafe(shelf.desc)}</p>
    <div class="rw-shelf-members">${shelf.members.map((member) => `<span>${rainbowSafe(member.name)} <small>${rainbowSafe(member.band)}</small></span>`).join('')}</div>
  </article>`;
}

function rainbowTierOptions(selectedKey) {
  return rainbowTierRows().map((tier) => `<option value="${rainbowSafe(tier.key)}"${tier.key === selectedKey ? ' selected' : ''}>${tier.icon} ${rainbowSafe(tier.name)} · ${tier.species.length} species</option>`).join('');
}

function rainbowTierDetail(tierKey, limit = 48) {
  const tier = rainbowTierFor(tierKey);
  if (!tier) return '<p class="rw-note">No live rarity band is available.</p>';
  const visible = tier.species.slice(0, limit);
  const remaining = Math.max(0, tier.species.length - visible.length);
  return `<div class="rw-tier-head"><span>${tier.icon}</span><div><b>${rainbowSafe(tier.name)}</b><small>Live tier egg · ${tier.species.length} species · ${tier.shells.length} named shells</small></div></div>
    <div class="rw-tier-meta"><span>${tier.price} coins</span><span>${rainbowSafe(tier.desc || 'Live tier egg')}</span></div>
    <div class="rw-tier-sub">Named shells</div>
    <div class="rw-tier-shells">${tier.shells.map((shell) => `<span>${rainbowSafe(shell)}</span>`).join('')}</div>
    <div class="rw-tier-sub">Species in this band</div>
    <div class="rw-tier-species">${visible.map((key) => `<button type="button" class="rw-species" data-wiki-type="${rainbowSafe(key)}" title="Open ${rainbowSafe(rainbowName(key))}">${rainbowSafe(rainbowName(key))}</button>`).join('')}</div>
    ${remaining > 0 ? `<button type="button" class="rw-more-btn" data-rw-tier-more="${rainbowSafe(tier.key)}">Show ${Math.min(48, remaining)} more · ${remaining} remaining</button>` : ''}`;
}

function rainbowConservatoryBody() {
  const coverage = rainbowCoverage();
  const prism = rainbowNewFamilies();
  const shelves = rainbowShelves();
  const tiers = rainbowTierRows();
  const defaultTier = tiers.find((tier) => tier.key === 'legendary') || tiers[0];

  return `<div class="wiki-article rainbow-conservatory">
    ${RAINBOW_CSS}
    <div class="rw-hero">
      <span class="rw-kicker">Live coverage · no generated catalog</span>
      <h3 class="rw-title">🌈 Rainbow Egg Conservatory</h3>
      <p class="rw-lede">The Conservatory reads the game's real families, egg bands and shelves. Six playable Prism families sit in the live collection, and three shelves sell their line. Every number and name below comes from those tables.</p>
      <div class="rw-stats">
        <span>${coverage.liveFamilies.toLocaleString()} live family breeds</span>
        <span>${coverage.tiers} rarity bands</span>
        <span>${coverage.populatedTiers} bands populated</span>
        <span>${coverage.species.toLocaleString()} species in bands</span>
        <span>${coverage.prism} Prism families</span>
        <span>${coverage.shelves} shelves</span>
        <span>${coverage.shells} egg shells</span>
      </div>
    </div>

    <div class="rw-rule"><b>No second catalog:</b> a name appears here only if it exists in the live family, egg-band or shelf tables. The six Prism families and three shelves are the complete Conservatory add-on; there are no generated rainbow eggs or family dragons.</div>

    <div class="rw-section rw-new-families">
      <h3>New families · six live Prism breeds</h3>
      <p>The six Conservatory additions are the live Prism rows themselves, matched by species key rather than a generated profile name. Their bands and type-egg prices are read live.</p>
      <div class="rw-grid">${prism.map(rainbowPrismCard).join('')}</div>
    </div>

    <div class="rw-section">
      <h3>Three live shelves</h3>
      <p>Each shelf draws from a real species pool. The Rainbow shelf covers all six Prism families; the Element and Dragon shelves split the line into its elemental and dragon-side trios.</p>
      <div class="rw-grid">${shelves.map(rainbowShelfCard).join('')}</div>
    </div>

    <div class="rw-section">
      <h3>Live rarity ladder</h3>
      <p>Choose a band to see the tier egg, its named shells and the species that band can hatch. Search the full 125-band list, then open any species or page through its pool.</p>
      <label class="rw-tier-search"><span>Search</span><input type="search" data-rw-tier-search placeholder="Filter bands by name" autocomplete="off" aria-label="Filter live rarity bands"></label>
      <label class="rw-tier-picker"><span>Band</span><select data-rw-tier aria-label="Choose a live rarity band">${rainbowTierOptions(defaultTier ? defaultTier.key : '')}</select></label>
      <div class="rw-tier-detail" data-rw-tier-detail>${rainbowTierDetail(defaultTier ? defaultTier.key : '')}</div>
    </div>

    <div class="rw-note"><b>How to obtain:</b> type eggs for the six Prism families are sold in the Nest at their live band prices. The three Conservatory shelves are the fast route: <b>Rainbow Ladder Egg</b> draws all six, <b>Element Ladder Egg</b> draws Puffle/Muffle/Ruffle, and <b>Dragon Ladder Egg</b> draws Famie/Harvest/Dragon. Every hatch is a real species already in the collection.</div>
  </div>`;
}

WIKI_GUIDES.push({
  id: RAINBOW_GUIDE.id,
  icon: RAINBOW_GUIDE.icon,
  title: RAINBOW_GUIDE.title,
  summary: RAINBOW_GUIDE.summary,
  body: rainbowConservatoryBody,
});

const rainbowOpenGuide = openWikiGuide;
openWikiGuide = function (id) {
  const result = rainbowOpenGuide(id);
  if (id !== 'rainbow') return result;
  const overlay = document.querySelector('.overlay:last-of-type');
  const select = overlay && overlay.querySelector('[data-rw-tier]');
  const detail = overlay && overlay.querySelector('[data-rw-tier-detail]');
  const search = overlay && overlay.querySelector('[data-rw-tier-search]');
  if (!select || !detail) return result;
  let tierLimit = 48;
  const paint = (key, limit = tierLimit) => {
    tierLimit = limit;
    detail.innerHTML = rainbowTierDetail(key, limit);
  };
  const filterOptions = () => {
    const query = String(search && search.value || '').trim().toLowerCase();
    const options = [...select.options];
    options.forEach((option) => {
      const match = !query || option.textContent.toLowerCase().includes(query);
      option.hidden = !match;
      option.disabled = !match;
    });
    if (query && !options.some((option) => option.selected && !option.disabled)) {
      const first = options.find((option) => !option.disabled);
      if (first) {
        select.value = first.value;
        paint(first.value, 48);
      }
    }
  };
  if (search) search.addEventListener('input', filterOptions);
  select.addEventListener('change', () => {
    paint(select.value, 48);
    if (typeof Sfx !== 'undefined' && Sfx.click) Sfx.click();
  });
  detail.addEventListener('click', (event) => {
    const more = event.target.closest('[data-rw-tier-more]');
    if (!more) return;
    paint(select.value, tierLimit + 48);
    if (typeof Sfx !== 'undefined' && Sfx.click) Sfx.click();
  });
  paint(select.value, 48);
  return result;
};
