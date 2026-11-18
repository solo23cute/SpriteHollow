/* Shared selector-inventory contract for the legwear tier tests.

   The contract consumes every loaded same-origin stylesheet plus generated
   sprite markup. TIER_SELECTORS is the test inventory that the computed/raster
   checks know how to observe. The contract fails when a tier-bearing rule has
   no turn-* target, targets a pseudo-element, mentions a turn-* class outside
   that inventory, or uses a declaration property outside the tier signature. */

(function (global) {
  const TIER_SELECTORS = [
    '.turn-back-rim',
    '.turn-back-rim-chip',
    '.turn-chip-glyph',
    '.turn-back-wear',
    '.turn-back-side',
    '.turn-back-far',
    '.turn-back-sole',
    '.turn-back-shin',
    '.turn-back-hub',
    '.turn-strap',
    '.turn-buckle',
    '.turn-buckle-inset',
    '.turn-fold',
  ];

  const TIER_PROPERTY_READERS = {
    display: 'display',
    'stroke-width': 'strokeWidth',
    opacity: 'opacity',
    transform: 'transform',
  };

  const TIER_CLASSES = ['boot-detail-chip', 'boot-detail-small', 'boot-detail-pet'];

  function tierSelectorContract(css) {
    const inventory = new Set(TIER_SELECTORS.map((selector) => selector.slice(1)));
    const allowedProperties = new Set(Object.keys(TIER_PROPERTY_READERS));
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(css);
    const unknown = [];
    let selectorCount = 0;
    let propertyCount = 0;

    const inspectRules = (rules) => {
      for (const rule of rules) {
        if (rule.selectorText) {
          const selectors = rule.selectorText.split(',');
          for (const selector of selectors) {
            const lastCompound = selector.trim().split(/\s*[>+~]\s*|\s+/).filter(Boolean).pop() || '';
            const targetClasses = Array.from(lastCompound.matchAll(/\.([A-Za-z0-9_-]+)/g), (match) => match[1]);
            const targetTurnClasses = targetClasses.filter((name) => name.startsWith('turn-'));
            const allTurnClasses = Array.from(selector.matchAll(/\.(turn-[A-Za-z0-9_-]+)/g), (match) => match[1]);
            const hasTierClass = selector.includes('boot-detail-');
            const isTierTarget = hasTierClass || targetTurnClasses.some((name) => inventory.has(name));
            selectorCount += 1;
            if (hasTierClass && !targetTurnClasses.length) unknown.push(`${selector} (no .turn-* target)`);
            if (isTierTarget && /::|(?::(?:before|after)\b)/.test(selector)) unknown.push(`${selector} (pseudo-element target)`);
            for (const name of allTurnClasses) {
              if (!inventory.has(name)) unknown.push(`${selector} (.${name} is not in TIER_SELECTORS)`);
            }
          }

          if (selectors.some((selector) => /\.turn-[A-Za-z0-9_-]+/.test(selector))) {
            for (const property of Array.from(rule.style || [])) {
              propertyCount += 1;
              if (!allowedProperties.has(property)) {
                unknown.push(`${rule.selectorText} (property ${property} is not in TIER_PROPERTY_READERS)`);
              }
            }
          }
        } else if (rule.cssRules) {
          inspectRules(rule.cssRules);
        }
      }
    };

    inspectRules(sheet.cssRules);
    return { unknown, selectorCount, propertyCount };
  }

  function tierLoadedStyles(documents) {
    const texts = [];
    const seen = new Set();
    let sheetCount = 0;

    const visitSheet = (sheet) => {
      let rules;
      try {
        rules = sheet.cssRules;
      } catch (err) {
        return;
      }
      if (!rules) return;
      sheetCount += 1;
      for (const rule of Array.from(rules)) {
        if (rule.styleSheet) {
          visitSheet(rule.styleSheet);
        } else if (rule.cssText) {
          const text = rule.cssText;
          if (!seen.has(text)) {
            seen.add(text);
            texts.push(text);
          }
        }
      }
    };

    for (const doc of documents || []) {
      if (!doc || !doc.styleSheets) continue;
      for (const sheet of Array.from(doc.styleSheets)) visitSheet(sheet);
    }
    return { css: texts.join('\n'), sheetCount };
  }

  function tierMarkupContract(markup) {
    const allowedProperties = new Set(Object.keys(TIER_PROPERTY_READERS));
    const knownTierClasses = new Set(TIER_CLASSES);
    const unknown = [];
    let tagCount = 0;
    let inlineStyleCount = 0;

    for (const styleBlock of markup.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
      const embedded = tierSelectorContract(styleBlock[1]);
      unknown.push(...embedded.unknown.map((entry) => `generated <style>: ${entry}`));
    }

    for (const tagMatch of markup.matchAll(/<[^>]+>/g)) {
      const tag = tagMatch[0];
      const classMatch = tag.match(/\bclass\s*=\s*["']([^"']*)["']/i);
      if (!classMatch) continue;
      const classes = classMatch[1].split(/\s+/).filter(Boolean);
      const hasTurnClass = classes.some((name) => name.startsWith('turn-'));
      tagCount += 1;

      for (const name of classes) {
        if (name.startsWith('boot-detail-') && !knownTierClasses.has(name)) {
          unknown.push(`generated markup (.${name} is not a known tier class)`);
        }
      }

      const styleMatch = tag.match(/\bstyle\s*=\s*["']([^"']*)["']/i);
      if (!styleMatch || !hasTurnClass) continue;
      inlineStyleCount += 1;
      for (const declaration of styleMatch[1].split(';')) {
        const property = declaration.split(':')[0].trim();
        if (property && !property.startsWith('--') && !allowedProperties.has(property)) {
          unknown.push(`generated markup (inline property ${property} is not in TIER_PROPERTY_READERS)`);
        }
      }
    }

    return { unknown, tagCount, inlineStyleCount };
  }

  global.TIER_SELECTORS = TIER_SELECTORS;
  global.TIER_PROPERTY_READERS = TIER_PROPERTY_READERS;
  global.TIER_CLASSES = TIER_CLASSES;
  global.tierSelectorContract = tierSelectorContract;
  global.tierLoadedStyles = tierLoadedStyles;
  global.tierMarkupContract = tierMarkupContract;
})(window);
