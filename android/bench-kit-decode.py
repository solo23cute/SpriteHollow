#!/usr/bin/env python
"""Fixed-asset decode benchmark for the three kit encodings.

The guide load in bench.py decodes whatever the guide draws, once, in page
order, so its per-asset numbers mix ordering, cache state and one-off warmup.
This measures a fixed sample instead -- six thumbs and six sheets from the same
kit family -- decoding each five times and keeping the best time, which is what
"how expensive is this format to decode" should mean.

    python android/bench-kit-decode.py --variant png --install
    python android/bench-kit-decode.py --variant q90 --install
    python android/bench-kit-decode.py --variant lossless --install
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
REPEATS = 5

VERSIONS = {
    'lossless': 'SpriteHollow-release.apk',
    'q90': 'qa/q90/SpriteHollow-q90-prototype.apk',
    'png': 'qa/q90/SpriteHollow-png-prototype.apk',
}

DECODE_JS = r"""
(async () => {
  const urls = [];
  for (let slot = 0; slot < 6; slot += 1) {
    urls.push(lumiKitAsset('fin-' + slot, 'thumb'));
    urls.push(lumiKitAsset('fin-' + slot, 'sheet'));
  }
  const blobs = [];
  for (const url of urls) {
    const response = await fetch(url);
    blobs.push(await response.blob());
  }
  // One untimed pass so no asset pays first-touch image pipeline setup.
  for (const blob of blobs) {
    const warm = await createImageBitmap(blob);
    warm.close();
  }
  const results = [];
  for (let index = 0; index < blobs.length; index += 1) {
    const times = [];
    let size = { w: 0, h: 0 };
    for (let repeat = 0; repeat < REPEATS; repeat += 1) {
      const start = performance.now();
      const bitmap = await createImageBitmap(blobs[index]);
      times.push(performance.now() - start);
      size = { w: bitmap.width, h: bitmap.height };
      bitmap.close();
    }
    results.push({ url: urls[index], bytes: blobs[index].size, w: size.w, h: size.h,
                   times, best: Math.min.apply(null, times) });
  }
  return {
    ext: window.LUMI_KIT_EXT,
    results,
    heap_bytes: (performance.memory && performance.memory.usedJSHeapSize) || null
  };
})()
""" .replace('REPEATS', str(REPEATS))


def load_cold_start():
    spec = importlib.util.spec_from_file_location('sh_cold_start', COLD_START)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def log(message=''):
    print(message, flush=True)


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__,
                                     formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--variant', choices=sorted(VERSIONS), required=True)
    parser.add_argument('--device')
    parser.add_argument('--install', action='store_true',
                        help='install the variant APK before measuring')
    args = parser.parse_args(argv)

    cs = load_cold_start()
    adb_path = cs.find_adb()
    if not args.device:
        devices = [d for d in cs.list_devices(adb_path) if d['state'] == 'device']
        if len(devices) != 1:
            raise SystemExit('pass --device when %d devices are attached' % len(devices))
        args.device = devices[0]['serial']
    adb = cs.Adb(adb_path, args.device)

    apk = ROOT / VERSIONS[args.variant]
    if args.install:
        log('installing %s (%.1f MiB) ...'
            % (apk.name, apk.stat().st_size / (1024 * 1024)))
        result = adb.run('install', '-r', '-g', str(apk), timeout=300)
        if result.returncode != 0:
            raise SystemExit('install failed: %s' % (result.stdout or result.stderr))

    cs.force_stop(adb)
    port = cs.free_port()
    proc = subprocess.Popen(
        [adb.path, '-s', adb.serial, 'shell', 'am', 'start', '-W', '-n', cs.COMPONENT],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    cdp = None
    try:
        cdp, _pid = cs.connect_webview(adb, port)
        deadline = time.monotonic() + 40
        while time.monotonic() < deadline:
            probe = cs.eval_probe(cdp, 'returning')
            if probe and probe.get('ok'):
                break
            time.sleep(0.05)
        data = cdp.eval(DECODE_JS, timeout=180)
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

    if not data or not data.get('results'):
        raise SystemExit('decode benchmark produced no results')
    results = data['results']
    thumbs = [r for r in results if r['url'].endswith('thumb.' + data['ext'])]
    sheets = [r for r in results if r['url'].endswith('sheet.' + data['ext'])]

    def stats(rows):
        best = [r['best'] for r in rows]
        return {
            'n': len(rows),
            'median_best_ms': round(statistics.median(best), 2) if best else None,
            'p95_best_ms': round(sorted(best)[int(round(0.95 * (len(best) - 1)))], 2) if best else None,
            'max_best_ms': round(max(best), 2) if best else None,
            'bytes': sum(r['bytes'] for r in rows),
        }

    payload = {
        'schema': 1,
        'generated_at': datetime.now(timezone.utc).isoformat(),
        'variant': args.variant,
        'apk': VERSIONS[args.variant],
        'ext': data['ext'],
        'repeats': REPEATS,
        'device': cs.device_info(adb),
        'all': stats(results),
        'thumbs': stats(thumbs),
        'sheets': stats(sheets),
        'assets': results,
        'heap_bytes': data.get('heap_bytes'),
    }
    BENCH.mkdir(parents=True, exist_ok=True)
    out = BENCH / ('decode-%s.json' % args.variant)
    out.write_text(json.dumps(payload, indent=2), encoding='utf-8')
    log('%s (ext %s): %d assets, %d bytes' % (args.variant, data['ext'], len(results),
                                              payload['all']['bytes']))
    for group in ('thumbs', 'sheets', 'all'):
        s = payload[group]
        log('  %-6s n=%d median best %.2f ms, p95 %.2f ms, max %.2f ms, %.2f MiB'
            % (group, s['n'], s['median_best_ms'], s['p95_best_ms'], s['max_best_ms'],
               s['bytes'] / (1024 * 1024)))
    log('wrote %s' % out)
    return 0


if __name__ == '__main__':
    sys.exit(main())
