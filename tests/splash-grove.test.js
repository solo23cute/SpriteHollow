/* The shared grove's reading on the splash side.

   The card layout guards prove two things the box measurements cannot see: the
   treeline is stacked before the world tree, so the small trees sit behind the
   trunk, and the crowns take their catch-light animation from the shared
   stylesheet rather than a wrapper. Both were invisible on the splash: the title
   contract only greps the CSS for those rules, so a change that scoped or
   reordered them could leave the card correct and the splash with its crowns in
   front of the trunk, or frozen under a shimmering canopy.

   The first grove shipped with its crowns as a text node — nothing painted and
   the animation had no element — and every suite stayed green, so this also
   measures that the crowns are real, painted paths and that the visible
   treeline reaches the edges of the window instead of clumping under the hero.

   This mounts the real showBootLoading and measures the DOM it paints. The
   splash's band is viewport-dependent (44vh, capped), and the string ships a
   near copy and a three-copy wide one, so the runner repeats this at a phone and
   a desktop width, which exercises a different treeline at each.
*/
(function (global) {
  function runSplashGroveTest(root) {
    var scope = root && root.querySelector ? root : document;
    var checks = [];
    function add(name, ok, detail) {
      checks.push({ name: name, ok: !!ok, detail: detail == null ? '' : String(detail) });
    }
    function el(selector) { return scope.querySelector(selector); }
    function painted(nodes) {
      return [].slice.call(nodes).filter(function (node) {
        return node.getBoundingClientRect().width > 0;
      });
    }

    /* Two treelines ship and CSS shows one, so every measurement below has to
       read the copy this window actually draws. */
    var groves = painted(scope.querySelectorAll('.sh-title__grove svg.sh-grove'));
    var groveSvg = groves[0];
    var treeSvg = el('.sh-title__tree svg');
    var groveFirst = !!(groveSvg && treeSvg
      && (groveSvg.compareDocumentPosition(treeSvg) & Node.DOCUMENT_POSITION_FOLLOWING));
    add('the splash treeline paints behind the world tree',
      groveFirst,
      groveSvg && treeSvg
        ? (groveFirst ? 'grove before tree in paint order' : 'tree before grove')
        : 'missing');

    var crown = groveSvg && groveSvg.querySelector('.sh-grove-crowns');
    var animation = crown ? getComputedStyle(crown).animationName : '';
    add('the small crowns catch the light on the splash',
      !!crown && animation === 'sh-grove-catch',
      crown ? 'animation ' + animation : 'missing');

    /* The crowns were `M…z` text in the group once: no element, no paint, no
       animation, and no suite noticed. Bounding boxes are the difference. */
    var trees = groveSvg ? [].slice.call(groveSvg.querySelectorAll('.sh-grove-tree')) : [];
    /* Both treelines ship and CSS shows one; two at once would double every
       crown on top of its twin. */
    var allGroveSvgs = [].slice.call(scope.querySelectorAll('.sh-title__grove svg.sh-grove'));
    add('one treeline is drawn at a time',
      groves.length === 1,
      groves.length + ' visible of ' + allGroveSvgs.length);

    /* The two tunings that took several passes, as numbers: the treeline sits
       behind its hero's weight, and its crowns stay a fraction of a hero petal.
       Read from the band and the two groups, which do not animate, so the
       reading cannot flip with where the crown pulse happens to be. */
    var bandOpacity = parseFloat(getComputedStyle(el('.sh-title__grove')).opacity);
    var treelineWeight = bandOpacity * parseFloat(crown ? crown.getAttribute('opacity') : '0');
    var treeWrap = el('.sh-title__tree');
    var canopyGroup = el('.sh-tree-leaves');
    var heroWeight = parseFloat(getComputedStyle(treeWrap).opacity)
      * parseFloat(canopyGroup ? getComputedStyle(canopyGroup).opacity : '0');
    var weightRatio = heroWeight ? treelineWeight / heroWeight : 0;
    add('the treeline sits behind the world tree\'s weight',
      heroWeight > 0 && weightRatio >= 0.6 && weightRatio <= 1.15,
      'treeline ' + treelineWeight.toFixed(3) + ' vs tree ' + heroWeight.toFixed(3));

    var crownPathEl = groveSvg ? groveSvg.querySelector('.sh-grove-crowns path') : null;
    var heroLeaf = el('.sh-tree-leaves path');
    var crownShare = crownPathEl && heroLeaf
      ? crownPathEl.getBoundingClientRect().width / heroLeaf.getBoundingClientRect().width
      : 0;
    add('the treeline keeps its crowns a fraction of the hero\'s',
      crownShare >= 0.15 && crownShare <= 0.45,
      'crown ' + Math.round(crownShare * 100) + '% of a canopy leaf');

    /* One animation per tree, not one per crown path: 8 on a phone instead of
       32, three times that on a wide window. The count is the guard, because
       the pulse looks identical either way. */
    var crownAnims = groveSvg && groveSvg.getAnimations
      ? groveSvg.getAnimations({ subtree: true }).filter(function (anim) {
        return anim.animationName === 'sh-grove-catch';
      })
      : [];
    add('the crown pulse runs once per tree',
      trees.length > 0 && crownAnims.length === trees.length,
      crownAnims.length + ' animation(s) for ' + trees.length + ' tree(s)');
    var crownPaths = groveSvg ? [].slice.call(groveSvg.querySelectorAll('.sh-grove-crowns path')) : [];
    var empty = crownPaths.filter(function (path) {
      var box = path.getBBox ? path.getBBox() : { width: 0 };
      return !(box.width > 1 && box.height > 1);
    });
    /* Four crowns per tree, whatever copy this window draws: eight near, or
       three copies of eight on a wide window. */
    add('the crowns are painted paths, not text',
      trees.length > 0 && crownPaths.length === trees.length * 4 && empty.length === 0,
      crownPaths.length + ' crown(s) on ' + trees.length + ' tree(s), ' + empty.length + ' empty');
    /* The scene wears the theme accent. The splash resolves the Studio theme
       into --shv-crystal/--shv-glow, and these groups used to keep their inline
       Void Crystal attributes under every theme. A CSS rule has to beat those
       attributes, so the variable is set here and the computed paint read back. */
    /* `scope` is the splash itself when the runner passes its root, so matching
       it as a descendant would find nothing and the override below would be a
       silent no-op — the exact shape of failure this check exists to catch. */
    var splashRoot = scope.classList && scope.classList.contains('sh-title')
      ? scope : el('.sh-title');
    var trunkPath = groveSvg ? groveSvg.querySelector('.sh-grove-trunks path') : null;
    var crownPath = groveSvg ? groveSvg.querySelector('.sh-grove-crowns path') : null;
    var beforeTrunk = trunkPath ? getComputedStyle(trunkPath).stroke : '';
    var originalCrystal = splashRoot ? splashRoot.style.getPropertyValue('--shv-crystal') : '';
    var originalGlow = splashRoot ? splashRoot.style.getPropertyValue('--shv-glow') : '';
    if (splashRoot) {
      splashRoot.style.setProperty('--shv-crystal', '#ff0000');
      splashRoot.style.setProperty('--shv-glow', '#00ff00');
    }
    var accentTrunk = trunkPath ? getComputedStyle(trunkPath).stroke : '';
    var accentCrown = crownPath ? getComputedStyle(crownPath).fill : '';
    if (splashRoot) {
      splashRoot.style.setProperty('--shv-crystal', originalCrystal);
      splashRoot.style.setProperty('--shv-glow', originalGlow);
    }
    add('the splash scene wears the theme accent',
      accentTrunk === 'rgb(255, 0, 0)' && accentCrown === 'rgb(0, 255, 0)'
        && beforeTrunk !== accentTrunk,
      'trunks ' + (beforeTrunk || 'missing') + ' -> ' + accentTrunk + ', crowns ' + accentCrown);

    var boxes = trees.map(function (tree) { return tree.getBoundingClientRect(); });
    var left = boxes.length ? Math.min.apply(null, boxes.map(function (b) { return b.left; })) : 0;
    var right = boxes.length ? Math.max.apply(null, boxes.map(function (b) { return b.right; })) : 0;
    var width = window.innerWidth || 1;
    add('the treeline reaches the edges instead of clumping',
      boxes.length > 0 && left <= width * 0.1 && right >= width * 0.9,
      trees.length + ' tree(s) ' + Math.round(left) + '..' + Math.round(right) + ' of ' + width);

    return { pass: checks.every(function (check) { return check.ok; }), checks: checks };
  }

  global.runSplashGroveTest = runSplashGroveTest;
})(window);
