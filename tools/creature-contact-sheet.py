#!/usr/bin/env python3
"""Render Puffle Creature art as contact sheets for silhouette, coat and face checks.

Every sheet is drawn by the game's own spriteSVG inside a real index.html frame,
so a sheet cannot drift from the art. Four modes:

  sizes (default)   one row per species, one column per display size, so a sprite
                    is judged at the size the game draws it (collection card,
                    biome card, family sheet).
  coats (--coats)   one row per species, one column per canon coat, so a coat is
                    judged against the shape it repaints.
  expressions       one row per species, one column per mood, so a change to one
                    mood is judged against the others.
  family (--family) one row per Sprite Puffle family style (sp_*).

  python tools/creature-contact-sheet.py
  python tools/creature-contact-sheet.py --coats --out creature-coat-sheet.png
  python tools/creature-contact-sheet.py --expressions --moods idle,sleep
  python tools/creature-contact-sheet.py --coats --backdrop stone,card,grey --audit

The backdrop is the page a sprite is judged against, and a pale coat only reads on
some of them: White Ghost Puffle is 1.01:1 on cream and reads as an empty cell
there. Name one backdrop, or a comma-separated list to get one sheet per backdrop
(suffixed with its name). --audit names the cells whose body sits under 1.25:1
against the page it was drawn on, outline or no outline.

--keep-baseline stores the render in .artifacts/creature-sheet-baselines/, named
for its mode, stage and backdrop plus a digest of the settings that move a pixel
(sizes, cell, --only, expression, moods, frame). --against-baseline compares with
that stored sheet, so a render can be diffed days later without keeping the old
PNG beside the new one. Both drop the footer clock, which is the one part of a
sheet that changes on its own, so unchanged art diffs to zero pixels. A plain
--against works across sheets too: each one is compared with the earlier PNG
carrying the same stage and backdrop suffix, and a missing one is reported.

  python tools/creature-contact-sheet.py --coats --keep-baseline
  python tools/creature-contact-sheet.py --coats --against-baseline

The page is measured in Chrome before it is screenshotted, so the window is the
sheet's real size: a wide row (a species with many coats) sets the width instead
of being clipped or the image being padded with background.
"""

import argparse
import contextlib
import functools
import hashlib
import http.server
import json
import os
import pathlib
import re
import shutil
import socketserver
import subprocess
import sys
import tempfile
import threading
import time
from html import unescape

ROOT = pathlib.Path(__file__).resolve().parent.parent
HARNESS = ROOT / '.creature-contact-sheet.html'
DEFAULT_SIZES = '96:collection,64:card,156:family'
# Below this body contrast a cell reads as empty on the page it is drawn on.
WEAK_BODY = 1.25
# Stored baselines live outside the tree: a sheet can be compared days later
# without keeping the old PNG beside the new one.
BASELINES = ROOT / '.artifacts' / 'creature-sheet-baselines'
STAGES = ['baby', 'juvenile', 'midadult', 'elder', 'sensei']
# Backdrops a sprite can be judged on, light to dark. There is no light game
# surface to sample: every UI theme is capped to a dark background (themeDarken
# in src/ui.js), so the light end is the sheet's own paper and one visible step
# away from it. White Ghost Puffle reads 1.01:1 on cream, 1.79:1 on stone, 3.69:1
# on grey and 13.87:1 on the card.
SURFACES = {
    'cream': '#FDF7EF',
    'stone': '#C4BAA8',
    'grey': '#808080',
    'card': '#2A2340',
    'ink': '#14101F',
}
OUTPUTS = {'coats': 'creature-coat-sheet.png'}

CHROME_CANDIDATES = [
    os.environ.get('CHROME'),
    '/c/Program Files/Google/Chrome/Application/chrome.exe',
    r'C:\Program Files\Google\Chrome\Application\chrome.exe',
    r'C:\Program Files (x86)\Google\Chrome\Application\chrome.exe',
    'google-chrome',
    'chrome',
]

