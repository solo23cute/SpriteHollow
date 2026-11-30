/* Slice 19 live markets. Every mutation goes through a fee/tax check and writes
   a receipt; no sale creates coins silently, and a care-bound companion cannot
   reach a listing even if a hand-edited save tried to place it there. */

function marketState() {
  if (!state.markets || typeof state.markets !== 'object'
    || !Array.isArray(state.markets.guild) || !Array.isArray(state.markets.kingdom)
    || !Array.isArray(state.markets.global) || !Array.isArray(state.markets.receipts)
    || !state.markets.treasury || typeof state.markets.treasury !== 'object') {
    state.markets = typeof marketClean === 'function'
      ? marketClean(state.markets, {
        sprites: state.sprites,
        firstFriendId: state.questBoard?.firstFriend?.spriteId || state.questBoard?.firstFriend?.id || '',
      })
      : { v: 1, guild: [], kingdom: [], global: [], receipts: [], treasury: { guild: 0, kingdom: 0, global: 0 }, license: false, membership: { guild: false, kingdom: false }, seq: 0 };
  }
  state.markets.membership = {
    guild: !!(state.markets.membership && state.markets.membership.guild),
    kingdom: !!(state.markets.membership && state.markets.membership.kingdom),
  };
  state.markets.treasury = {
    guild: Math.max(0, Number(state.markets.treasury.guild) || 0),
    kingdom: Math.max(0, Number(state.markets.treasury.kingdom) || 0),
    global: Math.max(0, Number(state.markets.treasury.global) || 0),
  };
  return state.markets;
}

function marketAccessFor(layerKey = '') {
  const layer = marketLayerFor(layerKey);
  if (!layer) return { ok: false, reason: 'layer', label: 'Unknown market layer' };
  const b = marketState();
  if (layer.key === 'guild') {
    const level = Math.max(0, Number(state.guild && state.guild.level) || 0);
    const member = !!(b.membership && b.membership.guild) || level >= 2;
    return member ? { ok: true, label: 'Guild access' } : { ok: false, reason: 'guild', label: 'Guild level 2 required' };
  }
  if (layer.key === 'kingdom') {
    const allied = !!(b.membership && b.membership.kingdom)
      || !!(state.kingdom && (state.kingdom.citizen || state.kingdom.allied))
      || !!(state.faction && (state.faction.allied || Number(state.faction.reputation) >= 10));
    return allied ? { ok: true, label: 'Kingdom access' } : { ok: false, reason: 'kingdom', label: 'Citizen or allied faction required' };
  }
  const licensed = !!b.license || !!(state.markets && (state.markets.globalLicense || state.markets.licenseGranted));
  return licensed ? { ok: true, label: 'Market license' } : { ok: false, reason: 'license', label: 'Market license required' };
}

function marketTariffFor(layerKey = '') {
  const layer = marketLayerFor(layerKey);
  if (!layer || (layer.key !== 'kingdom' && layer.key !== 'global')) return 0;
  const raw = Number(state.kingdom && state.kingdom.tariff) || 0;
  const reputation = Number(state.faction && (state.faction.reputation || state.faction.rep)) || 0;
  const standing = reputation >= 50 ? -0.05 : reputation >= 20 ? -0.02 : reputation <= -10 ? 0.03 : 0;
  return Math.max(-0.15, Math.min(0.25, raw + standing));
}

function marketReferenceFor(entry = null) {
  if (!entry) return 1;
  const explicit = Number(entry.reference || entry.value);
  if (explicit > 0) return Math.max(1, Math.floor(explicit));
  const tier = Math.max(1, Math.min(1000, Math.floor(Number(entry.tier) || 1)));
  const budget = typeof worldBudget === 'function' ? worldBudget(tier) : 100;
  const rarity = Math.max(0.1, Number(entry.rarityMult) || 1);
  const role = Math.max(0.1, Number(entry.roleFactor) || 1);
  /* Condition reads Overall only for tradable gear; care-bound values never
     enter a listing price. */
  const condition = entry.overall != null && !entry.careBound
    ? 0.85 + Math.max(0, Math.min(100, Number(entry.overall) || 0)) / 100 * 0.30
    : 1;
  return Math.max(1, Math.round(budget * rarity * role * condition));
}

