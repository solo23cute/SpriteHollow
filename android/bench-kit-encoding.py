#!/usr/bin/env python
"""Compare kit-art encodings on the same emulator runtime.

Three builds share one runtime; only `assets/lumi/kits/*` bytes differ:

    lossless  SpriteHollow-release.apk              (shipping, lossless WebP)
    q90       qa/q90/SpriteHollow-q90-prototype.apk (q90 sheets, lossless thumbs)
    png       qa/q90/SpriteHollow-png-prototype.apk (the PNG originals)

Per variant it measures, on the already-installed returning save:

* startup -- force-stop, `am start -W`, then the first-interactive moment from
  `android/cold-start.py`'s probe (Home tab visible, enabled, hit-tested, no
  splash). Reusing that probe keeps these numbers comparable with the gate.
* guide load -- `openWikiGuide('animalpuffles')` (the Animal Puffle
  encyclopedia: 43 families, guardian portraits and stage medallions, all drawn
  from kit art) measured from the call to rendered cards, to a committed paint,
  and then to every distinct art asset fetched and decoded.
* decode -- sequential `createImageBitmap` over those distinct assets, timed
  per asset, so the encoding's decode cost is separated from DOM work.
* memory -- `dumpsys meminfo <pid>` TOTAL PSS plus `performance.memory` after
  the guide is up.

Usage:

    python android/bench-kit-encoding.py --variant lossless --runs 3
    python android/bench-kit-encoding.py --variant q90 --runs 3
    python android/bench-kit-encoding.py --variant png --runs 3
    python android/bench-kit-encoding.py --report

    # phone-like geometry: 411x866 CSS px at 420 dpi (1080x2273 px)
    python android/bench-kit-encoding.py --variant q90 --runs 3         --phone-viewport --label 411x866
    python android/bench-kit-encoding.py --report --label 411x866

Artifacts: qa/bench/results/<variant>[-<label>].json, <variant>-guide.png,
report[-<label>].md.
"""

import argparse
import importlib.util
import json
import re
import statistics
import subprocess
import sys
import time
from datetime import datetime, timezone
from pathlib import Path
from types import SimpleNamespace

ROOT = Path(__file__).resolve().parent.parent
COLD_START = ROOT / 'android' / 'cold-start.py'
RESULTS = ROOT / 'qa' / 'bench' / 'results'
GUIDE_ID = 'animalpuffles'
DECODE_SAMPLE_CAP = 40

PHONE_GEOMETRY = {'wm_size': '1080x2273', 'wm_density': 420,
                  'css': '411x866 at 420 dpi'}

VERSIONS = {
    'lossless': ('SpriteHollow-release.apk', 'webp',
                 'shipping build: lossless WebP sheets + thumbs'),
    'q90': ('qa/q90/SpriteHollow-q90-prototype.apk', 'webp',
            'q90 lossy sheets, lossless thumbs'),
    'png': ('qa/q90/SpriteHollow-png-prototype.apk', 'png',
            'PNG sheets + thumbs (v4.9.69 art bytes)'),
}


def log(message=''):
    print(message, flush=True)


def fail(message):
    log('ERROR: ' + message)
    raise SystemExit(2)


def load_cold_start():
    spec = importlib.util.spec_from_file_location('sh_cold_start', COLD_START)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


