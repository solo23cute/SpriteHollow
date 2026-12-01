/* Codex guide: the Fruit & Vegetable Sprite Puffle Harvest Garden.
   Codex-only, so the whole line lives in the lazy route and costs no boot bytes. */

const HARVEST_KEY = 'sh.harvest';
const HARVEST_COIN_PER_LEVEL = 30;

/* The stipend follows the Hollow it was earned in. Slots hold independent
   Keeper levels, so one shared ledger would either strand a lower-level Hollow
   behind a higher one or pay the same levels twice. */
function harvestLedgerKey() {
  const slot = typeof activeSaveSlot === 'function' ? activeSaveSlot() : 0;
  return slot ? `${HARVEST_KEY}.slot${slot}` : HARVEST_KEY;
}

function harvestLevel() {
  return typeof keeperProgress === 'function' ? Math.max(1, Number(keeperProgress().level) || 1) : 1;
}

function harvestTier(key) {
  return HARVEST_TIERS.find((tier) => tier.key === key) || HARVEST_TIERS[0];
}

function harvestSpecies(key) {
  return HARVEST_SPECIES.find((sp) => sp.key === key) || null;
}

function harvestLedger() {
  const key = harvestLedgerKey();
  try {
    const stored = localStorage.getItem(key);
    if (stored) {
      const raw = JSON.parse(stored);
      return raw && typeof raw === 'object' ? raw : {};
    }
    /* A ledger from before slots existed belongs to the Hollow in use now. */
    const legacy = key === HARVEST_KEY ? '' : localStorage.getItem(HARVEST_KEY);
    if (!legacy) return {};
    const raw = JSON.parse(legacy);
    if (!raw || typeof raw !== 'object') return {};
    localStorage.setItem(key, legacy);
    localStorage.removeItem(HARVEST_KEY);
    return raw;
  } catch (error) {
    return {};
  }
}

function harvestSaveLedger(ledger) {
  try { localStorage.setItem(harvestLedgerKey(), JSON.stringify(ledger)); } catch (error) { /* private mode */ }
}

function harvestStipend() {
  const level = harvestLevel();
  const ledger = harvestLedger();
  if (!Number.isFinite(ledger.level)) return { level, due: 0, coins: 0, started: false };
  return { level, due: Math.max(0, level - ledger.level) * HARVEST_COIN_PER_LEVEL, coins: Number(ledger.coins) || 0, started: true };
}

function harvestClaimStipend() {
  const level = harvestLevel();
  const ledger = harvestLedger();
  if (!Number.isFinite(ledger.level)) {
    ledger.level = level;
    ledger.coins = 0;
    harvestSaveLedger(ledger);
    return { ok: true, coins: 0, started: true };
  }
  const due = Math.max(0, level - ledger.level) * HARVEST_COIN_PER_LEVEL;
  if (!due) return { ok: false, coins: 0, started: true };
  state.coins = (Number(state.coins) || 0) + due;
  ledger.level = level;
  ledger.coins = (Number(ledger.coins) || 0) + due;
  harvestSaveLedger(ledger);
  saveState();
  return { ok: true, coins: due, started: true };
}

function harvestStipendMarkup() {
  const stipend = harvestStipend();
  if (!stipend.started) {
    return `<span>Stipend opens at <b>Keeper Lv ${stipend.level}</b> · ${HARVEST_COIN_PER_LEVEL} coins per level after that.</span>
      <button class="btn btn-soft btn-sm" data-harvest-claim>Open stipend</button>`;
  }
  return `<span>${stipend.due ? `<b>${stipend.due.toLocaleString()} coins</b> waiting from ${Math.max(0, stipend.level)} levels` : `All harvest coins claimed through Lv ${stipend.level}`} · ${stipend.coins.toLocaleString()} earned in total.</span>
    <button class="btn btn-gold btn-sm" data-harvest-claim ${stipend.due ? '' : 'disabled'}>${stipend.due ? 'Claim coins' : 'Claimed'}</button>`;
}