# The harness is a static page: everything that changes per run travels in the
# CONF block, so the script below is ordinary JavaScript with no escaping.
PAGE = """<!doctype html>
<html>
<head>
<meta charset="utf-8">
<title>Puffle Creature contact sheet</title>
<style>
  html, body { margin: 0; background: var(--surface); color: var(--fg); font: 13px/1.3 system-ui, sans-serif; }
  /* max-content, so a wide row (a species with many coats) sets the sheet width
     instead of every cell being squeezed into the viewport. */
  #sheet { padding: 12px 16px 14px; width: max-content; }
  .head, .row { display: flex; align-items: flex-end; gap: 18px; }
  .head { position: sticky; top: 0; background: var(--surface); padding: 4px 0 6px; border-bottom: 1px solid var(--line); }
  .row { border-bottom: 1px solid var(--line2); padding: 6px 0; }
  .name { width: 132px; font-weight: 700; }
  .cells { display: flex; align-items: flex-end; gap: 10px; flex: 0 0 auto; }
  .cell { display: flex; flex-direction: column; gap: 3px; align-items: center; margin: 0; flex: 0 0 auto; }
  .tag { font-size: 10px; color: var(--tag); letter-spacing: .04em; }
  .cap { font-size: 9.5px; color: var(--muted); text-align: center; line-height: 1.25; max-width: 100%; }
  .foot { margin-top: 10px; padding-top: 6px; border-top: 1px solid var(--line2); font-size: 9.5px; color: var(--tag); letter-spacing: .03em; }
  svg { display: block; width: 100%; height: 100%; }
  .cell > div { position: relative; }
  /* The safe area the sensei scale leaves. Anything outside the dashed box is
     cut off at the largest stage, so the margin is where clipping starts. */
  .frame .cell > div::after { content: ''; position: absolute; left: 5.36%; right: 5.36%; top: 6.25%; bottom: 4.5%;
    border: 1px dashed #ff5c5c; opacity: .75; pointer-events: none; }
</style>
</head>
<body>
<iframe id="game" src="/index.html" style="position:fixed;left:-4000px;top:0;width:1200px;height:900px;border:0;opacity:0"></iframe>
<div id="sheet"></div>
<script id="conf" type="application/json">__CONF__</script>
<script>
const CONF = JSON.parse(document.getElementById('conf').textContent);
const MODE = CONF.mode, SIZES = CONF.sizes, STAGE = CONF.stage, CELL = CONF.cell;
const ONLY = CONF.only, EXPR = CONF.expr, MOODS = CONF.moods, LABEL = CONF.label;
const SURFACE = CONF.surface;

function luminance(hex) {
  const value = String(hex || '').replace('#', '');
  if (value.length !== 6) return 0.5;
  const channel = (offset) => {
    const c = parseInt(value.slice(offset, offset + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);
}

function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/* Page tones follow the surface, so a pale coat is labelled on the page it is
   actually drawn on: cream takes dark ink, the game's card glass takes light.
   Whichever ink contrasts more with the page wins, so a mid-light backdrop such
   as stone does not end up with pale labels on a pale page. */
const INKS = {
  dark: { fg: '#3a2a22', muted: '#6d5b4d', line: '#e8dccd', line2: '#eee2d3', tag: '#8a7666' },
  light: { fg: '#f4f0ff', muted: '#c8bfdd', line: '#453a5e', line2: '#372e4c', tag: '#a99fc0' },
};
const TONES = contrast(INKS.dark.fg, SURFACE) >= contrast(INKS.light.fg, SURFACE) ? INKS.dark : INKS.light;
Object.entries({ surface: SURFACE, ...TONES }).forEach(([name, value]) => {
  document.documentElement.style.setProperty('--' + name, value);
});
if (CONF.frame) document.body.classList.add('frame');

/* One id per species, so the rolled eyes and mouth are the same in every
   column and only the thing being checked changes. */
function art(win, type, key, expr = EXPR) {
  return win.spriteSVG({
    id: `sheet-${type}`,
    element: 'cp_puffle', breed: 'cp_puffle', stage: STAGE,
    form: `pc_${type}`, puffleVariant: key, fur: 'puffle',
  }, { still: true, expr });
}

/* Family rows carry their own style key, so the same sprite call the game's
   family preview uses draws them. */
function familyArt(win, row) {
  return win.spriteSVG({
    id: `family-${row.key}`,
    element: row.element, breed: 'puff', stage: STAGE,
    puffleVariant: row.key, fur: 'puffle',
  }, { still: true, expr: EXPR });
}

/* The game's data lives in the frame's lexical scope, not on its window, so it
   is read through a Function rather than a property. */
function gameData(win, name, fallback) {
  return win.Function(`return typeof ${name} === 'undefined' ? null : ${name}`)() || fallback;
}

function pick(rows, text) {
  const wanted = ONLY.map((term) => term.toLowerCase());
  return wanted.length
    ? rows.filter((row) => wanted.some((term) => text(row).toLowerCase().includes(term)))
    : rows;
}

function creatureRows(win) {
  const data = gameData(win, 'CP_PUFFLE_CREATURES', null);
  if (!data) throw new Error('CP_PUFFLE_CREATURES is not in the game bundle');
  return pick(
    Object.entries(data).map(([type, spec]) => ({ type, label: spec.label || type })),
    (row) => `${row.type} ${row.label}`,
  );
}

function familyRows(win) {
  return pick(gameData(win, 'SPRITE_PUFFLE_FAMILY', []), (row) => `${row.key} ${row.name}`);
}

function coatKeys(win, type) {
  const coats = typeof win.cpCreatureCoats === 'function' ? win.cpCreatureCoats(type) : [];
  return [`pc_${type}`, ...coats.map((coat) => `pc_${type}_${coat.key}`)];
}

function coatName(win, key) {
  const look = typeof win.cpCreatureStylePalette === 'function' ? win.cpCreatureStylePalette(key) : null;
  return (look && look.name) || key;
}

function headCell(width, label) {
  return `<div class="cell" style="width:${width}px"><span class="tag">${label}</span></div>`;
}

function cell(width, drawing, caption) {
  return `<figure class="cell" style="width:${width}px">`
    + `<div style="width:${width}px;height:${width}px">${drawing}</div>`
    + (caption ? `<figcaption class="cap">${caption}</figcaption>` : '')
    + '</figure>';
}

/* Every mode is the same table: a header row of column tags and one row per
   drawing, which is why there is only one builder. */
function grid(title, head, rows) {
  return `<div class="head"><div class="name">${title}</div>${head}</div>`
    + rows.map((row) => `<div class="row"><div class="name">${row.name}</div>`
      + `<div class="cells">${row.cells.join('')}</div></div>`).join('');
}

function sizeHead() {
  return SIZES.map((size) => headCell(size.px, `${size.name} ${size.px}px`)).join('');
}

const SHEETS = {
  sizes(win) {
    const rows = creatureRows(win);
    return grid(`${rows.length} Puffle Creatures`, sizeHead(), rows.map((creature) => ({
      name: creature.label,
      cells: SIZES.map((size) => cell(size.px, art(win, creature.type, `pc_${creature.type}`))),
    })));
  },
  family(win) {
    const rows = familyRows(win);
    return grid(`${rows.length} family styles`, sizeHead(), rows.map((row) => ({
      name: row.name,
      cells: SIZES.map((size) => cell(size.px, familyArt(win, row))),
    })));
  },
  expressions(win) {
    const rows = creatureRows(win);
    return grid(`${rows.length} Puffle Creatures`, MOODS.map((expr) => headCell(CELL, expr)).join(''), rows.map((creature) => ({
      name: creature.label,
      cells: MOODS.map((expr) => cell(CELL, art(win, creature.type, `pc_${creature.type}`, expr))),
    })));
  },
  coats(win) {
    const rows = creatureRows(win);
    return grid(`${rows.length} Puffle Creatures`,
      `<div class="tag">species look, then every canon coat &middot; ${CELL}px</div>`,
      rows.map((creature) => ({
        name: creature.label,
        cells: coatKeys(win, creature.type).map((key) => cell(CELL, art(win, creature.type, key), coatName(win, key))),
      })));
  },
};

/* Contrast between a palette step and the page: the review question "does this
   coat read where it is drawn" is a number, not an opinion. */
function auditRows(win) {
  /* The drawn palette, not the style look: an outline is palette.deep, and a
     style look has no deep at all, so reading it measured no outline. */
  /* Family styles carry their palette on the row, and the family art paints
     from exactly those five values (data-sprite-puffle-family.js). */
  if (MODE === 'family') {
    return familyRows(win).flatMap((row) => {
      const look = row.style;
      if (!look || !look.primary) return [];
      return [{
        key: row.key,
        name: row.name || row.key,
        vsSurface: Number(contrast(look.primary, SURFACE).toFixed(2)),
        edgeVsSurface: look.eyeShadow ? Number(contrast(look.eyeShadow, SURFACE).toFixed(2)) : null,
      }];
    });
  }
  const palette = typeof win.cpCreatureArtPalette === 'function' ? win.cpCreatureArtPalette : null;
  const creatures = gameData(win, 'CP_PUFFLE_CREATURES', {}) || {};
  return creatureRows(win).flatMap((creature) => coatKeys(win, creature.type).map((key) => {
    const coat = palette ? palette({
      id: `audit-${creature.type}`, element: 'cp_puffle', breed: 'cp_puffle', stage: CONF.stage,
      form: `pc_${creature.type}`, puffleVariant: key,
    }) : null;
    /* The art palette is null for a species' own coat, which paints from the
       creature's own five colours instead. */
    const look = coat || creatures[creature.type];
    if (!look || !look.primary) return null;
    return {
      key,
      name: coatName(win, key),
      vsSurface: Number(contrast(look.primary, SURFACE).toFixed(2)),
      edgeVsSurface: look.deep ? Number(contrast(look.deep, SURFACE).toFixed(2)) : null,
    };
  }).filter(Boolean));
}

/* One handoff to the renderer: the window size it must screenshot at, the row
   bands a diff names, and the audit the tool prints. */
function measure() {
  const el = document.getElementById('sheet');
  const w = Math.max(Math.ceil(el.getBoundingClientRect().width), Math.ceil(document.documentElement.scrollWidth)) + 1;
  const h = Math.ceil(document.body.scrollHeight) + 1;
  let audit = [];
  try {
    audit = window.__audit ? window.__audit() : [];
  } catch (err) { /* never block the render on the audit */ }
  document.documentElement.dataset.sheetReport = JSON.stringify({
    size: `${w}x${h}`,
    rows: [...document.querySelectorAll('.row')].map((row) => {
      const box = row.getBoundingClientRect();
      const name = row.querySelector('.name');
      return { name: name ? name.textContent : '', top: Math.round(box.top), bottom: Math.round(box.bottom) };
    }),
    audit,
  });
}

function build(win) {
  const rows = MODE === 'family' ? familyRows(win) : creatureRows(win);
  const count = MODE === 'family' ? 'family' : rows.length;
  document.getElementById('sheet').innerHTML = SHEETS[MODE](win)
    + `<div class="foot">${count} | ${LABEL}</div>`;
  window.__audit = () => auditRows(win);
  requestAnimationFrame(() => requestAnimationFrame(measure));
}

const ready = (win) => typeof win.spriteSVG === 'function'
  && (MODE === 'family' || gameData(win, 'CP_PUFFLE_CREATURES', null));

document.getElementById('game').addEventListener('load', () => {
  const win = document.getElementById('game').contentWindow;
  const wait = () => (ready(win) ? build(win) : setTimeout(wait, 120));
  wait();
});
</script>
</body>
</html>
"""