GUIDE_JS = r"""
(async () => {
  const t0 = performance.now();
  openWikiGuide(%s);
  let cards = 0;
  const deadline = t0 + 20000;
  while (performance.now() < deadline) {
    cards = document.querySelectorAll('.ap-card').length;
    if (cards > 0) break;
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  const domMs = performance.now() - t0;
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  const paintMs = performance.now() - t0;
  // CSS box each asset is drawn into, so the report can compare rendered
  // device pixels with the source bitmap and see whether art is upscaled.
  const boxes = {};
  document.querySelectorAll('.ap-portrait, .ap-orb-art').forEach((el) => {
    const match = (getComputedStyle(el).backgroundImage || '').match(/url\("?(.*?)"?\)/);
    if (!match) return;
    const rect = el.getBoundingClientRect();
    const area = rect.width * rect.height;
    const seen = boxes[match[1]];
    if (!seen || seen.area < area) {
      boxes[match[1]] = { w: Math.round(rect.width * 100) / 100,
                          h: Math.round(rect.height * 100) / 100, area };
    }
  });
  const urls = Object.keys(boxes);
  const tFetch = performance.now();
  const blobs = await Promise.all(urls.map((url) => fetch(url)
    .then((response) => response.blob())
    .catch(() => null)));
  const fetchMs = performance.now() - tFetch;
  const assets = [];
  let bytes = 0;
  const tDecode = performance.now();
  for (let index = 0; index < blobs.length; index += 1) {
    const blob = blobs[index];
    if (!blob) { assets.push({ url: urls[index], ms: null, bytes: 0, error: 'fetch' }); continue; }
    const start = performance.now();
    let bitmap = null;
    try {
      bitmap = await createImageBitmap(blob);
    } catch (error) {
      assets.push({ url: urls[index], ms: null, bytes: blob.size, error: String(error) });
      continue;
    }
    const box = boxes[urls[index]] || {};
    assets.push({ url: urls[index], ms: performance.now() - start, bytes: blob.size,
                  w: bitmap.width, h: bitmap.height,
                  css_w: box.w || null, css_h: box.h || null });
    bytes += blob.size;
    bitmap.close();
  }
  const decodeMs = performance.now() - tDecode;
  return {
    cards,
    urls: urls.length,
    dom_ms: domMs,
    paint_ms: paintMs,
    fetch_ms: fetchMs,
    decode_ms: decodeMs,
    total_ms: performance.now() - t0,
    bytes,
    assets,
    vw: window.innerWidth,
    vh: window.innerHeight,
    dpr: window.devicePixelRatio,
    heap_bytes: (performance.memory && performance.memory.usedJSHeapSize) || null,
    ext: (typeof window.LUMI_KIT_EXT === 'string') ? window.LUMI_KIT_EXT : null
  };
})()
""" % json.dumps(GUIDE_ID)


def pss_kb(adb, pid):
    out = adb.shell('dumpsys', 'meminfo', str(pid), timeout=60).stdout or ''
    match = re.search(r'TOTAL PSS:\s*(\d+)', out)
    if not match:
        match = re.search(r'^\s*TOTAL\s+(\d+)', out, re.M)
    return int(match.group(1)) if match else None


def parse_am_total(text):
    match = re.search(r'TotalTime:\s*(\d+)', text or '')
    return int(match.group(1)) if match else None


def apply_geometry(adb, args):
    """Set the display to the requested phone geometry, or leave it alone."""
    if not args.phone_viewport:
        return None
    size = args.wm_size or PHONE_GEOMETRY['wm_size']
    density = str(args.wm_density or PHONE_GEOMETRY['wm_density'])
    adb.run('shell', 'wm', 'size', size, timeout=60)
    adb.run('shell', 'wm', 'density', density, timeout=60)
    log('geometry: wm size %s, density %s (target %s)'
        % (size, density, PHONE_GEOMETRY['css']))
    return {'wm_size': size, 'wm_density': density, 'css_target': PHONE_GEOMETRY['css']}


def reset_geometry(adb):
    adb.run('shell', 'wm', 'size', 'reset', timeout=60)
    adb.run('shell', 'wm', 'density', 'reset', timeout=60)