function harvestSprite(sp, opts = {}) {
  const tier = harvestTier(sp.tier);
  const stage = ({ sprout: 'baby', garden: 'sprite', ancient: 'youngadult', elder: 'midadult', celestial: 'ancient', mythic: 'sensei' })[sp.tier] || 'sprite';
  const fur = ({ sprout: 'plush', garden: 'cloud', ancient: 'tufty', elder: 'curly', celestial: 'dream', mythic: 'ultra' })[sp.tier] || 'plush';
  const sample = {
    id: `harvest-${sp.key}`, breed: 'sp_sprite', stage, name: sp.name, gene: `harvest-${sp.key}`,
    pattern: 'plain', palette: 'custom', fur, eyes: 'breed', mouth: 'breed', wings: 'none', accessory: 'none',
    level: tier.level, size: 'standard', element: (sp.elements[0] || 'Nature').toLowerCase(),
    custom: { body: sp.palette[0], light: sp.palette[1], deep: sp.palette[2], accent: sp.palette[3], belly: sp.palette[4] },
  };
  return `<span class="hg-art ${sp.rainbow ? 'is-rainbow' : ''}">${spriteSVG(sample, { expr: opts.expr || 'happy', still: true, view: opts.view || 'front', vectorOnly: true })}<span class="hg-badge">${sp.icon}</span>${sp.dragon ? '<span class="hg-dragon" title="Dragon">🐉</span>' : ''}</span>`;
}

function harvestCard(sp) {
  const tier = harvestTier(sp.tier);
  const unlocked = harvestLevel() >= tier.level;
  return `<button class="hg-card ${unlocked ? '' : 'is-locked'} ${sp.rainbow ? 'is-rainbow' : ''}" type="button" data-harvest-species="${sp.key}" data-tier="${sp.tier}" style="--hg-glow:${tier.glow}">
    ${harvestSprite(sp)}
    <span class="hg-copy">
      <b>${esc(sp.name)}</b>
      <small>${esc(sp.elements.join(' + '))}</small>
      <span class="hg-stats">HP ${sp.hp.toLocaleString()} · ATK ${sp.atk} · DEF ${sp.def} · ${esc(sp.speed)}</span>
    </span>
    ${unlocked ? '' : `<span class="hg-lock">🔒 Keeper Lv ${tier.level}</span>`}
  </button>`;
}

function harvestEggSVG() {
  return `<svg class="hg-egg" viewBox="0 0 120 150" role="img" aria-label="Rainbow Garden Egg">
    <defs>
      <linearGradient id="hgEgg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#FB7185"/><stop offset=".2" stop-color="#FBBF24"/><stop offset=".4" stop-color="#4ADE80"/>
        <stop offset=".6" stop-color="#38BDF8"/><stop offset=".8" stop-color="#A78BFA"/><stop offset="1" stop-color="#F0ABFC"/>
      </linearGradient>
      <radialGradient id="hgEggGlow" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".9"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>
    </defs>
    <ellipse cx="60" cy="138" rx="30" ry="6" fill="#4ADE80" opacity=".18"/>
    <path d="M60 12c26 0 44 32 44 62s-20 50-44 50-44-20-44-50 18-62 44-62Z" fill="url(#hgEgg)" stroke="#FDF4FF" stroke-width="2"/>
    <ellipse cx="46" cy="52" rx="14" ry="22" fill="url(#hgEggGlow)" opacity=".8"/>
    <g fill="none" stroke="#FFFFFF" stroke-opacity=".55" stroke-width="2">
      <path d="M30 76c10 6 18-6 28 0s16 8 24 2"/><path d="M34 100c10 5 16-5 26 0s14 6 22 1"/>
    </g>
    <g fill="#FFFFFF" opacity=".85"><circle cx="76" cy="58" r="2.4"/><circle cx="48" cy="96" r="2"/><circle cx="72" cy="110" r="1.6"/></g>
  </svg>`;
}