function marketPriceFor(layerKey = '', entry = null, options = {}) {
  if (layerKey && typeof layerKey === 'object' && typeof entry === 'string') {
    const swap = layerKey;
    layerKey = entry;
    entry = swap;
  }
  if (typeof entry === 'number') entry = { reference: entry };
  if (typeof options === 'number') options = { price: options };
  const layer = marketLayerFor(layerKey);
  if (!layer) return { ok: false, reason: 'layer' };
  const reference = marketReferenceFor(entry);
  const tariff = marketTariffFor(layer.key);
  const adjusted = Math.max(1, Math.round(reference * (1 + tariff)));
  const min = Math.max(1, Math.round(adjusted * layer.priceMin));
  const max = Math.max(min, Math.round(adjusted * layer.priceMax));
  const asking = Number(options.price != null ? options.price : (entry && entry.price));
  const wanted = Number.isFinite(asking) && asking > 0 ? asking : adjusted;
  const price = Math.max(min, Math.min(max, Math.round(wanted)));
  const tax = marketTaxFor(price, layer.key);
  return {
    ok: true,
    layer: layer.key,
    reference,
    adjustedReference: adjusted,
    tariff,
    min,
    max,
    price,
    tax,
    taxAmount: tax,
    fee: marketListingFee(price),
    sellerReceives: Math.max(0, price - tax),
  };
}

function marketEntrySprite(entry = null) {
  if (!entry) return null;
  if (entry.sprite && typeof entry.sprite === 'object') return entry.sprite;
  if (entry.spriteId && typeof findSprite === 'function') return findSprite(entry.spriteId);
  return null;
}

function marketHasEntry(entryId = '') {
  const b = marketState();
  return MARKET_LAYERS.some((layer) => (b[layer.key] || []).some((listing) => listing.entryId === entryId));
}

function marketRestrictionFor(layer, entry) {
  if (!entry || !MARKET_RESTRICTED_KINDS.includes(entry.kind)) return null;
  if (entry.kind === 'event' && entry.accountUnique && marketHasEntry(entry.entryId || entry.id || '')) return 'account-unique';
  if (entry.kind === 'relic' && !entry.kingdomVote) return 'kingdom-vote';
  if (entry.kind === 'raid-trophy' && entry.weeklyLockout) return 'weekly-lockout';
  return null;
}

function marketCanList(layerKey = '', entry = null) {
  if (layerKey && typeof layerKey === 'object' && typeof entry === 'string') {
    const swap = layerKey;
    layerKey = entry;
    entry = swap;
  }
  const layer = marketLayerFor(layerKey);
  if (!layer) return { ok: false, reason: 'layer', label: 'Unknown market layer' };
  if (!entry || typeof entry !== 'object') return { ok: false, reason: 'entry', label: 'No listing' };
  const access = marketAccessFor(layer.key);
  if (!access.ok) return { ok: false, ...access };
  const bound = marketCompanionBoundFor(entry, marketEntrySprite(entry), state.questBoard?.firstFriend?.spriteId || state.questBoard?.firstFriend?.id || '');
  if (bound) {
    const labels = {
      'care-bound': 'Care-bound companions cannot be listed',
      soulbound: 'Soulbonded companions cannot be listed',
      'first-friend': 'The First Friend cannot be listed',
      'first-hollow': 'The First Hollow seat cannot be listed',
    };
    return { ok: false, reason: bound, label: labels[bound] || 'This companion cannot be listed' };
  }
  const kind = String(entry.kind || entry.type || '').toLowerCase();
  if (MARKET_NEVER_TRADABLE_KINDS.includes(kind)) return { ok: false, reason: 'never-tradable', label: 'This record is never tradable' };
  if (!layer.goods.includes(kind)) return { ok: false, reason: 'kind', label: `The ${layer.name} does not trade ${kind || 'that kind'}` };
  const restricted = marketRestrictionFor(layer, entry);
  if (restricted) return { ok: false, reason: restricted, label: 'This item is restricted' };
  const clean = marketEntryClean(entry, state.sprites, state.questBoard?.firstFriend?.spriteId || state.questBoard?.firstFriend?.id || '');
  if (!clean) return { ok: false, reason: 'entry', label: 'This listing has no valid entry' };
  return { ok: true, layer, entry: clean };
}