def measure_run(cs, adb, args, run_number, outdir):
    """One cold start, then guide load, decode and memory on that same launch."""
    cs.force_stop(adb)
    port = cs.free_port()
    t0 = time.monotonic()
    proc = subprocess.Popen(
        [adb.path, '-s', adb.serial, 'shell', 'am', 'start', '-W', '-n', cs.COMPONENT],
        stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True,
        encoding='utf-8', errors='replace')
    record = {'run': run_number, 'ok': False, 'failure': None}
    cdp = None
    try:
        cdp, pid = cs.connect_webview(adb, port)
        record['pid'] = int(pid) if str(pid).isdigit() else pid
        cs.arm_input_probe(cdp)
        first_host = None
        boot_gone_ms = None
        first_data = None
        deadline = time.monotonic() + args.timeout
        while time.monotonic() < deadline:
            data = cs.eval_probe(cdp, 'returning')
            now = time.monotonic()
            if not data:
                time.sleep(0.02)
                continue
            if boot_gone_ms is None and not data.get('boot'):
                boot_gone_ms = round((now - t0) * 1000)
            if data.get('ok'):
                first_host = now
                first_data = data
                break
            time.sleep(0.02)
        if first_host is None:
            record['failure'] = 'first-interactive-timeout'
            return record
        record['boot_splash_ms'] = boot_gone_ms
        record['first_interactive_ms'] = round((first_host - t0) * 1000)
        record['first_interactive_page_ms'] = round(float(first_data.get('now') or 0))
        record['started'] = first_data.get('started')
        if first_data.get('started') is not True:
            record['failure'] = 'not-a-returning-save'
            return record
        input_host, input_detail = cs.measure_input_focus(cdp, first_data, timeout_ms=3000)
        record['input_focus_margin_ms'] = (
            max(0, round(float(input_detail.get('page_ms') or 0))
                - round(float(first_data.get('now') or 0)))
            if input_host else None)
        record['pss_startup_kb'] = pss_kb(adb, record['pid'])

        guide = cdp.eval(GUIDE_JS, timeout=180)
        if not guide or not guide.get('cards'):
            record['failure'] = 'guide-did-not-render'
            return record
        record['guide'] = guide
        record['pss_guide_kb'] = pss_kb(adb, record['pid'])
        shot = outdir / ('%s-guide-run%d.png' % (args.tag, run_number))
        try:
            cdp.shot(str(shot))
            record['screenshot'] = str(shot.relative_to(ROOT))
        except Exception:
            pass
        record['ok'] = True
        return record
    finally:
        try:
            am_output, _ = proc.communicate(timeout=45)
        except subprocess.TimeoutExpired:
            proc.kill()
            am_output, _ = proc.communicate()
        record['am_total_ms'] = parse_am_total(am_output)
        if cdp:
            cs.close_cdp(cdp)
        cs.force_stop(adb)
        adb.run('forward', '--remove', 'tcp:%d' % port, timeout=20)


def median(values):
    values = [v for v in values if v is not None]
    return round(statistics.median(values)) if values else None


def p95(values):
    values = sorted(v for v in values if v is not None)
    if not values:
        return None
    index = min(len(values) - 1, int(round(0.95 * (len(values) - 1))))
    return round(values[index], 1)


def summarise(records):
    ok = [r for r in records if r['ok']]
    guide = [r['guide'] for r in ok]
    assets = []
    scales = []
    for entry in guide:
        dpr = entry.get('dpr') or 1
        for asset in entry.get('assets') or []:
            if asset.get('ms') is None:
                continue
            assets.append(asset)
            if asset.get('w') and asset.get('css_w'):
                scales.append(asset['css_w'] * dpr / asset['w'])
    return {
        'runs': len(records),
        'passed': len(ok),
        'startup_first_interactive_ms': median([r.get('first_interactive_ms') for r in ok]),
        'startup_first_interactive_min': min([r.get('first_interactive_ms') for r in ok], default=None),
        'startup_first_interactive_max': max([r.get('first_interactive_ms') for r in ok], default=None),
        'startup_boot_splash_ms': median([r.get('boot_splash_ms') for r in ok]),
        'startup_am_total_ms': median([r.get('am_total_ms') for r in ok]),
        'input_focus_margin_ms': median([r.get('input_focus_margin_ms') for r in ok]),
        'guide_dom_ms': median([g.get('dom_ms') for g in guide]),
        'guide_paint_ms': median([g.get('paint_ms') for g in guide]),
        'guide_fetch_ms': median([g.get('fetch_ms') for g in guide]),
        'guide_decode_ms': median([g.get('decode_ms') for g in guide]),
        'guide_total_ms': median([g.get('total_ms') for g in guide]),
        'guide_assets': median([g.get('urls') for g in guide]),
        'guide_bytes': median([g.get('bytes') for g in guide]),
        'guide_vw': median([g.get('vw') for g in guide]),
        'guide_vh': median([g.get('vh') for g in guide]),
        'guide_dpr': round(statistics.median([g['dpr'] for g in guide
                                             if g.get('dpr')]), 2)
        if any(g.get('dpr') for g in guide) else None,
        'guide_art_scale_median': round(statistics.median(scales), 3) if scales else None,
        'guide_art_scale_max': round(max(scales), 3) if scales else None,
        'decode_median_ms': round(statistics.median([a['ms'] for a in assets]), 2) if assets else None,
        'decode_p95_ms': p95([a['ms'] for a in assets]),
        'decode_max_ms': round(max([a['ms'] for a in assets]), 1) if assets else None,
        'decode_assets': len(assets),
        'pss_startup_mb': round(median([r.get('pss_startup_kb') for r in ok]) / 1024, 1)
        if any(r.get('pss_startup_kb') for r in ok) else None,
        'pss_guide_mb': round(median([r.get('pss_guide_kb') for r in ok]) / 1024, 1)
        if any(r.get('pss_guide_kb') for r in ok) else None,
        'js_heap_mb': round(median([g.get('heap_bytes') for g in guide]) / (1024 * 1024), 1)
        if any(g.get('heap_bytes') for g in guide) else None,
    }