def find_chrome(explicit):
    if explicit:
        return explicit
    for candidate in CHROME_CANDIDATES:
        if not candidate:
            continue
        if os.path.isfile(candidate):
            return candidate
        found = shutil.which(candidate)
        if found:
            return found
    sys.exit('No Chrome found. Pass --chrome "/path/to/chrome".')


def parse_sizes(spec):
    sizes = []
    for part in spec.split(','):
        part = part.strip()
        if not part:
            continue
        px, _, name = part.partition(':')
        if not px.isdigit():
            sys.exit(f'Bad size "{part}". Use pixels:name, for example 96:collection')
        sizes.append({'px': int(px), 'name': name or f'{px}px'})
    if not sizes:
        sys.exit('No sizes given.')
    return sizes


def resolve_backdrops(value):
    """Named backdrops, or #rrggbb, comma separated: one sheet for each."""
    backdrops = []
    for part in value.split(','):
        part = part.strip()
        if not part:
            continue
        surface = SURFACES.get(part, part)
        if not re.fullmatch(r'#[0-9a-fA-F]{6}', surface or ''):
            sys.exit(f'Bad backdrop "{part}". Use {", ".join(SURFACES)} or #rrggbb.')
        backdrops.append({'name': part, 'surface': surface})
    if not backdrops:
        sys.exit('No backdrop given.')
    return backdrops


