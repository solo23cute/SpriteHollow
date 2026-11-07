#!/usr/bin/env python
"""Capture the evolution sequence on a device as a stream of frames.

Page.captureScreenshot is too slow for a 2.4s animation: encoding one full-screen
PNG takes about as long as the sequence itself, so stills always land on the
result panel. Page.startScreencast delivers frames as devtools events instead.

WebView screencast only manages a few frames per second, which is still too
coarse for a 2.4s run, so the tool also dilates the page clock while capturing:
Date.now() is scaled down, which stretches the JS timeline to EVO_SLOW times its
normal length. CSS keeps running at real speed, so the stage layer (rays, motes,
flash) is captured at its normal look, just with far more sampling around it.
The clock and sound setting are restored afterwards.

    python android/evolution-frames.py
    EVO_SLOW=4 python android/evolution-frames.py     # slower, more frames

Writes JPEGs and index.json under qa/releases/<version>/device/evolution-frames/
(the qa archive is git-ignored). Needs the app running with WebView debugging on
and adb available, exactly like android/smoke-test.py.
"""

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
SLOW = max(1.0, float(os.environ.get('EVO_SLOW') or 3.0))
RUN_SECONDS = 2.4 * SLOW
# Fractions of the run worth keeping: gather, charge, the morph beat at 45%,
# the new form settling, and the result reveal.
TARGET_FRACTIONS = (0.14, 0.28, 0.42, 0.48, 0.62, 0.78, 0.92)

TRIGGER_JS = """(() => {
  const s = activeSprite();
  if (!s) return false;
  const realNow = Date.now.bind(Date);
  window.__evoRealNow = realNow;
  window.__evoBase = realNow();
  window.__evoSlow = %s;
  window.__evoStartEpoch = performance.timeOrigin + performance.now();
  /* Divide, so the page clock advances SLOW times slower than real time. */
  Date.now = () => window.__evoBase + (realNow() - window.__evoBase) / window.__evoSlow;
  window.__evoSoundBefore = state.theme.sound;
  state.theme.sound = false;
  const to = s.stage === 'egg' ? 'baby' : s.stage;
  playEvolution({ kind: 'stage', spriteId: s.id, from: 'baby', to });
  return true;
})()"""

RESTORE_JS = """(() => {
  if (window.__evoRealNow) { Date.now = window.__evoRealNow; delete window.__evoRealNow; }
  if ('__evoSoundBefore' in window) { state.theme.sound = window.__evoSoundBefore; delete window.__evoSoundBefore; }
  delete window.__evoSlow;
  delete window.__evoStartEpoch;
  return true;
})()"""


def main():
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
    c.eval("(() => { document.querySelectorAll('.overlay').forEach((o) => { try { o._closeCleanup && o._closeCleanup(); } catch (e) {} }); return true; })()")
    time.sleep(0.4)

    info = c.eval("(() => ({ version: APP_VERSION, size: [innerWidth, innerHeight], "
                  "stage: activeSprite() ? activeSprite().stage : null }))()")
    version = str(info.get('version') or 'unknown')
    width, height = info['size']
    out_dir = os.path.join(ROOT, 'qa', 'releases', version, 'device', 'evolution-frames')
    os.makedirs(out_dir, exist_ok=True)

    c.frames = []
    c.call('Page.startScreencast', {
        'format': 'jpeg', 'quality': 80,
        'maxWidth': width, 'maxHeight': height, 'everyNthFrame': 1,
    })
    started = time.time()
    start_epoch = float(c.eval('performance.timeOrigin + performance.now()')) / 1000.0
    c.eval(TRIGGER_JS % SLOW)
    c.screencast_pump(RUN_SECONDS + 1.2)
    c.call('Page.stopScreencast')
    c.eval(RESTORE_JS)

    raw = c.frames
    unique = []
    seen = set()
    for frame in raw:
        digest = hashlib.md5(frame['data'].encode()).hexdigest()
        if digest in seen:
            continue
        seen.add(digest)
        # Screencast timestamps are epoch seconds set when Chrome rendered the
        # frame, so they ignore the receipt lag that receipt time carries.
        stamp = frame.get('ts')
        if isinstance(stamp, (int, float)) and 1e9 < stamp < 1e10:
            at = stamp - start_epoch
        else:
            at = frame['t'] - started
        unique.append({'t': round(at, 3), 'digest': digest, 'data': frame['data']})

    picked = []
    for fraction in TARGET_FRACTIONS:
        target = fraction * RUN_SECONDS
        if not unique:
            break
        best = min(unique, key=lambda f: abs(f['t'] - target))
        if any(best['digest'] == item['digest'] for item in picked):
            continue
        picked.append(best)

    saved = []
    for frame in sorted(picked, key=lambda f: f['t']):
        path = os.path.join(out_dir, 'evo-%04dms.jpg' % int(round(frame['t'] * 1000)))
        with open(path, 'wb') as fh:
            fh.write(base64.b64decode(frame['data']))
        saved.append({'at': frame['t'], 'file': os.path.basename(path), 'bytes': os.path.getsize(path)})

    state = c.eval("(() => { const ov = document.querySelector('.overlay-evo'); return { overlay: !!ov, "
                   "result: !!ov && !!ov.querySelector('.evo-result-head'), "
                   "stageLayer: !!(ov && ov.querySelector('.evo-seq-rays')), "
                   "cueCleared: Sfx._evolutionNodes === null }; })()")
    if state.get('result'):
        c.eval("document.querySelector('.overlay-evo [data-evo-pop-ok]')?.click()")

    index = {
        'version': version,
        'viewport': [width, height],
        'spriteStage': info.get('stage'),
        'slowFactor': SLOW,
        'runSeconds': round(RUN_SECONDS, 2),
        'framesReceived': len(raw),
        'framesUnique': len(unique),
        'framesSaved': saved,
        'finalState': state,
        'console': [list(e) for e in c.events][:10],
    }
    with open(os.path.join(out_dir, 'index.json'), 'w', encoding='utf-8') as fh:
        json.dump(index, fh, indent=2)
    print(json.dumps(index, indent=2), flush=True)


if __name__ == '__main__':
    main()