function marketNextListingId(layerKey, entry) {
  const b = marketState();
  b.seq = Math.max(0, Math.floor(Number(b.seq) || 0)) + 1;
  return `market:${layerKey}:${b.seq}:${String(entry.entryId || entry.kind || 'good').replace(/[^a-z0-9_-]/gi, '').slice(0, 32)}`;
}

function marketListingFor(layerKey = '', entry = null, options = {}) {
  if (layerKey && typeof layerKey === 'object' && typeof entry === 'string') {
    const swap = layerKey;
    layerKey = entry;
    entry = swap;
  }
  if (typeof entry === 'number') entry = { reference: entry };
  if (typeof options === 'number') options = { price: options };
  const can = marketCanList(layerKey, entry);
  if (!can.ok) return can;
  const priceInfo = marketPriceFor(layerKey, entry, options);
  if (!priceInfo.ok) return priceInfo;
  const createdAt = Math.max(0, Number(options.createdAt) || Date.now());
  const layer = can.layer;
  const listing = {
    id: options.id || marketNextListingId(layer.key, can.entry),
    layer: layer.key,
    entry: can.entry,
    entryId: can.entry.entryId,
    kind: can.entry.kind,
    name: can.entry.name,
    tier: can.entry.tier,
    quantity: can.entry.quantity,
    reference: priceInfo.reference,
    price: priceInfo.price,
    fee: priceInfo.fee,
    tax: priceInfo.tax,
    taxRate: layer.tax,
    feeRate: layer.listingFee,
    createdAt,
    expiresAt: createdAt + layer.windowMs,
    seller: options.seller === 'market' ? 'market' : 'keeper',
    status: 'active',
  };
  return { ok: true, listing, price: priceInfo };
}

function marketPushReceipt(receipt) {
  const b = marketState();
  const row = marketReceiptClean({
    ...receipt,
    id: receipt.id || `receipt:${Date.now()}:${Math.random().toString(36).slice(2, 8)}`,
    at: receipt.at || Date.now(),
  });
  if (row) b.receipts.push(row);
  if (b.receipts.length > MARKET_RECEIPT_LIMIT) b.receipts = b.receipts.slice(-MARKET_RECEIPT_LIMIT);
  return row;
}

function marketSell(layerKey = '', entry = null, options = {}) {
  if (layerKey && typeof layerKey === 'object' && typeof entry === 'string') {
    const swap = layerKey;
    layerKey = entry;
    entry = swap;
  }
  const built = marketListingFor(layerKey, entry, options);
  if (!built.ok) return built;
  const listing = built.listing;
  const coins = Math.max(0, Number(state.coins) || 0);
  if (coins < listing.fee) return { ok: false, reason: 'coins', need: listing.fee - coins, fee: listing.fee };
  const b = marketState();
  state.coins = coins - listing.fee;
  state.stats.spent = (Number(state.stats && state.stats.spent) || 0) + listing.fee;
  b[listing.layer].push(listing);
  const receipt = marketPushReceipt({
    kind: 'listing',
    layer: listing.layer,
    listingId: listing.id,
    entryId: listing.entryId,
    amount: listing.price,
    tax: listing.tax,
    fee: listing.fee,
    status: 'listed',
  });
  commit('marketSell', { layer: listing.layer, listingId: listing.id, entryId: listing.entryId, fee: listing.fee, receiptId: receipt?.id || '' });
  return { ok: true, listing, receipt, fee: listing.fee };
}