def sheet_mode(args):
    """One mode, chosen in one place: the page switches on it instead of
    re-deriving it from a pile of booleans."""
    if args.family:
        return 'family'
    if args.expressions:
        return 'expressions'
    return 'coats' if args.coats else 'sizes'


def page_html(conf):
    return PAGE.replace('__CONF__', json.dumps(conf))


def dom_report(dom):
    """The page's own readings: window size, row bands and the audit."""
    match = re.search(r'data-sheet-report="(.*?)"', dom, re.S)
    if not match:
        return {}
    try:
        return json.loads(unescape(match.group(1)))
    except ValueError:
        return {}


def sheet_path(path, *tags):
    """The same PNG for each sheet a run writes: out.png -> out-card.png."""
    suffix = ''.join(f'-{tag.replace("#", "")}' for tag in tags if tag)
    return path.with_name(f'{path.stem}{suffix}{path.suffix}')


def baseline_path(conf):
    """One stored render per sheet, named for what it draws: mode (coats or
    sizes), stage and backdrop, plus a digest of every setting that moves a
    pixel (sizes, cell, --only, expression, moods, frame)."""
    identity = {key: conf[key] for key in ('mode', 'stage', 'surface', 'cell', 'sizes', 'only', 'expr', 'moods', 'frame')}
    digest = hashlib.sha1(json.dumps(identity, sort_keys=True).encode('utf-8')).hexdigest()[:8]
    backdrop = next((name for name, hexv in SURFACES.items() if hexv == conf['surface']),
                    conf['surface'].lstrip('#'))
    return BASELINES / f'{conf["mode"]}-{conf["stage"]}-{backdrop}-{digest}.png'


