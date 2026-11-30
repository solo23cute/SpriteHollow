/* Slice 19: one market screen with three tabs. The tab is visible but disabled
   until its access fact is true; no top-level tab was added. */

function marketTabHTML(layer, active) {
  const access = typeof marketAccessFor === 'function' ? marketAccessFor(layer.key) : { ok: false, label: 'Unavailable' };
  return `<button class="chip market-tab${active === layer.key ? ' active' : ''}" data-market-tab="${layer.key}" ${access.ok ? '' : 'disabled'} data-market-locked="${access.ok ? '0' : '1'}" title="${esc(access.label)}">${layer.icon} ${esc(layer.name)}${access.ok ? '' : ' 🔒'}</button>`;
}

function marketListingCardHTML(listing) {
  const own = listing.seller === 'keeper';
  const expires = listing.expiresAt ? new Date(listing.expiresAt).toLocaleString() : 'unknown';
  return `<div class="card market-listing" data-market-listing="${esc(listing.id)}" data-market-layer="${esc(listing.layer)}">
    <div class="between" style="align-items:flex-start;gap:8px">
      <div><b>${esc(listing.name)}</b><div class="tiny muted">${esc(listing.kind)} · T${listing.tier} · ×${listing.quantity} · ${esc(listing.layerName || '')}</div></div>
      <span class="chip">${listing.price.toLocaleString()} 🪙</span>
    </div>
    <div class="row" style="flex-wrap:wrap;gap:5px;margin-top:6px">
      <span class="chip">Tax ${Math.round((listing.taxRate || 0) * 100)}% · ${listing.tax.toLocaleString()}</span>
      <span class="chip">Fee ${listing.fee.toLocaleString()}</span>
      <span class="chip">${own ? 'Your listing' : 'Open stall'}</span>
    </div>
    <div class="tiny muted" style="margin-top:5px">Ends ${esc(expires)}${own ? ' · expires back to your stall' : ''}</div>
    <div class="row" style="justify-content:flex-end;margin-top:7px">
      ${own ? '<span class="chip">Awaiting buyer</span>' : `<button class="btn btn-gold btn-sm" data-market-buy="${esc(listing.id)}">Buy ${listing.price.toLocaleString()} 🪙</button>`}
    </div>
  </div>`;
}

function marketLayerBodyHTML(layerKey) {
  const layer = marketLayerFor(layerKey);
  if (!layer) return '<p class="tiny muted">Unknown market layer.</p>';
  const access = marketAccessFor(layer.key);
  const listings = access.ok && typeof marketListings === 'function' ? marketListings(layer.key) : [];
  const treasury = typeof marketTreasury === 'function' ? marketTreasury(layer.key) : 0;
  return `<div data-market-layer="${layer.key}">
    <div class="card" style="padding:11px;margin-bottom:8px">
      <div class="between"><b>${layer.icon} ${esc(layer.name)}</b><span class="chip">${access.ok ? 'Open' : 'Locked'}</span></div>
      <p class="tiny muted" style="margin:5px 0;line-height:1.5">${esc(layer.blurb)}</p>
      <div class="row" style="flex-wrap:wrap;gap:5px">
        <span class="chip">${esc(layer.access)}</span>
        <span class="chip">${layer.windowHours}h window</span>
        <span class="chip">Tax ${Math.round(layer.tax * 100)}%</span>
        <span class="chip">Fee ${Math.round(layer.listingFee * 100)}%</span>
        <span class="chip">List ${Math.round(layer.listingMin * 100)}–${Math.round(layer.listingMax * 100)}% ref</span>
        <span class="chip">🪙 ${Number(treasury).toLocaleString()} treasury</span>
      </div>
      ${access.ok ? '' : `<p class="tiny" style="margin:8px 0 0;color:var(--accent)">🔒 ${esc(access.label)}</p>`}
    </div>
    ${access.ok ? `<div class="row" style="justify-content:flex-end;margin-bottom:7px"><button class="btn btn-ghost btn-sm" data-market-expire>Expire old listings</button></div>` : ''}
    ${access.ok && listings.length ? `<div class="market-listings">${listings.map(marketListingCardHTML).join('')}</div>` : access.ok ? '<p class="tiny muted">No active listings. A guild stall or a listed lot appears here.</p>' : ''}
  </div>`;
}

function marketScreenBodyHTML(active = 'guild') {
  return `<div class="market-tabs" data-market-tabs>${MARKET_LAYERS.map((layer) => marketTabHTML(layer, active)).join('')}</div>
    <div data-market-panel>${marketLayerBodyHTML(active)}</div>`;
}

function openMarketScreen() {
  const firstOpen = MARKET_LAYERS.find((layer) => marketAccessFor(layer.key).ok) || MARKET_LAYERS[0];
  openSheet({
    title: '🏪 Guild, kingdom & global markets',
    sub: 'One currency, three access rules, listing windows, taxes and price clamps. Care-bound companions are not tradable.',
    body: marketScreenBodyHTML(firstOpen.key),
    onMount: (overlay) => {
      if (typeof marketExpire === 'function') marketExpire();
      let active = firstOpen.key;
      const paint = () => {
        const tabs = overlay.querySelector('[data-market-tabs]');
        const panel = overlay.querySelector('[data-market-panel]');
        if (tabs) tabs.innerHTML = MARKET_LAYERS.map((layer) => marketTabHTML(layer, active)).join('');
        if (panel) panel.innerHTML = marketLayerBodyHTML(active);
      };
      overlay.addEventListener('click', (event) => {
        const tab = event.target.closest('[data-market-tab]');
        if (tab && !tab.disabled) {
          active = tab.dataset.marketTab;
          Sfx.click();
          paint();
          return;
        }
        const expire = event.target.closest('[data-market-expire]');
        if (expire) {
          const result = marketExpire();
          toast(result.expired ? `${result.expired} expired listing${result.expired === 1 ? '' : 's'} returned.` : 'No listings to expire.', '⏳');
          paint();
          return;
        }
        const buy = event.target.closest('[data-market-buy]');
        if (buy) {
          const result = marketBuy(active, buy.dataset.marketBuy);
          if (!result.ok) {
            toast(result.reason === 'coins' ? 'Not enough coins for that listing.' : result.reason === 'own-listing' ? 'That listing is already yours.' : 'That listing is no longer available.', '🏪');
            paint();
            return;
          }
          toast(`Bought ${result.listing.name} for ${result.price.toLocaleString()} coins · tax ${result.tax.toLocaleString()}.`, '🏪');
          paint();
        }
      });
    },
  });
}

if (typeof window !== 'undefined') {
  window.openMarketScreen = openMarketScreen;
  window.marketScreenBodyHTML = marketScreenBodyHTML;
}
