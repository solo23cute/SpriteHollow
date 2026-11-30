/* Spirit page — the keeper's own route.

   The Spirit HUD used to float over every screen. Its keeper panel, sprite
   actions, world map and travel gifts are now one page: the tab bar, the coin
   pill and the sprite art never sit on top of it. */

function spiritScreen(root) {
  if (!root) return null;
  root.classList.add('is-spirit');
  if (typeof SpiritUI === 'undefined' || typeof SpiritUI.page !== 'function') {
    root.innerHTML = '<div class="card empty-state"><div style="font-size:34px">✦</div><h3>The spirit page is resting</h3><p>Reload the Hollow and try again.</p></div>';
    return null;
  }
  root.innerHTML = SpiritUI.page();
  /* Every page-level action repaints through this binding, so the map, the
     active sprite and the day's gifts never disagree on screen. */
  SpiritUI.bindPage(root);
  return null;
}

if (typeof window !== 'undefined') window.spiritScreen = spiritScreen;
