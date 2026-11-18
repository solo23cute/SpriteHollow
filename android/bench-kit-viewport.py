#!/usr/bin/env python
"""Decode cost on the real guide path, instead of sequential all-asset decoding.

The earlier fixed-asset test decoded one image at a time and found lossless/q90
WebP slower per sheet than PNG. That is not how the app loads art: the guide
opens, then cards enter the viewport as the player scrolls, and the browser
decodes whatever is being painted, several images at once.

This measures exactly that path on the Animal Puffle encyclopedia:

* guide open -- `openWikiGuide('animalpuffles')` to cards rendered and painted.
* scroll pass -- step `.sheet-body` by ~80% of a viewport to the bottom,
  recording every animation frame and every step's cost. Decode stalls show up
  as long frames or long steps, not as a single decode timer.
* concurrent decode -- twelve fixed assets (six thumbs, six sheets) fetched
  together and decoded together with `Promise.all`, three passes, best wall
  time. This is the "many kits at once" case the sequential test never covered.

    python android/bench-kit-viewport.py --variant q90 --install
    python android/bench-kit-viewport.py --variant png --install
    python android/bench-kit-viewport.py --report
"""

import argparse
import importlib.util
import json
import statistics
import subprocess
import sys
import time
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BENCH = ROOT / 'qa' / 'bench'
COLD_START = ROOT / 'android' / 'cold-start.py'
GUIDE_ID = 'animalpuffles'
CONCURRENT_PASSES = 2

VERSIONS = {
    'q90': 'qa/q90/SpriteHollow-q90-prototype.apk',
    'png': 'qa/q90/SpriteHollow-png-prototype.apk',
}

VIEWPORT_JS = r"""
(async () => {
  const raf = () => new Promise((resolve) => requestAnimationFrame(resolve));
  const t0 = performance.now();
  openWikiGuide(%s);
  let cards = 0;
  const openDeadline = t0 + 20000;
  while (performance.now() < openDeadline) {
    cards = document.querySelectorAll('.ap-card').length;
    if (cards) break;
    await raf();
  }
  await raf();
  await raf();
  const openMs = performance.now() - t0;
  const scroller = document.querySelector('.sheet-body');
  if (!scroller) return { error: 'no-sheet-body', cards };

  // Frame clock for the whole scroll pass: a decode stall extends a frame.
  const frames = [];
  let last = performance.now();
  let ticking = true;
  const tick = (now) => {
    frames.push(now - last);
    last = now;
    if (ticking) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  const stepPx = Math.max(120, Math.floor(scroller.clientHeight * 0.8));
  const steps = [];
  let paintedMax = 0;
  const revealed = new Set();
  const urlOf = (node) => {
    const value = getComputedStyle(node).backgroundImage || '';
    return (value.match(/url\("?([^")]+)"?\)/) || [])[1] || null;
  };
  for (let y = stepPx; y <= scroller.scrollHeight; y += stepPx) {
    const start = performance.now();
    scroller.scrollTop = y;
    await raf();
    const visibleCards = [...document.querySelectorAll('.ap-card')].filter((card) => {
      const rect = card.getBoundingClientRect();
      return rect.bottom > 0 && rect.top < scroller.clientHeight;
    });
    paintedMax = Math.max(paintedMax, visibleCards.length);
    visibleCards.forEach((card) => card
      .querySelectorAll('.ap-portrait, .ap-orb-art')
      .forEach((node) => { const url = urlOf(node); if (url) revealed.add(url); }));
    steps.push(performance.now() - start);
  }
  ticking = false;
  await raf();

  // Sizes are fetched after the scroll so they cannot pollute the scroll timing.
  const revealedUrls = [...revealed];
  const revealedBlobs = await Promise.all(revealedUrls.map((url) =>
    fetch(url).then((response) => response.blob()).catch(() => null)));
  const kits = revealedUrls.map((url, index) => ({
    name: url.split('/').slice(-2).join('/'),
    bytes: revealedBlobs[index] ? revealedBlobs[index].size : 0,
  }));
  revealedBlobs.forEach((blob) => { if (blob && blob.close) blob.close(); });

  // Concurrent sample: same twelve assets the sequential test used.
  const urls = [];
  for (let slot = 0; slot < 6; slot += 1) {
    urls.push(lumiKitAsset('fin-' + slot, 'thumb'));
    urls.push(lumiKitAsset('fin-' + slot, 'sheet'));
  }
  const blobs = await Promise.all(urls.map((url) => fetch(url).then((r) => r.blob())));
  const passes = [];
  for (let pass = 0; pass < %d; pass += 1) {
    const start = performance.now();
    const bitmaps = await Promise.all(blobs.map((blob) => createImageBitmap(blob)));
    passes.push(performance.now() - start);
    bitmaps.forEach((bitmap) => bitmap.close());
  }

  return {
    cards,
    openMs,
    steps: steps.length,
    stepPx,
    scrollHeight: scroller.scrollHeight,
    clientHeight: scroller.clientHeight,
    stepTimes: steps,
    scrollTotal: steps.reduce((a, b) => a + b, 0),
    frames,
    paintedMax,
    kits,
    concurrentPasses: passes,
    bytes: blobs.reduce((total, blob) => total + blob.size, 0),
    heap: (performance.memory && performance.memory.usedJSHeapSize) || null,
    ext: window.LUMI_KIT_EXT
  };
})()
""" % (json.dumps(GUIDE_ID), CONCURRENT_PASSES)


