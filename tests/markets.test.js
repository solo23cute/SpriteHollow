/* Slice 19 checks. The real game boots, the three market layers are exercised
   through the same API the screen uses, and hydration is fed a malicious
   care-bound listing to prove it cannot survive a save. */

async function runMarketsTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });

  try {
    add('three market layers ship with the requested access and windows',
      Array.isArray(MARKET_LAYERS) && MARKET_LAYERS.length === 3
      && MARKET_LAYER_BY_KEY.guild.windowHours === 24
      && MARKET_LAYER_BY_KEY.kingdom.windowHours === 48
      && MARKET_LAYER_BY_KEY.global.windowHours === 72,
      MARKET_LAYERS.map((layer) => `${layer.key}:${layer.windowHours}h`).join(','));

    add('layer taxes and listing fee are the only market sinks',
      MARKET_LAYER_BY_KEY.guild.tax === 0.05
      && MARKET_LAYER_BY_KEY.kingdom.tax === 0.08
      && MARKET_LAYER_BY_KEY.global.tax === 0.10
      && MARKET_LAYERS.every((layer) => layer.listingFee === 0.02)
      && MARKET_LISTING_FEE_RATE === 0.02,
      MARKET_LAYERS.map((layer) => `${layer.key}:${layer.tax}/${layer.listingFee}`).join(','));

    add('price clamps are declared and ordered',
      MARKET_LAYERS.every((layer) => layer.listingMin > 0 && layer.listingMax >= layer.listingMin)
      && MARKET_LAYER_BY_KEY.guild.listingMin === 0.5 && MARKET_LAYER_BY_KEY.guild.listingMax === 1.5
      && MARKET_LAYER_BY_KEY.global.listingMin === 0.75 && MARKET_LAYER_BY_KEY.global.listingMax === 1.25,
      MARKET_LAYERS.map((layer) => `${layer.key}:${layer.listingMin}-${layer.listingMax}`).join(','));

    add('all three access rules resolve for the seeded guild/kingdom/license',
      marketAccessFor('guild').ok && marketAccessFor('kingdom').ok && marketAccessFor('global').ok,
      ['guild', 'kingdom', 'global'].map((key) => `${key}:${marketAccessFor(key).ok}`).join(','));

    add('safe hydration removed the malicious care-bound listing',
      state.markets.guild.length === 0
      && !state.markets.guild.some((listing) => listing.entry?.spriteId === 'market-care'),
      state.markets.guild.map((listing) => listing.entryId).join(','));

    add('expired saved listings become returned receipts',
      state.markets.receipts.some((receipt) => receipt.kind === 'expired' && receipt.returned === true),
      state.markets.receipts.filter((receipt) => receipt.kind === 'expired').length.toString());

    const care = findSprite('market-care');
    const plain = findSprite('market-plain');
    const soul = findSprite('market-soul');
    const first = findSprite('market-first');
    const careRefusal = marketCanList('guild', { kind: 'companion', spriteId: care.id, name: care.name });
    add('a care-bound companion is refused before the layer goods check',
      careRefusal.ok === false && careRefusal.reason === 'care-bound',
      `${careRefusal.reason}:${careRefusal.label || ''}`);

    add('a Soulbonded companion is refused',
      marketCanList('global', { kind: 'companion', spriteId: soul.id }).reason === 'soulbound');
    const firstRefusal = marketCanList('global', { kind: 'companion', spriteId: first.id });
    add('the First Friend and First Hollow seat are refused',
      firstRefusal.reason === 'first-friend',
      `${firstRefusal.reason}:${firstRefusal.label || ''}`);

    const coinsBefore = state.coins;
    const careSale = marketSell('guild', { kind: 'companion', spriteId: care.id, name: care.name, reference: 1000, price: 1000 });
    add('selling a care-bound companion neither lists nor charges a fee',
      careSale.ok === false && careSale.reason === 'care-bound'
      && state.coins === coinsBefore
      && !state.markets.guild.some((listing) => listing.entry?.spriteId === care.id),
      `${careSale.reason || 'listed'} / coins ${state.coins}`);

    const plainSale = marketSell('global', {
      kind: 'companion', spriteId: plain.id, name: plain.name, reference: 1000, price: 1000,
    });
    add('an ordinary companion can be listed in the global market with a 2% fee',
      plainSale.ok === true && plainSale.listing.price === 1000
      && plainSale.fee === 20 && state.coins === coinsBefore - 20,
      plainSale.ok ? `${plainSale.listing.id} fee ${plainSale.fee}` : plainSale.reason);

    const ownBuy = marketBuy('global', plainSale.listing?.id || '');
    add('a keeper cannot buy their own listing',
      ownBuy.ok === false && ownBuy.reason === 'own-listing');

    const cheap = marketPriceFor('guild', { kind: 'gear', reference: 1000, price: 10 });
    const expensive = marketPriceFor('global', { kind: 'collector', reference: 1000, price: 99999 });
    add('asking prices clamp to each layer floor and ceiling',
      cheap.price === 500 && expensive.price === Math.round(1000 * (1 + marketTariffFor('global')) * 1.25),
      `${cheap.price}/${expensive.price}`);

    const beforeStats = JSON.stringify(state.stats);
    const kingdomPrice = marketPriceFor('kingdom', { kind: 'crop', reference: 1000 });
    add('kingdom tariffs change price, never stats',
      kingdomPrice.adjustedReference === 1100 && kingdomPrice.price === 1100
      && JSON.stringify(state.stats) === beforeStats,
      `${kingdomPrice.tariff}/${kingdomPrice.price}`);

    const insufficientSave = state.coins;
    state.coins = 1;
    const insufficient = marketSell('global', { kind: 'collector', name: 'Too costly', reference: 1000, price: 1000 });
    add('a listing fee cannot take a balance negative',
      insufficient.ok === false && insufficient.reason === 'coins' && state.coins === 1,
      `${insufficient.reason} / ${state.coins}`);
    state.coins = insufficientSave;

    const external = marketSell('global', {
      kind: 'collector', name: 'External collector lot', reference: 1000, price: 1000,
    }, { seller: 'market' });
    const treasuryBefore = marketTreasury('global');
    const bought = external.ok ? marketBuy('global', external.listing.id) : { ok: false, reason: 'listing' };
    add('a sale pays the seller flow, takes tax into the treasury and writes a receipt',
      bought.ok === true && bought.tax === 100
      && marketTreasury('global') === treasuryBefore + 100
      && marketReceipts(5).some((receipt) => receipt.kind === 'sale' && receipt.listingId === external.listing.id),
      bought.ok ? `tax ${bought.tax}` : bought.reason);

    const expired = marketSell('guild', {
      kind: 'gear', name: 'Expired test lot', reference: 1000, price: 1000,
    }, { createdAt: Date.now() - 25 * 3600000 });
    const expiry = marketExpire();
    add('expired listings leave the window and return to the seller ledger',
      expired.ok === true && expiry.expired >= 1
      && !marketListings('guild').some((listing) => listing.id === expired.listing.id)
      && marketReceipts(20).some((receipt) => receipt.kind === 'expired' && receipt.listingId === expired.listing.id && receipt.returned),
      expiry.expired.toString());

    const hydrated = hydrateSave({
      v: 2, started: true,
      questBoard: { firstFriend: { id: 'quest:firsthollow:1000:last-seat', spriteId: 'market-first', title: 'First Friend' } },
      sprites: [
        { id: 'market-care', name: 'Care', element: 'bloom', stage: 'baby', form: 'care_ancient', bond: 40 },
        { id: 'market-plain', name: 'Plain', element: 'bloom', stage: 'baby', bond: 40 },
      ],
      markets: {
        guild: [
          { id: 'bad-care', entry: { kind: 'companion', spriteId: 'market-care' }, price: 1000, createdAt: Date.now() },
          { id: 'expired-lot', entry: { kind: 'gear', name: 'Old', reference: 1000 }, price: 1000, createdAt: Date.now() - 25 * 3600000 },
        ],
        kingdom: [],
        global: [
          { id: 'saved-expiry', entry: { kind: 'collector', name: 'Stamp' }, price: 1000, createdAt: Date.now(), expiresAt: Date.now() - 1 },
        ],
        receipts: [],
        treasury: { guild: -500, kingdom: 0, global: 0 },
        seq: 1,
      },
    });
    add('a hand-edited save cannot hydrate a care-bound listing or a negative treasury',
      hydrated.markets.guild.length === 0
      && hydrated.markets.global.length === 0
      && hydrated.markets.treasury.guild === 0
      && hydrated.markets.receipts.some((receipt) => receipt.kind === 'expired'),
      `${hydrated.markets.guild.length} / ${hydrated.markets.treasury.guild}`);

    if (typeof closeAllOverlays === 'function') closeAllOverlays();
    state.markets.license = true;
    state.guild.level = 2;
    state.kingdom.citizen = true;
    state.markets.membership = { guild: true, kingdom: true };
    openMarketScreen();
    const tabs = document.querySelectorAll('[data-market-tab]');
    add('the market screen has three tabs and all unlocked layers are usable',
      tabs.length === 3 && document.querySelectorAll('[data-market-tab][disabled]').length === 0
      && !!document.querySelector('[data-market-panel]'),
      `${tabs.length} tabs / ${document.querySelectorAll('[data-market-tab][disabled]').length} locked`);

    if (typeof closeAllOverlays === 'function') closeAllOverlays();
    state.markets.license = false;
    state.markets.membership = { guild: false, kingdom: false };
    state.guild.level = 0;
    state.kingdom.citizen = false;
    openMarketScreen();
    add('locked guild, kingdom and global tabs are rendered disabled',
      document.querySelectorAll('[data-market-tab]').length === 3
      && document.querySelectorAll('[data-market-tab][disabled]').length === 3,
      `${document.querySelectorAll('[data-market-tab][disabled]').length}/3 disabled`);

    if (typeof closeAllOverlays === 'function') closeAllOverlays();
  } catch (err) {
    add('markets test crashed', false, err && err.stack ? err.stack : err);
  }

  return { pass: checks.length > 0 && checks.every((check) => check.ok), checks };
}