function harvestSpeciesBody(sp, expr = 'happy') {
  const tier = harvestTier(sp.tier);
  const unlocked = harvestLevel() >= tier.level;
  const familiar = HARVEST_FAMILIARS.find((row) => row.name === sp.familiar);
  const passiveList = sp.passiveList || [sp.passive];
  const anims = [['idle', 'Idle'], ['happy', 'Cheer'], ['angry', 'Determined'], ['sad', 'Sad'], ['sleep', 'Sleep'], ['love', 'Affection']];
  return `<div class="hg-sheet">
    <div class="hg-sheet-hero">
      ${harvestSprite(sp, { expr })}
      <div class="hg-sheet-copy">
        <span class="hg-kicker">${esc(tier.name)} · ${sp.dragon ? 'Dragon line' : 'Harvest line'}${sp.rainbow ? ' · Rainbow mythic' : ''}</span>
        <h3>${sp.icon} ${esc(sp.name)}</h3>
        <div class="hg-tags">${sp.elements.map((element) => `<span>${esc(element)}</span>`).join('')}</div>
        <p class="tiny muted">${unlocked ? `Unlocked at Keeper Lv ${tier.level}` : `Unlocks at Keeper Lv ${tier.level}`} · free, never bought</p>
      </div>
    </div>
    <div class="breeding-facts hg-facts">
      <div><span>HP</span><b>${sp.hp.toLocaleString()}</b></div>
      <div><span>Attack</span><b>${sp.atk}</b></div>
      <div><span>Defense</span><b>${sp.def}</b></div>
      <div><span>Speed</span><b>${esc(sp.speed)}</b></div>
    </div>
    <h3>Animations</h3>
    <div class="hg-anim-row">${anims.map(([key, label]) => `<button class="hg-anim ${key === expr ? 'on' : ''}" type="button" data-harvest-expr="${key}">${label}</button>`).join('')}</div>
    <h3>Passive</h3>
    <div class="hg-passive">${passiveList.map((line) => `<span>${esc(line)}</span>`).join('')}</div>
    <h3>Skills</h3>
    <div class="hg-skills">${sp.skills.map((skill) => `<span>${esc(skill)}</span>`).join('')}</div>
    ${sp.ultimate ? `<h3>Ultimate</h3><div class="hg-ultimate">${sp.icon} ${esc(sp.ultimate)}</div>` : ''}
    <h3>Familiar</h3>
    <div class="hg-familiar"><b>${familiar ? familiar.icon : '✨'} ${esc(sp.familiar)}</b><span>${esc(familiar ? familiar.rarity : sp.familiarRarity)}</span></div>
    ${sp.familiars ? `<p class="tiny muted">Multi-summon roster: ${sp.familiars.map((name) => esc(name)).join(' · ')}</p>` : ''}
    <h3>Lore</h3>
    <p>${esc(sp.lore)}</p>
  </div>`;
}

function harvestGardenBody() {
  const level = harvestLevel();
  const stipend = harvestStipendMarkup();
  const dragons = HARVEST_SPECIES.filter((sp) => sp.dragon);
  const tiers = HARVEST_TIERS.map((tier) => {
    const rows = HARVEST_SPECIES.filter((sp) => sp.tier === tier.key);
    const unlocked = level >= tier.level;
    return `<section class="hg-tier ${unlocked ? '' : 'is-locked'}" style="--tier-glow:${tier.glow}">
      <div class="hg-tier-head">
        <span class="hg-glow-dot"></span>
        <b>${esc(tier.name)}</b>
        <span class="hg-tier-level">${unlocked ? '✓ Unlocked' : `Keeper Lv ${tier.level}`}</span>
      </div>
      <p>${esc(tier.blurb)} <span class="tiny muted">${esc(tier.form)}</span></p>
      <div class="hg-grid">${rows.map(harvestCard).join('')}</div>
    </section>`;
  }).join('');

  const familiarRows = ['Common', 'Rare', 'Epic', 'Legendary', 'Mythic'].map((rarity) => {
    const rows = HARVEST_FAMILIARS.filter((f) => f.rarity === rarity);
    return `<div class="hg-familiar-group"><b>${rarity}</b><div class="hg-familiar-list">${rows.map((f) => `<span>${f.icon} ${esc(f.name)}</span>`).join('')}</div></div>`;
  }).join('');

  return `<div class="wiki-article harvest-garden">
    <div class="hg-hero">
      <div class="hg-egg-box">${harvestEggSVG()}</div>
      <div class="hg-hero-copy">
        <span class="hg-kicker">Fruit &amp; Vegetable Sprite Puffles</span>
        <h3 class="hg-title">Harvest Garden</h3>
        <p class="wiki-lede">Adorable fruit-and-vegetable spirits that grow from sprouts into ancient harvest guardians, celestial constellations and world-altering Hollow mythics. Every one is free; the garden opens as your Keeper level rises.</p>
        <div class="hg-tags"><span>9 elements</span><span>6 tiers</span><span>${HARVEST_SPECIES.length} species</span><span>${dragons.length} dragons</span><span>Rainbow mythic</span></div>
      </div>
    </div>

    <div class="hg-stipend">
      <b>Harvest stipend · this Hollow · Keeper Lv ${level}</b>
      <div data-harvest-stipend>${stipend}</div>
    </div>

    <h3>How the garden grows</h3>
    <ul class="hg-rules">${HARVEST_RULES.map((rule) => `<li>${esc(rule)}</li>`).join('')}</ul>

    <h3>🥚 The rainbow egg</h3>
    <div class="hg-egg-note"><b>${HARVEST_RAINBOW_EGG.icon} ${esc(HARVEST_RAINBOW_EGG.name)}</b><p>${esc(HARVEST_RAINBOW_EGG.note)}</p></div>

    ${tiers}

    <h3>🐉 Dragon harvests</h3>
    <p>Six dragons grow in the garden: one at every stage from the pitaya drake to the Constellation Grape Dragon and the Star Apple Dragon. Their familiar line includes the Nebula Dragonling and the Ancient Tree Dragon.</p>
    <div class="hg-dragon-list">${dragons.map((sp) => `<button class="hg-dragon-chip" type="button" data-harvest-species="${sp.key}">🐉 ${sp.icon} ${esc(sp.name)}<small>${esc(sp.elements.join(' + '))}</small></button>`).join('')}</div>

    <h3>Familiar rarity</h3>
    <p>Tiers unlock familiar slots. A familiar's rarity is its own ladder, separate from the puffle that summons it.</p>
    <div class="hg-familiars">${familiarRows}</div>

    <h3>Ascension</h3>
    <p>After level 100 Mythic, ascension is paid in Eternal Seeds and Garden relics, never in gold.</p>
    <div class="hg-ascension">${HARVEST_ASCENSION.map((step) => `<div class="hg-asc-step"><span>${step.step}</span><div><b>${esc(step.name)}</b><small>${esc(step.cost)}</small><p>${esc(step.bonus)}</p></div></div>`).join('')}</div>

    <div class="hg-status"><b>Garden status</b><p>The Harvest Garden is a live Codex collection: level unlocks and the coin stipend are real and saved, but these species are not in the egg bands, habitat pools or breeding tables yet.</p></div>
  </div>`;
}

