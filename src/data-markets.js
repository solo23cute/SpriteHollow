/* Slice 19: the three market layers. One currency, one reference value, and
   three different access/tax/window/price contracts. This file is data plus the
   save-boundary cleaner; markets.js owns the live transactions. */

const MARKET_VERSION = 1;

const MARKET_LAYER_KEYS = Object.freeze(['guild', 'kingdom', 'global']);

const MARKET_LAYERS = Object.freeze([
  {
    key: 'guild', name: 'Guild Market', icon: '🛠️',
    access: 'Guild member · guild level 2+', accessShort: 'Guild level 2',
    windowHours: 24, tax: 0.05, listingFee: 0.02,
    /* The table's display band and the text's hard seller clamp are both kept:
       the market displays inside the reference band, while a seller may list
       anywhere in the hard clamp. */
    referenceMin: 0.80, referenceMax: 1.20,
    listingMin: 0.50, listingMax: 1.50,
    goods: ['gear', 'food', 'decor', 'recipe', 'raid-material', 'material'],
    save: 'state.markets.guild',
    blurb: 'A guild stall: gear, food, decor, recipes and raid materials. Fast window, low tax, tight reference band.',
  },
  {
    key: 'kingdom', name: 'Kingdom Market', icon: '🏰',
    access: 'Citizen or allied faction', accessShort: 'Citizen or ally',
    windowHours: 48, tax: 0.08, listingFee: 0.02,
    referenceMin: 0.75, referenceMax: 1.15,
    listingMin: 0.75, listingMax: 1.15,
    goods: ['crop', 'building', 'mount', 'project', 'supplies'],
    save: 'state.markets.kingdom',
    blurb: 'A kingdom exchange: bulk crops, building materials, mounts and project supplies. Tariffs move prices, never stats.',
  },
  {
    key: 'global', name: 'Global Economy', icon: '🌐',
    access: 'Any keeper with a market license', accessShort: 'Market license',
    windowHours: 72, tax: 0.10, listingFee: 0.02,
    referenceMin: 0.75, referenceMax: 1.25,
    listingMin: 0.75, listingMax: 1.25,
    goods: ['auction', 'recipe', 'collector', 'relic', 'companion'],
    save: 'state.markets.global',
    blurb: 'The cross-kingdom auction: rare recipes, collector items and ordinary companion listings. Hard caps, longest window.',
  },
].map((layer) => Object.freeze({
  ...layer,
  windowMs: layer.windowHours * 60 * 60 * 1000,
  taxRate: layer.tax,
  feeRate: layer.listingFee,
  priceMin: layer.listingMin,
  priceMax: layer.listingMax,
})));

const MARKET_LAYER_BY_KEY = Object.freeze(MARKET_LAYERS.reduce((map, layer) => {
  map[layer.key] = layer;
  return map;
}, {}));

const MARKET_TRADABLE_KINDS = Object.freeze(Array.from(new Set(
  MARKET_LAYERS.flatMap((layer) => layer.goods)
)));

const MARKET_RESTRICTED_KINDS = Object.freeze(['event', 'relic', 'raid-trophy']);

/* These can never become a listing, regardless of layer or asking price. */
const MARKET_NEVER_TRADABLE_KINDS = Object.freeze([
  'memory', 'life-event', 'care-gate', 'care-form', 'care-bound',
  'first-friend', 'first-hollow', 'soulbound',
]);

const MARKET_LISTING_FEE_RATE = 0.02;
const MARKET_MAX_LISTINGS_PER_LAYER = 200;
const MARKET_RECEIPT_LIMIT = 200;

function marketLayerFor(key = '') {
  return MARKET_LAYER_BY_KEY[String(key || '')] || null;
}

function marketMoney(value) {
  const amount = Math.floor(Number(value) || 0);
  return Math.max(0, amount);
}

function marketListingFee(price = 0) {
  return Math.max(1, Math.ceil(marketMoney(price) * MARKET_LISTING_FEE_RATE));
}

function marketTaxFor(price = 0, layerKey = 'guild') {
  const layer = marketLayerFor(layerKey);
  if (!layer) return 0;
  return Math.max(0, Math.round(marketMoney(price) * layer.tax));
}

/* A companion is care-bound by its form/path, and soulbound by the bond or a
   first-friend/first-hollow fact. These are refusals, never price adjustments. */