def load_cold_start():
    spec = importlib.util.spec_from_file_location('sh_cold_start', COLD_START)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def log(message=''):
    print(message, flush=True)


def pct(values, fraction):
    values = sorted(v for v in values if v is not None)
    if not values:
        return None
    return round(values[min(len(values) - 1, int(round(fraction * (len(values) - 1))))], 1)


def measure(cs, adb, args, run_number):
    cs.force_stop(adb)
    port = cs.free_port()
    proc = subprocess.Popen(
        [adb.path, '-s', adb.serial, 'shell', 'am', 'start', '-W', '-n', cs.COMPONENT],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    cdp = None
    record = {'run': run_number, 'ok': False, 'failure': None}
    try:
        cdp, pid = cs.connect_webview(adb, port)
        record['pid'] = int(pid) if str(pid).isdigit() else pid
        deadline = time.monotonic() + 40
        while time.monotonic() < deadline:
            probe = cs.eval_probe(cdp, 'returning')
            if probe and probe.get('ok'):
                break
            time.sleep(0.05)
        data = cdp.eval(VIEWPORT_JS, timeout=180)
        if not data or data.get('error'):
            record['failure'] = data.get('error') if data else 'no-result'
            return record
        record.update(data)
        frames = data.get('frames') or []
        steps = data.get('stepTimes') or []
        kits = data.get('kits') or []
        passes = data.get('concurrentPasses') or []
        record['summary'] = {
            'cards': data['cards'],
            'steps': data['steps'],
            'scroll_px': data['scrollHeight'],
            'guide_open_ms': round(data['openMs']),
            'scroll_total_ms': round(data['scrollTotal']),
            'step_median_ms': round(statistics.median(steps), 1) if steps else None,
            'step_p95_ms': pct(steps, 0.95),
            'step_max_ms': round(max(steps), 1) if steps else None,
            'frame_median_ms': round(statistics.median(frames), 1) if frames else None,
            'frame_p95_ms': pct(frames, 0.95),
            'frame_max_ms': round(max(frames), 1) if frames else None,
            'jank_frames_33': sum(1 for f in frames if f > 33.4),
            'jank_frames_50': sum(1 for f in frames if f > 50),
            'frames': len(frames),
            'kits_loaded': len(kits),
            'kit_bytes': sum(k['bytes'] for k in kits),
            'kit_total_ms': None,
            'concurrent_pass_min_ms': round(min(passes), 1) if passes else None,
            'concurrent_pass_median_ms': round(statistics.median(passes), 1) if passes else None,
            'concurrent_bytes': data.get('bytes'),
            'heap_mb': round((data.get('heap') or 0) / (1024 * 1024), 1) if data.get('heap') else None,
            'ext': data.get('ext'),
        }
        record['ok'] = True
        return record
    finally:
        try:
            proc.communicate(timeout=30)
        except subprocess.TimeoutExpired:
            proc.kill()
            proc.communicate()
        if cdp:
            cs.close_cdp(cdp)
        cs.force_stop(adb)
        adb.run('forward', '--remove', 'tcp:%d' % port, timeout=20)


def summarise(records):
    ok = [r for r in records if r['ok']]
    keys = ['guide_open_ms', 'scroll_total_ms', 'step_median_ms', 'step_p95_ms', 'step_max_ms',
            'frame_median_ms', 'frame_p95_ms', 'frame_max_ms', 'jank_frames_33',
            'jank_frames_50', 'frames', 'kits_loaded', 'kit_bytes', 'kit_total_ms',
            'concurrent_pass_min_ms', 'concurrent_pass_median_ms', 'concurrent_bytes',
            'heap_mb']
    out = {'runs': len(records), 'passed': len(ok)}
    for key in keys:
        values = [r['summary'].get(key) for r in ok if r['summary'].get(key) is not None]
        out[key] = round(statistics.median(values), 1) if values else None
    out['frames_total'] = sum(r['summary']['frames'] for r in ok)
    out['jank_pct'] = (round(100.0 * sum(r['summary']['jank_frames_33'] for r in ok)
                             / out['frames_total'], 1)
                       if out['frames_total'] else None)
    return out


def run_variant(args):
    cs = load_cold_start()
    apk = ROOT / VERSIONS[args.variant]
    adb = cs.Adb(cs.find_adb(), args.device)
    cs.choose_device(adb.path, args.device)
    if args.install:
        log('installing %s (%.1f MiB) ...' % (apk.name, apk.stat().st_size / (1024 * 1024)))
        result = adb.run('install', '-r', '-g', str(apk), timeout=300)
        if result.returncode != 0:
            raise SystemExit('install failed: %s' % (result.stdout or result.stderr))
    # A sleeping screen throttles requestAnimationFrame to about 1 Hz, which
    # would be read as decode jank, so the display is kept on for the whole run.
    old_timeout = cs.keep_awake(adb)
    records = []
    for run_number in range(1, args.runs + 1):
        log('==> %s run %d' % (args.variant, run_number))
        record = measure(cs, adb, args, run_number)
        records.append(record)
        if not record['ok']:
            log('    failed: %s' % record['failure'])
            continue
        s = record['summary']
        log('    guide open %s ms; scroll %s ms over %s steps (%s px)'
            % (s['guide_open_ms'], s['scroll_total_ms'], s['steps'], s['scroll_px']))
        log('    frames: median %s ms, p95 %s ms, max %s ms, >33ms %s of %s (%s%%)'
            % (s['frame_median_ms'], s['frame_p95_ms'], s['frame_max_ms'],
               s['jank_frames_33'], s['frames'],
               round(100.0 * s['jank_frames_33'] / s['frames'], 1) if s['frames'] else 0))
        log('    art revealed by the scroll: %s assets (%.2f MiB); '
            'concurrent 12-asset decode %s ms'
            % (s['kits_loaded'], (s['kit_bytes'] or 0) / (1024 * 1024),
               s['concurrent_pass_min_ms']))
    cs.restore_awake(adb, old_timeout)
    payload = {
        'schema': 1,
        'generated_at': datetime.now(timezone.utc).isoformat(),
        'variant': args.variant,
        'apk': VERSIONS[args.variant],
        'guide': GUIDE_ID,
        'device': cs.device_info(adb),
        'runs': records,
        'summary': summarise(records),
    }
    BENCH.mkdir(parents=True, exist_ok=True)
    out = BENCH / ('viewport-%s.json' % args.variant)
    out.write_text(json.dumps(payload, indent=2), encoding='utf-8')
    log('wrote %s' % out)
    log(json.dumps(payload['summary'], indent=2))
    return 0 if payload['summary']['passed'] == args.runs else 1


ROWS = [
    ('guide_open_ms', 'Guide open (cards painted)', 'ms'),
    ('scroll_total_ms', 'Scroll pass, whole guide', 'ms'),
    ('step_median_ms', 'Scroll step median', 'ms'),
    ('step_p95_ms', 'Scroll step p95', 'ms'),
    ('step_max_ms', 'Scroll step max', 'ms'),
    ('frame_median_ms', 'Frame interval median', 'ms'),
    ('frame_p95_ms', 'Frame interval p95', 'ms'),
    ('frame_max_ms', 'Frame interval max', 'ms'),
    ('jank_frames_33', 'Frames over 33 ms', 'count'),
    ('jank_pct', 'Share of frames over 33 ms', '%'),
    ('jank_frames_50', 'Frames over 50 ms', 'count'),
    ('kits_loaded', 'Art revealed by the scroll', 'count'),
    ('kit_bytes', 'Art bytes behind that viewport path', 'B'),
    ('concurrent_pass_min_ms', 'Concurrent 12-asset decode, best', 'ms'),
    ('concurrent_pass_median_ms', 'Concurrent 12-asset decode, median', 'ms'),
    ('concurrent_bytes', 'Concurrent sample bytes', 'B'),
]


def write_report(args):
    data = {}
    for name in VERSIONS:
        path = BENCH / ('viewport-%s.json' % name)
        if path.is_file():
            data[name] = json.loads(path.read_text(encoding='utf-8'))
    if len(data) != len(VERSIONS):
        raise SystemExit('missing results for: %s'
                         % ', '.join(n for n in VERSIONS if n not in data))
    lines = ['# Guide/scroll decode path: q90 vs PNG', '',
             'Generated: %s' % datetime.now(timezone.utc).isoformat(), '',
             'Guide `%s`, scrolled to the bottom in ~80%%-viewport steps. Decode cost '
             'is read from frame and step stalls on that path, plus a concurrent '
             'twelve-asset decode, instead of sequential all-asset decoding.'
             % GUIDE_ID, '',
             '| Metric | q90 | png |', '|---|---:|---:|']
    for key, label, unit in ROWS:
        cells = []
        for name in VERSIONS:
            value = data[name]['summary'].get(key)
            if value is None:
                cells.append('-')
            elif unit == 'B':
                cells.append('%.2f MiB' % (value / (1024 * 1024)))
            elif unit == '%':
                cells.append('%.1f%%' % value)
            else:
                cells.append('%s %s' % (value, unit))
        lines.append('| %s | %s |' % (label, ' | '.join(cells)))
    lines += ['', '| | q90 | png |', '|---|---:|---:|',
              '| Runs passed | %d/%d | %d/%d |' % (
                  data['q90']['summary']['passed'], data['q90']['summary']['runs'],
                  data['png']['summary']['passed'], data['png']['summary']['runs']),
              '| Art format | %s | %s |' % (
                  (data['q90']['runs'][0].get('summary') or {}).get('ext'),
                  (data['png']['runs'][0].get('summary') or {}).get('ext')),
              '']
    lines += ['## How to read it', '',
              '- Frame interval is the gap between animation frames while the guide '
              'is scrolled; a decode that blocks painting shows up as a long frame.',
              '- Scroll step is `scrollTop = y` to the next committed frame, so it '
              'includes whatever decode that newly visible art forced.',
              '- Concurrent decode fetches six thumbs and six sheets together and '
              'decodes them with `Promise.all`, best of two passes.',
              '- Emulator numbers: software rendering inflates everything; the '
              'q90-vs-png gap and its direction are the signal.']
    out = BENCH / 'viewport-report.md'
    out.write_text('\n'.join(lines) + '\n', encoding='utf-8')
    log('wrote %s' % out)
    print('\n'.join(lines))


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__,
                                     formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--variant', choices=sorted(VERSIONS))
    parser.add_argument('--runs', type=int, default=3)
    parser.add_argument('--device')
    parser.add_argument('--install', action='store_true')
    parser.add_argument('--report', action='store_true')
    args = parser.parse_args(argv)
    if args.report:
        write_report(args)
        return 0
    if not args.variant:
        parser.error('--variant is required unless --report is used')
    if not args.device:
        cs = load_cold_start()
        devices = [d for d in cs.list_devices(cs.find_adb()) if d['state'] == 'device']
        if len(devices) != 1:
            parser.error('pass --device when %d devices are attached' % len(devices))
        args.device = devices[0]['serial']
    return run_variant(args)


if __name__ == '__main__':
    sys.exit(main())
