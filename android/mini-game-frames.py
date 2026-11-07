#!/usr/bin/env python
"""Record the arcade mini games mid-play on a device with a screencast.

The games run for 40-45s, so a handful of stills would only ever show the
opening frame and the result card. This tool starts a devtools screencast per
game, lets a tiny in-page autoplayer actually play (strike on the dip, pop
bubbles, weave the runner), drains frames while it plays, and keeps frames from
across the round.

    python android/mini-game-frames.py
    python android/mini-game-frames.py --seconds 5     # shorter clips

Writes JPEGs plus index.json under
qa/releases/<version>/device/mini-games/<game>/ (git-ignored). Needs the app
running with WebView debugging on and adb available, like android/smoke-test.py.
"""

import argparse
import base64
import hashlib
import importlib.util
import json
import os
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
spec = importlib.util.spec_from_file_location('smoke', os.path.join(ROOT, 'android', 'smoke-test.py'))
smoke = importlib.util.module_from_spec(spec)
spec.loader.exec_module(smoke)

PORT = 9333
TARGET_FRACTIONS = (0.10, 0.28, 0.48, 0.68, 0.86)

AUTOPLAY = {
    'icefish': """(() => {
      if (window.__autoGame) clearInterval(window.__autoGame);
      window.__autoGame = setInterval(() => {
        const bobber = document.querySelector('.ice-bobber');
        if (bobber && bobber.classList.contains('dip')) {
          const btn = document.querySelector('[data-ice-strike]');
          if (btn) btn.click();
        }
      }, 110);
      return true;
    })()""",
    'bubble': """(() => {
      if (window.__autoGame) clearInterval(window.__autoGame);
      window.__autoGame = setInterval(() => {
        const bubbles = [...document.querySelectorAll('.bubble-dot')];
        if (bubbles.length) bubbles[bubbles.length - 1].click();
      }, 260);
      return true;
    })()""",
    'snowslide': """(() => {
      if (window.__autoGame) clearInterval(window.__autoGame);
      let dir = 1;
      window.__autoGame = setInterval(() => {
        const sel = dir > 0 ? '[data-slide-right]' : '[data-slide-left]';
        const btn = document.querySelector(sel);
        if (btn) btn.click();
        dir *= -1;
      }, 400);
      return true;
    })()""",
}

STOP = "(() => { if (window.__autoGame) { clearInterval(window.__autoGame); window.__autoGame = 0; } return true; })()"


def capture_game(c, kind, seconds, out_root, width, height):
    out_dir = os.path.join(out_root, kind)
    os.makedirs(out_dir, exist_ok=True)

    c.eval(STOP)
    c.eval("(() => { document.querySelectorAll('.overlay').forEach((o) => { try { o._closeCleanup && o._closeCleanup(); } catch (e) {} }); return true; })()")
    time.sleep(0.4)
    opened = c.eval("(() => { if (typeof openGame !== 'function') return { missing: true }; openGame('%s'); return { opened: true }; })()" % kind)
    time.sleep(0.6)
    ready = c.eval("(() => { const ov = document.querySelector('.game-overlay'); if (!ov) return { missing: true }; return { title: (ov.querySelector('.game-head h2') || {}).textContent || null, timer: (ov.querySelector('[data-timer]') || {}).textContent || null }; })()")
    if ready.get('missing'):
        return {'kind': kind, 'opened': opened, 'error': 'game overlay did not open'}

    c.eval(AUTOPLAY[kind])
    c.frames = []
    c.call('Page.startScreencast', {
        'format': 'jpeg', 'quality': 80,
        'maxWidth': width, 'maxHeight': height, 'everyNthFrame': 1,
    })
    started = time.time()
    c.screencast_pump(seconds)
    c.call('Page.stopScreencast')
    c.eval(STOP)

    round_state = c.eval("(() => { const ov = document.querySelector('.game-overlay'); if (!ov) return { missing: true }; return { score: (ov.querySelector('[data-score]') || {}).textContent || null, timer: (ov.querySelector('[data-timer]') || {}).textContent || null, result: !!ov.querySelector('.game-result'), nodes: ov.querySelectorAll('[data-board] *').length }; })()")
    c.eval("(() => { document.querySelector('.game-overlay [data-quit]')?.click(); return true; })()")
    time.sleep(0.5)

    raw = c.frames
    unique = []
    seen = set()
    for frame in raw:
        digest = hashlib.md5(frame['data'].encode()).hexdigest()
        if digest in seen:
            continue
        seen.add(digest)
        unique.append({'t': round(frame['t'] - started, 3), 'digest': digest, 'data': frame['data']})

    saved = []
    for fraction in TARGET_FRACTIONS:
        if not unique:
            break
        target = fraction * seconds
        best = min(unique, key=lambda f: abs(f['t'] - target))
        if any(best['digest'] == item['digest'] for item in saved):
            continue
        path = os.path.join(out_dir, '%s-%04dms.jpg' % (kind, int(round(best['t'] * 1000))))
        with open(path, 'wb') as fh:
            fh.write(base64.b64decode(best['data']))
        saved.append({'digest': best['digest'], 'at': best['t'], 'file': os.path.basename(path), 'bytes': os.path.getsize(path)})

    index = {
        'kind': kind,
        'title': ready.get('title'),
        'seconds': seconds,
        'framesReceived': len(raw),
        'framesUnique': len(unique),
        'framesSaved': [{k: v for k, v in item.items() if k != 'digest'} for item in saved],
        'roundState': round_state,
    }
    with open(os.path.join(out_dir, 'index.json'), 'w', encoding='utf-8') as fh:
        json.dump(index, fh, indent=2)
    return index


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--seconds', type=float, default=7.0, help='capture length per game')
    parser.add_argument('--games', default='icefish,bubble,snowslide')
    args = parser.parse_args()

    adb = smoke.find_adb()
    if not adb:
        sys.exit('adb not found')
    smoke.wake_device(adb)

    c = smoke.open_socket(adb, PORT)
    for domain in ('Runtime', 'Log', 'Page'):
        c.call(domain + '.enable')
    if not smoke.wait_for_app(c, 25):
        sys.exit('app did not come up')
    time.sleep(1.0)

    info = c.eval("(() => ({ version: APP_VERSION, size: [innerWidth, innerHeight], started: !!state.started, active: typeof activeSprite === 'function' ? !!activeSprite() : false }))()")
    version = str(info.get('version') or 'unknown')
    width, height = info['size']
    if not info.get('started') or not info.get('active'):
        sys.exit('app has no active Hollow to play with')
    out_root = os.path.join(ROOT, 'qa', 'releases', version, 'device', 'mini-games')
    os.makedirs(out_root, exist_ok=True)

    report = {'version': version, 'viewport': [width, height], 'seconds': args.seconds, 'games': []}
    for kind in [g.strip() for g in args.games.split(',') if g.strip()]:
        print('capturing', kind, flush=True)
        report['games'].append(capture_game(c, kind, args.seconds, out_root, width, height))

    report['console'] = [list(e) for e in c.events][:10]
    with open(os.path.join(out_root, 'index.json'), 'w', encoding='utf-8') as fh:
        json.dump(report, fh, indent=2)
    print(json.dumps(report, indent=2), flush=True)


if __name__ == '__main__':
    main()