function marketCompanionBoundFor(entry = null, sprite = null, firstFriendId = '') {
  if (entry && (entry.careBound || entry.careForm)) return 'care-bound';
  if (entry && (entry.firstFriend || entry.firstHollow)) return 'first-friend';
  if (entry && entry.soulbound) return 'soulbound';
  if (entry && entry.form && typeof CARE_PATH_FORMS !== 'undefined' && CARE_PATH_FORMS[entry.form] && CARE_PATH_FORMS[entry.form].careLocked) return 'care-bound';
  if (!sprite) return null;
  if (sprite.careBound || sprite.careForm) return 'care-bound';
  if (typeof CARE_PATH_FORMS !== 'undefined' && sprite.form && CARE_PATH_FORMS[sprite.form] && CARE_PATH_FORMS[sprite.form].careLocked) return 'care-bound';
  if (typeof carePathFor === 'function' && carePathFor(sprite)) return 'care-bound';
  if (firstFriendId && String(sprite.id) === String(firstFriendId)) return 'first-friend';
  if (sprite.firstFriend || sprite.firstHollow) return 'first-friend';
  if (sprite.soulbound || Number(sprite.bond) >= 100) return 'soulbound';
  if (typeof tierForSprite === 'function' && Number(tierForSprite(sprite)?.tier) >= 1000) return 'first-hollow';
  return null;
}

function marketEntryClean(entry = null, sprites = null, firstFriendId = '') {
  if (!entry || typeof entry !== 'object') return null;
  const kind = String(entry.kind || entry.type || 'gear').toLowerCase();
  if (MARKET_NEVER_TRADABLE_KINDS.includes(kind)) return null;
  const spriteId = typeof entry.spriteId === 'string' ? entry.spriteId.slice(0, 64) : '';
  const sprite = entry.sprite && typeof entry.sprite === 'object'
    ? entry.sprite
    : (spriteId && Array.isArray(sprites) ? sprites.find((row) => row && String(row.id) === spriteId) : null);
  if (kind === 'companion' && !sprite) return null;
  const bound = marketCompanionBoundFor(entry, sprite, firstFriendId);
  if (bound) return null;
  const name = String(entry.name || entry.label || entry.itemName || 'Market good').replace(/[<>]/g, '').trim().slice(0, 80);
  return {
    kind,
    name: name || 'Market good',
    tier: Math.max(1, Math.min(1000, Math.floor(Number(entry.tier) || 1))),
    reference: Math.max(1, Math.floor(Number(entry.reference || entry.value) || 1)),
    quantity: Math.max(1, Math.min(999, Math.floor(Number(entry.quantity) || 1))),
    spriteId,
    entryId: String(entry.entryId || entry.id || `${kind}:${name}`).slice(0, 120),
    rarityMult: Math.max(0.1, Number(entry.rarityMult) || 1),
    roleFactor: Math.max(0.1, Number(entry.roleFactor) || 1),
    overall: Math.max(0, Math.min(100, Number(entry.overall) || 0)),
    accountUnique: !!entry.accountUnique,
    kingdomVote: !!entry.kingdomVote,
    weeklyLockout: !!entry.weeklyLockout,
  };
}

function marketListingExpiresAt(listing, layer, now) {
  const createdAt = Math.max(0, Number(listing && listing.createdAt) || now);
  const natural = createdAt + layer.windowMs;
  const saved = Number(listing && listing.expiresAt);
  return saved > 0 ? Math.min(natural, saved) : natural;
}

function marketListingClean(listing, layer, now, sprites, firstFriendId) {
  if (!listing || typeof listing !== 'object' || !layer) return null;
  const entry = marketEntryClean(listing.entry, sprites, firstFriendId);
  if (!entry || !layer.goods.includes(entry.kind)) return null;
  const createdAt = Math.max(0, Number(listing.createdAt) || now);
  const expiresAt = marketListingExpiresAt(listing, layer, now);
  if (expiresAt <= now) return null;
  const rawPrice = Math.max(1, Number(listing.price) || entry.reference);
  const price = Math.max(
    Math.round(entry.reference * layer.listingMin),
    Math.min(Math.round(entry.reference * layer.listingMax), Math.round(rawPrice)),
  );
  const id = String(listing.id || `market:${layer.key}:${createdAt}:${entry.entryId}`).slice(0, 160);
  return {
    id,
    layer: layer.key,
    entry,
    entryId: entry.entryId,
    kind: entry.kind,
    name: entry.name,
    tier: entry.tier,
    quantity: entry.quantity,
    reference: entry.reference,
    price,
    fee: marketListingFee(price),
    tax: marketTaxFor(price, layer.key),
    taxRate: layer.tax,
    feeRate: layer.listingFee,
    createdAt,
    expiresAt,
    seller: listing.seller === 'keeper' ? 'keeper' : 'market',
    status: 'active',
  };
}

