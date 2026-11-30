/* Boot the real loading card in an iframe, on a seeded v2 save.

   The card guards need the app's own DOM with the card held open, and they used
   to carry their own copies of the boot dance: seed the save, wait for
   `showHollowLoading` and the title scene's tree art, call the card with
   `hold: true`. Keeping that here means a boot-path change (a new readiness
   gate, a renamed global) is fixed once. */
(function (global) {
  var SAVE = {
    v: 2, started: true, createdAt: 1, savedAt: 0, hollowName: 'Card Hollow', coins: 500,
    activeId: 'card-1',
    theme: {
      ui: 'prism', scene: 'grove', loader: 'stars', title: 'Sprite Hollow',
      tagline: 'A tiny creature sanctuary', motion: 'full',
    },
    /* The card is what this save is for. A first-run tour would open over it
       and take the tap, which has nothing to do with the loading screen. */
    seen: { tour: true },
    sprites: [{
      id: 'card-1', name: 'Pip', element: 'normal', breed: 'puff', stage: 'baby', level: 5,
      xp: 0, bond: 50, needs: { hunger: 80, energy: 80, joy: 80, clean: 80 }, hatch: 100,
      born: 1, personality: 'sunny', starter: true, palette: 'native',
    }],
  };

  /* Resolves with the live card: { doc, win, close }. */
  function bootCard(opts) {
    opts = opts || {};
    var width = opts.width || 390;
    var height = opts.height || 844;
    /* The in-app Calm setting is a save field (theme.motion), not a media
       query: seeding it is how the app's own applyTheme() puts reduce-motion
       on <html> and <body>, which is the path this helper has to exercise. */
    SAVE.theme.motion = opts.calm ? 'calm' : 'full';
    /* The dedicated live-boot suite covers the Play gate. These card suites
       need the shell behind it, so use the saved preference a returning player
       can choose: no gate, automatic hand-off. */
    SAVE.theme.startGate = opts.startGate === true;
    SAVE.savedAt = Date.now();
    localStorage.setItem('sprite-hollow.save.v2', JSON.stringify(SAVE));
    localStorage.removeItem('sprite-hollow.slot.active');

    var frame = document.createElement('iframe');
    frame.style.width = width + 'px';
    frame.style.height = height + 'px';
    frame.src = '/index.html';
    document.body.appendChild(frame);

    var maxTries = Math.max(1, Math.ceil((opts.timeoutMs || 20000) / 50));
    return new Promise(function (resolve, reject) {
      var tries = 0;
      var timer = setInterval(function () {
        tries += 1;
        var win = null;
        var doc = null;
        var ready = false;
        try {
          win = frame.contentWindow;
          doc = frame.contentDocument;
          ready = !!win && typeof win.showHollowLoading === 'function'
            && !!win.state && win.state.started === true
            && !!win.App && win.App.ready === true
            && !!win.titleScreenScene && !!win.titleScreenScene.tree
            && !!doc.getElementById('portal');
        } catch (e) { /* still booting */ }
        if (!ready) {
          if (tries > maxTries) {
            clearInterval(timer);
            reject(new Error('the game did not boot (' + tries + ' polls)'));
          }
          return;
        }
        clearInterval(timer);
        /* Held open on purpose: the card is a 1250ms transition, far too short
           to measure anything after. */
        var close = win.showHollowLoading({ hold: true, duration: opts.duration || 60000 });
        if (!close) {
          reject(new Error('showHollowLoading mounted nothing'));
          return;
        }
        resolve({ doc: doc, win: win, close: close });
      }, 50);
    });
  }

  /* Resolves with true once the card has finished arriving: every finite
     animation in the card's overlay subtree has stopped. Infinite decoration —
     the tree's sway, the star twinkle, the art float — is ignored. The arrival is a fade plus a small scale, so measuring before it
     ends reads the card a pixel short of the viewport and the tree at a
     fraction of its weight. Resolves false if something never settles; callers
     report what they measured rather than hanging. */
  function cardRunning(doc) {
    doc = doc || document;
    var screen = doc.querySelector('.load-screen');
    if (!screen) return [];
    /* The overlay is the card's whole world: its own arrival fade plus every
       animation inside it. getAnimations({subtree:true}) says that directly,
       instead of asking each animation whether its target is near the screen. */
    var host = screen.closest('.overlay') || screen;
    if (!host.getAnimations) return [];
    return host.getAnimations({ subtree: true }).filter(function (anim) {
      var effect = anim.effect;
      if (!effect || !effect.target) return false;
      if (anim.playState !== 'running' && anim.playState !== 'pending') return false;
      /* The action hint is deliberately re-triggered on every 900ms beat for
         the whole hold. Under CPU contention the beat timer can fire before a
         starved renderer advances one frame, so the swap sits at 0ms and is
         restarted forever. It is cycling copy, not the card arriving, and its
         position is final regardless. */
      if (anim.animationName === 'load-action-swap') return false;
      var timing = effect.getComputedTiming ? effect.getComputedTiming() : null;
      return !!timing && isFinite(timing.endTime);
    });
  }

  function cardRunningDetail(doc) {
    return cardRunning(doc).map(function (anim) {
      var timing = anim.effect.getComputedTiming();
      return (anim.animationName || anim.id || '?') + ' ' + anim.playState
        + ' ' + Math.round(anim.currentTime || 0) + '/' + Math.round(timing.endTime);
    }).join(', ');
  }

  function cardSettled(doc, timeoutMs) {
    doc = doc || document;
    var deadline = Date.now() + (timeoutMs || 4000);
    function running() { return cardRunning(doc); }
    return new Promise(function (resolve) {
      (function tick() {
        var waiting = running();
        if (!waiting.length) { resolve(true); return; }
        if (Date.now() > deadline) { resolve(false); return; }
        setTimeout(tick, 80);
      })();
    });
  }

  global.bootCard = bootCard;
  global.cardSettled = cardSettled;
  global.cardRunningDetail = cardRunningDetail;
})(window);