def display(path):
    try:
        return path.relative_to(ROOT).as_posix()
    except ValueError:
        return str(path)


def chrome_run(chrome, profile, size, tail):
    return subprocess.run(
        [chrome, '--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars',
         f'--user-data-dir={profile}', f'--window-size={size}', '--virtual-time-budget=25000', *tail],
        capture_output=True, text=True)


@contextlib.contextmanager
def sheet_server():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass

    httpd = socketserver.TCPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    try:
        yield httpd.server_address[1]
    finally:
        httpd.shutdown()
        httpd.server_close()


def report_audit(entries, surface):
    """Name the cells whose body sinks into the page, whatever the outline does.

    A pale body under a readable outline still reads as an empty cell at card
    size, so the body alone decides: White Ghost Puffle is 1.01:1 on cream.
    """
    if not entries:
        print('  audit: no reading taken')
        return
    weak = sorted((entry for entry in entries if entry['vsSurface'] < WEAK_BODY),
                  key=lambda item: item['vsSurface'])
    under = f'{len(weak)} draw bodies' if len(weak) > 1 else '1 draws a body'
    print(f'  audit: {len(entries)} cells on {surface}; '
          + (f'{under} under {WEAK_BODY}:1 against the page' if weak
             else f'every cell draws a body at {WEAK_BODY}:1 or better'))
    for entry in weak[:12]:
        edge = entry['edgeVsSurface']
        edge_text = f'{edge:.2f}' if edge is not None else '-'
        print(f'    body {entry["vsSurface"]:.2f} / edge {edge_text}  {entry["name"]}  ({entry["key"]})')
    if len(weak) > 12:
        print(f'    +{len(weak) - 12} more')