function marketReceiptClean(receipt) {
  if (!receipt || typeof receipt !== 'object') return null;
  return {
    id: String(receipt.id || '').slice(0, 160),
    at: Math.max(0, Number(receipt.at) || 0),
    kind: String(receipt.kind || 'receipt').slice(0, 24),
    layer: MARKET_LAYER_BY_KEY[receipt.layer] ? receipt.layer : 'guild',
    listingId: String(receipt.listingId || '').slice(0, 160),
    entryId: String(receipt.entryId || '').slice(0, 120),
    amount: marketMoney(receipt.amount),
    tax: marketMoney(receipt.tax),
    sellerReceives: marketMoney(receipt.sellerReceives),
    fee: marketMoney(receipt.fee),
    status: String(receipt.status || 'settled').slice(0, 24),
    returned: !!receipt.returned,
  };
}

/* Safe save hydration: only known layers, only clean entries, expired listings
   become returned receipts, and every numeric field is bounded. A malicious
   save cannot smuggle a care-bound companion into a market array. */
function marketClean(raw, options = {}) {
  const source = raw && typeof raw === 'object' ? raw : {};
  const sprites = Array.isArray(options.sprites) ? options.sprites : null;
  const firstFriendId = options.firstFriendId ? String(options.firstFriendId) : '';
  const now = Number(options.now) || Date.now();
  const receipts = [];
  (Array.isArray(source.receipts) ? source.receipts : []).slice(-MARKET_RECEIPT_LIMIT)
    .forEach((receipt) => {
      const clean = marketReceiptClean(receipt);
      if (clean && clean.id) receipts.push(clean);
    });
  const out = {
    v: MARKET_VERSION,
    guild: [],
    kingdom: [],
    global: [],
    receipts: [],
    treasury: { guild: 0, kingdom: 0, global: 0 },
    license: !!source.license,
    membership: {
      guild: !!source.membership?.guild,
      kingdom: !!source.membership?.kingdom,
    },
    seq: Math.max(0, Math.floor(Number(source.seq) || 0)),
  };
  MARKET_LAYERS.forEach((layer) => {
    const seen = new Set();
    (Array.isArray(source[layer.key]) ? source[layer.key] : []).slice(0, MARKET_MAX_LISTINGS_PER_LAYER).forEach((listing) => {
      if (!listing || typeof listing !== 'object') return;
      const createdAt = Math.max(0, Number(listing.createdAt) || now);
      const expiresAt = marketListingExpiresAt(listing, layer, now);
      if (expiresAt <= now) {
        receipts.push(marketReceiptClean({
          id: `receipt:expired:${String(listing.id || createdAt)}`,
          at: now,
          kind: 'expired',
          layer: layer.key,
          listingId: String(listing.id || ''),
          entryId: String(listing.entryId || listing.entry?.entryId || ''),
          amount: 0,
          tax: 0,
          fee: 0,
          status: 'returned',
          returned: true,
        }));
        return;
      }
      const clean = marketListingClean(listing, layer, now, sprites, firstFriendId);
      if (!clean || seen.has(clean.id)) return;
      seen.add(clean.id);
      out[layer.key].push(clean);
    });
    out.treasury[layer.key] = marketMoney(source.treasury && source.treasury[layer.key]);
  });
  out.receipts = out.receipts.concat(receipts).slice(-MARKET_RECEIPT_LIMIT);
  return out;
}

if (typeof window !== 'undefined') {
  window.MARKET_VERSION = MARKET_VERSION;
  window.MARKET_LAYER_KEYS = MARKET_LAYER_KEYS;
  window.MARKET_LAYERS = MARKET_LAYERS;
  window.MARKET_LAYER_BY_KEY = MARKET_LAYER_BY_KEY;
  window.MARKET_TRADABLE_KINDS = MARKET_TRADABLE_KINDS;
  window.MARKET_RESTRICTED_KINDS = MARKET_RESTRICTED_KINDS;
  window.MARKET_NEVER_TRADABLE_KINDS = MARKET_NEVER_TRADABLE_KINDS;
  window.MARKET_LISTING_FEE_RATE = MARKET_LISTING_FEE_RATE;
  window.marketLayerFor = marketLayerFor;
  window.marketListingFee = marketListingFee;
  window.marketTaxFor = marketTaxFor;
  window.marketCompanionBoundFor = marketCompanionBoundFor;
  window.marketListingExpiresAt = marketListingExpiresAt;
  window.marketEntryClean = marketEntryClean;
  window.marketClean = marketClean;
}
