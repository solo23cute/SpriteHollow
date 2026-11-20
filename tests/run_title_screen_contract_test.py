#!/usr/bin/env python
"""Title screen key-art contract guard.

The splash silently falls back to the vector scene, which means a broken plate
pipeline looks like "no art yet" forever. This pins the documented contract:
the candidate names and probe order, the data-saver skip, the art-aware layout
(crest/nav hidden) and the reduced-motion escape hatch.

    python tests/run_title_screen_contract_test.py
"""

import json
import pathlib
import re
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent / 'tools'))
import title_plate_manifest  # noqa: E402

JS = 'assets/title-screen/title-screen.js'
CSS = 'assets/title-screen/title-screen.css'
HTML = 'index.html'
BRIEF = 'assets/lumi/art/title-screen-key-art.md'
PLATE_MANIFEST = 'assets/title-screen/key-art.manifest.json'
BOOT_BUNDLE = 'tools/boot-bundle.py'
LOADING = 'src/screens/loading.js'
PAINT = 'tests/card-layout.test.js'


def main():
    root = pathlib.Path(__file__).resolve().parent.parent
    js = (root / JS).read_text(encoding='utf-8')
    css = (root / CSS).read_text(encoding='utf-8')
    html = (root / HTML).read_text(encoding='utf-8')
    brief = (root / BRIEF).read_text(encoding='utf-8')
    boot_bundle = (root / BOOT_BUNDLE).read_text(encoding='utf-8')
    plate_manifest = json.loads((root / PLATE_MANIFEST).read_text(encoding='utf-8'))
    checks = []

    def check(name, ok, detail=''):
        checks.append((name, bool(ok), detail))

    check('splash loads the title script', 'assets/title-screen/title-screen.js?v=' in html)
    check('splash loads the title stylesheet', 'assets/title-screen/title-screen.css?v=' in html)

    for season in ('winter', 'spring', 'summer', 'autumn'):
        check(f'{season} is a plate season', f"'{season}'" in js or f'`{season}`' in js,
              'plateSeason')
    check('three plate formats are supported', "PLATE_EXTS = ['webp', 'jpg', 'png']" in js)
    order = ["`key-art-${season}-${orientation}`", "`key-art-${season}`",
             "`key-art-${orientation}`", "'key-art'"]
    positions = [js.find(token) for token in order]
    check('candidate order is most-specific first',
          all(pos >= 0 for pos in positions) and positions == sorted(positions),
          ' > '.join(token.strip('`') for token in order))

    check('a remembered plate is tried before the candidate list',
          'if (remembered && available.has(remembered)) push(remembered);' in js
          and 'rememberPlate(src)' in js)
    check('a stale remembered plate is dropped', "rememberPlate('')" in js)
    check('the splash reads the build plate manifest',
          'PLATE_MANIFEST' in js and 'fetch(PLATE_MANIFEST' in js)
    check('only manifest-listed plates are requested',
          'available.has(src)' in js
          and 'plateCandidates().filter((src) => available.has(src)).forEach(push);' in js)
    check('candidate probes are never created before manifest filtering',
          js.find('const available = new Set(') >= 0
          and js.find('const available = new Set(') < js.find('new Image()'))
    check('an empty manifest settles without image probes',
          'if (!queue.length) {' in js
          and "root.dataset.plate = 'none';" in js
          and 'plateCandidates().forEach(push)' not in js)
    check('the plate manifest lists plate paths',
          isinstance(plate_manifest.get('plates'), list),
          f"{len(plate_manifest.get('plates') or [])} plate(s)")
    check('the plate manifest matches the drop-in files',
          not title_plate_manifest.stale())
    check('the normal boot build refreshes the drop-in manifest',
          'title_plate_manifest.write()' in boot_bundle
          and 'title_plate_manifest.stale()' in boot_bundle)
    check('the brief documents the plate manifest',
          'key-art.manifest.json' in brief)
    check('Save-Data skips the plate', 'connection.saveData' in js, 'plateAllowed')
    check('prefers-reduced-data skips the plate', "prefers-reduced-data: reduce" in js)
    check('2G effective type skips the plate', "2g$" in js, 'plateAllowed')
    check('skipping removes the art layer', "root.dataset.plate = 'skipped'" in js)

    check('painted art hides the drawn crest and icon row',
          re.search(r'\.sh-title\.has-art \.sh-title__crest,\s*\.sh-title\.has-art \.sh-title__nav \{ display: none; \}', css))
    check('the splash has one puffle slot',
          'sh-title__companion' not in js and 'sh-title__companion' not in css
          and js.count("class=\"sh-title__crest\"") == 1)
    check('the mascot is the shared icon puffle',
          'puffle-mascot.png' in js and 'data-title-mascot' in js
          and js.count('spriteSVG(') == 0
          and 'activeSprite' not in js and 'grownSprites' not in js)
    check('the decorative crest is hidden from assistive technology',
          'class="sh-title__crest" aria-hidden="true"' in js)

    check('cover focal point is tall 50%/30%', 'var(--sh-title-art-pos, 50% 30%)' in css)
    check('cover focal point has a wide crop', '--sh-title-art-pos: 50% 44%' in css)
    check('reduced motion stops the splash animations',
          re.search(r'prefers-reduced-motion: reduce[\s\S]{0,400}animation: none !important', css))
    check('reduced motion covers descendant pseudo elements',
          '.sh-title *::after' in css, 'descendant decoration stays quiet')
    check('Calm mode is read from the document element',
          "document.documentElement.classList.contains('reduce-motion')" in js,
          'applyTheme puts the class on <html>')
    check('Calm mode stops the splash animations',
          'html.reduce-motion .sh-title' in css and 'html.reduce-motion .sh-title *::after' in css)
    check('forced-colors keeps the title text painted',
          '@media (forced-colors: active)' in css and '-webkit-text-fill-color: CanvasText' in css)
    check('forced-colors keeps the disabled Play readable',
          '.sh-title__btn[disabled] { opacity: 1; color: GrayText; border-color: GrayText; }' in css)
    check('the loading copy is a live status region',
          'role="status"' in js and 'aria-live="polite"' in js)
    loading = (root / LOADING).read_text(encoding='utf-8')
    check('the splash paints a weekday and phase frame',
          'FRAME_DAYS' in js and 'FRAME_PHASES' in js
          and 'applyDailyFrame(root)' in js and 'dailyFrameMarkup()' in js
          and '--sh-frame-a' in css,
          'the entry frame has one palette for the day and one for the phase')
    check('the loading card carries the same entry frame',
          'const frame = sceneArt' in loading
          and "sceneArt.frameMarkup('loading')" in loading
          and 'data-dayframe=' in loading,
          'the hand-over keeps the day colour and its own motion')
    main_src = (root / 'src/main.js').read_text(encoding='utf-8')
    state_src = (root / 'src/state.js').read_text(encoding='utf-8')
    studio_src = (root / 'src/screens/studio.js').read_text(encoding='utf-8')
    check('frame choices are saved with the theme',
          "frame: { mode: 'daily', a: '#ff9f43'" in state_src
          and 'merged.theme.frame = {' in state_src
          and "Actions.setTheme({ frame: next })" in studio_src,
          'old saves get the daily default')
    check('every frame kind has its own motion choice',
          "const FRAME_KINDS = [['entry', 'Entry'], ['loading', 'Loading'], ['menu', 'Menus']]" in studio_src
          and 'data-frame-motion-kind' in studio_src
          and all(motion in js for motion in ('sweep', 'breathe', 'pulse', 'still')),
          'entry, loading and menu')
    check('the Studio previews the saved frame colours',
          'data-frame-studio' in studio_src and 'data-frame-preview' in studio_src
          and 'data-frame-color' in studio_src and 'paintFrameStudio' in studio_src,
          'live samples for all three frame kinds')
    check('frame colours reach the splash, card and menu',
          'settings: frameSettings' in js and 'motion: frameMotionFor' in js
          and "frameMarkup('loading')" in loading
          and "scene.frameMarkup('menu'" in main_src
          and "scene.motion('menu')" in main_src,
          'one palette, three frame kinds')
    check('the frame motion styles are available to CSS',
          'sh-dayframe-pulse' in css
          and '.sh-dayframe[data-frame-motion="breathe"]' in css
          and '.sh-dayframe[data-frame-motion="still"]' in css,
          'sweep, glow, pulse and still')
    tasks_src = (root / 'src/data.js').read_text(encoding='utf-8')
    task_pairs = {
        tid: (icon, label)
        for tid, icon, label in re.findall(
            r"\{ id: '([a-z]+)', icon: '([^']+)', label: '([^']+)'", tasks_src)
    }
    do_block = js[js.find('const DO_LINES'):js.find('const ACTIVITIES')]
    do_pairs = re.findall(r"\{ icon: '([^']+)', label: '([^']+)' \}", do_block)
    strip = re.findall(r"\['(task|care)', '([a-z]+)'\]", loading)
    care_block = loading[loading.find('const HOLLOW_LOAD_CARE'):loading.find('function hollowLoadActions')]
    care_pairs = dict(
        (key, (icon, label))
        for key, icon, label in re.findall(r"(\w+): \{ icon: '([^']+)', label: '([^']+)' \}", care_block)
    )
    expected_pairs = []
    for kind, ident in strip:
        if kind == 'care':
            if ident in care_pairs:
                expected_pairs.append(care_pairs[ident])
        elif ident in task_pairs:
            expected_pairs.append(task_pairs[ident])
    check('the action line names the game\'s own tasks and care',
          do_pairs == expected_pairs and len(expected_pairs) >= 10,
          f'{len(do_pairs)} line(s), {len(care_pairs)} care action(s)')
    main_src = (root / 'src/main.js').read_text(encoding='utf-8')
    check('the splash takes the live action list at boot',
          'opts.actions' in js and 'hollowLoadActions()' in main_src)
    check('the card paints the title screen\'s scene',
          'titleScreenScene' in loading and 'window.titleScreenScene' in js)
    styles = (root / 'styles.css').read_text(encoding='utf-8')
    check('every menu tab carries the daily frame',
          'app-dayframe' in main_src and 'data-app-frame' in main_src
          and '${menuFrameMarkup()}' in main_src
          and 'syncAppDayFrame(this.tab)' in main_src
          and 'frameEdges: dailyFrameEdges' in js,
          'the shell frame covers Today and every other tab')
    check('the menu frame is fixed between the bars',
          '.app-dayframe {' in css and 'position: fixed' in css
          and 'top: calc(58px + var(--safe-t))' in css
          and 'bottom: calc(84px + var(--safe-b))' in css,
          'long pages scroll under the frame')
    check('opening another menu replays the frame entrance',
          "frame.classList.remove('is-entering')" in main_src
          and "frame.classList.add('is-entering')" in main_src
          and 'frame.dataset.frameStamp === stamp' in main_src
          and '.app-dayframe.is-entering' in css,
          'a routine refresh of the same tab does not restart it')
    check('every control wears the chosen frame colours',
          'paintAppFramePalette(daily, motion)' in main_src
          and "root.style.setProperty('--sh-frame-a', daily.a)" in main_src
          and 'sh-control-frame-sweep' in styles
          and ':where(' in styles
          and '.food-card' in styles
          and '.care-btn' in styles
          and '.stage::after' in styles
          and 'html[data-frame-motion="pulse"]' in styles,
          'buttons, chips, tabs, cards and the Hollow stage share the Frame studio palette')
    # The card builds `boot-custom` and the --boot-* values from the player's
    # Studio backdrop; until now nothing styled them, so the custom look ended
    # at the Play button and the card fell back to the stock vector sky.
    check("the card keeps the splash's custom backdrop",
          'boot-custom' in loading and 'sceneArt.backdrop(state.theme)' in loading
          and '.load-screen.boot-custom' in styles
          and '.load-screen.boot-custom .load-sky' in styles
          and '--boot-image-layer' in styles,
          'the hand-over keeps the chosen background')
    # The painted plate is remembered across boots precisely so later boots need
    # not re-probe it; the card carries the same file so the sky does not change
    # between Play and the Hollow.
    check('the card carries the painted plate the splash showed',
          'plate: rememberedPlate' in js and 'sceneArt.plate()' in loading
          and 'has-plate' in loading and '.load-screen.has-plate' in styles
          and '--load-plate' in styles,
          'one remembered plate, two screens')
    check('both screens take their backdrop from one definition',
          'function backdropFor(theme)' in js and 'backdrop: backdropFor' in js
          and 'titleBackdrop' not in loading and 'titleImage' not in loading,
          'the card used to build the same values itself')
    check('both screens take their wordmark from one definition',
          'function wordmark(raw)' in js and 'wordmark,' in js
          and 'sceneArt.wordmark(themeTitle)' in loading
          and '.trim().split(/\\s+/)' not in loading,
          'gold last word, one implementation')
    check("the card shows the sprite's own expression",
          'expressionFor(s)' in loading,
          'a sick sprite does not smile through its fever line')
    # The plate and the icon sheet already honour the metered-boot verdict; the
    # mascot was still a 384px PNG fetched at high priority.
    check('Save-Data skips the mascot image too',
          'const dataSaver = !plateAllowed(' in js
          and 'dataSaver ? CREST : mascotMarkup()' in js,
          'the drawn crest is the fallback')
    # The splash resolves the Studio theme into --shv-crystal/--shv-glow, but
    # only the chrome read them: the tree and its grove stayed Void Crystal.
    check("the splash scene wears the player's accent",
          all(rule in css for rule in (
              '.sh-title__sky .sh-tree-branches { stroke: var(--shv-crystal, #7c5cff); }',
              '.sh-title__sky .sh-tree-flow { stroke: var(--shv-glow, #5ce1e6); }',
              '.sh-title__sky .sh-tree-leaves { fill: var(--shv-glow, #5ce1e6); }',
              '.sh-title__sky .sh-tree-crystals { fill: var(--shv-crystal, #7c5cff); }',
              '.sh-title__sky .sh-grove-trunks { stroke: var(--shv-crystal, #7c5cff); }',
              '.sh-title__sky .sh-grove-crowns { fill: var(--shv-glow, #5ce1e6); }')),
          'six scene groups follow the theme')
    check('the card bounces the sprite in and out',
          'load-bounce-in' in styles and 'load-hop' in styles)
    # Calm is the in-app setting and arrives as .reduce-motion on <html>, not as
    # the OS media query. The card's sway/flow/leaves/crowns are declared in
    # title-screen.css, so the class rule needs the same !important stop or the
    # setting only shortens those animations instead of quieting them.
    check('Calm stops the card\'s tree animations on the class path',
          '.reduce-motion .load-tree svg' in styles
          and '.reduce-motion .load-tree svg *' in styles)
    check('the card draws stars, clouds and the world tree',
          '.load-stars' in styles and '.load-cloud' in styles and '.load-tree' in styles)
    # The scene is a grove now: eight small trees either side of the world tree,
    # generated from one list so every tree is built the same way.
    grove_trees = re.findall(r'\{ x: \d+, h: \d+, r: \d+ \}', js)
    check('the scene carries a grove of small trees',
          'GROVE_TREES' in js and 'sh-grove-tree' in js and len(grove_trees) >= 8,
          f'{len(grove_trees)} tree(s)')
    check('the card paints the splash\'s grove',
          'sceneArt.grove' in loading and '.load-tree .sh-grove' in styles)
    check('the title sky layers its stars and drifts clouds',
          '.sh-title__stars--far' in css and '.sh-title__stars--near' in css
          and 'sh-title__clouds' in js and css.count('.sh-cloud') >= 6)
    check('the card thickens its stars and clouds',
          '.load-stars.far' in styles and 'load-stars far' in loading
          and all(f'.load-cloud.c{i}' in styles for i in (7, 8))
          and all(f'load-cloud c{i}' in loading for i in range(1, 9)))
    # The far dust sits between the two scrim bands. Move a scrim stop without
    # moving the dots and the layer is paying for gradients behind tint again,
    # so pin the relationship rather than the individual percentages.
    scrim_rule = re.search(r'(?m)^\.load-scrim\s*\{([^}]*)\}', styles)
    scrim_pct = [float(v) for v in re.findall(
        r'([\d.]+)%', scrim_rule.group(1))] if scrim_rule else []
    far_start = styles.find('.load-stars.far {')
    far_block = styles[far_start:styles.find('}', far_start)] if far_start >= 0 else ''
    far_y = [float(y) for y in re.findall(r'1px 1px at [\d.]+% ([\d.]+)%', far_block)]
    check('the far dust stays out of the scrim bands',
          len(scrim_pct) == 2 and far_y
          and all(scrim_pct[0] < y < 100 - scrim_pct[1] for y in far_y),
          f'{len(far_y)} dots, scrim stops {scrim_pct}')
    # The band dims the scene; if the svg dims itself too the two opacities
    # multiply and the tree renders at a quarter of its intended weight, which
    # reads as a missing tree rather than a dim one.
    no_comments = re.sub(r'/\*[\s\S]*?\*/', '', styles)
    tree_svg_rules = re.findall(
        r'(?m)^[ \t]*([^\n{}]*\.load-tree\s+svg[^{}]*?)\{([^{}]*)\}', no_comments)
    band_rule = re.search(r'(?m)^\.load-tree\s*\{([^{}]*)\}', no_comments)
    band_opacity = re.findall(r'(?<![-\w])opacity:\s*([^\s;]+)', band_rule.group(1) if band_rule else '')
    check('the tree band is what dims the scene',
          len(band_opacity) == 1 and band_opacity[0].replace('.', '', 1).isdigit()
          and 0.4 <= float(band_opacity[0]) <= 0.9,
          'band opacity ' + (', '.join(band_opacity) or 'missing'))
    svg_with_opacity = [sel.strip() for sel, body in tree_svg_rules
                        if re.search(r'(?<![-\w])opacity\s*:', body)]
    check('the tree svg does not carry its own opacity',
          bool(tree_svg_rules) and not svg_with_opacity,
          f'{len(tree_svg_rules)} .load-tree svg rule(s), {len(svg_with_opacity)} with opacity'
          + (': ' + ', '.join(svg_with_opacity) if svg_with_opacity else ''))
    forced_block = styles[styles.find('@media (forced-colors: active)'):]
    # One list, painted twice: the card reads the splash's ACTIVITIES off the
    # scene object, so the two rows cannot drift and nothing has to hold them
    # equal by hand. No copy of the labels may be left in the card.
    check("the card paints its activity row from the splash's list",
          'sceneArt.activities' in loading
          and 'aria-hidden="true">${activityPills}</div>' in loading
          and '🏡 Care' not in loading)
    check('high contrast keeps the card heading readable',
          bool(re.search(r'@media \(forced-colors: active\)[\s\S]{0,220}\.load-title', styles))
          and '-webkit-text-fill-color: CanvasText' in forced_block)
    check('the action line sits with the loading copy, not the icon row',
          '.sh-title__do { order: 8; }' in css)
    # The labels themselves are not pinned: the card reads whatever list the
    # splash exports, so a copy test here would only restate the strings, not
    # prove the two screens agree.
    check('the scene object exports that same list',
          'activities: ACTIVITIES' in js and 'const ACTIVITIES = [' in js)
    check('the activity row is decoration, not an announcement',
          'class="sh-title__acts act-pills" aria-hidden="true"' in js)
    check('the activity row sits above Play',
          bool(re.search(r'\.sh-title__acts \{[^}]*order: 5;[^}]*\}', css))
          and 'margin-top: auto;' in css[css.find('.sh-title__acts'):css.find('.sh-title__acts') + 400]
          and '.sh-title__btn { order: 6; }' in css)
    # One definition of the row, shared: the two screens drifted apart once
    # (10px pills on the card, 9.5px on the splash at the same width), so the
    # splash and the card are pinned to the same rule and neither may size the
    # pills on its own.
    check('both screens draw the activity row from one rule',
          '.act-pills > span' in styles
          and 'class="load-nav act-pills"' in loading
          and 'class="sh-title__acts act-pills"' in js)
    check('neither screen sizes the activity pills itself',
          '.load-nav span' not in styles and '.sh-title__acts span' not in css,
          ', '.join(sel for sel in ('.load-nav span', '.sh-title__acts span')
                   if sel in styles or sel in css) or 'one definition')
    check('high contrast keeps the activity row painted',
          bool(re.search(r'@media \(forced-colors: active\)[\s\S]{0,200}\.act-pills > span \{ background: Canvas;'
                         , styles[styles.find('.act-pills'):])))
    check('the activities tighten on narrow phones',
          bool(re.search(r'max-width: 420px[\s\S]{0,160}\.act-pills > span', styles))
          and bool(re.search(r'max-width: 360px[\s\S]{0,400}\.act-pills > span \{ padding: 4px 7px', styles)))
    check('the action line is decoration, not an announcement',
          'class="sh-title__do" aria-hidden="true"' in js)
    check('readiness clears the action line',
          "if (doEl) doEl.textContent = '';" in js)
    check('the action line steps aside on short screens',
          bool(re.search(r'max-height: 560px[\s\S]{0,260}\.sh-title__do \{ display: none; \}', css)))
    loading = (root / LOADING).read_text(encoding='utf-8')
    branch_d = "'M200 400V214'"
    check('the branch geometry is declared once',
          'const TREE_BRANCHES = [' in js and js.count(branch_d) == 1
          and js.count('branchPaths()') == 2,
          f'{js.count(branch_d)} declaration(s), {js.count("branchPaths()")} render(s)')
    check('the tree keeps the sway and the travelling light',
          'sh-tree-sway 17s' in css and 'sh-tree-flow 5.4s' in css)
    # The loading card paints this same grove string, so the crown catch has to
    # hang off the shared markup; scoped to the splash it left the card frozen.
    check('the grove crowns animate on both screens',
          '.sh-grove-crowns { animation: sh-grove-catch' in css
          and '.sh-title__grove .sh-grove-crowns' not in css)
    # One copy of the eight reaches ~600px at the cap, so a desktop painted a
    # copse under the hero with bare foot either side. The string now carries a
    # three-copy treeline for wide windows, drawn by the same tree builder.
    # One list of breakpoints for every mount. The splash and the card each had
    # their own copy, and the Hollow's stage added a third: a retune would have
    # had to find all three.
    mounts = ':is(.sh-title__grove, .load-tree, .stage-grove)'
    check('the treeline stages by width from one rule',
          all(f'sh-grove--{name}' in js for name in ('near', 'mid', 'wide'))
          and all(f'{mounts} .sh-grove--{name}' in css for name in ('near', 'mid', 'wide'))
          and '@media (min-width: 640px)' in css and '@media (min-width: 1240px)' in css
          and '.load-tree .sh-grove--near' not in styles
          and '.stage-grove .sh-grove--near' not in styles,
          'splash, card and stage share the breakpoints')
    # The cap is one value both screens read: as two literals they drifted apart
    # (190px against 228px) and drew the same trees at different sizes.
    check('both screens cap the treeline the same way',
          '--sh-grove-cap' in css and 'var(--sh-grove-cap' in css
          and 'max-height: min(var(--sh-grove-cap, 228px), 58%)' in styles)
    # The card reads the cap out of title-screen.css; without a literal fallback a
    # missing or renamed variable would let `meet` fill the whole band at 3.3x.
    check('the cap survives a missing stylesheet',
          'var(--sh-grove-cap, 228px)' in css
          and 'var(--sh-grove-cap, 228px)' in styles)
    check('the crown pulse is one animation per tree',
          '.sh-grove-crowns path { animation' not in css)
    # The crest perks up when the title is ready; the treeline under it should
    # acknowledge the same hand-over rather than sitting unchanged through it.
    check('the treeline takes the readiness beat',
          '.sh-title.is-ready .sh-title__grove' in css and 'sh-title-ready-grove' in css)
    # The scene's own class is `sh-tree-crystals`; the guard is about an
    # animation, so it names the declaration rather than the class substring.
    check('no layer-wide pulse fights the tree',
          'sh-title-breathe' not in css
          and not re.search(r'animation[^;}]*sh-tree-crystal', css),
          'no opacity loop on the whole scene')
    # The card's tree parks its canopy just above the band's foot by lifting the
    # square a third of the way up. Size and lift were two independent numbers
    # (142% wide, 47vw up) and only agreed while the band was tall: on a 390x471
    # window the canopy landed 78px above its 124px band and was sliced flat.
    check('the card\'s tree is bounded by its band',
          '--tree-h: min(142vw, 240%)' in styles
          and 'height: var(--tree-h)' in styles,
          '142vw where the band can hold it')
    check('the tree\'s lift is read from its own height',
          'bottom: calc(100% - var(--load-band-solid) - var(--tree-h) * 0.33 + 8px)' in styles,
          'the gap follows the band\'s fade, the square follows --tree-h')
    check('a tall band sizes the tree from the band',
          'width: auto; height: 150%; bottom: calc(var(--load-band-solid) - 100%)' in styles)
    # The band's fade is one number now. Before, the mask stop and the 14% gap
    # that parks the canopy above it were separate literals; the layout guard
    # reads the stop off the live mask, so a retune of one without the other
    # would either fail the guard or quietly invalidate what it measured.
    check('the band names its fade in one place',
          '--load-band-solid: 86%' in styles
          and styles.count('linear-gradient(180deg, #000 var(--load-band-solid), transparent 100%)') == 2,
          'both mask declarations read it')
    # The paint floor is 80% of the pair the guard was written against, and that
    # pair is deliberately typed: the guard may not read a budget off the card it
    # is measuring. The floor itself is not typed. As a literal it stays behind
    # after a retune of the band or the canopy, and 0.30 sitting next to 0.375
    # still looks plausible while it has stopped tracking either number. So the
    # derivation is pinned rather than the value: one assignment each, chained
    # BAND * CANOPY -> SHIPPED, SHIPPED * 0.8 -> FLOOR.
    paint = (root / PAINT).read_text(encoding='utf-8')

    def assignments(source, name):
        found = re.findall(r'(?m)^[ \t]*(?:var[ \t]+)?' + name + r'[ \t]*=([^;]+);', source)
        return [re.sub(r'\s+', ' ', value).strip() for value in found]

    floor_rhs = assignments(paint, 'FLOOR')
    shipped_rhs = assignments(paint, 'SHIPPED')
    band_rhs = assignments(paint, 'BAND')
    canopy_rhs = assignments(paint, 'CANOPY')
    check('the paint floor is derived from the band and canopy',
          floor_rhs == ['SHIPPED * 0.8'] and shipped_rhs == ['BAND * CANOPY']
          and band_rhs == ['0.5'] and canopy_rhs == ['0.75'],
          'FLOOR = ' + (' / '.join(floor_rhs) or 'missing')
          + ', SHIPPED = ' + (' / '.join(shipped_rhs) or 'missing')
          + ', BAND = ' + (' / '.join(band_rhs) or 'missing')
          + ', CANOPY = ' + (' / '.join(canopy_rhs) or 'missing'))

    # Calm is an in-app setting, not a reason to skip the hand-over: the card
    # is CSS-quieted, not withheld, so it must not opt out of itself.
    check('the card still appears under Calm',
          "document.body.classList.contains('reduce-motion')" not in loading
          and 'body.reduce-motion *' in styles)
    check('the card only shows an action it can hold',
          'Math.floor(duration / ACTION_BEAT_MS)' in loading
          and 'Math.min(actionBeats - 1' in loading)
    # A tap ends the card early, so a keyboard player must be able to skip it
    # too; otherwise the only exit is a timer they cannot reach.
    # The teardown has to be the overlay's own onClose, or the close the card
    # returns removes the markup but leaves Escape bound to the window forever.
    check('every close of the card runs the same teardown',
          "window.addEventListener('keydown', onKey)" in loading
          and "event.key !== 'Escape'" in loading
          and "window.removeEventListener('keydown', onKey)" in loading
          and 'function cleanup()' in loading
          and 'onClose: () => cleanup(),' in loading,
          'the timer, a tap, Escape, the returned close and closeAllOverlays() share it')
    # The step timer fires every 40ms; repainting the same line each time is a
    # layout pass for nothing.
    check('the loading line is only written when it changes',
          'if (lineEl.textContent !== nextLine) lineEl.textContent = nextLine;' in loading,
          'the step timer runs every 40ms')
    check('the title screen has no loading bar',
          'sh-title__bar' not in js and 'sh-title__bar' not in css
          and 'sh-title__fill' not in css
          and 'role="progressbar"' not in js and 'aria-valuenow' not in js)
    check('readiness adds a one-shot perk-up class',
          "root.classList.add('is-ready')" in js and 'sh-title-ready-hop' in css
          and '.sh-title.is-ready .sh-title__crest :is(img, svg)' in css)
    check('the readiness beat loops nothing',
          'sh-title-ready-hop' in css
          and 'sh-title-ready-hop infinite' not in css
          and 'sh-title-ready-glow infinite' not in css)
    check('the readiness beat only runs once',
          'if (finished || released) return;' in js and 'let released = false;' in js)
    check('the native splash is released as the title paints',
          'HollowSplash.ready()' in js)
    check('the readiness perk-up gets a beat before the fade',
          'const READY_BEAT_MS = 280;' in js
          and 'beat = setTimeout(finish, READY_BEAT_MS);' in js
          and 'clearTimeout(beat);' in js)
    check('Escape is consumed by the splash',
          "event.preventDefault();" in js and "event.key !== 'Escape'" in js)
    check('the brief documents the variant names', 'key-art-<season>-<orientation>' in brief)
    check('the brief documents the safe bands', '22–70%' in brief)

    failed = [name for name, ok, _ in checks if not ok]
    for name, ok, detail in checks:
        print(('PASS ' if ok else 'FAIL ') + name + (f' — {detail}' if detail else ''))
    print('OVERALL: ' + ('PASS' if not failed else 'FAIL'))
    return 0 if not failed else 1


if __name__ == '__main__':
    sys.exit(main())