def compare(current, previous, rows):
    """Write a diff beside the sheet: red where pixels changed, dim where they did not."""
    try:
        from PIL import Image, ImageChops
    except ImportError:
        print('  diff: Pillow is not installed, so --against was skipped', file=sys.stderr)
        return
    previous = pathlib.Path(previous)
    if not previous.exists():
        print(f'  diff: {previous} does not exist', file=sys.stderr)
        return
    before = Image.open(previous).convert('RGB')
    after = Image.open(current).convert('RGB')
    if before.size != after.size:
        print(f'  diff: size changed {before.size} -> {after.size}, cropping to the smaller', file=sys.stderr)
        width = min(before.width, after.width)
        height = min(before.height, after.height)
        before = before.crop((0, 0, width, height))
        after = after.crop((0, 0, width, height))
    # One mask answers both questions: how much changed, and where.
    mask = ImageChops.difference(after, before).convert('L').point(lambda value: 255 if value > 8 else 0)
    changed = mask.histogram()[-1]
    overlay = Image.composite(Image.new('RGB', mask.size, (255, 64, 64)), after, mask)
    out = current.with_name(f'{current.stem}-diff{current.suffix}')
    overlay.save(out)
    print(f'  diff: {changed} px changed ({100.0 * changed / max(1, mask.width * mask.height):.2f}%)'
          f' -> {display(out)}')
    # A percentage says something moved; the rows say which drawing did.
    bands = []
    for row in rows:
        top = max(0, int(row.get('top', 0)))
        bottom = min(mask.height, int(row.get('bottom', 0)))
        if bottom <= top:
            continue
        moved = mask.crop((0, top, mask.width, bottom)).histogram()[-1]
        if moved:
            bands.append((moved, row.get('name') or '?'))
    if bands:
        bands.sort(reverse=True)
        print('  moved: ' + ', '.join(f'{name} {moved:,} px' for moved, name in bands[:6])
              + (f' (+{len(bands) - 6} more rows)' if len(bands) > 6 else ''))


def render(chrome, profile, url, target, conf, audit=False, against=None,
           against_baseline=False, keep_baseline=False):
    """Measure the page, then screenshot it at exactly the size it reported.

    A missing size means the harness never finished, and a guessed window would
    ship a clipped or padded sheet, so that run fails instead.
    """
    dom = chrome_run(chrome, profile, '800,600', ['--dump-dom', url])
    report = dom_report(dom.stdout or '')
    size = re.fullmatch(r'(\d+)x(\d+)', str(report.get('size') or ''))
    if not size:
        print('Chrome never reported a sheet size: the page did not finish building.', file=sys.stderr)
        for line in (dom.stderr or '').strip().splitlines()[-4:]:
            print(f'  {line}', file=sys.stderr)
        return False
    width, height = int(size.group(1)), int(size.group(2))

    shot = chrome_run(chrome, profile, f'{width},{height}', [f'--screenshot={target}', url])
    if shot.returncode != 0 or not target.exists():
        print('Chrome failed to render the sheet.', file=sys.stderr)
        for line in (shot.stderr or shot.stdout or '').strip().splitlines()[-4:]:
            print(f'  {line}', file=sys.stderr)
        return False

    rows = report.get('rows') or []
    count = 'family' if conf['mode'] == 'family' else len(rows)
    print(f'{display(target)}  {count} | {conf["mode"]} | {conf["stage"]} | {conf["label"]} | {width}x{height}')
    if audit:
        report_audit(report.get('audit') or [], conf['surface'])
    stored = baseline_path(conf)
    previous = pathlib.Path(against) if against else None
    if against_baseline:
        if stored.exists():
            previous = stored
        else:
            print(f'  baseline: nothing stored for this sheet yet ({display(stored)}); '
                  'run once with --keep-baseline')
    if previous:
        compare(target, previous, rows)
    if keep_baseline:
        stored.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(target, stored)
        print(f'  baseline: stored {display(stored)}')
    return True


