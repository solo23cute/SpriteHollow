/* The loading card's layout guards, measured in the app's own DOM.

   These were written and kept in the scratch card harness, which meant nobody
   could run them without opening .artifacts/visual/card-check.html at a chosen
   size. They run in CI now, across seven shapes from a 320px phone to a wide
   desktop, and the harness's copy stays as the visual companion. The properties are the ones that took real work to
   get right: the card fills the screen without scrolling, nothing collides with
   or clips the copy, and the world tree's canopy sits wholly inside its band
   (both axes — the band clips horizontally too) and clear of the copy. */
(function (global) {
  /* The tree sways ±1° about a point near the band's foot, which swings the
     canopy's box centre by up to ~7px — more than the 6px the centring check
     allows, so the animation's phase decided whether the check passed. The sway
     is decoration, not layout, and a real mis-centring is tens of pixels, so
     cancel it before measuring. */
  function freezeTreeSway(doc) {
    var svg = doc.querySelector('.load-tree svg:not(.sh-grove)');
    if (!svg || !svg.getAnimations) return 0;
    var running = svg.getAnimations({ subtree: true });
    running.forEach(function (anim) { anim.cancel(); });
    return running.length;
  }

  /* The band's fade, as one definition with two callers: the CI layout test and
     the local card harness (.artifacts/visual/card-check.html). A canopy can sit
     inside its band and still be sinking into the mask's gradient, where the
     paint-weight check cannot see the dimming, so it is measured on its own.

     The stop is read off the live mask, never typed here: a copy of it would
     keep passing after the mask moved (letting canopy into the fade) and say
     nothing when the mask was dropped altogether. It is read against
     `--load-band-solid`, the share styles.css names — the mask resolves to a
     stop, the variable says what that stop should be, and the two have to match.
     Comparing the two mask declarations with each other would not have caught
     anything (Blink aliases `-webkit-mask-image` to `mask-image`, so editing one
     moves both), while a retune of the variable without the mask, or a mask
     retuned back to a literal, lands here as a mismatch. The declarations are
     still read separately for engines that keep them apart, and a mask that is
     missing outright is reported as such. */
  /* The canopy's box is measured with the sway frozen, because the animation
     would otherwise move it under the measurement. The sway still runs in front
     of the player, though: at its 1deg extreme the canopy bottom sits about 2px
     lower than the frozen box (589 -> 591 at 375x667, measured). A guard that
     only demanded "not below the fade" would pass a card whose swaying canopy is
     already dimming, so the clearance has to cover that excursion. Four pixels
     does, and it stays under the lift's own 8px pad — a retune that eats the pad
     fails here instead of quietly parking the canopy in the ramp. The tightest
     band the card draws clears by 10px (375x667, 390x471), so this is headroom
     being asserted, not a limit being reached. */
  var MIN_CLEARANCE = 4;

  function cardFadeChecks(doc) {
    var checks = [];
    function add(name, ok, detail) {
      checks.push({ name: name, ok: !!ok, detail: detail == null ? '' : String(detail) });
    }
    function round(value) { return Math.round(value); }
    var bandNode = doc.querySelector('.load-tree');
    var canopyNode = doc.querySelector('.load-tree .sh-tree-leaves');
    var bandRect = bandNode ? bandNode.getBoundingClientRect() : null;
    var canopyRect = canopyNode ? canopyNode.getBoundingClientRect() : null;
    var band = bandRect
      ? { top: bandRect.top, bottom: bandRect.bottom, height: bandRect.height } : null;
    var canopy = canopyRect ? { top: canopyRect.top, bottom: canopyRect.bottom } : null;

    var bandStyle = bandNode ? getComputedStyle(bandNode) : null;
    var namedShare = bandStyle ? parseFloat(bandStyle.getPropertyValue('--load-band-solid')) : NaN;
    var maskDecls = bandStyle
      ? [['mask', bandStyle.maskImage], ['-webkit-mask', bandStyle.webkitMaskImage]]
        .map(function (pair) {
          var found = /([\d.]+)%/.exec(pair[1] || '');
          return { name: pair[0], stop: found ? parseFloat(found[1]) : null };
        })
      : [];
    var declared = maskDecls.filter(function (decl) { return decl.stop != null; });
    var oneStop = declared.length > 0
      && declared.every(function (decl) { return Math.abs(decl.stop - declared[0].stop) < 0.5; })
      && declared[0].stop > 50 && declared[0].stop < 100
      && isFinite(namedShare) && Math.abs(declared[0].stop - namedShare) < 0.5;
    var solidShare = oneStop ? declared[0].stop / 100 : 0;
    add('the mask fades where the band says it does', oneStop,
      (maskDecls.length
        ? maskDecls.map(function (decl) {
          return decl.name + ' ' + (decl.stop == null ? 'none' : decl.stop + '%');
        }).join(', ')
        : 'no band')
        + ', --load-band-solid ' + (isFinite(namedShare) ? namedShare + '%' : 'missing'));

    var fadeTop = band ? band.top + band.height * solidShare : 0;
    var clearance = canopy && band ? fadeTop - canopy.bottom : 0;
    add('the canopy sits above the band\'s fade',
      !!canopy && !!band && oneStop && clearance >= MIN_CLEARANCE,
      canopy && band
        ? 'canopy bottom ' + round(canopy.bottom) + ' vs fade ' + round(fadeTop)
          + ', ' + round(clearance) + 'px clear (min ' + MIN_CLEARANCE + ')'
          + (oneStop ? ', band ' + round(band.height) + 'px' : '')
        : 'missing');
    return checks;
  }

  function cardLayoutChecks(doc, width, height) {
    /* How many animations the cancel actually found. Nothing is asserted with it
       until the reduced-motion preference is known (see the sway check below). */
    var swayCancelled = freezeTreeSway(doc);
    var checks = [];
    function add(name, ok, detail) {
      checks.push({ name: name, ok: !!ok, detail: detail == null ? '' : String(detail) });
    }
    function el(selector) { return doc.querySelector(selector); }
    function box(selector) {
      var node = el(selector);
      if (!node) return null;
      var b = node.getBoundingClientRect();
      return { left: b.left, top: b.top, right: b.right, bottom: b.bottom, width: b.width, height: b.height };
    }
    function visible(selector) {
      var node = el(selector);
      if (!node) return null;
      var style = getComputedStyle(node);
      return style.display === 'none' || style.visibility === 'hidden' ? null : box(selector);
    }
    function round(value) { return Math.round(value); }
    function describe(b) {
      return b ? [b.left, b.top, b.width, b.height].map(round).join(',') : 'missing';
    }
    function inside(b) {
      return !!b && b.left >= -1 && b.top >= -1 && b.right <= width + 1 && b.bottom <= height + 1;
    }
    /* True when the two boxes overlap. False when either is missing, so a check
       about a hidden pair (the short-landscape card drops its tagline and
       action strip) reads as clear rather than as a collision. */
    function overlaps(a, b) {
      if (!a || !b) return false;
      return !(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top);
    }

    var screen = box('.load-screen');
    add('the card fills the screen exactly',
      !!screen && round(screen.width) === round(width) && round(screen.height) === round(height),
      describe(screen) + ' in ' + width + 'x' + height);

    var screenNode = el('.load-screen');
    add('the card does not scroll',
      !!screenNode && screenNode.scrollHeight <= screenNode.clientHeight
        && screenNode.scrollWidth <= screenNode.clientWidth,
      screenNode ? screenNode.scrollHeight + '/' + screenNode.clientHeight + ' h, '
        + screenNode.scrollWidth + '/' + screenNode.clientWidth + ' w' : 'missing');

    var tagline = visible('.load-tagline');
    var line = visible('.load-line');
    var actions = visible('.load-actions');
    add('the copy and the action strip do not collide',
      !overlaps(tagline, line) && !overlaps(line, actions),
      'tagline/line ' + overlaps(tagline, line) + ' line/actions ' + overlaps(line, actions));

    var parts = ['.load-art', '.load-title', '.load-tagline', '.load-line', '.load-actions', '.load-nav']
      .filter(function (selector) { return visible(selector); });
    add('nothing on the card is clipped',
      parts.length >= 4 && parts.every(function (selector) { return inside(box(selector)); }),
      parts.map(function (selector) { return selector + ' ' + describe(box(selector)); }).join(' '));

    var band = box('.load-tree');
    add('the tree band is tall enough to read',
      !!band && band.height >= 100,
      band ? round(band.height) + 'px' : 'missing');
    /* The band is full-bleed by definition: the tree measures its vertical
       offset against the viewport, so the margin trick has to land on 0..width. */
    add('the tree band is full-bleed',
      !!band && Math.abs(band.left) <= 1 && Math.abs(band.right - width) <= 1,
      describe(band) + ' in ' + width);

    /* The grove shares the band with the world tree, so it has to stay inside
       it — and it only exists if the loader passed the splash's scene through,
       which is what the tree count guards. */
    /* The string ships a near treeline and a three-copy wide one, and CSS draws
       exactly one: two at once would double every crown on top of its twin.
       Every measurement below reads the copy this window draws. */
    var allGroves = [].slice.call(doc.querySelectorAll('.load-tree svg.sh-grove'));
    var shownGroves = allGroves.filter(function (svg) { return svg.getBoundingClientRect().width > 0; });
    var groveSvg = shownGroves[0] || null;
    add('one treeline is drawn at a time',
      shownGroves.length === 1,
      shownGroves.length + ' visible of ' + allGroves.length);

    var groveTrees = groveSvg ? groveSvg.querySelectorAll('.sh-grove-tree').length : 0;
    var groveRect = groveSvg ? groveSvg.getBoundingClientRect() : null;
    var grove = groveRect ? {
      left: groveRect.left, top: groveRect.top, right: groveRect.right,
      bottom: groveRect.bottom, width: groveRect.width, height: groveRect.height,
    } : null;
    add('the grove fills the band with small trees',
      groveTrees >= 6 && !!grove && !!band
        && grove.top >= band.top - 1 && grove.bottom <= band.bottom + 1,
      groveTrees + ' tree(s), grove ' + describe(grove));

    /* A treeline that stops short of the window reads as a copse, so the string
       carries one, two and three copies and the window picks the largest that
       fits — except on a band too short to hold that scale, where the stand sits
       under the tree by design: 844x390's 145px band cannot also be 844px wide.

       Whether a band *can* carry the scale is geometry, not a band-height guess.
       `meet` draws the art at min(band width, band height x aspect), so the best
       span on offer is the shown copy's viewBox width times its measured scale.
       The old rule skipped every band under 160px, which excused a 1024x600
       window whose 174px band drew a 534px copse (247px of bare foot either
       side) while still asserting a 390x520 one whose 173px band could only
       draw 263px. Now the capable bands are asserted, and the ones that are not
       are asserted to be a centred stand rather than left unchecked. */
    var treeBoxes = groveSvg
      ? [].slice.call(groveSvg.querySelectorAll('.sh-grove-tree')).map(function (t) { return t.getBoundingClientRect(); })
      : [];
    var leftEdge = treeBoxes.length ? Math.min.apply(null, treeBoxes.map(function (b) { return b.left; })) : 0;
    var rightEdge = treeBoxes.length ? Math.max.apply(null, treeBoxes.map(function (b) { return b.right; })) : 0;
    var vb = groveSvg ? String(groveSvg.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number) : [];
    var artW = vb.length === 4 && vb[2] > 0 ? vb[2] : 0;
    var artH = vb.length === 4 && vb[3] > 0 ? vb[3] : 152;
    var bestSpan = grove ? (grove.height / artH) * artW : 0;
    var canSpan = bestSpan >= width * 0.8;
    var inkSpan = treeBoxes.length ? rightEdge - leftEdge : 0;
    var inkMid = treeBoxes.length ? (leftEdge + rightEdge) / 2 : 0;
    add('the treeline reaches the edges when the band can carry it',
      canSpan
        ? (leftEdge <= width * 0.1 && rightEdge >= width * 0.9)
        : (inkSpan >= width * 0.45 && Math.abs(inkMid - width / 2) <= width * 0.04),
      canSpan
        ? Math.round(leftEdge) + '..' + Math.round(rightEdge) + ' of ' + width
          + ' (band can offer ' + Math.round(bestSpan) + ')'
        : Math.round(inkSpan) + 'px stand centred at ' + Math.round(inkMid)
          + ', band ' + (band ? Math.round(band.height) : 0) + 'px can offer ' + Math.round(bestSpan));

    /* The shared string is stacked the same way on both screens: the treeline
       goes in first, so the small trees sit behind the trunk, not in front of
       it. Swapping the two strings is invisible to every box measurement. */
    var treeSvg = el('.load-tree svg:not(.sh-grove)');
    add('the treeline paints behind the world tree',
      !!groveSvg && !!treeSvg
        && !!(groveSvg.compareDocumentPosition(treeSvg) & Node.DOCUMENT_POSITION_FOLLOWING),
      groveSvg && treeSvg ? 'grove before tree in paint order' : 'missing');

    /* The crowns take their animation from the shared stylesheet rather than
       from the splash's wrapper, or the card's treeline stays frozen under a
       canopy that is shimmering. */
    /* Stillness has two sources: the OS preference and the in-app Calm
       setting, which arrives as .reduce-motion on <html>/<body>. Both mean the
       same thing to these checks, so both count as "reduced". */
    var calm = !!(doc.documentElement.classList.contains('reduce-motion')
      || (doc.body && doc.body.classList.contains('reduce-motion')));
    var reduced = !!(doc.defaultView && doc.defaultView.matchMedia
      && doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches) || calm;
    var crown = groveSvg ? groveSvg.querySelector('.sh-grove-crowns') : null;
    /* Under the preference the crowns are meant to be still, so the same rule
       is read in both directions rather than skipped: the shared animation has
       to reach the card when motion is allowed and to stop when it is not. */
    add('the small crowns catch the light on the card',
      !!crown && getComputedStyle(crown).animationName === (reduced ? 'none' : 'sh-grove-catch'),
      crown ? 'animation ' + getComputedStyle(crown).animationName : 'missing');

    /* The first grove shipped its crowns as `M…z` text in the group: nothing
       painted, the animation had no element to run on, and every suite stayed
       green because the markup still contained the path data. A bounding box
       is what separates a drawn crown from a string that looks like one. */
    var crownPaths = groveSvg ? [].slice.call(groveSvg.querySelectorAll('.sh-grove-crowns path')) : [];
    var emptyCrowns = crownPaths.filter(function (path) {
      var box = path.getBBox();
      return !(box.width > 1 && box.height > 1);
    });
    add('the crowns are painted paths, not text',
      groveTrees > 0 && crownPaths.length === groveTrees * 4 && emptyCrowns.length === 0,
      crownPaths.length + ' crown(s) on ' + groveTrees + ' tree(s), ' + emptyCrowns.length + ' empty');

    /* The two tunings that took several passes, as numbers: the treeline must sit
       behind its hero rather than beside it, and its crowns must stay a fraction
       of a hero petal instead of growing into peers of it. Weight is read from
       the band and the two group opacities — the groups do not animate, so the
       reading cannot flip with where the crown pulse happens to be. */
    var bandOpacity = parseFloat(getComputedStyle(el('.load-tree')).opacity);
    var canopyGroup = el('.load-tree .sh-tree-leaves');
    var treelineWeight = bandOpacity * parseFloat(crown ? crown.getAttribute('opacity') : '0');
    var heroWeight = bandOpacity * parseFloat(canopyGroup ? getComputedStyle(canopyGroup).opacity : '0');
    var weightRatio = heroWeight ? treelineWeight / heroWeight : 0;
    add('the treeline sits behind the world tree\'s weight',
      heroWeight > 0 && weightRatio >= 0.6 && weightRatio <= 1.15,
      'treeline ' + treelineWeight.toFixed(3) + ' vs tree ' + heroWeight.toFixed(3));

    var visibleCrown = groveSvg ? groveSvg.querySelector('.sh-grove-crowns path') : null;
    var heroLeaf = el('.load-tree .sh-tree-leaves path');
    var crownShare = visibleCrown && heroLeaf
      ? visibleCrown.getBoundingClientRect().width / heroLeaf.getBoundingClientRect().width
      : 0;
    add('the treeline keeps its crowns a fraction of the hero\'s',
      crownShare >= 0.15 && crownShare <= 0.45,
      'crown ' + Math.round(crownShare * 100) + '% of a canopy leaf');

    /* The card's tree, its leaves, its flow and the grove's crowns are animated
       from title-screen.css, which this page loads after styles.css. The
       reduced-motion block in styles.css sits at equal specificity, so a plain
       `animation: none` there lost the tie and the card kept breathing under a
       reduced-motion player. Asserted in both directions: a check that only
       runs when the preference is set would vanish the moment the media query
       stopped matching, which is exactly how this went unnoticed. */
    var motion = {
      '.load-tree svg:not(.sh-grove)': { node: el('.load-tree svg:not(.sh-grove)'), idle: true },
      '.load-tree .sh-grove-crowns': { node: el('.load-tree .sh-grove-crowns'), idle: true },
      '.load-tree .sh-tree-leaves path': { node: el('.load-tree .sh-tree-leaves path'), idle: true },
      '.load-tree .sh-tree-flow path': { node: el('.load-tree .sh-tree-flow path'), idle: true },
      '.load-tree .sh-grove': { node: groveSvg, idle: false },
    };
    var wrong = Object.keys(motion).filter(function (selector) {
      var entry = motion[selector];
      var name = entry.node ? getComputedStyle(entry.node).animationName : 'missing';
      return reduced ? name !== 'none' : (name !== 'none') !== entry.idle;
    }).map(function (selector) {
      return selector + '=' + (motion[selector].node ? getComputedStyle(motion[selector].node).animationName : 'missing');
    });
    var motionState = calm ? 'the Calm setting' : reduced ? 'reduced motion' : 'motion allowed';
    add(reduced ? 'the card holds still when motion is quieted' : 'the card lights up when motion is allowed',
      wrong.length === 0,
      wrong.length ? 'wrong (' + motionState + '): ' + wrong.join(', ')
        : (reduced ? 'nothing animates (' + motionState + ')' : 'sway, flow, leaves and crowns animating'));

    var canopy = box('.load-tree .sh-tree-leaves');
    add('the canopy fits inside its band',
      !!canopy && !!band && canopy.top >= band.top - 1 && canopy.bottom <= band.bottom + 1
        && canopy.left >= band.left - 1 && canopy.right <= band.right + 1,
      canopy && band
        ? 'canopy ' + [canopy.left, canopy.top, canopy.right, canopy.bottom].map(round).join('..')
          + ' band ' + [band.left, band.top, band.right, band.bottom].map(round).join('..')
        : 'missing');

    /* The band's fade, from the one definition both this test and the local card
       harness report (see cardFadeChecks). */
    Array.prototype.push.apply(checks, cardFadeChecks(doc));

    var copy = ['.load-title', '.load-tagline', '.load-line', '.load-actions']
      .map(visible)
      .filter(Boolean);
    add('the canopy stays clear of the copy',
      !!canopy && copy.every(function (b) { return !overlaps(canopy, b); }),
      canopy ? 'canopy ' + [canopy.left, canopy.top, canopy.right, canopy.bottom].map(round).join('..') : 'missing');

    add('the tree is centred',
      !!canopy && Math.abs((canopy.left + canopy.right) / 2 - width / 2) < 6,
      canopy ? 'centre ' + round((canopy.left + canopy.right) / 2) + ' of ' + width : 'missing');

    /* The centring check above only holds because the sway was cancelled first.
       If the animation's name, target or keyframes change so the cancel finds
       nothing, that cancel goes quietly vacuous and the centring check starts
       measuring a moving box again — the flake the cancel exists to remove. So
       the cancel has to have found something whenever motion is allowed. */
    add('the sway guard has a sway to cancel',
      reduced ? swayCancelled === 0 : swayCancelled >= 1,
      swayCancelled + ' animation(s)' + (reduced ? ', ' + motionState : ''));

    /* The tree covers most of the card, and the card ends on a tap anywhere. The
       band is pointer-events: none so that tap lands on the screen; a regression
       there would leave a dead zone across the bottom of the card that no other
       guard notices, because every other check measures where things paint. */
    var bandNode = el('.load-tree');
    var hitX = canopy ? Math.round((canopy.left + canopy.right) / 2) : -1;
    var hitY = canopy ? Math.round((canopy.top + canopy.bottom) / 2) : -1;
    var hitNode = hitX >= 0 ? doc.elementFromPoint(hitX, hitY) : null;
    var screenNode = el('.load-screen');
    function nodeName(node) {
      if (!node) return 'nothing';
      var cls = node.getAttribute && node.getAttribute('class');
      return cls ? cls.trim().split(/\s+/)[0] : node.tagName.toLowerCase();
    }
    add('a tap on the tree still dismisses the card',
      !!bandNode && getComputedStyle(bandNode).pointerEvents === 'none'
        && !!hitNode && !!screenNode && screenNode.contains(hitNode)
        && !bandNode.contains(hitNode),
      bandNode
        ? 'band ' + getComputedStyle(bandNode).pointerEvents + ', tap at '
          + hitX + ',' + hitY + ' hits ' + nodeName(hitNode)
        : 'missing');

    /* Only a tall card has sky to spare; on short screens the band is squeezed
       by design and the gap is meaningless. */
    if (height >= 760) {
      var pills = [].slice.call(doc.querySelectorAll('.load-nav > span'));
      var pillBottom = Math.max.apply(null, pills.map(function (pill) {
        return pill.getBoundingClientRect().bottom;
      }));
      add('the tall card does not leave a field of empty sky',
        !!canopy && canopy.top - pillBottom <= 180,
        canopy ? round(canopy.top - pillBottom) + 'px of sky' : 'missing');
    }

    return checks;
  }

  /* The world tree is decoration with one job: read as a dim silhouette rather
     than vanish. The band halves it and the shared canopy takes .75, so the
     player sees their product (0.375). A second dim anywhere in between — the
     regression was `opacity: inherit` on the svg — paints the tree at a quarter
     and reads as a missing tree while every static rule still looks right. The
     chain is walked from the canopy up to <html>, so the check does not care
     which wrapper carries the dim. */
  var BAND = 0.5;
  var CANOPY = 0.75;
  var SHIPPED = BAND * CANOPY; // 0.375
  var FLOOR = SHIPPED * 0.8; // a regression budget, not a visibility line
  /* 0.375 x 0.8 is a hair under 0.3 in binary: a card sitting exactly on the
     floor must not lose to the last bit of a double. */
  var EPSILON = 1e-6;

  function nodeLabel(node) {
    var cls = node.getAttribute && node.getAttribute('class');
    return cls ? cls.trim().split(/\s+/)[0] : node.tagName.toLowerCase();
  }

  function cardTreePaint(doc) {
    doc = doc || document;
    var svg = doc.querySelector('.load-tree svg:not(.sh-grove)');
    var canopy = doc.querySelector('.load-tree .sh-tree-leaves');
    if (!svg) return { ok: false, weight: 0, detail: 'no tree' };
    if (!canopy) return { ok: false, weight: 0, detail: 'no canopy group' };

    var weight = 1;
    var dimmers = [];
    for (var node = canopy; node; node = node.parentElement) {
      var value = parseFloat(getComputedStyle(node).opacity);
      if (value !== 1) dimmers.push(nodeLabel(node) + ' ' + value);
      weight *= value;
    }

    /* Opacity is the only route this walk can see: a filter or blend mode drops
       the painted weight without changing one, so refuse to vouch for the tree
       rather than report a weight it did not measure. */
    var untracked = [];
    for (var scan = canopy; scan; scan = scan.parentElement) {
      var scanStyle = getComputedStyle(scan);
      var filter = scanStyle.filter || '';
      if (filter && filter !== 'none' && /opacity|brightness/.test(filter)) {
        untracked.push(nodeLabel(scan) + ' filter ' + filter);
      }
      if (scanStyle.mixBlendMode && scanStyle.mixBlendMode !== 'normal') {
        untracked.push(nodeLabel(scan) + ' blend ' + scanStyle.mixBlendMode);
      }
    }

    /* The floor is a budget against a typed pair, never a fraction of whatever
       the card happens to measure. Checking that pair against the live card
       makes a retune fail here instead of keeping a budget nobody noticed
       went stale. */
    var bandNode = doc.querySelector('.load-tree');
    var liveBand = bandNode ? parseFloat(getComputedStyle(bandNode).opacity) : 0;
    var liveCanopy = parseFloat(getComputedStyle(canopy).opacity);
    var stale = Math.abs(liveBand - BAND) > 0.01 || Math.abs(liveCanopy - CANOPY) > 0.01;

    var box = svg.getBoundingClientRect();
    var style = getComputedStyle(svg);
    /* visibility, not display: display:none already collapses the box to zero,
       while visibility:hidden keeps a box the opacity walk cannot see. */
    var shown = box.width > 0 && style.visibility !== 'hidden';
    /* Opacity is a multiplier on ink, so a canopy with no ink still reads as a
       readable weight: `fill: none`, or path data that draws nothing, leaves
       the svg box and the layer opacities untouched. Require at least one
       canopy path that has real area and a paint source. */
    var leaves = [].slice.call(doc.querySelectorAll('.load-tree .sh-tree-leaves path'));
    var inked = leaves.filter(function (path) {
      var leafBox = path.getBBox();
      var style = getComputedStyle(path);
      var filled = !!style.fill && style.fill !== 'none';
      var stroked = !!style.stroke && style.stroke !== 'none'
        && parseFloat(style.strokeWidth) > 0;
      return leafBox.width > 1 && leafBox.height > 1 && (filled || stroked);
    });
    var paints = inked.length > 0;
    var ok = shown && paints && weight >= FLOOR - EPSILON && !stale && !untracked.length;
    var detail = shown ? 'opacity ' + weight.toFixed(2) : 'not rendered';
    if (!paints) detail += ' · canopy ink 0/' + leaves.length;
    if (!ok) detail += ' · floor ' + FLOOR.toFixed(2);
    if (stale) detail += ' · budget ' + BAND + '/' + CANOPY + ' but card is '
      + liveBand + '/' + liveCanopy;
    if (untracked.length) detail += ' · dimmed outside opacity: ' + untracked.join(', ');
    if (dimmers.length) detail += ' (' + dimmers.join(', ') + ')';
    return {
      ok: ok, weight: weight, detail: detail, stale: stale, untracked: untracked,
      inked: inked.length, leaves: leaves.length,
    };
  }

  global.freezeTreeSway = freezeTreeSway;
  global.cardFadeChecks = cardFadeChecks;
  global.cardLayoutChecks = cardLayoutChecks;
  global.cardTreePaint = cardTreePaint;
})(window);
