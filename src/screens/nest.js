/* The Nest: warm eggs, fuse sprites, and buy wild eggs. */

/* A type sheet can deep-link here: open the Nest on that apex rank with the
   species pinned first, so one tap from Types lands on the egg itself. The
   last jump is remembered, so coming back from another tab keeps the egg in
   focus until the player clears the pin. */
const NEST_FOCUS_KEY = 'sprite-hollow.nest-focus.v1';
let NEST_APEX_FOCUS = null;
function readNestFocus() {
  try {
    const saved = JSON.parse(localStorage.getItem(NEST_FOCUS_KEY) || 'null');
    return saved && typeof saved.species === 'string' && typeof saved.rank === 'string' ? saved : null;
  } catch (err) {
    return null;
  }
}
function writeNestFocus(focus) {
  try {
    if (focus) localStorage.setItem(NEST_FOCUS_KEY, JSON.stringify({ species: focus.species, rank: focus.rank }));
    else localStorage.removeItem(NEST_FOCUS_KEY);
  } catch (err) { /* private mode: focus just won't stick */ }
}
function openApexTypeEgg(key, rank) {
  NEST_APEX_FOCUS = { species: key, rank };
  writeNestFocus(NEST_APEX_FOCUS);
  App.go('nest');
}

function nestScreen(root) {
  const picked = { a: null, b: null };
  let typeLimit = 60;

  root.innerHTML = `
    <div class="screen-head">
      <div><div class="eyebrow">Life finds a way</div><h1>The Nest</h1><p data-nest-sub>Eggs, merges, and new little legends.</p></div>
      <span class="chip">${icon('coin')} <span data-nest-coins>${state.coins}</span></span>
    </div>
    <button class="btn btn-soft btn-block nest-vault-btn" data-open-vault style="margin:8px 0 4px">🔐 Secret Vault · combinations, hybrids & possible children</button>
    <div class="nest-hub">
      <div class="nest-hub-head">
        <div><div class="eyebrow">🪔 Incubator nursery</div><h3>Warm eggs, hatch faster</h3></div>
        <span class="chip" data-incubator-chip>🪔 Warm Lamp</span>
      </div>
      <p class="tiny muted nest-hub-sub">One warmer applies to every egg in the Nest — more warmth, better mutation odds.</p>
      <div class="incubator-row" data-incubators></div>
      <div class="nest-activity-head"><b>Nest activities</b><span data-nest-activity-count></span></div>
      <div class="nest-activities" data-nest-activities></div>
    </div>
    <div class="section-title" style="margin-top:14px"><h2>Tier eggs</h2><span>all ${RARITY_TIER_ORDER.length} tiers</span></div>
    <p class="tiny muted" style="margin:0 2px 8px">Every rank of the ladder, Common → Eternal. A tier egg hatches a random type raised to exactly that rank.</p>
    <div id="nest-tier-shop" class="tier-egg-grid"></div>
    <div id="nest-eggs" style="margin-top:14px"></div>
    <div class="section-title"><h2>Merge sprites</h2><span>play with genes & colors</span></div>
    <div id="nest-merge"></div>
    <div class="section-title"><h2>Wild eggs</h2><span>fresh bloodlines</span></div>
    <div id="nest-shop" class="list-gap"></div>
    <div class="section-title"><h2>Type eggs</h2><span data-type-count>${TYPE_EGG_SPECIES.length} type eggs · 60 shown</span></div>
    <div class="type-tools">
      <input class="type-search" type="search" data-type-search placeholder="Search types…" aria-label="Search type eggs" autocomplete="off">
      <div class="type-rarities type-rarities-wrap">
        <button class="chip type-rarity on" data-rarity="all">All</button>
        ${RARITY_TIER_ORDER.map((key) => { const r = TYPE_EGG_RARITIES[key]; return `<button class="chip type-rarity" data-rarity="${key}"><span class="te-dot" style="background:${r.color}"></span>${r.name}</button>`; }).join('')}
      </div>
    </div>
    <div class="apex-bundle-row" id="nest-apex-bundle" hidden></div>
    <div class="apex-quickbuy" id="nest-apex-quick" hidden></div>
    <div class="type-egg-scroll" id="nest-type-shop"></div>
    <button class="btn btn-soft btn-block" data-type-more hidden style="margin-top:8px"></button>
    <p class="tiny muted" data-type-empty hidden style="margin:2px 2px 0;text-align:center">No type matches that search.</p>
    <div class="card" style="padding:12px;margin-top:14px;font-size:11px;color:var(--muted);line-height:1.6">
      <b style="color:var(--text)">How merging works</b><br>
      Two level 3+ sprites can make an egg. The little one inherits an element (or a hybrid like Steam or Twilight), a breed, colors, a personality, and maybe a rare mutation. Higher generations cost more but inherit a small XP bonus. Parents rest for a minute after.
    </div>`;

  const typeFilter = { q: '', rarity: 'all', pin: null };
  const typeSearch = root.querySelector('[data-type-search]');
  root.querySelector('[data-open-vault]').addEventListener('click', () => openSecretVault());
  /* Each activity is one tidy tile instead of a wrapping row of buttons, and
     the old duplicate Shell Decorator entry is gone. */
  const NEST_ACTIVITIES = [
    { key: 'eggsort', icon: '🧺', name: 'Egg Sort', tag: 'Match the baskets', tint: '#ffb347' },
    { key: 'nestdefense', icon: '🪺', name: 'Nest Defense', tag: 'Guard the eggs', tint: '#ff5a4a' },
    { key: 'eggtap', icon: '🔥', name: 'Warm the Nest', tag: 'Rapid taps', tint: '#ff8a3a' },
    { key: 'eggpaint', icon: '🎨', name: 'Egg Decorator', tag: 'Paint a game shell', tint: '#b69cff' },
    { key: 'eggmatch', icon: '🧩', name: 'Egg Memory', tag: 'Match the pairs', tint: '#8be9ff' },
    { key: 'shellshine', icon: '✨', name: 'Shell Shine', tag: 'Catch the sparkle', tint: '#ffd166' },
    { key: 'emberrush', icon: '🪔', name: 'Incubator Rush', tag: 'Bank hatch warmth', tint: '#ff8a3a' },
    { key: 'decorate', icon: '🖌️', name: 'Shell Painting', tag: 'Keep a new look', tint: '#8fe07a' },
    { key: 'dragonnest', icon: '🐉', name: 'Dragon Nest', tag: 'Form every type', tint: '#7c4dff' },
  ];
  const activityBox = root.querySelector('[data-nest-activities]');
  activityBox.innerHTML = NEST_ACTIVITIES.map((a) => `<button class="nest-activity" data-nest-activity="${a.key}" style="--tint:${a.tint}" title="${a.tag}">
      <span class="na-icon">${a.icon}</span>
      <span class="na-copy"><b>${a.name}</b><span>${a.tag}</span></span>
    </button>`).join('');
  activityBox.querySelectorAll('[data-nest-activity]').forEach((b) => {
    b.addEventListener('click', () => {
      Sfx.click();
      if (b.dataset.nestActivity === 'decorate') openEggDecorator();
      else App.startGame(b.dataset.nestActivity);
    });
  });
  typeSearch.addEventListener('input', () => {
    typeFilter.q = typeSearch.value;
    typeFilter.pin = null;
    writeNestFocus(null);
    typeLimit = 60;
    paintTypeShop();
  });
  root.querySelectorAll('[data-rarity]').forEach((btn) => {
    btn.addEventListener('click', () => {
      typeFilter.rarity = btn.dataset.rarity;
      typeFilter.pin = null;
      writeNestFocus(null);
      root.querySelectorAll('[data-rarity]').forEach((b) => b.classList.toggle('on', b === btn));
      typeLimit = 60;
      paintTypeShop();
    });
  });

  function eggCard(e) {
    const ready = e.hatch >= 100;
    return `<button class="egg-card ${ready ? 'ready' : ''}" data-hatch="${e.id}">
      ${eggSVG(e, { progress: e.hatch })}
      <div class="ec-name">${esc(displayName(e))}</div>
      <div class="ec-sub">${ready ? 'Ready to hatch' : `Tap to warm · ${Math.round(e.hatch)}%`}</div>
      <div class="egg-progress"><i style="width:${e.hatch}%"></i></div>
    </button>`;
  }

  function slotHTML(key) {
    const s = picked[key] ? findSprite(picked[key]) : null;
    if (!s) {
      return `<button class="merge-slot" data-slot="${key}">
        <span style="font-size:26px;line-height:1">＋</span>
        <span>Pick a sprite</span>
      </button>`;
    }
    const resting = restLeft(s) > 0;
    return `<button class="merge-slot filled" data-slot="${key}">
      ${spriteSVG(s, { expr: resting ? 'sleep' : expressionFor(s) })}
      <b style="font-size:11px">${esc(displayName(s))}</b>
      <span class="tiny muted">Lv ${s.level} · Gen ${(s.gen || 0) + 1}${resting ? ' · resting' : ''}</span>
    </button>`;
  }

  function paint() {
    root.querySelector('[data-nest-coins]').textContent = state.coins;
    const eggBox = root.querySelector('#nest-eggs');
    const list = eggs();
    if (list.length) {
      eggBox.innerHTML = `<div class="section-title" style="margin-top:0"><h2>Waiting eggs</h2><span>${list.length} cozy</span></div>
        <div class="egg-row">${list.map(eggCard).join('')}</div>`;
      eggBox.querySelectorAll('[data-hatch]').forEach((b) => {
        b.addEventListener('click', () => App.openHatch(b.dataset.hatch));
      });
    } else {
      eggBox.innerHTML = `<div class="card empty-state" style="padding:20px 14px">
        <div style="font-size:30px">🪹</div>
        <p>No eggs right now. Merge two sprites or pick up a wild egg below.</p>
      </div>`;
    }

    const mergeEl = root.querySelector('#nest-merge');
    const a = picked.a ? findSprite(picked.a) : null;
    const b = picked.b ? findSprite(picked.b) : null;
    const cost = a && b ? mergeCost(a, b) : null;
    const canFuse = a && b;
    const lowLevel = (a && a.level < 3) || (b && b.level < 3);
    const odds = mergeOdds(a, b);
    mergeEl.innerHTML = `<div class="card" style="padding:13px">
      <div class="merge-slots">
        ${slotHTML('a')}
        <span class="merge-plus">＋</span>
        ${slotHTML('b')}
      </div>
      <div class="between" style="margin-top:11px">
        <div class="tiny muted">${canFuse ? (lowLevel ? 'Both need level 3+' : `Cost ${cost} coins · parents rest 60s`) : 'Merge to unlock hybrids, colors & mutations'}</div>
      </div>
      <div class="breeding-odds">
        <span class="chip">🐣 ${odds.twin}% twins</span>
        <span class="chip">✦ ${odds.combo}% special combo</span>
        <span class="chip chip-shine">✨ ${odds.shine}% shiny</span>
      </div>
      <div class="tiny muted" style="margin-top:5px">Gene play raises all three odds. Shiny parents, hybrids, mutations, and generations help most.</div>
      <button class="btn btn-primary btn-block" data-fuse style="margin-top:10px" ${canFuse ? '' : 'disabled'}>
        ${icon('dna')} ${canFuse ? `Fuse ${esc(displayName(a))} + ${esc(displayName(b))}` : 'Choose two sprites'}
      </button>
    </div>`;
    mergeEl.querySelectorAll('[data-slot]').forEach((btn) => {
      btn.addEventListener('click', () => openPicker(btn.dataset.slot));
    });
    mergeEl.querySelector('[data-fuse]').addEventListener('click', fuse);

    const shop = root.querySelector('#nest-shop');
    shop.innerHTML = EGG_KEYS.map((key, i) => {
      const t = EGG_TIERS[key];
      const mythic = key === 'mythic';
      const sample = mythic
        ? { id: `shop-${key}`, element: 'motherearth', stage: 'egg', palette: 'prism', pattern: 'spots' }
        : { id: `shop-${key}`, element: ['tide', 'bloom', 'dusk'][i % 3], stage: 'egg', palette: i === 2 ? 'prism' : 'native', pattern: 'spots' };
      const poolNames = mythic ? MYTHIC_EGG_POOL.slice(0, 3).map((k) => ELEMENTS[k].name).join(' · ') : '';
      const poolRest = mythic ? MYTHIC_EGG_POOL.length - 3 : 0;
      return `<div class="rowcard${mythic ? ' mythic-row' : ''}">
        <span class="rc-art">${eggSVG(sample, { progress: 20 })}</span>
        <span style="flex:1;min-width:0"><b style="font-size:12.5px">${t.name}${mythic ? ' <span class="mythic-badge">✦ MYTHIC POOL</span>' : ''}</b><br><span class="tiny muted">${t.desc}</span>${mythic ? `<span class="mythic-pool">${poolNames} + ${poolRest} more</span>` : ''}</span>
        <button class="btn btn-sm btn-gold" data-buy="${key}" ${state.coins < t.price ? 'disabled style="opacity:.5"' : ''}>${t.price} 🪙</button>
      </div>`;
    }).join('');
    shop.querySelectorAll('[data-buy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = Actions.buyEgg(btn.dataset.buy);
        if (res.ok) {
          Sfx.coin();
          toast(btn.dataset.buy === 'mythic' ? 'A Mythic Egg joined the Nest — a legend is inside.' : 'A new egg joined the Nest!', '🥚');
          App.openHatch(res.egg.id);
        }
      });
    });

    paintIncubators();
    paintTierShop();
    paintTypeShop();
  }

  function paintIncubators() {
    const box = root.querySelector('[data-incubators]');
    if (!box || typeof INCUBATOR_TYPES === 'undefined') return;
    const st = getIncubatorState();
    const heating = INCUBATOR_TYPES[st.active] || INCUBATOR_TYPES.warm;
    const chip = root.querySelector('[data-incubator-chip]');
    if (chip) chip.textContent = `${heating.icon} ${heating.name} · ${heating.speedMult}x`;
    const count = root.querySelector('[data-nest-activity-count]');
    if (count) {
      const warming = eggs().length;
      count.textContent = `${NEST_ACTIVITIES.length} activities · ${warming} egg${warming === 1 ? '' : 's'} warming`;
    }
    box.innerHTML = INCUBATOR_KEYS.map((key) => {
      const inc = INCUBATOR_TYPES[key];
      const unlocked = !!st[key];
      const active = st.active === key;
      const mut = Math.round(inc.mutBonus * 100);
      return `<button class="incubator-chip ${unlocked ? 'on' : ''} ${active ? 'active' : ''}" data-incubator="${key}">
        <span class="ic-icon">${inc.icon}</span>
        <span class="ic-body"><b>${inc.name}</b><span class="ic-meta">${unlocked ? (active ? `heating now · ${inc.speedMult}x` : `${inc.speedMult}x · +${mut}% mut`) : `${inc.cost} 🪙`}</span></span>
      </button>`;
    }).join('');
    box.querySelectorAll('[data-incubator]').forEach((btn) => btn.addEventListener('click', () => {
      const key = btn.dataset.incubator;
      const now = getIncubatorState();
      if (now[key]) {
        Actions.setIncubator(key);
        Sfx.click();
        const switched = INCUBATOR_TYPES[key];
        toast(key === 'off'
          ? '⭕ The heat is off — eggs will warm at their own slow pace.'
          : key === 'chill'
            ? '❄️ The Chill Stone is cooling the Nest. Frozen eggs warm here.'
            : `${switched.icon} ${switched.name} is warming the Nest.`, switched.icon);
      } else {
        const res = Actions.unlockIncubator(key);
        if (res.ok) {
          Sfx.coin();
          toast(`${INCUBATOR_TYPES[key].name} installed — every warm tap counts for more.`, INCUBATOR_TYPES[key].icon);
        } else if (res.reason === 'coins') {
          toast(`That incubator costs ${INCUBATOR_TYPES[key].cost} coins.`, '🪙');
        }
      }
      paint();
    }));
  }

  function openEggDecorator() {
    const list = eggs();
    if (!list.length) {
      toast('Buy or merge an egg first — the decorator needs a shell.', '🎨');
      return;
    }
    let chosen = list[0].id;
    openSheet({
      key: 'egg-decorator',
      title: '🎨 Egg Shell Decorator',
      sub: 'Paint a waiting egg. 40 coins per change, and the shell keeps the new look.',
      body: '<div data-decor-body></div>',
      onMount: (sheet) => {
        const box = sheet.querySelector('[data-decor-body]');
        const render = () => {
          const egg = findSprite(chosen) || list[0];
          const pattern = egg.pattern || 'spots';
          const palette = egg.palette || 'native';
          box.innerHTML = `
            <div class="row" style="gap:5px;flex-wrap:wrap;margin:2px 0 10px">
              ${list.map((e) => `<button class="chip ${e.id === chosen ? 'on' : ''}" data-decor-egg="${e.id}">${esc(displayName(e))} · ${Math.round(e.hatch)}%</button>`).join('')}
            </div>
            <div class="decor-preview">${eggSVG({ ...egg, pattern, palette }, { progress: egg.hatch || 20 })}</div>
            <div class="tiny muted" style="margin-top:10px;font-weight:800;letter-spacing:.08em">PATTERN</div>
            <div class="row" style="gap:5px;flex-wrap:wrap;margin:5px 0 9px">
              ${PATTERN_KEYS.map((k) => `<button class="chip ${pattern === k ? 'on' : ''}" data-decor-pattern="${k}">${esc(PATTERNS[k].name)}</button>`).join('')}
            </div>
            <div class="tiny muted" style="font-weight:800;letter-spacing:.08em">SHELL PALETTE</div>
            <div class="row" style="gap:6px;flex-wrap:wrap;margin:5px 0 11px">
              ${PALETTE_KEYS.map((k) => `<button class="decor-swatch ${palette === k ? 'on' : ''}" data-decor-palette="${k}" title="${esc(PALETTES[k].name || k)}" style="--sw:${resolvePalette({ palette: k }).body}"></button>`).join('')}
            </div>
            <button class="btn btn-primary btn-block" data-decor-apply>Paint this shell · 40 🪙</button>`;
          box.querySelectorAll('[data-decor-egg]').forEach((b) => b.addEventListener('click', () => { chosen = b.dataset.decorEgg; Sfx.click(); render(); }));
          box.querySelectorAll('[data-decor-pattern]').forEach((b) => b.addEventListener('click', () => {
            const target = findSprite(chosen);
            Actions.decorateEgg(chosen, { pattern: b.dataset.decorPattern, palette: target.palette });
            Sfx.click();
            render();
            paint();
          }));
          box.querySelectorAll('[data-decor-palette]').forEach((b) => b.addEventListener('click', () => {
            const target = findSprite(chosen);
            Actions.decorateEgg(chosen, { pattern: target.pattern, palette: b.dataset.decorPalette });
            Sfx.click();
            render();
            paint();
          }));
          box.querySelector('[data-decor-apply]')?.addEventListener('click', () => {
            const target = findSprite(chosen);
            const res = Actions.decorateEgg(chosen, { pattern: target.pattern, palette: target.palette });
            if (!res.ok && res.reason === 'coins') { toast('Decorating costs 40 coins.', '🪙'); return; }
            Sfx.win();
            toast(`${displayName(target)} has a freshly painted shell.`, '🎨');
            paint();
          });
        };
        render();
      },
    });
  }

  /* Each card needs a shell, not an empty span — the ladder read as a plain
     text list of ranks before, which is why the higher tiers looked missing. */
  function tierEggArt(key, color) {
    return `<svg viewBox="0 0 24 30" aria-hidden="true">
      <defs><radialGradient id="tegg-${key}" cx="34%" cy="24%" r="82%">
        <stop offset="0" stop-color="#ffffff" stop-opacity=".8"/>
        <stop offset=".42" stop-color="${color}"/>
        <stop offset="1" stop-color="#1a1030" stop-opacity=".55"/>
      </radialGradient></defs>
      <path d="M12 1.6c4.9 0 8.8 6.6 8.8 13.3 0 8-3.9 13.5-8.8 13.5S3.2 22.9 3.2 14.9C3.2 8.2 7.1 1.6 12 1.6z" fill="url(#tegg-${key})" stroke="${color}" stroke-width="1.2"/>
    </svg>`;
  }

  function paintTierShop() {
    const box = root.querySelector('#nest-tier-shop');
    if (!box) return;
    box.innerHTML = RARITY_TIER_ORDER.map((key) => {
      const meta = TIER_EGG_META[key];
      const tier = TYPE_EGG_RARITIES[key];
      const affordable = state.coins >= meta.price;
      return `<button class="tier-egg-card" data-buy-tier="${key}" style="--tier:${tier.color}" ${affordable ? '' : 'disabled'} title="${tier.name} tier egg — ${meta.desc}">
        <span class="tegg-art">${tierEggArt(key, tier.color)}</span>
        <span class="tegg-copy"><b>${tier.name}</b><span>${meta.price.toLocaleString()} 🪙</span></span>
      </button>`;
    }).join('');
    box.querySelectorAll('[data-buy-tier]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = Actions.buyTierEgg(btn.dataset.buyTier);
        if (!res.ok) return;
        Sfx.coin();
        toast(`A ${TYPE_EGG_RARITIES[res.tier].name} tier egg joined the Nest!`, '🥚');
        App.openHatch(res.egg.id);
      });
    });
  }

  function typeMatches(key) {
    const q = typeFilter.q.trim().toLowerCase();
    /* Every species is sold at the apex ranks, so those filters show the full roster. */
    const rankOk = typeFilter.rarity === 'all'
      || RARITY_APEX_KEYS.includes(typeFilter.rarity)
      || typeEggRarity(key) === typeFilter.rarity;
    return (!q || ELEMENTS[key].name.toLowerCase().includes(q) || key.includes(q)) && rankOk;
  }

  /* Apex filters also offer random bundles, so a set of high-rank eggs is
     one tap instead of picking every species by hand. */
  function paintApexBundle(apexRank) {
    const box = root.querySelector('#nest-apex-bundle');
    if (!box) return;
    if (!apexRank) {
      box.hidden = true;
      box.innerHTML = '';
      return;
    }
    const tier = TYPE_EGG_RARITIES[apexRank];
    box.hidden = false;
    box.innerHTML = TYPE_EGG_BULK_DEALS.map((deal) => {
      const price = typeEggBulkPrice(apexRank, deal.size);
      const off = Math.round(deal.off * 100);
      return `<button class="apex-bundle" data-buy-bundle="${deal.size}" style="--tier:${tier.color}" ${state.coins < price ? 'disabled' : ''} title="${deal.size} random ${tier.name} type eggs at ${off}% off">
        <b>Buy ${deal.size} ${tier.name} eggs</b>
        <span>random types · ${off}% off · ${price.toLocaleString()} 🪙</span>
      </button>`;
    }).join('');
    box.querySelectorAll('[data-buy-bundle]').forEach((btn) => btn.addEventListener('click', () => {
      const res = Actions.buyTypeEggBulk(apexRank, Number(btn.dataset.buyBundle));
      if (!res.ok) return;
      Sfx.coin();
      toast(`${res.eggs.length} ${tier.name} eggs joined the Nest — ${Math.round(res.off * 100)}% off.`, '🥚');
    }));
  }

  function buyType(key, rank) {
    const res = Actions.buyTypeEgg(key, rank);
    if (!res.ok) return;
    Sfx.coin();
    toast(rank
      ? `${ELEMENTS[key].name} ${TYPE_EGG_RARITIES[rank].name} egg joined the Nest!`
      : `${ELEMENTS[key].name} egg joined the Nest!`, '🥚');
    App.openHatch(res.egg.id);
  }

  /* The pinned card also gets a bar of its own, so one tap buys the egg that
     was deep-linked from the Types tab without hunting for the card. */
  function paintQuickBuy(pinnedKey, apexRank) {
    const box = root.querySelector('#nest-apex-quick');
    if (!box) return;
    if (!pinnedKey) {
      box.hidden = true;
      box.innerHTML = '';
      return;
    }
    const rank = apexRank || null;
    const price = rank ? typeEggApexPrice(pinnedKey, rank) : (TYPE_EGG_PRICE[pinnedKey] || 120);
    const rarity = TYPE_EGG_RARITIES[rank || typeEggRarity(pinnedKey)];
    box.hidden = false;
    box.style.setProperty('--tier', rarity.color);
    box.innerHTML = `<span class="aq-info"><b>${ELEMENTS[pinnedKey].name} ${rarity.name} egg</b><span>pinned from Types · ${price.toLocaleString()} 🪙</span></span>
      <button class="btn btn-primary aq-buy" ${state.coins < price ? 'disabled' : ''}>Quick buy · ${price.toLocaleString()} 🪙</button>
      <button class="aq-close" aria-label="Clear pinned egg" title="Clear pinned egg">✕</button>`;
    box.querySelector('.aq-buy').addEventListener('click', () => buyType(pinnedKey, rank));
    /* Dismissing keeps the rarity filter and search exactly as they are. */
    box.querySelector('.aq-close').addEventListener('click', () => {
      typeFilter.pin = null;
      writeNestFocus(null);
      paintTypeShop();
      toast('Pinned egg cleared.');
    });
  }

  function paintTypeShop() {
    const typeShop = root.querySelector('#nest-type-shop');
    if (!typeShop) return;
    const apexRank = RARITY_APEX_KEYS.includes(typeFilter.rarity) ? typeFilter.rarity : null;
    paintApexBundle(apexRank);
    const matches = TYPE_EGG_SPECIES.filter(typeMatches);
    /* A deep-linked species stays first so its card is the one in view. */
    const pinned = typeFilter.pin && matches.includes(typeFilter.pin) ? typeFilter.pin : null;
    const ordered = pinned ? [pinned, ...matches.filter((key) => key !== pinned)] : matches;
    const shown = ordered.slice(0, typeLimit);
    paintQuickBuy(pinned, apexRank);
    typeShop.innerHTML = shown.map((key) => {
      const price = apexRank ? typeEggApexPrice(key, apexRank) : (TYPE_EGG_PRICE[key] || 120);
      const rarity = TYPE_EGG_RARITIES[apexRank || typeEggRarity(key)];
      return `<button class="type-egg${apexRank ? ' apex' : ''}" data-buy-type="${key}"${apexRank ? ` data-buy-rank="${apexRank}"` : ''} title="${rarity.name} ${ELEMENTS[key].name} egg" style="--tier:${rarity.color};border-color:${apexRank ? `${rarity.color}99` : `${ELEMENTS[key].primary}66`}">
        <span class="te-art" style="--egg:${ELEMENTS[key].primary}"><i></i></span>
        <b><span class="te-dot" style="background:${rarity.color}"></span>${ELEMENTS[key].name}</b>
        ${apexRank ? `<span class="te-rank">${rarity.name}</span>` : ''}
        <span class="te-price">${price.toLocaleString()} 🪙</span>
      </button>`;
    }).join('');
    typeShop.querySelectorAll('[data-buy-type]').forEach((btn) => {
      const key = btn.dataset.buyType;
      const rank = btn.dataset.buyRank || null;
      if (key === pinned) btn.classList.add('apex-focus');
      btn.disabled = state.coins < (rank ? typeEggApexPrice(key, rank) : (TYPE_EGG_PRICE[key] || 120));
      btn.addEventListener('click', () => buyType(key, rank));
    });
    const more = root.querySelector('[data-type-more]');
    if (more) {
      const left = matches.length - shown.length;
      more.hidden = left <= 0;
      more.textContent = left > 0 ? `Show ${Math.min(60, left)} more type eggs · ${left} left` : '';
      more.onclick = () => { typeLimit += 60; paintTypeShop(); };
    }
    const count = root.querySelector('[data-type-count]');
    if (count) {
      count.textContent = matches.length === TYPE_EGG_SPECIES.length
        ? `${TYPE_EGG_SPECIES.length} type eggs · ${shown.length} shown`
        : `${matches.length} of ${TYPE_EGG_SPECIES.length} type eggs · ${shown.length} shown`;
    }
    const empty = root.querySelector('[data-type-empty]');
    if (empty) {
      empty.hidden = matches.length !== 0;
      if (matches.length === 0) empty.textContent = 'No type matches that search.';
    }
  }

  function openPicker(key) {
    const options = grownSprites();
    if (!options.length) {
      toast('Hatch at least one sprite first.', '🐣');
      return;
    }
    const other = picked[key === 'a' ? 'b' : 'a'];
    const body = `<div class="list-gap" style="margin-top:12px">
      ${options.map((s) => {
        const blocked = restLeft(s) > 0 || s.level < 3 || s.id === other;
        return `<button class="rowcard selectable" data-pick="${s.id}" style="${blocked ? 'opacity:.45' : ''}" ${blocked ? 'disabled' : ''}>
          <span class="rc-art">${spriteSVG(s, { expr: expressionFor(s) })}</span>
          <span style="flex:1;min-width:0;text-align:left">
            <b style="font-size:12.5px">${esc(displayName(s))}</b><br>
            <span class="tiny muted">Lv ${s.level} · ${typeName(s)} · ${BREEDS[s.breed]?.name || ''}</span>
            ${restLeft(s) > 0 ? '<br><span class="tiny" style="color:var(--warn)">Resting — ready soon</span>' : s.level < 3 ? '<br><span class="tiny" style="color:var(--warn)">Needs level 3</span>' : ''}
          </span>
          ${state.activeId === s.id ? '<span class="chip" style="font-size:8px">active</span>' : ''}
        </button>`;
      }).join('')}
    </div>`;
    openSheet({
      title: 'Choose a parent',
      sub: 'Level 3+ and rested. Their colors, type, and personality can blend into the egg.',
      body,
      onMount: (root, close) => {
        root.querySelectorAll('[data-pick]').forEach((btn) => {
          btn.addEventListener('click', () => {
            picked[key] = btn.dataset.pick;
            Sfx.pop();
            close();
            paint();
          });
        });
      },
    });
  }

  function fuse() {
    const a = picked.a;
    const b = picked.b;
    if (!a || !b) return;
    const res = Actions.previewMerge(a, b);
    if (res.error) {
      toast(res.error, '🧬');
      Sfx.error();
      return;
    }
    const { child, child2, twins, cost } = res;
    const element = ELEMENTS[child.element];
    const typeText = child.hybrid ? child.hybrid : element.name;
    const hybridOf = child.hybridParents ? hybridParentsLabel(child.hybridParents) : null;
    const mutation = child.mutation ? MUTATIONS.find((m) => m.name === child.mutation) : null;
    const special = child.special ? COMBOS.find((c) => c.id === child.special) : null;
    const anyShiny = child.shiny || child2?.shiny;
    const previewPalette = resolvePalette(child);
    const modal = openModal({
      title: anyShiny ? (twins ? 'Twins! Two sparkling legends' : '✨ A shiny little legend') : twins ? 'Twins! Two little legends' : 'A new little legend',
      sub: twins ? `A double yolk of ${typeText} eggs, each with their own soul.` : `A ${typeText} egg with a whole personality of its own.`,
      body: `<div class="preview-box" style="margin-top:12px">
          <div class="glow" style="position:absolute;width:170px;height:170px;border-radius:50%;background:radial-gradient(circle, ${previewPalette.body}55, transparent 65%);filter:blur(12px)"></div>
          <div class="twin-art" style="${twins ? '' : 'display:block'}">
            ${spriteSVG({ ...child, stage: 'baby' }, { expr: 'happy' })}
            ${twins ? spriteSVG({ ...child2, stage: 'baby' }, { expr: 'happy' }) : ''}
          </div>
          <div class="row" style="flex-wrap:wrap;justify-content:center;gap:4px">
            <span class="chip">${typeText}${hybridOf ? ` · ${hybridOf}` : ''}</span>
            <span class="chip">${BREEDS[child.breed]?.name || 'Puff'} line</span>
            <span class="chip">${SIZES[child.size]?.name || 'Standard'} size</span>
            ${child.shiny ? '<span class="chip chip-shine">✨ shiny</span>' : ''}
            ${twins && child2?.shiny ? '<span class="chip chip-shine">✨ shiny twin</span>' : ''}
            ${special ? `<span class="chip chip-mut">✦ ${special.name}</span>` : mutation ? `<span class="chip chip-mut">✦ ${mutation.name}</span>` : ''}
            ${twins ? '<span class="chip" style="color:var(--gold)">🐣 twins</span>' : ''}
          </div>
        </div>
        <div class="card" style="padding:12px;margin-top:10px;text-align:left">
          <div class="between"><span class="tiny muted">Lineage</span><span class="small"><b>${esc(displayName(findSprite(a)))}</b> × <b>${esc(displayName(findSprite(b)))}</b></span></div>
          <div class="between" style="margin-top:6px"><span class="tiny muted">Generation</span><span class="small">${(child.gen || 0) + 1}</span></div>
          <div class="between" style="margin-top:6px"><span class="tiny muted">Personality</span><span class="small">${PERSONALITIES[child.personality]?.name}</span></div>
          <div class="between" style="margin-top:6px"><span class="tiny muted">Look</span><span class="small">${PATTERNS[child.pattern]?.name} · ${ACCESSORIES[child.accessory]?.name}</span></div>
          ${special ? `<div class="between" style="margin-top:6px"><span class="tiny muted">Combo power</span><span class="small">${special.power.icon} ${special.power.name}</span></div>` : ''}
          <div class="between" style="margin-top:6px"><span class="tiny muted">Nursery odds</span><span class="small">${res.odds.twin}% twins · ${res.odds.combo}% combo · ${res.odds.shine}% shiny</span></div>
          <div class="between" style="margin-top:6px"><span class="tiny muted">Merge cost</span><span class="small"><b>${cost} 🪙</b></span></div>
        </div>
        <div class="actions" style="display:flex;gap:8px;margin-top:12px">
          <button class="btn btn-ghost" data-close>Not yet</button>
          <button class="btn btn-primary" data-fuse-confirm>Fuse · ${cost} 🪙</button>
        </div>`,
      onMount: (root, close) => {
        root.querySelector('[data-fuse-confirm]').addEventListener('click', () => {
          const result = Actions.completeMerge(a, b, child, child2);
          if (!result.ok) {
            toast('Merge failed — coins or resting parents.', '😵');
            Sfx.error();
            return;
          }
          if (child.shiny || child2?.shiny) toast('A shiny egg joined the Nest!', '✨');
          picked.a = null;
          picked.b = null;
          close();
          Sfx.win();
          const art = article(typeText);
          toast(result.child2
            ? `Twins! Two ${typeText} eggs appeared. Warm them both.`
            : `${art[0].toUpperCase() + art.slice(1)} ${typeText} egg appeared! Warm it to meet them.`, '🥚');
          paint();
          App.openHatch(child.id);
        });
      },
    });
    return modal;
  }

  /* Applies a deep link from the Types tab once the screen exists. */
  function consumeApexFocus() {
    const fresh = !!NEST_APEX_FOCUS;
    const focus = NEST_APEX_FOCUS || readNestFocus();
    NEST_APEX_FOCUS = null;
    if (!focus || !ELEMENTS[focus.species] || !RARITY_APEX_KEYS.includes(focus.rank)) return;
    typeFilter.rarity = focus.rank;
    typeFilter.q = '';
    typeFilter.pin = focus.species;
    typeLimit = 60;
    typeSearch.value = '';
    root.querySelectorAll('[data-rarity]').forEach((b) => b.classList.toggle('on', b.dataset.rarity === focus.rank));
    paintTypeShop();
    requestAnimationFrame(() => {
      const card = root.querySelector(`#nest-type-shop [data-buy-type="${focus.species}"]`);
      if (!card) return;
      card.scrollIntoView({ block: 'center' });
      /* Only announce a jump the player just made, not a remembered one. */
      if (fresh) toast(`${ELEMENTS[focus.species].name} ${TYPE_EGG_RARITIES[focus.rank].name} egg — tap to buy.`, '🥚');
    });
  }

  paint();
  consumeApexFocus();
  const unsub = subscribeState(() => paint());
  return () => unsub();
}