function marketBuy(layerKey = '', listingId = '', options = {}) {
  if (!marketLayerFor(layerKey) && marketLayerFor(listingId)) {
    const swap = layerKey;
    layerKey = listingId;
    listingId = swap;
  }
  const b = marketState();
  const layer = marketLayerFor(layerKey);
  if (!layer) return { ok: false, reason: 'layer' };
  const index = (b[layer.key] || []).findIndex((listing) => listing.id === listingId);
  if (index < 0) return { ok: false, reason: 'missing' };
  const listing = b[layer.key][index];
  if (listing.expiresAt <= Date.now()) {
    marketExpire(Date.now());
    return { ok: false, reason: 'expired' };
  }
  if (listing.seller === 'keeper' && !options.allowOwn) return { ok: false, reason: 'own-listing' };
  const coins = Math.max(0, Number(state.coins) || 0);
  if (coins < listing.price) return { ok: false, reason: 'coins', need: listing.price - coins, price: listing.price };
  state.coins = coins - listing.price;
  state.stats.spent = (Number(state.stats && state.stats.spent) || 0) + listing.price;
  b[layer.key].splice(index, 1);
  b.treasury[layer.key] = Math.max(0, Number(b.treasury[layer.key]) || 0) + listing.tax;
  const sellerReceives = Math.max(0, listing.price - listing.tax);
  const receipt = marketPushReceipt({
    kind: 'sale',
    layer: layer.key,
    listingId: listing.id,
    entryId: listing.entryId,
    amount: listing.price,
    tax: listing.tax,
    fee: 0,
    sellerReceives,
    status: 'sold',
  });
  commit('marketBuy', { layer: layer.key, listingId: listing.id, price: listing.price, tax: listing.tax, sellerReceives, receiptId: receipt?.id || '' });
  return { ok: true, listing, receipt, price: listing.price, tax: listing.tax, sellerReceives, treasury: b.treasury[layer.key] };
}

function marketExpire(now = Date.now()) {
  const b = marketState();
  const returned = [];
  let expired = 0;
  MARKET_LAYERS.forEach((layer) => {
    const keep = [];
    (b[layer.key] || []).forEach((listing) => {
      if (listing.expiresAt <= now) {
        expired += 1;
        returned.push(listing);
        marketPushReceipt({
          kind: 'expired',
          layer: layer.key,
          listingId: listing.id,
          entryId: listing.entryId,
          amount: 0,
          tax: 0,
          fee: 0,
          status: 'returned',
          returned: true,
          at: now,
        });
      } else keep.push(listing);
    });
    b[layer.key] = keep;
  });
  if (expired) commit('marketExpire', { expired });
  return { ok: true, expired, returned };
}

function marketListings(layerKey = '', options = {}) {
  const b = marketState();
  const now = typeof options === 'number' ? options : (Number(options.now) || Date.now());
  const layers = layerKey && layerKey !== 'all' ? [marketLayerFor(layerKey)].filter(Boolean) : MARKET_LAYERS;
  return layers.flatMap((layer) => (b[layer.key] || [])
    .filter((listing) => listing.status === 'active' && listing.expiresAt > now)
    .map((listing) => ({ ...listing, layerName: layer.name, layerIcon: layer.icon })));
}

function marketReceipt(id = '') {
  const b = marketState();
  if (id && typeof id === 'object') return marketPushReceipt(id);
  if (!id) return (b.receipts || [])[0] || null;
  return (b.receipts || []).find((receipt) => receipt.id === id) || null;
}

function marketReceipts(limit = 20) {
  const b = marketState();
  const n = Math.max(1, Math.min(MARKET_RECEIPT_LIMIT, Math.floor(Number(limit) || 20)));
  return (b.receipts || []).slice(-n);
}

function marketGrantLicense() {
  const b = marketState();
  b.license = true;
  commit('marketLicense', { license: true });
  return { ok: true, license: true };
}

function marketTreasury(layerKey = '') {
  const b = marketState();
  if (layerKey) return Math.max(0, Number(b.treasury[layerKey]) || 0);
  return { ...b.treasury };
}

if (typeof window !== 'undefined') {
  window.marketState = marketState;
  window.marketAccessFor = marketAccessFor;
  window.marketTariffFor = marketTariffFor;
  window.marketReferenceFor = marketReferenceFor;
  window.marketPriceFor = marketPriceFor;
  window.marketCanList = marketCanList;
  window.marketListingFor = marketListingFor;
  window.marketSell = marketSell;
  window.marketBuy = marketBuy;
  window.marketExpire = marketExpire;
  window.marketListings = marketListings;
  window.marketReceipt = marketReceipt;
  window.marketReceipts = marketReceipts;
  window.marketGrantLicense = marketGrantLicense;
  window.marketTreasury = marketTreasury;
}
