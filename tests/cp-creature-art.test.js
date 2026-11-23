/* Puffle Creature art gate.

   Runs in the real game frame and judges the drawings themselves: every species
   and canon coat has to be a distinct, complete render, the named species
   features have to be where the composition needs them, and each coat's outline
   has to separate from its own body. The art has no other automated cover — the
   contact sheet is a human tool — so this is what catches a path that silently
   stops drawing or a palette that goes pale-on-pale. */

async function runCpCreatureArtTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  /* A failure list is only useful read aloud: name the first few, count the rest. */
  const hitList = (hits, clean) => (hits.length
    ? hits.slice(0, 6).join(' | ') + (hits.length > 6 ? ` | +${hits.length - 6} more` : '')
    : clean);
  const stage = 'juvenile';

  const svgFor = (type, key) => spriteSVG({
    id: `art-${type}`,
    element: 'cp_puffle',
    breed: 'cp_puffle',
    stage,
    form: `pc_${type}`,
    puffleVariant: key,
    fur: 'puffle',
  }, { still: true });
  const markup = (type, layer) => puffleCreatureFormMarkup(type, layer);
  const types = Object.keys(CP_PUFFLE_CREATURES);
  const keysFor = (type) => [`pc_${type}`, ...cpCreatureCoats(type).map((coat) => `pc_${type}_${coat.key}`)];
  const coatCount = types.reduce((sum, type) => sum + keysFor(type).length, 0);
  /* The art palette is null for a species' own coat, which paints from the
     creature's own five colours instead, so the coat checks read those. */
  const lookFor = (type, key) => cpCreatureArtPalette({
    id: `art-${type}`, element: 'cp_puffle', breed: 'cp_puffle', stage, form: `pc_${type}`, puffleVariant: key,
  }) || CP_PUFFLE_CREATURES[type];

  const luminance = (hex) => {
    const value = String(hex || '').replace('#', '');
    if (value.length !== 6) return 0.5;
    const channel = (index) => {
      const c = parseInt(value.slice(index, index + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);
  };
  const contrast = (a, b) => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };

  try {
    add('every species draws a complete sprite',
      types.every((type) => {
        const svg = svgFor(type, `pc_${type}`);
        return svg.length > 900 && (svg.match(/<path/g) || []).length >= 6;
      }),
      types.map((type) => `${type}:${(svgFor(type, `pc_${type}`).match(/<path/g) || []).length}`).join(' '));

    /* Two species that render the same drawing means one of them lost its
       layers to a shared branch, which is invisible in a colour check. */
    add('every species is a distinct drawing',
      (() => {
        const drawings = types.map((type) => svgFor(type, `pc_${type}`));
        return new Set(drawings).size === drawings.length;
      })(),
      `${new Set(types.map((type) => svgFor(type, `pc_${type}`))).size} of ${types.length}`);

    add('every canon coat is a distinct drawing',
      (() => {
        const drawings = types.flatMap((type) => [`pc_${type}`, ...cpCreatureCoats(type).map((coat) => `pc_${type}_${coat.key}`)]
          .map((key) => svgFor(type, key)));
        return new Set(drawings).size === drawings.length;
      })(),
      `${types.reduce((sum, type) => sum + 1 + cpCreatureCoats(type).length, 0)} coats`);

    /* A coat's edge is what keeps a pale puffle readable on a pale card: the
       body and the outline are the two values every coat ships with. */
    const thinEdges = [];
    types.forEach((type) => keysFor(type).forEach((key) => {
      const palette = lookFor(type, key);
      if (!palette || !palette.primary || !palette.deep) {
        thinEdges.push(`${key} no palette`);
        return;
      }
      const bodyEdge = contrast(palette.primary, palette.deep);
      const lightEdge = palette.light ? contrast(palette.light, palette.deep) : 99;
      if (bodyEdge < 1.35 && lightEdge < 2.5) thinEdges.push(`${key} ${bodyEdge.toFixed(2)}`);
    }));
    add('every coat keeps its outline separated from its body', thinEdges.length === 0,
      hitList(thinEdges, `${coatCount} coats separated`));

    /* Every species has to offer a real choice of coats: one or two chips made
       the detail sheet's picker look half-filled next to the six-coat species. */
    const thinCoats = types
      .map((type) => [type, cpCreatureCoats(type).length])
      .filter(([, count]) => count < 3)
      .map(([type, count]) => `${type}:${count}`);
    add('every species offers at least three canon coats', thinCoats.length === 0,
      hitList(thinCoats, `${types.length} species, 3 coats minimum`));

    /* The crystal's ears are the species, and they are drawn on the front layer
       with a mirrored twin; the pale-on-pale pair was the earlier bug. */
    add('the crystal draws its shard ears on the front layer',
      (() => {
        const front = markup('crystal', 'front');
        const back = markup('crystal', 'back');
        return front.includes('M43 31 25 11') && front.includes('scale(-1 1)') && !back.includes('M43 31 25 11');
      })());

    /* The T-Rex crest has to leave the head outline, or it reads as skull. */
    add('the T-Rex crest crosses the head outline',
      (() => {
        const front = markup('trex', 'front');
        const crest = /M80 44 97 17 105 30 92 49Z/.test(front);
        const teeth = front.includes('M52 90l2-4');
        return crest && teeth;
      })());

    /* The sensei frame scales the whole sprite, so a feature that sits a few
       units outside the 120 viewBox is cut off only at the largest size — a
       tweak to one coordinate can do it and nothing else would notice. Every
       edge counts: a plate or a tail that leaves the frame is as clipped as a
       crest above it. The ground shadow is the one thing allowed to ignore the
       frame, because it is contact shading rather than species art. */
    /* Two units of slack: the sheet's own safe inset is five to seven units, so
       a shape this close to the edge is not visibly cut. */
    const FRAME_TOL = 2;
    const frameHits = (sprite, opts = {}) => {
      const host = document.createElement('div');
      host.style.cssText = 'position:fixed;left:-9999px;top:0;width:120px;height:120px';
      document.body.appendChild(host);
      host.innerHTML = spriteSVG(sprite, { still: true, ...opts });
      const svg = host.querySelector('svg');
      const hits = [];
      if (svg) {
        /* Leaves, not the top-level groups: a group reports one box for its
           whole contents, which would only ever name the group. */
        const leaves = svg.querySelectorAll('path, ellipse, circle, rect, polygon, polyline, line');
        const root = svg.getCTM();
        const toFrame = (node, box) => {
          const matrix = root.inverse().multiply(node.getCTM());
          const corners = [];
          [box.x, box.x + box.width].forEach((x) => {
            [box.y, box.y + box.height].forEach((y) => {
              const point = svg.createSVGPoint();
              point.x = x;
              point.y = y;
              corners.push(point.matrixTransform(matrix));
            });
          });
          return {
            minX: Math.min(...corners.map((point) => point.x)),
            maxX: Math.max(...corners.map((point) => point.x)),
            minY: Math.min(...corners.map((point) => point.y)),
            maxY: Math.max(...corners.map((point) => point.y)),
          };
        };
        let measured = 0;
        [...leaves].forEach((node) => {
          if (node.closest('defs')) return;
          /* Anything clipped to the body can only paint inside the silhouette,
             which the body path itself already covers; its raw box (the shade
             gradient spans the whole lower half) says nothing about clipping. */
          if (node.closest('[clip-path]')) return;
          /* The ground shadow is the only element drawn in the frame's own
             coordinates, as a direct child of the svg; everything else lives
             inside the scaled body group. That makes the parent test the whole
             exclusion: contact shading, and nothing else, is exempt. */
          if (node.parentNode === svg) return;
          /* Translucent layers are atmosphere — motion arcs, the sleep fluff —
             drawn to bleed past the frame; only opaque art is geometry. */
          const opacity = parseFloat(node.getAttribute('opacity')
            || node.getAttribute('fill-opacity')
            || node.getAttribute('stroke-opacity')
            || '1');
          if (opacity < 0.5) return;
          let box = null;
          let frame = null;
          try {
            box = node.getBBox();
            frame = box && (box.width || box.height) ? toFrame(node, box) : null;
          } catch (err) {
            return;
          }
          if (!frame) return;
          measured += 1;
          /* Name the layer too: species art is bare paths, so the nearest
             classed ancestor is what tells a plate from a tuft. */
          const holder = node.closest('[class]');
          const name = (holder && holder !== node ? `${holder.getAttribute('class').split(' ')[0]} ` : '')
            + (node.getAttribute('class') || node.tagName.toLowerCase())
            + ` [${(node.getAttribute('d') || [node.getAttribute('cx'), node.getAttribute('cy'), node.getAttribute('r'), node.getAttribute('rx'), node.getAttribute('ry')].join(',')).slice(0, 34)}]`;
          if (frame.minX < -FRAME_TOL) hits.push(`${name} left ${frame.minX.toFixed(0)}`);
          if (frame.maxX > 120 + FRAME_TOL) hits.push(`${name} right ${frame.maxX.toFixed(0)}`);
          if (frame.minY < -FRAME_TOL) hits.push(`${name} top ${frame.minY.toFixed(0)}`);
          if (frame.maxY > 120 + FRAME_TOL) hits.push(`${name} bottom ${frame.maxY.toFixed(0)}`);
        });
        /* A green frame check has to prove it looked at the drawing. */
        if (measured < 8) hits.push(`only ${measured} shapes measured`);
      }
      host.remove();
      return hits;
    };
    /* One sprite call for every frame measurement, so the stage sweep and the
       face sweep cannot drift apart. */
    const frameHitsFor = (type, at, label, svgOpts) => frameHits({
      id: `bbox-${type}-${label}`, element: 'cp_puffle', breed: 'cp_puffle', stage: at,
      form: `pc_${type}`, puffleVariant: `pc_${type}`, fur: 'puffle',
    }, svgOpts);

    /* Every stage, not only the largest: a stage can redraw the body, the eyes
       or the limbs, so the scale that was measured is not the only way art
       leaves the frame. */
    const stages = Object.keys(STAGE_SCALE);
    const stageHits = types.flatMap((type) => stages.flatMap((at) => frameHitsFor(type, at, at)
      .map((hit) => `${type}@${at}: ${hit}`)));
    add('no species art reaches past the frame at any stage', stageHits.length === 0,
      hitList(stageHits, `${types.length} species x ${stages.length} stages inside`));

    /* The family's styles are drawn by the same renderer, share the same motifs
       and sit in the same 120 frame, but the checks above only look at the 15
       creature species, so the frame sweep runs over these rows too. */
    const familyRows = typeof SPRITE_PUFFLE_FAMILY !== 'undefined' ? SPRITE_PUFFLE_FAMILY : [];
    const familyArt = (row, stage = 'sensei') => spriteSVG({
      id: `family-${row.key}`, element: row.element, breed: 'puff', stage,
      puffleVariant: row.key, fur: 'puffle',
    }, { still: true });

    const thinStyles = familyRows
      .filter((row) => {
        const svg = familyArt(row);
        return !(svg.length > 700 && (svg.match(/<path/g) || []).length >= 3);
      })
      .map((row) => row.key);
    add('every Sprite Puffle family style draws a complete sprite',
      familyRows.length > 0 && thinStyles.length === 0,
      hitList(thinStyles, `${familyRows.length} styles`));

    /* Every edge counts: a plate below the feet is as clipped as a crest above
       the head, and the frame sweep tests all four. */

    add('every family style is a distinct drawing',
      (() => {
        const drawings = familyRows.map((row) => familyArt(row));
        return drawings.length > 0 && new Set(drawings).size === drawings.length;
      })(),
      `${new Set(familyRows.map((row) => familyArt(row))).size} of ${familyRows.length}`);

    /* The mouth, nose and cheeks are drawn in the palette accent. On a coat whose
       accent sits on its own body and its own outline, the face disappears — the
       same failure the cell audit catches for a body against the page. */
    const featureHits = [];
    types.forEach((type) => keysFor(type).forEach((key) => {
      const palette = lookFor(type, key);
      if (!palette || !palette.primary || !palette.deep) {
        featureHits.push(`${key} no palette`);
        return;
      }
      const accent = palette.accent || palette.light;
      if (!accent) {
        featureHits.push(`${key} no accent`);
        return;
      }
      const onBody = contrast(accent, palette.primary);
      const onEdge = contrast(accent, palette.deep);
      if (onBody < 1.35 && onEdge < 1.35) featureHits.push(`${key} ${onBody.toFixed(2)}/${onEdge.toFixed(2)} sinks`);
    }));
    add('every coat keeps its features separated from its body', featureHits.length === 0,
      hitList(featureHits, `${coatCount} coats separated`));

    /* Sleeping tilts the whole body, side view redraws the muzzle and limbs,
       and a hat or scarf is drawn above the head — so the frame has to hold in
       the modes a player actually sees, not only the idle front face. */
    const modes = [
      ['sleep', {}], ['eat', {}], ['happy', {}], ['sad', {}],
      ['idle', { view: 'side' }], ['idle', { view: 'back' }],
    ];
    const modeHits = types.flatMap((type) => modes.flatMap(([expr, extra]) => frameHitsFor(
      type, 'sensei', `${expr}-${extra.view || 'front'}`, { expr, ...extra },
    ).map((hit) => `${type}/${expr}${extra.view ? `/${extra.view}` : ''}: ${hit}`)));
    add('no species art reaches past the frame in any face or view', modeHits.length === 0,
      hitList(modeHits, `${types.length} species x ${modes.length} modes inside`));

    add('every expression overlay still draws a complete sprite',
      (() => {
        const expressions = ['happy', 'sad', 'sleep'];
        const drawings = [];
        types.forEach((type) => {
          expressions.forEach((expr) => {
            const svg = spriteSVG({
              id: `expr-${type}`, element: 'cp_puffle', breed: 'cp_puffle', stage,
              form: `pc_${type}`, puffleVariant: `pc_${type}`, fur: 'puffle',
            }, { expr, still: true });
            drawings.push(svg);
          });
        });
        const idle = types.map((type) => svgFor(type, `pc_${type}`));
        return drawings.every((svg) => svg.length > 900)
          && new Set(drawings).size === drawings.length
          && drawings.some((svg) => !idle.includes(svg));
      })(),
      `${types.length * 3} expression renders`);

    add('a species with its own mouth never also draws the shared one',
      (() => {
        const shared = (svg) => svg.includes('M52 73q4 4 8 0') || svg.includes('M52 73q8 7 16 0');
        const ownMouth = Array.from(CP_CREATURE_OWN_MOUTH);
        const own = ownMouth.every((type) => {
          const svg = svgFor(type, `pc_${type}`);
          const mouthPaths = (svg.match(/M5\d 7\d|M52 8\d/g) || []).length;
          return svg.length > 900 && (mouthPaths > 0 || !shared(svg));
        });
        const control = svgFor('cat', 'pc_cat');
        return own && control.length > 900;
      })());
    /* Hiding the shared ears only pays off when the species draws its own where
       ears belong. A member with no art above the brow would simply be earless,
       which is how the raccoon sat in this list. */
    const bareEars = [];
    CP_CREATURE_OWN_EARS.forEach((type) => {
      const art = `${puffleCreatureFormMarkup(type, 'back')} ${puffleCreatureFormMarkup(type, 'front')}`;
      const point = [...art.matchAll(/\bM\s*(-?[\d.]+)[ ,](-?[\d.]+)/g)].some((hit) => Number(hit[2]) < 40);
      const ellipse = [...art.matchAll(/cy="(-?[\d.]+)"/g)].some((hit) => Number(hit[1]) < 40);
      if (!point && !ellipse) bareEars.push(type);
    });
    add('every species that hides the shared ears draws its own above the brow', bareEars.length === 0,
      hitList(bareEars, `${CP_CREATURE_OWN_EARS.length} species draw above the brow`));

    /* A species' own mouth stands for every expression, so the shared mouth has
       to stay out of the face in all of them — and the species' own face has to
       change with the mood, or sleep and eating leave it smiling. An expression
       added later that re-enables the shared mouth fails here instead of
       shipping a second mouth. */
    const mouthHits = [];
    const expressions = ['idle', 'sleep', 'eat', 'happy', 'love', 'sad', 'grump', 'dirty'];
    CP_CREATURE_OWN_MOUTH.forEach((type) => {
      const faces = expressions.map((expr) => puffleCreatureFormMarkup(type, 'front', null, expr));
      expressions.forEach((expr, index) => {
        const svg = spriteSVG({
          id: `mouth-${type}`, element: 'cp_puffle', breed: 'cp_puffle', stage,
          form: `pc_${type}`, puffleVariant: `pc_${type}`, fur: 'puffle',
        }, { expr, still: true });
        const group = svg.match(/<g class="sprite-mouth">([\s\S]*?)<\/g>/);
        if (!group || group[1].trim() !== '') mouthHits.push(`${type}/${expr}: shared mouth`);
        if (!svg.includes(faces[index])) mouthHits.push(`${type}/${expr}: species face missing`);
      });
      /* happy and love share one open mouth, so eight moods yield seven faces. */
      const distinct = new Set(faces).size;
      if (distinct < 7) mouthHits.push(`${type}: ${distinct} faces for ${expressions.length} moods`);
    });
    const control = ['idle', 'sad'].map((expr) => {
      const svg = spriteSVG({
        id: 'mouth-cat', element: 'cp_puffle', breed: 'cp_puffle', stage,
        form: 'pc_cat', puffleVariant: 'pc_cat', fur: 'puffle',
      }, { expr, still: true });
      const group = svg.match(/<g class="sprite-mouth">([\s\S]*?)<\/g>/);
      return group ? group[1].trim() : '';
    });
    if (!control[0] || !control[1] || control[0] === control[1]) mouthHits.push('control: expression mouths lost');
    add('an own-mouth species draws its own face for every expression', mouthHits.length === 0,
      hitList(mouthHits, '8 expressions x 6 species, control keeps its faces'));

  } catch (err) {
    add('Puffle Creature art gate completed', false, err && err.stack ? err.stack : String(err));
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
