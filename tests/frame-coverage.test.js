/* Shared scanner for the frame coverage walk.

   A "frame" is a painted pseudo-element on the control itself: the shell's
   travelling rim on ::after, or the switch's rim on ::before. Rarity cards
   carry their own frame animation on a pseudo-element too, so the scanner
   accepts either rather than hard-coding the shell's animation names.

   Two clickable things are deliberately out of scope:
   - summary: a disclosure row, not an action control; it also sometimes owns
     an icon on ::after (the cuisine chevron), which a generic rim would
     replace.
   - .sprite-actor: the pet itself. Clicking it pets/selects a sprite, and a
     rectangular action rim around the character would be wrong.

   Everything else in the action-control set has to answer for its own rim. */
(function (global) {
  var CONTROL_SELECTOR = [
    'button',
    '[role="button"]',
    'a[href]',
    'input[type="button"]',
    'input[type="submit"]',
    'input[type="reset"]',
    'summary',
  ].join(',');
  var EXCLUDED = 'summary, .sprite-actor';

  function firstValue(value) {
    return String(value == null ? '' : value).split(',')[0].trim();
  }

  function durationMs(value) {
    var raw = firstValue(value);
    if (!raw) return 0;
    if (/ms$/i.test(raw)) return parseFloat(raw) || 0;
    if (/s$/i.test(raw)) return (parseFloat(raw) || 0) * 1000;
    return parseFloat(raw) || 0;
  }

  /* A Calm page shortens animations to 0.001ms instead of naming animation:
     none, so duration and iteration count decide whether it is still moving. */
  function isMoving(style) {
    if (!style || !style.animationName || style.animationName === 'none') return false;
    var iterations = firstValue(style.animationIterationCount);
    return durationMs(style.animationDuration) > 0.01
      || iterations === 'infinite'
      || parseFloat(iterations) > 1;
  }

  function isPaintedFrame(style) {
    if (!style) return false;
    var content = style.content;
    if (!content || content === 'none' || content === 'normal') return false;
    return (style.backgroundImage && style.backgroundImage !== 'none')
      || (style.maskImage && style.maskImage !== 'none')
      || (style.webkitMaskImage && style.webkitMaskImage !== 'none')
      || parseFloat(style.borderTopWidth) > 0;
  }

  function inspect(el, win, allowStill) {
    if (!el) return null;
    for (var index = 0; index < 2; index += 1) {
      var pseudo = index === 0 ? '::after' : '::before';
      var style = win.getComputedStyle(el, pseudo);
      if (!isPaintedFrame(style)) continue;
      var moving = isMoving(style);
      if (!allowStill && !moving) continue;
      return {
        pseudo: pseudo,
        animationName: style.animationName,
        moving: moving,
      };
    }
    return null;
  }

  function inspectPseudo(el, pseudo, win, allowStill) {
    if (!el) return null;
    var style = win.getComputedStyle(el, pseudo);
    if (!isPaintedFrame(style)) return null;
    var moving = isMoving(style);
    if (!allowStill && !moving) return null;
    return { pseudo: pseudo, animationName: style.animationName, moving: moving };
  }

  function isRendered(el, win) {
    if (!el || el.disabled || el.getAttribute('aria-disabled') === 'true') return false;
    if (el.closest('[hidden], [inert], .hidden, [aria-hidden="true"]')) return false;
    if (el.matches(EXCLUDED)) return false;
    var style = win.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden'
      || style.pointerEvents === 'none' || parseFloat(style.opacity) === 0) return false;
    return el.getClientRects().length > 0;
  }

  function labelFor(el) {
    var classes = typeof el.className === 'string'
      ? el.className.trim().split(/\s+/).filter(Boolean).slice(0, 2).join('.')
      : '';
    var text = String(el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 38);
    return el.tagName.toLowerCase()
      + (el.id ? '#' + el.id : '')
      + (classes ? '.' + classes : '')
      + (text ? ' "' + text + '"' : '');
  }

  /* Scans one already-rendered subtree. allowStill is the reduced-motion mode:
     the frame must still exist, but must not be moving. */
  function scan(scope, win, options) {
    options = options || {};
    var allowStill = !!options.allowStill;
    var result = { total: 0, framed: 0, missing: [], moving: [] };
    if (!scope) return result;
    var controls = scope.querySelectorAll(CONTROL_SELECTOR);
    for (var index = 0; index < controls.length; index += 1) {
      var el = controls[index];
      if (!isRendered(el, win)) continue;
      result.total += 1;
      var frame = inspect(el, win, allowStill);
      if (!frame) {
        result.missing.push({ label: labelFor(el) });
        continue;
      }
      result.framed += 1;
      if (frame.moving) result.moving.push({ label: labelFor(el), frame: frame });
    }
    return result;
  }

  function openDisclosures(scope) {
    if (!scope) return;
    var details = scope.querySelectorAll('details');
    for (var index = 0; index < details.length; index += 1) details[index].open = true;
  }

  global.FrameCoverage = {
    controlSelector: CONTROL_SELECTOR,
    excluded: EXCLUDED,
    inspect: inspect,
    inspectPseudo: inspectPseudo,
    isMoving: isMoving,
    isPaintedFrame: isPaintedFrame,
    openDisclosures: openDisclosures,
    scan: scan,
  };
})(window);