function openHarvestSpecies(key, expr = 'happy') {
  const sp = harvestSpecies(key);
  if (!sp) return;
  const tier = harvestTier(sp.tier);
  const { overlay, close } = openSheet({
    title: `${sp.icon} ${sp.name}`,
    sub: `${tier.name} · ${sp.elements.join(' + ')} · Keeper Lv ${tier.level}`,
    body: `<div class="wiki-article">${harvestSpeciesBody(sp, expr)}</div>`,
  });
  overlay.querySelectorAll('[data-harvest-expr]').forEach((button) => {
    button.addEventListener('click', () => {
      Sfx.click();
      close();
      openHarvestSpecies(key, button.dataset.harvestExpr);
    });
  });
}

WIKI_GUIDES.push({
  id: 'harvest',
  icon: '🥕',
  title: 'Harvest Garden',
  summary: 'Fruit & Vegetable Sprite Puffles: six free tiers, 28 species, six dragons, familiars, ascension and the rainbow egg.',
  body: harvestGardenBody,
});

const harvestOpenGuide = openWikiGuide;
openWikiGuide = function (id) {
  const result = harvestOpenGuide(id);
  if (id !== 'harvest') return result;
  const overlay = document.querySelector('.overlay:last-of-type');
  overlay?.querySelectorAll('[data-harvest-species]').forEach((button) => {
    button.addEventListener('click', () => {
      Sfx.click();
      openHarvestSpecies(button.dataset.harvestSpecies);
    });
  });
  overlay?.querySelector('[data-harvest-claim]')?.addEventListener('click', (event) => {
    const resultClaim = harvestClaimStipend();
    const box = overlay.querySelector('[data-harvest-stipend]');
    if (box) box.innerHTML = harvestStipendMarkup();
    if (resultClaim.coins) {
      Sfx.win();
      toast(`+${resultClaim.coins.toLocaleString()} harvest coins`, '🥕');
    } else if (resultClaim.started) {
      Sfx.click();
      toast(resultClaim.ok ? `Harvest stipend opened at Keeper Lv ${harvestLevel()}.` : 'No new levels since the last claim.', '🥕');
    }
    event.target.closest('[data-harvest-claim]')?.setAttribute('disabled', 'disabled');
  });
  return result;
};