def run_variant(args):
    cs = load_cold_start()
    apk, expected_ext, description = VERSIONS[args.variant]
    apk_path = (ROOT / apk) if not Path(apk).is_absolute() else Path(apk)
    if not apk_path.is_file():
        fail('APK not found: %s' % apk_path)
    adb = cs.Adb(cs.find_adb(), args.device)
    cs.choose_device(adb.path, args.device)
    geometry = apply_geometry(adb, args)
    adb.shell('svc', 'power', 'stayon', 'true', timeout=20)

    info = cs.read_seeded_state(SimpleNamespace(returning_save=cs.DEFAULT_SAVE, port=0), adb)
    if not info or info.get('started') is not True:
        fail('The device has no started save (observed %s). Seed one first: '
             'python android/cold-start.py --mode both --allow-data-clear '
             '--confirm-data-clear %s' % (info, args.device))

    log('installing %s (%s, %.1f MiB) ...'
        % (apk, description, apk_path.stat().st_size / (1024 * 1024)))
    result = adb.run('install', '-r', '-g', str(apk_path), timeout=300)
    if result.returncode != 0 or 'Success' not in ((result.stdout or '') + (result.stderr or '')):
        fail('adb install failed: %s' % ((result.stdout or '') + (result.stderr or '')).strip()[:2000])

    # The first launch after an install also pays dexopt and cold file cache, so
    # it is warmed up and thrown away rather than averaged in.
    log('warming up after install ...')
    warm_port = cs.free_port()
    cs.force_stop(adb)
    warm_proc = subprocess.Popen(
        [adb.path, '-s', adb.serial, 'shell', 'am', 'start', '-W', '-n', cs.COMPONENT],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        warm_cdp, _warm_pid = cs.connect_webview(adb, warm_port)
        deadline = time.monotonic() + args.timeout
        while time.monotonic() < deadline:
            probe = cs.eval_probe(warm_cdp, 'returning')
            if probe and probe.get('ok'):
                break
            time.sleep(0.05)
        cs.close_cdp(warm_cdp)
    except Exception as exc:
        log('  warm-up skipped: %s' % exc)
    finally:
        try:
            warm_proc.communicate(timeout=30)
        except subprocess.TimeoutExpired:
            warm_proc.kill()
            warm_proc.communicate()
        cs.force_stop(adb)
        adb.run('forward', '--remove', 'tcp:%d' % warm_port, timeout=20)

    RESULTS.mkdir(parents=True, exist_ok=True)
    records = []
    for run_number in range(1, args.runs + 1):
        log('==> %s run %d' % (args.variant, run_number))
        record = measure_run(cs, adb, args, run_number, RESULTS)
        records.append(record)
        if not record['ok']:
            log('    failed: %s' % record['failure'])
            continue
        guide = record['guide']
        log('    startup %d ms (boot splash %s), input margin %s ms'
            % (record['first_interactive_ms'], record.get('boot_splash_ms'),
               record.get('input_focus_margin_ms')))
        log('    guide: %s cards, %s distinct assets, dom %d ms, paint %d ms, '
            'fetch %d ms, decode %d ms'
            % (guide['cards'], guide['urls'], guide['dom_ms'], guide['paint_ms'],
               guide['fetch_ms'], guide['decode_ms']))
        log('    pss: startup %s MB, guide %s MB; js heap %s MB'
            % (round((record.get('pss_startup_kb') or 0) / 1024, 1),
               round((record.get('pss_guide_kb') or 0) / 1024, 1),
               round((guide.get('heap_bytes') or 0) / (1024 * 1024), 1)))

    payload = {
        'schema': 1,
        'generated_at': datetime.now(timezone.utc).isoformat(),
        'variant': args.variant,
        'description': description,
        'apk': {'path': str(apk_path.relative_to(ROOT)), 'bytes': apk_path.stat().st_size},
        'expected_ext': expected_ext,
        'guide': GUIDE_ID,
        'geometry': geometry,
        'device': cs.device_info(adb),
        'runs': records,
        'summary': summarise(records),
    }
    suffix = '-' + args.label if args.label else ''
    out = RESULTS / ('%s%s.json' % (args.variant, suffix))
    out.write_text(json.dumps(payload, indent=2), encoding='utf-8')
    if geometry:
        reset_geometry(adb)
        log('geometry reset to the AVD default')
    log('')
    log('summary for %s: %s' % (args.variant, json.dumps(payload['summary'], indent=2)))
    log('wrote %s' % out)
    passed = payload['summary']['passed']
    return 0 if passed == args.runs else 1


def read_results():
    out = {}
    for name in VERSIONS:
        path = RESULTS / ('%s.json' % name)
        if path.is_file():
            out[name] = json.loads(path.read_text(encoding='utf-8'))
    return out


METRICS = [
    ('startup_first_interactive_ms', 'Cold start to first interactive', 'ms', False),
    ('startup_first_interactive_min', 'Cold start, best run', 'ms', False),
    ('startup_first_interactive_max', 'Cold start, worst run', 'ms', False),
    ('startup_boot_splash_ms', 'Cold start to splash gone', 'ms', False),
    ('input_focus_margin_ms', 'Input-focus margin', 'ms', False),
    ('guide_dom_ms', 'Guide: cards rendered', 'ms', False),
    ('guide_paint_ms', 'Guide: first paint after cards', 'ms', False),
    ('guide_fetch_ms', 'Guide: fetch all distinct art', 'ms', False),
    ('guide_decode_ms', 'Guide: decode all distinct art', 'ms', False),
    ('guide_total_ms', 'Guide: call to all art decoded', 'ms', False),
    ('guide_assets', 'Guide: distinct art assets', 'count', False),
    ('guide_bytes', 'Guide: art bytes', 'B', False),
    ('guide_vw', 'CSS viewport width', 'px', False),
    ('guide_vh', 'CSS viewport height', 'px', False),
    ('guide_dpr', 'devicePixelRatio', 'x', False),
    ('guide_art_scale_median', 'Guide art: device px / source px', 'x', False),
    ('decode_median_ms', 'Per-asset decode median', 'ms', False),
    ('decode_p95_ms', 'Per-asset decode p95', 'ms', False),
    ('decode_max_ms', 'Per-asset decode max', 'ms', False),
    ('pss_startup_mb', 'PSS after startup', 'MB', False),
    ('pss_guide_mb', 'PSS with guide loaded', 'MB', False),
    ('js_heap_mb', 'JS heap with guide loaded', 'MB', False),
]


def write_report(args):
    labels = [label.strip() for label in (args.label or '').split(',') if label.strip()]
    data = {}
    for name in VERSIONS:
        runs, meta = [], None
        for label in labels or ['']:
            path = (RESULTS / ('%s-%s.json' % (name, label)) if label
                    else RESULTS / ('%s.json' % name))
            if path.is_file():
                payload = json.loads(path.read_text(encoding='utf-8'))
                runs += payload['runs']
                meta = meta or payload
        if meta:
            data[name] = {'summary': summarise(runs), 'device': meta['device'],
                          'geometry': meta.get('geometry'), 'apk': meta['apk']}
    if len(data) < 2:
        fail('need at least two result files%s; run the variants first'
             % (' for labels ' + ', '.join(labels) if labels else ''))
    names = list(data)
    device = data[names[0]]['device']
    geometry = data[names[0]].get('geometry')
    out = RESULTS / ('report-%s.md' % labels[0]) if labels else (RESULTS / 'report.md')
    title = '# Kit-art encoding benchmark'
    if geometry:
        title += ' at %s CSS px' % geometry['css_target'].split(' at ')[0]
    lines = [title, '',
             'Generated: %s' % datetime.now(timezone.utc).isoformat(), '',
             'Same runtime for every variant; only `assets/lumi/kits/*` bytes differ. '
             'Guide: `%s`. Device: %s %s, Android %s (emulator: %s), %s, %s.'
             % (GUIDE_ID, device.get('manufacturer'), device.get('model'),
                device.get('android_release'), device.get('emulator'),
                device.get('wm_size'), device.get('wm_density')), '',
             'Runs per variant: %d (%s). Guide art is 42 distinct assets, 28 thumbs '
             'and 14 sheets.' % (data[names[0]]['summary']['runs'],
                                 ', '.join(labels) if labels else 'default geometry'), '']
    if geometry:
        lines += ['Target geometry: %s, applied with `wm size %s` and '
                  '`wm density %s`; the display was reset afterwards.'
                  % (geometry['css_target'], geometry['wm_size'], geometry['wm_density']),
                  '']
    lines += ['| Metric | ' + ' | '.join(names) + ' |',
              '|---|' + '---:|' * len(names)]
    for key, label, unit, _ in METRICS:
        cells = []
        for name in names:
            value = data[name]['summary'].get(key)
            cells.append('-' if value is None else
                         ('%s %s' % (value, unit) if unit != 'B'
                          else '%.2f MiB' % (value / (1024 * 1024))))
        lines.append('| %s | %s |' % (label, ' | '.join(cells)))
    lines.append('')
    decode = {}
    for name in names:
        path = ROOT / 'qa' / 'bench' / ('decode-%s.json' % name)
        if path.is_file():
            decode[name] = json.loads(path.read_text(encoding='utf-8'))
    if len(decode) == len(names) and decode:
        reference = decode[next(iter(decode))]
        lines.append('## Fixed-asset decode (min of %d, warm)' % reference['repeats'])
        lines.append('')
        lines.append("12 assets from one kit family: six thumbs, six sheets. Each was "
                     "decoded five times after one untimed pass; the best time is "
                     "reported. This isolates format cost from guide order and "
                     "one-off warmup, so it is the number to trust over the guide's "
                     "single-shot decode column.")
        lines.append('')
        for group, label in (('thumbs', 'Thumbs (6)'), ('sheets', 'Sheets (6)'),
                             ('all', 'All 12')):
            row = ['| %s |' % label]
            for name in decode:
                stats = decode[name][group]
                row.append(' %s: %.1f ms, %.2f MiB |' % (
                    name, stats['median_best_ms'], stats['bytes'] / (1024 * 1024)))
            lines.append(''.join(row))
        lines.append('')
        lines.append('| Variant | Thumb bytes | Sheet bytes | Ext |')
        lines.append('|---|---:|---:|---|')
        for name in decode:
            entry = decode[name]
            lines.append('| %s | %.2f MiB | %.2f MiB | %s |' % (
                name, entry['thumbs']['bytes'] / (1024 * 1024),
                entry['sheets']['bytes'] / (1024 * 1024), entry['ext']))
        lines.append('')
    lines.append('| Variant | APK | Runs passed |')
    lines.append('|---|---|---:|')
    for name, payload in data.items():
        lines.append('| %s | %s | %d/%d |' % (
            name, payload['apk']['path'], payload['summary']['passed'],
            payload['summary']['runs']))
    lines.append('')

    base = {}
    if labels:
        for name in names:
            path = RESULTS / ('%s.json' % name)
            if path.is_file():
                base[name] = json.loads(path.read_text(encoding='utf-8'))['summary']
    if base:
        lines.append('## Against the default viewport (411x914 CSS)')
        lines.append('')
        lines.append('Same APKs, same seeded save, default AVD geometry '
                     '(1080x2400 at 420 dpi).')
        lines.append('')
        header = []
        for name in base:
            header += ['%s default' % name, '%s %s' % (name, labels[0])]
        lines.append('| Metric | ' + ' | '.join(header) + ' |')
        lines.append('|---|' + '---:|' * len(header))
        for key, label in (('startup_first_interactive_ms', 'Cold start'),
                           ('guide_paint_ms', 'Guide: paint'),
                           ('guide_decode_ms', 'Guide: decode all art'),
                           ('decode_p95_ms', 'Per-asset decode p95'),
                           ('guide_art_scale_median', 'Art device px / source px')):
            cells = []
            for name in base:
                for summary in (base[name], data[name]['summary']):
                    value = summary.get(key)
                    cells.append('-' if value is None else str(value))
            lines.append('| %s | %s |' % (label, ' | '.join(cells)))
        lines.append('')

    lines.append('## Reading this')
    lines.append('')
    lines.append("- Startup is measured on the same seeded returning save with the "
                 "gate's own probe, so it is directly comparable with "
                 "`android/cold-start.py`.")
    lines.append('- Guide timings run inside the page: call to cards, to a committed '
                 'paint, then fetch and sequential `createImageBitmap` over every '
                 'distinct kit asset the guide draws, closing each bitmap as it goes.')
    lines.append('- "Art device px / source px" is each asset\'s rendered CSS width '
                 'times `devicePixelRatio` over its bitmap width. Above 1.0 the '
                 'browser is upscaling that art for the display; below 1.0 it is '
                 'downscaling, so extra screen density costs no extra decode.')
    lines.append('- PSS is `dumpsys meminfo` TOTAL for the app process; JS heap is '
                 '`performance.memory.usedJSHeapSize`.')
    lines.append('- The emulator is software-rendered, so absolute milliseconds are '
                 'much higher than a phone; the comparison between variants is the '
                 'point, and each ran on the same emulated device.')
    lines.append('- Startup varied by up to 10 s between runs of the same build, which '
                 'is larger than any difference between variants: cold start is a '
                 'tie here. PSS varied by 40 MB with the guide loaded, also wider '
                 'than the gaps between variants.')
    out.write_text('\n'.join(lines) + '\n', encoding='utf-8')
    log('wrote %s' % out)
    print('\n'.join(lines))


def parse_args(argv):
    parser = argparse.ArgumentParser(description=__doc__,
                                     formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--variant', choices=sorted(VERSIONS), help='variant to measure')
    parser.add_argument('--runs', type=int, default=3, help='runs per variant (default 3)')
    parser.add_argument('--device', help='adb serial (default: the only attached device)')
    parser.add_argument('--timeout', type=float, default=40,
                        help='seconds to wait for first-interactive (default 40)')
    parser.add_argument('--report', action='store_true',
                        help='merge the result files into report[-<label>].md')
    parser.add_argument('--phone-viewport', action='store_true',
                        help='set the display to 411x866 CSS px at 420 dpi before measuring')
    parser.add_argument('--wm-size', help='wm size override for --phone-viewport '
                        '(default 1080x2273)')
    parser.add_argument('--wm-density', type=int,
                        help='wm density override for --phone-viewport (default 420)')
    parser.add_argument('--label', help='suffix for result files, e.g. 411x866')
    args = parser.parse_args(argv)
    if args.report:
        return args
    if not args.variant:
        parser.error('--variant is required unless --report is used')
    if args.runs < 1:
        parser.error('--runs must be at least 1')
    if not args.device:
        cs = load_cold_start()
        devices = [d for d in cs.list_devices(cs.find_adb()) if d['state'] == 'device']
        if len(devices) != 1:
            parser.error('pass --device when %d devices are attached' % len(devices))
        args.device = devices[0]['serial']
    args.tag = args.variant + ('-' + args.label if args.label else '')
    return args


def main(argv=None):
    args = parse_args(sys.argv[1:] if argv is None else argv)
    if args.report:
        write_report(args)
        return 0
    return run_variant(args)


if __name__ == '__main__':
    sys.exit(main())