def main():
    parser = argparse.ArgumentParser(description='Render Puffle Creature art as contact sheets.')
    parser.add_argument('--out', default=None, help='PNG path (relative to the project root)')
    parser.add_argument('--sizes', default=DEFAULT_SIZES,
                        help=f'sizes and family modes: pixels:name list (default {DEFAULT_SIZES})')
    parser.add_argument('--size', type=int, default=156, help='coats and expressions modes: cell size (default 156)')
    mode_flags = parser.add_mutually_exclusive_group()
    mode_flags.add_argument('--coats', action='store_true', help='render each canon coat beside its species look')
    mode_flags.add_argument('--expressions', action='store_true', help='one column per mood, one row per species')
    mode_flags.add_argument('--family', action='store_true', help='render the Sprite Puffle family styles (sp_*) instead')
    parser.add_argument('--moods', default='idle,sleep,eat,happy,sad,grump,dirty',
                        help='expressions mode: the columns to draw')
    parser.add_argument('--stage', default='juvenile', help='stage to draw, or "all" for one sheet per stage')
    parser.add_argument('--expr', default='idle', help='expression to draw (idle, sleep, eat, happy, sad, ...)')
    parser.add_argument('--backdrop', default='cream',
                        help='page behind the sprites: cream, stone, grey, card, ink or #rrggbb; '
                             'a comma-separated list renders one sheet each')
    parser.add_argument('--only', default=None, help='comma-separated key or name filter, e.g. hedgehog')
    parser.add_argument('--audit', action='store_true', help='name the cells whose body sinks into the backdrop')
    compare_flags = parser.add_mutually_exclusive_group()
    compare_flags.add_argument('--against', default=None,
                               help='compare with an earlier PNG, adding the same stage and backdrop suffix '
                                    'to it for each sheet written (needs Pillow)')
    compare_flags.add_argument('--against-baseline', action='store_true',
                               help='compare with the stored baseline for each sheet (needs Pillow)')
    parser.add_argument('--keep-baseline', action='store_true',
                        help='store this render as each sheet\'s baseline, for --against-baseline later')
    parser.add_argument('--frame', action='store_true', help='draw the sensei safe area over every sprite')
    parser.add_argument('--chrome', default=None, help='path to a Chrome binary')
    args = parser.parse_args()

    mode = sheet_mode(args)
    sizes = parse_sizes(args.sizes)
    backdrops = resolve_backdrops(args.backdrop)
    chrome = find_chrome(args.chrome)
    stages = STAGES if args.stage == 'all' else [args.stage]
    # --against names the run's sheet. A run that writes several (stages or
    # backdrops) compares each one with the earlier PNG carrying the same suffix,
    # which is the file an identical earlier run would have written.
    against = pathlib.Path(args.against) if args.against else None
    if against and (len(stages) > 1 or len(backdrops) > 1):
        print(f'  diff: each sheet is compared with {display(against)} plus its stage or backdrop suffix')
    # A stored baseline must not carry the clock it was drawn with, so baseline
    # renders drop it and every later compare is of the art alone.
    stamp = not (args.keep_baseline or args.against_baseline)
    only = [term.strip().lower() for term in (args.only or '').split(',') if term.strip()]
    out = pathlib.Path(args.out or OUTPUTS.get(mode, 'creature-contact-sheet.png'))
    if not out.is_absolute():
        out = ROOT / out
    out.parent.mkdir(parents=True, exist_ok=True)

    profile = tempfile.mkdtemp(prefix='creature-sheet-')
    try:
        with sheet_server() as port:
            url = f'http://127.0.0.1:{port}/{HARNESS.name}'
            for backdrop in backdrops:
                for stage in stages:
                    conf = {
                        'mode': mode, 'sizes': sizes, 'stage': stage, 'cell': args.size,
                        'only': only, 'expr': args.expr, 'moods': [m.strip() for m in args.moods.split(',') if m.strip()],
                        'surface': backdrop['surface'], 'frame': args.frame,
                        'label': (f'{backdrop["name"]} | {time.strftime("%Y-%m-%d %H:%M")}'
                                  if stamp else backdrop['name']),
                    }
                    HARNESS.write_text(page_html(conf), encoding='utf-8')
                    tags = [backdrop['name'] if len(backdrops) > 1 else '', stage if len(stages) > 1 else '']
                    target = sheet_path(out, *tags)
                    previous = sheet_path(against, *tags) if against else None
                    if not render(chrome, profile, url, target, conf, audit=args.audit, against=previous,
                                  against_baseline=args.against_baseline, keep_baseline=args.keep_baseline):
                        return 1
    finally:
        HARNESS.unlink(missing_ok=True)
        shutil.rmtree(profile, ignore_errors=True)
    return 0


if __name__ == '__main__':
    sys.exit(main())
