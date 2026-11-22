#!/usr/bin/env python
"""Measure Sprite Hollow's cold-start phases on a real Android phone.

Three states are reported separately and are never mixed:

* boot-splash time -- the app's own title splash. It starts at the host launch
  command and ends when the `.boot-screen` element is removed.
* first-interactive time -- the first moment the primary control of the screen
  behind the splash is visible, enabled, and hit-testable at its centre, with no
  boot or loading overlay covering it. On a fresh install that control is the
  first starter egg; on a returning save it is the Home tab, after `App.ready`.
* upgrade cold start -- a cold launch of the new APK after it was installed over
  a returning save written by the previous release, with the app data intact.

Run it without a phone first to see the safety gates:

    python android/cold-start.py --help
    python android/cold-start.py --list-devices

Check the save before a build, without touching it (what the release script
runs first):

    python android/cold-start.py --device <serial> --preflight

Returning save (never clears or uninstalls anything):

    python android/cold-start.py --device <serial> --mode returning

Fresh install (double-gated destructive run on a test phone):

    python android/cold-start.py --device <serial> --mode fresh \
        --allow-data-clear --confirm-data-clear <serial>

All three states, seeding the tracked v2 fixture after the fresh run and again
before the upgrade:

    python android/cold-start.py --device <serial> --mode all \
        --apk SpriteHollow-release.apk \
        --previous-apk SpriteHollow-v4.9.69-release.apk \
        --allow-data-clear --confirm-data-clear <serial>

Upgrade alone (uninstall, install the previous release, seed a returning save,
then install the new APK over it and measure that launch):

    python android/cold-start.py --device <serial> --mode upgrade \
        --previous-apk SpriteHollow-v4.9.69-release.apk \
        --allow-data-clear --confirm-data-clear <serial>

`--no-devtools` measures without attaching a devtools client at all: the graded
phases are Android's own first-frame and window-focus events plus new ANRs,
read from logcat. Seeding and state verification still happen in separate,
untimed launches. A fresh install removes the app and its data with
`adb uninstall`; there is no other way to get a true first-run launch. The harness refuses that unless both
the flag and the exact serial are supplied. Returning mode never clears data.
Artifacts go under qa/cold-start/<timestamp>/ (already git-ignored).
"""

import argparse
import hashlib
import importlib.util
import json
import os
import re
import shutil
import socket
import statistics
import subprocess
import sys
import time
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

PACKAGE = 'com.spritehollow.game'
COMPONENT = 'com.spritehollow.game/.MainActivity'
SAVE_KEY = 'sprite-hollow.save.v2'
SAVE_SLOT_POINTER_KEY = 'sprite-hollow.slot.active'
PROJECT_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_APK = PROJECT_ROOT / 'SpriteHollow-release.apk'
DEFAULT_SAVE = PROJECT_ROOT / 'tests' / 'fixtures' / 'saves' / 'legacy-compat-current.json'
DEFAULT_OUTPUT = PROJECT_ROOT / 'qa' / 'cold-start'
DEFAULT_BASELINE = Path(__file__).resolve().parent / 'cold-start-baseline.json'
PROBE_TIMEOUT = 5.0
INPUT_PROBE_TIMEOUT_MS = 600

# Metrics the release gate compares. Each limit is baseline_median * (1 + rel)
# + abs_ms, so a small absolute jitter on a fast phone is tolerated while a real
# regression on a slow one is not. A baseline file may override them.
# Boot splash and first-interactive need a devtools client; am_total/focus/ANR
# are Android's own markers and are recorded in both modes. A state is graded
# only on the metrics its baseline actually holds, so a devtools-free baseline
# never silently loses a metric to a devtools run and vice versa.
GATE_METRICS = ('boot_splash_ms', 'first_interactive_ms', 'input_focus_margin_ms',
                'am_total_ms', 'focus_event_ms', 'focus_transition_ms')
GATE_DEFAULT_THRESHOLDS = {
    'boot_splash_ms': {'rel': 0.15, 'abs_ms': 300},
    'first_interactive_ms': {'rel': 0.15, 'abs_ms': 400},
    'input_focus_margin_ms': {'rel': 0.50, 'abs_ms': 150},
    'am_total_ms': {'rel': 0.15, 'abs_ms': 300},
    'focus_event_ms': {'rel': 0.15, 'abs_ms': 300},
    'focus_transition_ms': {'rel': 0.50, 'abs_ms': 150},
}
STATES = ('fresh', 'returning', 'upgrade')


def log(message=''):
    print(message, flush=True)


def fail(message, code=2):
    log('ERROR: ' + message)
    raise SystemExit(code)


def find_adb():
    sdk = os.environ.get('ANDROID_SDK_ROOT') or os.environ.get('ANDROID_HOME')
    exe = 'adb.exe' if os.name == 'nt' else 'adb'
    candidates = []
    if sdk:
        candidates.append(os.path.join(sdk, 'platform-tools', exe))
    local = os.environ.get('LOCALAPPDATA')
    if local:
        candidates.append(os.path.join(local, 'Android', 'Sdk', 'platform-tools', exe))
    candidates.append(os.path.join(os.path.expanduser('~'), 'AppData', 'Local',
                                   'Android', 'Sdk', 'platform-tools', exe))
    found = shutil.which(exe)
    if found:
        candidates.append(found)
    for path in candidates:
        try:
            subprocess.run([path, 'version'], capture_output=True, check=True)
            return path
        except (OSError, subprocess.CalledProcessError):
            continue
    fail('adb was not found. Set ANDROID_SDK_ROOT or put platform-tools on PATH.')


class Adb:
    def __init__(self, path, serial):
        self.path = path
        self.serial = serial

    def run(self, *args, timeout=60, check=False):
        cmd = [self.path, '-s', self.serial] + [str(a) for a in args]
        try:
            result = subprocess.run(cmd, capture_output=True, text=True,
                                    encoding='utf-8', errors='replace',
                                    timeout=timeout)
        except subprocess.TimeoutExpired:
            fail('adb command timed out after %ss: %s' % (timeout, ' '.join(cmd[3:])))
        if check and result.returncode != 0:
            fail('adb command failed (%s): %s\n%s'
                 % (result.returncode, ' '.join(cmd[3:]),
                    (result.stderr or result.stdout).strip()[:2000]))
        return result

    def shell(self, *args, timeout=60, check=False):
        return self.run('shell', *args, timeout=timeout, check=check)

    def text(self, *args, timeout=60):
        return self.shell(*args, timeout=timeout).stdout.strip()


def list_devices(adb_path):
    result = subprocess.run([adb_path, 'devices', '-l'], capture_output=True,
                            text=True, encoding='utf-8', errors='replace',
                            timeout=30)
    devices = []
    for line in result.stdout.splitlines():
        line = line.strip()
        if not line or line.startswith('List of devices'):
            continue
        parts = line.split()
        if len(parts) < 2:
            continue
        state = parts[1]
        extra = {}
        for item in parts[2:]:
            if ':' in item:
                key, value = item.split(':', 1)
                extra[key] = value
        devices.append({'serial': parts[0], 'state': state, **extra})
    return devices


def choose_device(adb_path, serial):
    devices = list_devices(adb_path)
    if not devices:
        fail('No adb devices attached. Connect the phone, enable USB or wireless '
             'debugging, then run --list-devices.')
    for device in devices:
        if device['serial'] == serial:
            if device['state'] != 'device':
                fail('Device %s is %s. Unlock it and authorise this computer.'
                     % (serial, device['state']))
            return device
    known = ', '.join('%s (%s)' % (d['serial'], d['state']) for d in devices)
    fail('Device %s was not found. Attached: %s' % (serial, known))


def get_prop(adb, name):
    return adb.text('getprop', name)


def device_info(adb):
    props = {}
    for name in ('ro.product.manufacturer', 'ro.product.model', 'ro.product.device',
                 'ro.build.version.release', 'ro.build.version.sdk', 'ro.kernel.qemu',
                 'ro.boot.qemu'):
        props[name] = get_prop(adb, name)
    qemu = props.get('ro.kernel.qemu') == '1' or props.get('ro.boot.qemu') == '1'
    return {
        'serial': adb.serial,
        'manufacturer': props.get('ro.product.manufacturer', ''),
        'model': props.get('ro.product.model', ''),
        'device': props.get('ro.product.device', ''),
        'android_release': props.get('ro.build.version.release', ''),
        'android_sdk': props.get('ro.build.version.sdk', ''),
        'emulator': qemu or adb.serial.startswith('emulator-'),
        'wm_size': ' '.join(adb.text('wm', 'size').split()),
        'wm_density': ' '.join(adb.text('wm', 'density').split()),
    }


def installed_version(adb):
    out = adb.shell('dumpsys', 'package', PACKAGE, timeout=30).stdout
    match = re.search(r'versionName=([^\s]+)', out)
    code = re.search(r'versionCode=(\d+)', out)
    if not match:
        return None
    return {'versionName': match.group(1),
            'versionCode': code.group(1) if code else None}


def clear_logcat(adb):
    # `-b all` includes the events buffer, where the focus and ANR markers live.
    adb.run('logcat', '-b', 'all', '-c', timeout=20)


def dump_logcat(adb, path):
    # Epoch stamps so the app's own startup marks share a clock with the events
    # buffer (`wm_create_activity`), not just with each other.
    result = adb.run('logcat', '-d', '-v', 'epoch', '-t', '4000', timeout=45)
    path.write_text(result.stdout or result.stderr, encoding='utf-8', errors='replace')
    return path.stat().st_size


def dump_events(adb, path):
    result = adb.run('logcat', '-d', '-b', 'events', '-v', 'epoch', timeout=45)
    text = result.stdout or result.stderr
    path.write_text(text, encoding='utf-8', errors='replace')
    return text


def screencap(adb, path):
    """Capture the device screen without a devtools client, after the clock stops."""
    try:
        result = subprocess.run(
            [adb.path, '-s', adb.serial, 'exec-out', 'screencap', '-p'],
            capture_output=True, timeout=60)
    except (OSError, subprocess.TimeoutExpired):
        return False
    if result.returncode != 0 or not result.stdout.startswith(b'\x89PNG'):
        return False
    path.write_bytes(result.stdout)
    return True


def force_stop(adb):
    adb.shell('am', 'force-stop', PACKAGE, timeout=30)
    deadline = time.monotonic() + 8
    while time.monotonic() < deadline:
        pid = adb.text('pidof', PACKAGE, timeout=10)
        if not pid:
            return
        time.sleep(0.1)
    fail('The app did not stop after am force-stop; a screen recorder or debugger '
         'may be holding it open.')


def install_apk(adb, apk):
    if not apk.is_file():
        fail('APK not found: %s' % apk)
    log('installing %s (%.1f MiB) ...' % (apk, apk.stat().st_size / (1024 * 1024)))
    result = adb.run('install', '-r', '-g', str(apk), timeout=300)
    text = (result.stdout or '') + (result.stderr or '')
    if result.returncode != 0 or 'Success' not in text:
        fail('adb install failed:\n%s' % text.strip()[:3000])
    # -g grants POST_NOTIFICATIONS on current Android; this fallback keeps the
    # permission dialog from covering the intro on a first launch.
    adb.shell('pm', 'grant', PACKAGE, 'android.permission.POST_NOTIFICATIONS',
              timeout=20)


def uninstall_app(adb):
    log('uninstalling %s (this removes its save) ...' % PACKAGE)
    result = adb.run('uninstall', PACKAGE, timeout=120)
    text = (result.stdout or '') + (result.stderr or '')
    if result.returncode != 0 and 'not installed' not in text.lower():
        fail('adb uninstall failed:\n%s' % text.strip()[:3000])


def keep_awake(adb):
    """Wake the device and remember the timeout so it can be restored."""
    old = adb.text('settings', 'get', 'system', 'screen_off_timeout', timeout=20)
    adb.shell('input', 'keyevent', 'KEYCODE_WAKEUP', timeout=20)
    adb.shell('wm', 'dismiss-keyguard', timeout=20)
    adb.shell('settings', 'put', 'system', 'screen_off_timeout', '1800000',
              timeout=20)
    adb.shell('svc', 'power', 'stayon', 'true', timeout=20)
    return old if old.isdigit() else None


def restore_awake(adb, old_timeout):
    if old_timeout:
        adb.shell('settings', 'put', 'system', 'screen_off_timeout', old_timeout,
                  timeout=20)
    adb.shell('svc', 'power', 'stayon', 'false', timeout=20)


def free_port():
    sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    try:
        sock.bind(('127.0.0.1', 0))
        return sock.getsockname()[1]
    finally:
        sock.close()


def load_smoke_module():
    path = Path(__file__).with_name('smoke-test.py')
    spec = importlib.util.spec_from_file_location('spritehollow_smoke', path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def collect_targets(port, attempts=250, pause=0.02):
    last = None
    for _ in range(attempts):
        try:
            with urllib.request.urlopen('http://127.0.0.1:%d/json' % port,
                                        timeout=1) as response:
                return json.load(response)
        except OSError as exc:
            last = exc
            time.sleep(pause)
    raise ConnectionError('no WebView target on port %d (%s)' % (port, last))


def connect_webview(adb, port):
    """Forward and connect as soon as the WebView process exists.

    The boot splash only lives for about 1.5s, so this must not wait for the
    activity to finish launching. A single on-device loop polls for the pid,
    then adb forward opens the devtools socket for that pid.
    """
    adb.run('forward', '--remove', 'tcp:%d' % port, timeout=20)
    loop = ('i=0; while [ $i -lt 400 ]; do '
            'p=$(pidof %s); if [ -n "$p" ]; then echo "$p"; exit 0; fi; '
            'i=$((i+1)); sleep 0.05; done; exit 1' % PACKAGE)
    pid_result = adb.shell(loop, timeout=30)
    pid = (pid_result.stdout or '').strip().split()[0] if pid_result.stdout.strip() else ''
    if not pid:
        raise ConnectionError('the app process did not start')
    adb.run('forward', 'tcp:%d' % port,
            'localabstract:webview_devtools_remote_%s' % pid, timeout=20)
    targets = collect_targets(port)
    pages = [t for t in targets if t.get('type') == 'page']
    if not pages:
        raise ConnectionError('the WebView has no page target')
    page = next((t for t in pages if 'index.html' in (t.get('url') or '')), pages[0])
    smoke = load_smoke_module()
    cdp = smoke.CDP(page['webSocketDebuggerUrl'])
    return cdp, pid


def close_cdp(cdp):
    try:
        cdp.sock.close()
    except Exception:
        pass


def probe_js(mode):
    return r"""
(() => {
  const mode = %s;
  const sel = mode === 'fresh'
    ? '.intro-pick[data-starter="0"]'
    : '.tabbar .tab[data-tab="hollow"]';
  const boot = document.querySelector('.boot-screen');
  const load = document.querySelector('.load-screen');
  const intro = document.querySelector('.intro');
  const tabbar = document.querySelector('.tabbar');
  const el = document.querySelector(sel);
  let rect = null, style = null, hit = null;
  let visible = false, hitTest = false, enabled = false;
  const describe = (node) => node
    ? (node.tagName || '').toLowerCase()
      + (typeof node.className === 'string' && node.className
        ? '.' + node.className.trim().split(/\s+/).join('.') : '')
    : null;
  if (el) {
    rect = el.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    hit = (x >= 0 && y >= 0 && x < innerWidth && y < innerHeight)
      ? document.elementFromPoint(x, y) : null;
    style = getComputedStyle(el);
    visible = rect.width >= 24 && rect.height >= 24
      && rect.right > 0 && rect.bottom > 0
      && rect.left < innerWidth && rect.top < innerHeight;
    hitTest = !!hit && (hit === el || el.contains(hit));
    enabled = !el.disabled && style.visibility !== 'hidden'
      && style.display !== 'none' && style.pointerEvents !== 'none'
      && Number(style.opacity) > 0.05;
  }
  const appReady = typeof App !== 'undefined' && App.ready === true;
  const liveState = (typeof state !== 'undefined' && state) ? state : null;
  const started = liveState ? liveState.started === true : null;
  const tourSeen = liveState && liveState.seen ? liveState.seen.tour === true : null;
  const spriteCount = liveState && Array.isArray(liveState.sprites)
    ? liveState.sprites.length : null;
  const ready = mode === 'fresh' ? true : appReady;
  const ok = !!el && visible && hitTest && enabled && ready && !boot && !load;
  return {
    ok: ok, mode: mode, boot: !!boot, load: !!load,
    intro: !!intro, tabbar: !!tabbar, appReady: appReady,
    started: started, tourSeen: tourSeen, spriteCount: spriteCount,
    readyState: document.readyState, now: performance.now(),
    href: location.href,
    rect: rect ? {x: +rect.x.toFixed(1), y: +rect.y.toFixed(1),
                  w: +rect.width.toFixed(1), h: +rect.height.toFixed(1)} : null,
    visible: visible, hitTest: hitTest, enabled: enabled,
    hit: describe(hit),
    why: ok ? '' : (!el ? 'control-missing'
      : !visible ? 'control-not-visible'
      : !hitTest ? 'control-covered'
      : !enabled ? 'control-disabled'
      : !ready ? 'app-not-ready'
      : boot ? 'boot-screen'
      : load ? 'loading-screen' : 'unknown')
  };
})()
""" % json.dumps(mode)


def eval_probe(cdp, mode):
    try:
        return cdp.eval(probe_js(mode), timeout=PROBE_TIMEOUT)
    except (TimeoutError, ConnectionError, RuntimeError, OSError, ValueError):
        return None


def screenshot(cdp, path, timeout=90):
    try:
        cdp.shot(str(path), timeout=timeout)
        return path.stat().st_size > 0
    except Exception:
        return False


def input_probe_arm_js():
    """Arm a one-shot capture listener for the first pointer event.

    The listener swallows the event before any app handler runs, so measuring
    input readiness never navigates, taps a control, or changes the save. It is
    installed when the WebView attaches, which is earlier than any app listener,
    so stopImmediatePropagation() really does get there first.
    """
    return r"""
(() => {
  const existing = window.__shInputProbe;
  if (existing) {
    existing.seen = 0; existing.at = 0; existing.events = 0;
    return { armed: true, reused: true };
  }
  const probe = { seen: 0, at: 0, events: 0 };
  window.__shInputProbe = probe;
  const onDown = (event) => {
    probe.events += 1;
    if (!probe.seen) { probe.seen = 1; probe.at = performance.now(); }
    event.preventDefault();
    event.stopImmediatePropagation();
  };
  ['pointerdown', 'mousedown', 'touchstart'].forEach((name) =>
    window.addEventListener(name, onDown, true));
  return { armed: true, reused: false };
})()
"""


def arm_input_probe(cdp):
    try:
        return cdp.eval(input_probe_arm_js(), timeout=PROBE_TIMEOUT)
    except (TimeoutError, ConnectionError, RuntimeError, OSError, ValueError):
        return None


def measure_input_focus(cdp, first_data, timeout_ms=INPUT_PROBE_TIMEOUT_MS):
    """Tap the control that just became interactive and time the page's receipt.

    Returns (host_monotonic_time_or_None, detail). The tap is dispatched at the
    control's centre straight after first-interactive is detected, so the margin
    it reports is the remaining main-thread slack, not screenshot overhead.
    """
    rect = (first_data or {}).get('rect') or {}
    try:
        x = float(rect.get('x')) + float(rect.get('w')) / 2
        y = float(rect.get('y')) + float(rect.get('h')) / 2
    except (TypeError, ValueError):
        return None, {'seen': False, 'error': 'no-rect'}
    detail = {'x': round(x, 1), 'y': round(y, 1), 'seen': False}
    pressed = {'type': 'mousePressed', 'x': x, 'y': y, 'button': 'left',
               'buttons': 1, 'clickCount': 1}
    released = dict(pressed, type='mouseReleased', buttons=0)
    try:
        cdp.call('Input.dispatchMouseEvent', pressed, timeout=PROBE_TIMEOUT)
        detail['pressed'] = True
    except Exception as exc:
        detail['pressed'] = False
        detail['dispatch_error'] = str(exc)[:200]
    try:
        cdp.call('Input.dispatchMouseEvent', released, timeout=PROBE_TIMEOUT)
    except Exception:
        pass
    deadline = time.monotonic() + timeout_ms / 1000.0
    while time.monotonic() < deadline:
        try:
            seen = cdp.eval('window.__shInputProbe ? window.__shInputProbe.seen : -1',
                            timeout=PROBE_TIMEOUT)
        except Exception:
            seen = 0
        if seen and int(seen) > 0:
            detail['seen'] = True
            # The page stamps the receipt in its own clock, so the margin does
            # not include CDP transport or this polling round trip.
            try:
                at = cdp.eval('window.__shInputProbe ? window.__shInputProbe.at : 0',
                              timeout=PROBE_TIMEOUT)
                detail['page_ms'] = float(at)
            except Exception:
                pass
            return time.monotonic(), detail
        time.sleep(0.01)
    return None, detail


def parse_am_total(text):
    match = re.search(r'TotalTime:\s*(\d+)', text or '')
    return int(match.group(1)) if match else None


# logcat right-aligns the epoch column, so every real line starts with spaces.
EPOCH_LINE = re.compile(r'^\s*(\d+\.\d+)\s+\d+\s+\d+\s+[A-Z]\s+(.*)$')


def _epoch_line(line):
    match = EPOCH_LINE.match(line)
    if not match:
        return None, ''
    return float(match.group(1)), match.group(2)


def _is_app_component(message):
    return PACKAGE + '/' in message and 'MainActivity' in message


def parse_launch_events(text):
    """Pull Android's own cold-start markers out of `logcat -b events`.

    Every value is relative to `wm_create_activity`, the first event the system
    writes for this launch, so the host clock and adb transport never enter the
    numbers. The focus pair is the window-focus handshake: WindowManager asks
    InputDispatcher to focus the app window, and the window only enters focus
    once it is actually focusable and visible.
    """
    events = {'launch_ref': None, 'focus_request': None, 'focus_enter': None,
              'displayed_ms': None, 'anrs': [], 'lines': 0}
    rows = []
    for line in (text or '').splitlines():
        stamp, message = _epoch_line(line)
        if stamp is not None:
            rows.append((stamp, message))
    events['lines'] = len(rows)
    for stamp, message in rows:
        if ('wm_create_activity' in message or 'wm_restart_activity' in message) \
                and _is_app_component(message):
            events['launch_ref'] = stamp
            break
    if events['launch_ref'] is None:
        for stamp, message in rows:
            if 'am_proc_start' in message and PACKAGE in message:
                events['launch_ref'] = stamp
                break
    ref = events['launch_ref']
    for stamp, message in rows:
        if ref is not None and stamp < ref:
            continue
        if 'input_focus:' in message:
            if 'Focus request' in message and _is_app_component(message) \
                    and events['focus_request'] is None:
                events['focus_request'] = stamp
            elif 'Focus entering' in message and _is_app_component(message) \
                    and events['focus_enter'] is None:
                events['focus_enter'] = stamp
        elif 'wm_activity_launch_time' in message and _is_app_component(message) \
                and events['displayed_ms'] is None:
            numbers = re.findall(r'(\d+)\]', message)
            if numbers:
                events['displayed_ms'] = int(numbers[-1])
        elif 'am_anr' in message and PACKAGE in message:
            events['anrs'].append({'at': stamp, 'source': 'events',
                                   'detail': message[:400]})
    return events


STARTUP_TAG = 'SpriteHollowStartup'


def parse_startup_marks(text, since=None):
    """The app's own startup marks from the main log buffer.

    `splash-drawn` is the first frame the player actually sees: the native
    splash view, drawn by Android without waiting for the WebView. `handoff`
    is when that splash is dismissed because the page's first frame is
    committed, i.e. when the real intro or saved home is ready. Both are
    absolute epoch stamps; the caller makes them relative to
    `wm_create_activity`, so neither the host clock nor adb transport enters
    the numbers.
    """
    drawn = None
    handoff = None
    for line in (text or '').splitlines():
        stamp, message = _epoch_line(line)
        if stamp is None or STARTUP_TAG not in message:
            continue
        if since is not None and stamp < since:
            continue
        if 'splash-drawn' in message and drawn is None:
            drawn = stamp
        elif 'handoff' in message and handoff is None:
            handoff = stamp
    return drawn, handoff


def parse_anr_lines(text, since=None):
    """ANR reports that only appear in the main buffer."""
    found = []
    for line in (text or '').splitlines():
        stamp, message = _epoch_line(line)
        if stamp is None:
            message = line
        if ('ANR in ' + PACKAGE) in message \
                or ('Input dispatching timed out' in message and PACKAGE in message):
            if since is not None and stamp is not None and stamp < since:
                continue
            found.append({'at': stamp, 'source': 'main', 'detail': message[:400]})
    return found


def measure_run_direct(args, adb, phase, run_number, attempt, outdir):
    """One cold start measured with Android's own markers and no devtools client.

    Boot splash and first-interactive are DOM observations, so they are absent
    here. The graded endpoints are `am_total_ms` (ActivityTaskManager reports the
    first frame) and `focus_event_ms` (the app window actually enters focus),
    plus `focus_transition_ms` for the focus handshake itself and any new ANR.
    """
    outdir.mkdir(parents=True, exist_ok=True)
    artifacts = {'am_start_log': 'am-start.txt', 'logcat': 'logcat.txt',
                 'events': 'events.txt'}
    failure = None
    force_stop(adb)
    clear_logcat(adb)
    am_start_path = outdir / 'am-start.txt'
    logcat_path = outdir / 'logcat.txt'
    events_path = outdir / 'events.txt'
    result_path = outdir / 'result.json'
    t0 = time.monotonic()
    am_output = ''
    try:
        proc = subprocess.run(
            [adb.path, '-s', adb.serial, 'shell', 'am', 'start', '-W', '-n', COMPONENT],
            capture_output=True, text=True, encoding='utf-8', errors='replace',
            timeout=args.timeout + 20)
        am_output = (proc.stdout or '') + (proc.stderr or '')
    except subprocess.TimeoutExpired as exc:
        failure = 'am-start-timeout'
        am_output = exc.stdout if isinstance(exc.stdout, str) else ''
    t_done = time.monotonic()
    am_start_path.write_text(am_output or '', encoding='utf-8', errors='replace')

    # `am start -W` returns at the first frame; the focus handshake lands just
    # after it, so give the events buffer a short, bounded chance to catch up.
    events = {'launch_ref': None, 'focus_request': None, 'focus_enter': None,
              'displayed_ms': None, 'anrs': [], 'lines': 0}
    deadline = time.monotonic() + 3.0
    while True:
        events = parse_launch_events(dump_events(adb, events_path))
        if events['focus_enter'] is not None or events['launch_ref'] is None \
                or time.monotonic() >= deadline:
            break
        time.sleep(0.1)

    dump_logcat(adb, logcat_path)
    try:
        main_text = logcat_path.read_text(encoding='utf-8', errors='replace')
    except OSError:
        main_text = ''
    known = {entry['detail'] for entry in events['anrs']}
    for entry in parse_anr_lines(main_text, since=events['launch_ref']):
        if entry['detail'] not in known:
            known.add(entry['detail'])
            events['anrs'].append(entry)

    ref = events['launch_ref']
    am_total = parse_am_total(am_output)
    if am_total is None:
        am_total = events['displayed_ms']
    focus_ms = None
    if ref is not None and events['focus_enter'] is not None:
        focus_ms = round((events['focus_enter'] - ref) * 1000)
    transition_ms = None
    if events['focus_request'] is not None and events['focus_enter'] is not None:
        transition_ms = round((events['focus_enter'] - events['focus_request']) * 1000)
    splash_at, handoff_at = parse_startup_marks(main_text, since=ref)
    # The hand-off happens when the page's first frame is committed, which is
    # after the focus handshake. Wait for it, but only on builds that actually
    # draw the native splash; an older APK must not stall the run.
    if splash_at is not None and handoff_at is None:
        deadline = time.monotonic() + 8.0
        while time.monotonic() < deadline:
            time.sleep(0.15)
            dump_logcat(adb, logcat_path)
            try:
                main_text = logcat_path.read_text(encoding='utf-8', errors='replace')
            except OSError:
                break
            _, handoff_at = parse_startup_marks(main_text, since=ref)
            if handoff_at is not None:
                break
    splash_drawn_ms = (round((splash_at - ref) * 1000)
                       if ref is not None and splash_at is not None else None)
    handoff_ms = (round((handoff_at - ref) * 1000)
                  if ref is not None and handoff_at is not None else None)

    # Screenshots happen only after both clocks stopped, so capture never enters
    # a measured interval.
    if events['focus_enter'] is not None:
        if screencap(adb, outdir / '01-focus.png'):
            artifacts['focus'] = '01-focus.png'
        time.sleep(0.35)
        if screencap(adb, outdir / '02-settled.png'):
            artifacts['settled'] = '02-settled.png'
    if events['anrs']:
        failure = failure or 'anr'
    if focus_ms is None:
        failure = failure or 'focus-event-missed'
    if am_total is None:
        failure = failure or 'no-first-frame'
    ok = failure is None and am_total is not None and focus_ms is not None

    record = {
        'phase': phase,
        'run': run_number,
        'attempt': attempt,
        'ok': ok,
        'failure': failure,
        'devtools': False,
        'control': None,
        'boot_splash_ms': None,
        'boot_splash_page_ms': None,
        'first_interactive_ms': None,
        'first_interactive_page_ms': None,
        'input_focus_ms': None,
        'input_focus_page_ms': None,
        'input_focus_margin_ms': None,
        'input_probe': None,
        'am_total_ms': am_total,
        'focus_event_ms': focus_ms,
        'focus_request_ms': (round((events['focus_request'] - ref) * 1000)
                             if ref is not None and events['focus_request'] is not None
                             else None),
        'focus_transition_ms': transition_ms,
        'splash_drawn_ms': splash_drawn_ms,
        'handoff_ms': handoff_ms,
        'anr_count': len(events['anrs']),
        'anrs': events['anrs'],
        'launch_events': events,
        'attach_ms': None,
        'boot_seen': False,
        'first_interactive': None,
        'state_check': None,
        'host_total_ms': round((t_done - t0) * 1000),
        'artifacts': artifacts,
    }
    result_path.write_text(json.dumps(record, indent=2), encoding='utf-8')
    record['artifacts']['result'] = 'result.json'
    return record


def measure_run(args, adb, phase, run_number, attempt, outdir):
    if getattr(args, 'no_devtools', False):
        return measure_run_direct(args, adb, phase, run_number, attempt, outdir)
    outdir.mkdir(parents=True, exist_ok=True)
    mode = 'fresh' if phase == 'fresh' else 'returning'
    control = ('.intro-pick[data-starter="0"]' if mode == 'fresh'
               else '.tabbar .tab[data-tab="hollow"]')
    artifacts = {}
    failure = None

    force_stop(adb)
    clear_logcat(adb)
    port = args.port or free_port()
    am_start_path = outdir / 'am-start.txt'
    logcat_path = outdir / 'logcat.txt'
    samples_path = outdir / 'samples.json'
    result_path = outdir / 'result.json'

    t0 = time.monotonic()
    proc = subprocess.Popen(
        [adb.path, '-s', adb.serial, 'shell', 'am', 'start', '-W', '-n', COMPONENT],
        stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True,
        encoding='utf-8', errors='replace')
    cdp = None
    boot_seen = False
    boot_gone_host = None
    boot_gone_perf = None
    first_host = None
    first_perf = None
    first_data = None
    input_host = None
    input_detail = None
    samples = []

    try:
        try:
            cdp, pid = connect_webview(adb, port)
        except (ConnectionError, OSError) as exc:
            failure = 'attach-failed'
            log('  attach failed: %s' % exc)
            pid = None
        t_attach = time.monotonic()

        if cdp:
            log('  WebView pid %s attached %.0f ms after launch'
                % (pid, (t_attach - t0) * 1000))
            # Armed before first paint so the eventual tap cannot reach the app.
            arm_input_probe(cdp)
            deadline = time.monotonic() + args.timeout
            while time.monotonic() < deadline:
                data = eval_probe(cdp, mode)
                now = time.monotonic()
                if not data:
                    time.sleep(0.02)
                    continue
                samples.append({
                    't_ms': round((now - t0) * 1000),
                    'page_ms': round(float(data.get('now') or 0)),
                    'boot': bool(data.get('boot')),
                    'load': bool(data.get('load')),
                    'intro': bool(data.get('intro')),
                    'tabbar': bool(data.get('tabbar')),
                    'appReady': bool(data.get('appReady')),
                    'ok': bool(data.get('ok')),
                    'why': data.get('why') or '',
                    'hit': data.get('hit') or '',
                })
                if data.get('boot'):
                    boot_seen = True
                if boot_seen and not data.get('boot') and boot_gone_host is None:
                    boot_gone_host = now
                    boot_gone_perf = float(data.get('now') or 0)
                if mode == 'returning' and data.get('intro') and not data.get('tabbar') \
                        and not data.get('boot'):
                    failure = 'no-returning-save'
                    if screenshot(cdp, outdir / '03-no-save.png'):
                        artifacts['no_save'] = '03-no-save.png'
                    break
                if mode == 'fresh' and data.get('tabbar') and not data.get('boot'):
                    failure = 'unexpected-returning-save'
                    if screenshot(cdp, outdir / '03-unexpected-save.png'):
                        artifacts['unexpected_save'] = '03-unexpected-save.png'
                    break
                if data.get('ok'):
                    first_host = now
                    first_perf = float(data.get('now') or 0)
                    first_data = data
                    # A returning measurement is only meaningful if the app
                    # really loaded a started save with the tour already seen;
                    # otherwise a silent fallback to a fresh save would be
                    # graded as if it were a returning launch.
                    if mode == 'returning' and data.get('started') is not True:
                        failure = 'not-a-returning-save'
                        log('  the app loaded a fresh save, not the seeded one')
                        if screenshot(cdp, outdir / '03-wrong-save.png'):
                            artifacts['wrong_save'] = '03-wrong-save.png'
                    break
                time.sleep(0.02)

            if first_host is not None:
                # The input clock starts here, before any screenshot is taken.
                input_host, input_detail = measure_input_focus(cdp, first_data)
                if input_host is None:
                    failure = failure or 'input-probe-timeout'
                    log('  the control never received the probe tap')
                if screenshot(cdp, outdir / '01-first-interactive.png'):
                    artifacts['first_interactive'] = '01-first-interactive.png'
                time.sleep(0.35)
                if screenshot(cdp, outdir / '02-settled.png'):
                    artifacts['settled'] = '02-settled.png'
            elif failure is None:
                failure = 'first-interactive-timeout'
                if screenshot(cdp, outdir / '03-timeout.png'):
                    artifacts['timeout'] = '03-timeout.png'

            if not boot_seen:
                failure = failure or 'boot-splash-missed'
            elif boot_gone_host is None:
                failure = failure or 'boot-splash-timeout'
        else:
            failure = failure or 'attach-failed'

    finally:
        try:
            am_output, _ = proc.communicate(timeout=45)
        except subprocess.TimeoutExpired:
            proc.kill()
            am_output, _ = proc.communicate()
        am_start_path.write_text(am_output or '', encoding='utf-8', errors='replace')
        dump_logcat(adb, logcat_path)
        artifacts['am_start_log'] = 'am-start.txt'
        artifacts['logcat'] = 'logcat.txt'
        samples_path.write_text(json.dumps(samples, indent=2), encoding='utf-8')
        artifacts['samples'] = 'samples.json'
        if cdp:
            close_cdp(cdp)
        adb.run('forward', '--remove', 'tcp:%d' % port, timeout=20)

    total_ms = parse_am_total(am_output)
    boot_ms = round((boot_gone_host - t0) * 1000) if boot_gone_host else None
    first_ms = round((first_host - t0) * 1000) if first_host else None
    input_ms = round((input_host - t0) * 1000) if input_host else None
    input_page_ms = None
    if input_detail and input_detail.get('page_ms') is not None:
        input_page_ms = round(float(input_detail['page_ms']))
    margin_ms = None
    if input_page_ms is not None and first_perf is not None:
        margin_ms = max(0, input_page_ms - round(first_perf))
    ok = (failure is None and boot_ms is not None and first_ms is not None
          and first_data is not None and margin_ms is not None)

    record = {
        'phase': phase,
        'run': run_number,
        'attempt': attempt,
        'ok': ok,
        'failure': failure,
        'control': control,
        'boot_splash_ms': boot_ms,
        'boot_splash_page_ms': round(boot_gone_perf) if boot_gone_perf is not None else None,
        'first_interactive_ms': first_ms,
        'first_interactive_page_ms': round(first_perf) if first_perf is not None else None,
        'input_focus_ms': input_ms,
        'input_focus_page_ms': input_page_ms,
        'input_focus_margin_ms': margin_ms,
        'input_probe': input_detail,
        'am_total_ms': total_ms,
        'focus_event_ms': None,
        'focus_transition_ms': None,
        'anr_count': 0,
        'anrs': [],
        'devtools': True,
        'attach_ms': round((t_attach - t0) * 1000),
        'boot_seen': boot_seen,
        'first_interactive': first_data,
        'state_check': {
            'started': (first_data or {}).get('started'),
            'tourSeen': (first_data or {}).get('tourSeen'),
            'sprites': (first_data or {}).get('spriteCount'),
        },
        'artifacts': artifacts,
    }
    result_path.write_text(json.dumps(record, indent=2), encoding='utf-8')
    record['artifacts']['result'] = 'result.json'
    return record


def capture_boot_splash(args, adb, phase, out_root):
    """Capture the splash in a separate, untimed launch.

    Doing this during a measured run would add screenshot I/O to the interval
    being timed. This pass is only for the report's visual artifact; failures
    are noted and never invalidate the timing runs.
    """
    outdir = out_root / 'visual' / phase
    outdir.mkdir(parents=True, exist_ok=True)
    mode = 'fresh' if phase == 'fresh' else 'returning'
    for attempt in range(2):
        try:
            force_stop(adb)
        except SystemExit:
            log('  warning: could not stop the app for a %s splash screenshot' % phase)
            return None
        try:
            clear_logcat(adb)
        except SystemExit:
            log('  warning: could not clear logcat for a %s splash screenshot' % phase)
            return None
        port = args.port or free_port()
        try:
            proc = subprocess.Popen(
                [adb.path, '-s', adb.serial, 'shell', 'am', 'start', '-W', '-n', COMPONENT],
                stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True,
                encoding='utf-8', errors='replace')
        except OSError as exc:
            log('  splash screenshot launch failed: %s' % exc)
            return None
        cdp = None
        try:
            cdp, _pid = connect_webview(adb, port)
            deadline = time.monotonic() + min(args.timeout, 12)
            while time.monotonic() < deadline:
                data = eval_probe(cdp, mode)
                if data and data.get('boot'):
                    path = outdir / 'boot-splash.png'
                    if screenshot(cdp, path):
                        log('  captured visual boot splash: %s' % path)
                        return str(path.relative_to(out_root))
                    break
                time.sleep(0.02)
        except SystemExit:
            log('  boot-splash screenshot attempt failed while talking to adb')
        except Exception as exc:
            log('  boot-splash screenshot attempt failed: %s' % exc)
        finally:
            try:
                proc.communicate(timeout=30)
            except subprocess.TimeoutExpired:
                proc.kill()
                proc.communicate()
            if cdp:
                close_cdp(cdp)
            try:
                adb.run('forward', '--remove', 'tcp:%d' % port, timeout=20)
            except SystemExit:
                pass
            try:
                force_stop(adb)
            except SystemExit:
                pass
    log('  warning: could not capture a boot-splash screenshot for %s' % phase)
    return None


def run_phase(args, adb, phase, runs, out_root):
    records = []
    mode = 'fresh' if phase == 'fresh' else 'returning'
    for run_number in range(1, runs + 1):
        for attempt in range(1, args.retries + 2):
            run_dir = out_root / phase / ('run-%d' % run_number) / ('attempt-%d' % attempt)
            log('==> %s run %d%s' % (phase, run_number,
                                     '' if attempt == 1 else ' (retry %d)' % (attempt - 1)))
            if mode == 'fresh':
                uninstall_app(adb)
                install_apk(adb, args.apk)
                version = installed_version(adb)
            else:
                version = installed_version(adb)
                if version is None:
                    fail('Sprite Hollow is not installed. Run fresh mode on a test '
                         'phone, or pass --install to install the APK without '
                         'clearing data.')
            record = measure_run(args, adb, phase, run_number, attempt, run_dir)
            record['installed_version'] = version
            records.append(record)
            if record['ok']:
                if record.get('devtools', True):
                    log('    boot splash %d ms, first interactive %d ms'
                        % (record['boot_splash_ms'],
                           record['first_interactive_ms']))
                else:
                    log('    first frame %d ms, focus event %d ms, handshake %s'
                        % (record['am_total_ms'], record['focus_event_ms'],
                           _ms(record.get('focus_transition_ms'))))
                    log('    splash drawn %s, handoff %s'
                        % (_ms(record.get('splash_drawn_ms')),
                           _ms(record.get('handoff_ms'))))
                break
            log('    failed: %s' % record['failure'])
            retryable = record['failure'] in ('attach-failed', 'boot-splash-missed',
                                              'first-interactive-timeout',
                                              'input-probe-timeout',
                                              'focus-event-missed',
                                              'no-first-frame',
                                              'am-start-timeout')
            if not retryable:
                break
    return records


def load_seed_fixture(path):
    if not path.is_file():
        fail('Returning-save fixture not found: %s' % path)
    try:
        fixture = json.loads(path.read_text(encoding='utf-8'))
    except (OSError, ValueError) as exc:
        fail('Could not read returning-save fixture %s: %s' % (path, exc))
    if not isinstance(fixture, dict) or fixture.get('started') is not True:
        fail('Returning-save fixture must be a v2 save with started=true: %s'
             % path)
    return fixture


def seed_returning_save(args, adb, out_root):
    """Write the tracked v2 fixture into the live WebView and stop the app.

    This only runs after a fresh install has already erased the test device, or
    when the caller supplied both destructive-run flags. It never runs in the
    default returning mode.
    """
    fixture = load_seed_fixture(args.returning_save)

    seed_dir = out_root / 'seed'
    seed_dir.mkdir(parents=True, exist_ok=True)
    force_stop(adb)
    clear_logcat(adb)
    port = args.port or free_port()
    log('seeding the returning-save fixture ...')
    proc = subprocess.Popen(
        [adb.path, '-s', adb.serial, 'shell', 'am', 'start', '-W', '-n', COMPONENT],
        stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True,
        encoding='utf-8', errors='replace')
    cdp = None
    try:
        cdp, _pid = connect_webview(adb, port)
        deadline = time.monotonic() + 20
        ready = None
        while time.monotonic() < deadline:
            try:
                ready = cdp.eval(
                    "({href: location.href, ready: document.readyState,"
                    " boot: !!document.querySelector('.boot-screen'),"
                    " intro: !!document.querySelector('.intro'),"
                    " tabbar: !!document.querySelector('.tabbar')})",
                    timeout=PROBE_TIMEOUT)
            except (TimeoutError, ConnectionError, RuntimeError, OSError):
                ready = None
            if ready and ready.get('ready') in ('interactive', 'complete') \
                    and '/index.html' in ready.get('href', ''):
                break
            time.sleep(0.1)
        if not ready or ready.get('ready') not in ('interactive', 'complete'):
            fail('The app page never became ready for save seeding.')
        expr = (
            "(function(){"
            # A page-hide save fires when the process is stopped. Lock the live
            # state first so the intro's in-memory state cannot overwrite the
            # fixture we are about to write.
            "if (typeof lockSaves === 'function') lockSaves();"
            "var save=%s;"
            "localStorage.setItem(%s, JSON.stringify(save));"
            "localStorage.removeItem(%s);"
            "var raw=localStorage.getItem(%s);"
            "var back=raw?JSON.parse(raw):null;"
            "return {saved:!!back && back.started===true,"
            " bytes:raw?raw.length:0, started:!!back && back.started===true};"
            "})()" % (json.dumps(fixture, separators=(',', ':')),
                       json.dumps(SAVE_KEY), json.dumps(SAVE_SLOT_POINTER_KEY),
                       json.dumps(SAVE_KEY))
        )
        seeded = cdp.eval(expr, timeout=PROBE_TIMEOUT)
        if not seeded or not seeded.get('saved'):
            fail('The returning-save fixture was written but did not read back '
                 'with started=true.')
        (seed_dir / 'seed.json').write_text(json.dumps({
            'fixture': str(args.returning_save),
            'result': seeded,
            'note': 'localStorage seeded, slot pointer removed, app force-stopped',
        }, indent=2), encoding='utf-8')
        log('    seeded %s' % args.returning_save)
        # A force-stop can kill the renderer before Chrome flushes localStorage,
        # which would hand the next launch an empty store and look exactly like a
        # rejected save. Reload with the page unlocked so the app adopts the
        # seeded save and writes it back through its own save path.
        try:
            cdp.eval('location.reload()', timeout=PROBE_TIMEOUT)
        except Exception:
            pass
        adopted = None
        deadline = time.monotonic() + 25
        while time.monotonic() < deadline:
            try:
                adopted = cdp.eval(
                    "(() => { const s = (typeof state !== 'undefined' && state) ? state : null;"
                    " if (!s || s.started !== true) return { adopted: false };"
                    " if (typeof saveState === 'function') saveState(true);"
                    " return { adopted: true,"
                    " sprites: Array.isArray(s.sprites) ? s.sprites.length : null,"
                    " tourSeen: !!(s.seen && s.seen.tour) }; })()",
                    timeout=PROBE_TIMEOUT)
            except Exception:
                adopted = None
            if adopted and adopted.get('adopted'):
                break
            time.sleep(0.15)
        time.sleep(0.4)
        seeded['adopted'] = adopted
        (seed_dir / 'seed.json').write_text(json.dumps({
            'fixture': str(args.returning_save),
            'result': seeded,
            'adopted': adopted,
            'note': 'localStorage seeded, then reloaded so the app inked it '
                    'through saveState; slot pointer removed, app force-stopped',
        }, indent=2), encoding='utf-8')
        if not (adopted and adopted.get('adopted')):
            log('    warning: the app did not adopt the seeded save on reload')
        else:
            log('    app adopted the seeded save: %s' % adopted)
    finally:
        try:
            proc.communicate(timeout=30)
        except subprocess.TimeoutExpired:
            proc.kill()
            proc.communicate()
        if cdp:
            close_cdp(cdp)
        adb.run('forward', '--remove', 'tcp:%d' % port, timeout=20)
        force_stop(adb)


def read_seeded_state(args, adb):
    """Launch the seeded app once and report the state it actually loaded."""
    force_stop(adb)
    port = args.port or free_port()
    proc = subprocess.Popen(
        [adb.path, '-s', adb.serial, 'shell', 'am', 'start', '-W', '-n', COMPONENT],
        stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True,
        encoding='utf-8', errors='replace')
    cdp = None
    info = None
    expr = ("(() => { const s = (typeof state !== 'undefined' && state) ? state : null;"
            " return { ready: document.readyState,"
            " started: s ? s.started === true : null,"
            " sprites: s && Array.isArray(s.sprites) ? s.sprites.length : null,"
            " tourSeen: s && s.seen ? s.seen.tour === true : null,"
            " tabbar: !!document.querySelector('.tabbar'),"
            " intro: !!document.querySelector('.intro') }; })()")
    try:
        cdp, _pid = connect_webview(adb, port)
        deadline = time.monotonic() + 25
        while time.monotonic() < deadline:
            try:
                info = cdp.eval(expr, timeout=PROBE_TIMEOUT)
            except Exception:
                info = None
            if info and info.get('started') is not None \
                    and (info.get('tabbar') or info.get('intro')):
                return info
            time.sleep(0.1)
        return info
    except (ConnectionError, OSError):
        return None
    finally:
        try:
            proc.communicate(timeout=30)
        except subprocess.TimeoutExpired:
            proc.kill()
            proc.communicate()
        if cdp:
            close_cdp(cdp)
        adb.run('forward', '--remove', 'tcp:%d' % port, timeout=20)
        force_stop(adb)


def phases_for(mode):
    return {'fresh': ('fresh',), 'returning': ('returning',),
            'both': ('fresh', 'returning'), 'upgrade': ('upgrade',),
            'all': ('fresh', 'returning', 'upgrade')}[mode]


def preflight(args, adb, device):
    """Ask the device, before a long build, whether the gate has a save to grade.

    A returning save that is not the tracked fixture used to fail the startup
    gate only after the APK was built and the smoke gate had shot every size.
    This reads the same state the gate checks, in one untimed launch, and names
    the command that fixes it. Nothing is installed, cleared or measured here.
    """
    fixture = load_seed_fixture(args.returning_save)
    expected = len(fixture.get('sprites') or [])
    version = installed_version(adb)
    log('Device: %s %s (%s), Android %s'
        % (device['manufacturer'], device['model'], device['serial'],
           device['android_release']))
    log('Screen: %s %s' % (device['wm_size'], device['wm_density']))
    log('Installed: %s'
        % (('%s (versionCode %s)' % (version['versionName'], version['versionCode']))
           if version else 'nothing (%s not installed)' % PACKAGE))
    old_timeout = keep_awake(adb)
    try:
        info = read_seeded_state(args, adb)
        if info is None:
            # The devtools channel occasionally drops right after a force-stop;
            # one retry costs seconds and stops an attach failure from being
            # reported as a bad save.
            time.sleep(2)
            info = read_seeded_state(args, adb)
    finally:
        restore_awake(adb, old_timeout)
    if info is None:
        log('UNKNOWN: the WebView never attached, so the save could not be read. '
            'That is not proof of a bad save.')
        log('Retry, or restart the app/device, before seeding anything.')
        return 2
    ok = bool(info) and info.get('started') is True \
        and info.get('sprites') == expected and info.get('tourSeen') is True
    if ok:
        log('PASS: the installed save is the returning fixture (%d sprites, '
            'tour seen).' % expected)
        return 0
    log('FAIL: the installed save is not the returning fixture; the startup gate '
        'would fail after the build.')
    log('  observed: %s' % (info,))
    log('  expected: %s' % {'started': True, 'sprites': expected, 'tourSeen': True})
    log('Seed it first, then release:')
    log('    python android/cold-start.py --mode returning --seed-returning \\')
    log('        --allow-data-clear --confirm-data-clear %s' % adb.serial)
    return 1


def verify_seed(args, adb, fixture, out_root):
    """Confirm the seeded save is what the app loads, not a fresh fallback."""
    expected = len(fixture.get('sprites') or [])
    info = read_seeded_state(args, adb)
    ok = bool(info) and info.get('started') is True \
        and info.get('sprites') == expected and info.get('tourSeen') is True
    (out_root / 'seed').mkdir(parents=True, exist_ok=True)
    (out_root / 'seed' / 'verify.json').write_text(json.dumps({
        'expected_sprites': expected, 'ok': ok, 'observed': info,
        'rule': 'started=true, sprite count matches the fixture, seen.tour=true',
    }, indent=2), encoding='utf-8')
    if not ok:
        fail('The seeded returning save did not load (observed %s). The app fell '
             'back to a fresh save, so a returning measurement would be '
             'meaningless. Re-seed with --seed-returning, or check that the '
             'fixture still hydrates in this build.' % (info,))
    log('    seed verified: %d sprites, tour seen, started' % expected)
    return info


def prepare_upgrade(args, adb, out_root):
    '''Build the upgrade state: previous release, returning save, then the new APK.

    The in-place `adb install -r` is the upgrade. Everything after it measures a
    cold launch of the new build over data written by the previous one, and the
    save is verified again to prove the install did not reset it.
    '''
    if not args.previous_apk:
        fail('Upgrade mode needs --previous-apk <path>.')
    if not args.previous_apk.is_file():
        fail('Previous APK not found: %s' % args.previous_apk)
    if args.previous_apk.resolve() == args.apk.resolve():
        fail('--previous-apk must be a different build from --apk')

    log('==> Preparing the upgrade state')
    uninstall_app(adb)
    install_apk(adb, args.previous_apk)
    previous = installed_version(adb)
    log('    previous release installed: %s' % (previous,))
    seed_returning_save(args, adb, out_root)
    fixture = load_seed_fixture(args.returning_save)
    verify_seed(args, adb, fixture, out_root)

    install_apk(adb, args.apk)
    current = installed_version(adb)
    log('    upgraded in place to: %s' % (current,))
    if previous and current and previous.get('versionCode') \
            and current.get('versionCode'):
        if int(current['versionCode']) <= int(previous['versionCode']):
            fail('The installed build did not move forward (%s -> %s); that is '
                 'not an upgrade.' % (previous.get('versionCode'),
                                      current.get('versionCode')))
    survived = verify_seed(args, adb, fixture, out_root)
    info = {'from': previous, 'to': current,
            'previous_apk': str(args.previous_apk),
            'current_apk': str(args.apk),
            'data_preserved': survived,
            'rule': 'the seeded save still loads after the in-place install'}
    out_root.mkdir(parents=True, exist_ok=True)
    (out_root / 'upgrade.json').write_text(json.dumps(info, indent=2),
                                           encoding='utf-8')
    return info


def sha256(path):
    digest = hashlib.sha256()
    with open(path, 'rb') as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b''):
            digest.update(chunk)
    return digest.hexdigest()


def statistics_for(records, key):
    values = [r[key] for r in records if r.get('ok') and r.get(key) is not None]
    if not values:
        return None
    return {
        'n': len(values),
        'min': min(values),
        'median': round(statistics.median(values)),
        'max': max(values),
    }


def aggregate(records):
    out = {}
    for phase in STATES:
        phase_records = [r for r in records if r['phase'] == phase]
        if not phase_records:
            continue
        out[phase] = {
            'runs': len(phase_records),
            'passed': sum(1 for r in phase_records if r['ok']),
            'boot_splash_ms': statistics_for(phase_records, 'boot_splash_ms'),
            'first_interactive_ms': statistics_for(phase_records,
                                                  'first_interactive_ms'),
            'input_focus_margin_ms': statistics_for(phase_records,
                                                    'input_focus_margin_ms'),
            'am_total_ms': statistics_for(phase_records, 'am_total_ms'),
            'focus_event_ms': statistics_for(phase_records, 'focus_event_ms'),
            'focus_transition_ms': statistics_for(phase_records,
                                                  'focus_transition_ms'),
            'splash_drawn_ms': statistics_for(phase_records, 'splash_drawn_ms'),
            'handoff_ms': statistics_for(phase_records, 'handoff_ms'),
            'anr_count': statistics_for(phase_records, 'anr_count'),
            'anr_total': sum((r.get('anr_count') or 0) for r in phase_records),
            'devtools': all(r.get('devtools', True) for r in phase_records),
        }
    return out


DEFINITIONS = {
    'launch_t0': 'Host monotonic time immediately before `adb shell am start -W -n '
                 'com.spritehollow.game/.MainActivity`, after an explicit '
                 'force-stop. Host timings include adb transport overhead.',
    'boot_splash': 'Time from launch_t0 until the app\'s own `.boot-screen` is '
                   'removed from the DOM. The interval includes native process '
                   'and WebView startup; its endpoint is the in-app title splash, '
                   'not Android\'s native splash.',
    'first_interactive': 'Time from launch_t0 until the mode\'s primary control '
                         'is visible, enabled, and the topmost element at its '
                         'centre, with no `.boot-screen` or `.load-screen` '
                         'overlay. Fresh install control: the first starter egg '
                         '`.intro-pick[data-starter="0"]`. Returning save '
                         'control: the Home tab `.tabbar .tab[data-tab="hollow"]`, '
                         'also requiring `App.ready === true`. This is a hit-test, '
                         'not a tap, so no game state is changed.',
    'input_focus_margin': 'Time from first-interactive until the WebView '\
                          'delivers a pointer event to the page, measured by '\
                          'dispatching one CDP tap at the control centre with a '\
                          'capture-phase listener that swallows it. It is the '\
                          'remaining main-thread slack before the first control '\
                          'actually accepts input, and it changes no game state.',
    'states': 'Fresh install, returning save, and upgrade are measured, '
              'aggregated, and graded separately; one state is never inferred '
              'from another.',
    'devtools_free': 'With `--no-devtools` the measured launch has no devtools '
                     'client attached. `am_total_ms` is the first-frame time '
                     'from `am start -W`/`wm_activity_launch_time`; the focus '
                     'metrics come from the events buffer. Boot splash and '
                     'first-interactive need a DOM, so they are absent.',
    'splash_drawn': 'From `wm_create_activity` until the app`s native splash '
                    'first draws (`SpriteHollowStartup: splash-drawn`). This is '
                    'the perceived startup: the first branded frame, drawn by '
                    'Android before the WebView has loaded anything. It is not '
                    'graded, because a splash may not regress below a frame.',
    'handoff': 'From `wm_create_activity` until the native splash is dismissed '
               '(`SpriteHollowStartup: handoff:`), which the page requests once '
               'its first frame is committed. This is the actual startup: the '
               'real intro or saved home is behind the splash and ready. A 9 s '
               'native fallback covers a page that never gets there.',
    'focus_event': 'From `wm_create_activity` for this launch until '
                   '`input_focus: [Focus entering ... MainActivity]`: the app '
                   'window is actually focused and able to take input.',
    'focus_handshake': 'From `Focus request` to `Focus entering` for the app '
                       'window: how long the focus handshake itself took.',
    'anr': 'Any `am_anr` event for the package, or an `ANR in <package>` report '
           'in the main buffer, inside the launch window. A new ANR fails the '
           'gate outright; it is never a threshold.',
    'page_relative': '`*_page_ms` values are `performance.now()` at detection, '
                     'measured from WebView navigation start. They exclude native '
                     'process startup and adb transport, and are useful for '
                     'separating WebView cost from launch cost.',
    'sampling': 'The page is probed over CDP roughly every 20 ms after the WebView '
                'attaches. A phase ends at the first probe that observes the '
                'transition, so allow about one poll interval of detection '
                'latency.',
}


def device_key(device):
    return '%s %s (API %s)' % (device.get('manufacturer') or '?',
                               device.get('model') or '?',
                               device.get('android_sdk') or '?')


def load_baseline(path):
    if not path.is_file():
        return None, 'no baseline recorded at %s' % path
    try:
        data = json.loads(path.read_text(encoding='utf-8'))
    except (OSError, ValueError) as exc:
        return None, 'baseline at %s is unreadable: %s' % (path, exc)
    if not isinstance(data, dict) or data.get('schema') != 1:
        return None, 'baseline at %s has an unexpected schema' % path
    if not data.get('metrics'):
        return None, 'baseline at %s has no measurements yet' % path
    return data, None


def baseline_from(summary, versions, devtools=True):
    metrics = {}
    for phase, data in summary['aggregate'].items():
        metrics[phase] = {}
        for metric in GATE_METRICS:
            stat = data.get(metric)
            if stat:
                metrics[phase][metric] = stat
        metrics[phase]['anr'] = {'total': data.get('anr_total') or 0,
                                 'runs': data.get('runs') or 0}
    return {
        'schema': 1,
        'measured_on': summary['generated_at'],
        'devtools': devtools,
        'device': {
            'key': device_key(summary['device']),
            'manufacturer': summary['device'].get('manufacturer'),
            'model': summary['device'].get('model'),
            'android_sdk': summary['device'].get('android_sdk'),
            'emulator': summary['device'].get('emulator'),
        },
        'app': versions,
        'thresholds': GATE_DEFAULT_THRESHOLDS,
        'metrics': metrics,
        'note': 'Recorded by `python android/cold-start.py --gate --update-baseline`. '
                'Each limit is baseline_median * (1 + rel) + abs_ms; any new ANR '
                'fails outright. `devtools` says whether the numbers came from a '
                'devtools-free run (am_total/focus/ANR) or a devtools run (also '
                'boot splash, first-interactive, input margin).',
    }


def evaluate_gate(summary, baseline):
    """Compare this run's medians with the recorded baseline. Fails closed."""
    failures = []
    rows = []
    if not baseline:
        return {'ok': False, 'rows': [], 'failures': ['no baseline recorded']}
    base_device = baseline.get('device') or {}
    measured_key = device_key(summary['device'])
    if base_device.get('key') != measured_key:
        failures.append('device changed: baseline was %r, this run is %r'
                        % (base_device.get('key'), measured_key))
    if summary['device'].get('emulator') and not base_device.get('emulator'):
        failures.append('this run is an emulator but the baseline came from a phone')
    base_thresholds = baseline.get('thresholds') or {}
    base_metrics = baseline.get('metrics') or {}
    for phase, data in summary['aggregate'].items():
        base_phase = base_metrics.get(phase)
        if not base_phase:
            failures.append('%s: the baseline has no measurement for this state'
                            % phase)
            continue
        if data['passed'] < data['runs']:
            failures.append('%s: %d of %d runs failed'
                            % (phase, data['runs'] - data['passed'], data['runs']))
        for metric in GATE_METRICS:
            base = base_phase.get(metric)
            if not base:
                # The baseline did not record this metric (a devtools-free
                # baseline has no DOM timings, for example). Do not invent a
                # comparison for a number the baseline never held.
                continue
            measured = data.get(metric)
            label = '%s %s' % (phase, metric)
            if not measured:
                failures.append('%s: no passing sample to grade' % label)
                continue
            rule = base_thresholds.get(metric) or GATE_DEFAULT_THRESHOLDS[metric]
            limit = base['median'] * (1 + float(rule['rel'])) + float(rule['abs_ms'])
            ok = measured['median'] <= limit
            rows.append({
                'phase': phase,
                'metric': metric,
                'unit': 'ms',
                'baseline_ms': base['median'],
                'measured_ms': measured['median'],
                'limit_ms': int(round(limit)),
                'delta_ms': measured['median'] - base['median'],
                'n': measured['n'],
                'ok': ok,
            })
            if not ok:
                failures.append('%s: %d ms is over the %d ms limit '
                                '(baseline %d ms)' % (label, measured['median'],
                                                      int(round(limit)), base['median']))
        # An ANR is never a threshold question: any new one fails the gate.
        base_anr = (base_phase.get('anr') or {}).get('total', 0)
        measured_anr = data.get('anr_total') or 0
        rows.append({'phase': phase, 'metric': 'anr_count', 'unit': 'count',
                     'baseline_ms': base_anr, 'measured_ms': measured_anr,
                     'limit_ms': base_anr, 'delta_ms': measured_anr - base_anr,
                     'n': data['runs'], 'ok': measured_anr <= base_anr})
        if measured_anr > base_anr:
            failures.append('%s: %d new ANR(s) during cold start (baseline %d)'
                            % (phase, measured_anr, base_anr))
    if not rows and not failures:
        failures.append('nothing to compare: no state was measured')
    return {'ok': not failures, 'rows': rows, 'failures': failures}


def run_gate(args, summary, versions):
    device = summary['device']
    if device.get('emulator') and not args.allow_emulator:
        return {
            'ok': False, 'rows': [], 'baseline': str(args.baseline),
            'failures': ['refusing to grade cold start on an emulator (%s). Run the '
                         'gate on the reference phone, or pass --allow-emulator for '
                         'a development check.' % device_key(device)],
        }
    baseline, problem = load_baseline(args.baseline)
    if args.update_baseline:
        failed_runs = [r for r in summary['runs'] if not r['ok']]
        if failed_runs:
            return {'ok': False, 'rows': [], 'baseline': str(args.baseline),
                    'failures': ['refusing to record a baseline from a run with %d '
                                 'failed measurement(s)' % len(failed_runs)]}
        if not summary['aggregate']:
            return {'ok': False, 'rows': [], 'baseline': str(args.baseline),
                    'failures': ['refusing to record an empty baseline']}
        recorded = baseline_from(summary, versions,
                                 devtools=not getattr(args, 'no_devtools', False))
        args.baseline.parent.mkdir(parents=True, exist_ok=True)
        args.baseline.write_text(json.dumps(recorded, indent=2) + '\n',
                                 encoding='utf-8')
        result = evaluate_gate(summary, recorded)
        result['recorded'] = str(args.baseline)
        result['baseline'] = str(args.baseline)
        result['baseline_devtools'] = recorded.get('devtools')
        return result
    if baseline is None:
        return {'ok': False, 'rows': [], 'baseline': str(args.baseline),
                'failures': [problem]
                            + ['record one on the reference phone with '
                               '--gate --update-baseline']}
    result = evaluate_gate(summary, baseline)
    result['baseline'] = str(args.baseline)
    result['baseline_measured_on'] = baseline.get('measured_on')
    result['baseline_app'] = baseline.get('app')
    result['baseline_devtools'] = baseline.get('devtools')
    if args.allow_device_change and any('device changed' in f
                                       for f in result['failures']):
        result['failures'] = [f for f in result['failures']
                              if 'device changed' not in f]
        result['ok'] = not result['failures']
        result['device_change_allowed'] = True
    return result


def gate_markdown(gate):
    lines = ['## Release gate', '',
             'Baseline: `%s`%s' % (gate.get('baseline', 'n/a'),
                                   '' if not gate.get('baseline_measured_on')
                                   else ' (recorded %s)' % gate['baseline_measured_on']),
             '']
    if gate.get('recorded'):
        lines.append('Baseline recorded from this run: `%s`.' % gate['recorded'])
        lines.append('')
    if gate.get('rows'):
        lines.append('| State | Metric | Baseline | Measured | Limit | Delta | Result |')
        lines.append('|---|---|---:|---:|---:|---:|---|')
        for row in gate['rows']:
            unit = '' if row.get('unit') == 'count' else ' ms'
            lines.append('| %s | %s | %d%s | %d%s | %d%s | %+d%s | %s |' % (
                row['phase'], row['metric'], row['baseline_ms'], unit,
                row['measured_ms'], unit, row['limit_ms'], unit,
                row['delta_ms'], unit, 'PASS' if row['ok'] else 'FAIL'))
        lines.append('')
    if gate.get('baseline_devtools') is not None:
        lines.append('Baseline measured %s a devtools client.'
                     % ('with' if gate['baseline_devtools'] else 'without'))
        lines.append('')
    lines.append('**%s**' % ('PASS' if gate['ok'] else 'FAIL'))
    lines.append('')
    if gate.get('graded_on_emulator'):
        lines.append('- Graded on an emulator with `--allow-emulator`: these are '
                     'development numbers, not reference-phone timings.')
        lines.append('')
    for failure in gate.get('failures') or []:
        lines.append('- %s' % failure)
    if gate.get('device_change_allowed'):
        lines.append('- Device mismatch was allowed with `--allow-device-change`.')
    lines.append('')
    return lines


def self_test_parsers():
    '''Check the devtools-free log parsing against real captured lines.'''
    events_text = '''         1794968343.444   722   738 I wm_create_activity: [0,242551649,439,com.spritehollow.game/.MainActivity,NULL,NULL,NULL,268435456]
         1794968343.506   722   835 I input_focus: [Focus leaving 28fb681 com.google.android.apps.nexuslauncher/com.google.android.apps.nexuslauncher.NexusLauncherActivity,reason=NO_WINDOW]
         1794968344.499   722   748 I input_focus: [Focus request e625239 com.spritehollow.game/com.spritehollow.game.MainActivity,reason=UpdateInputWindows]
         1794968344.855   722   744 I wm_activity_launch_time: [0,242551649,com.spritehollow.game/.MainActivity,1422]
         1794968344.934   722   835 I input_focus: [Focus entering e625239 com.spritehollow.game/com.spritehollow.game.MainActivity,reason=Window became focusable. Previous reason: NOT_VISIBLE]'''
    parsed = parse_launch_events(events_text)
    checks = [
        ('launch reference', parsed['launch_ref'], 1794968343.444),
        ('focus request', parsed['focus_request'], 1794968344.499),
        ('focus entering', parsed['focus_enter'], 1794968344.934),
        ('first frame', parsed['displayed_ms'], 1422),
        ('focus event ms',
         round((parsed['focus_enter'] - parsed['launch_ref']) * 1000), 1490),
        ('focus handshake ms',
         round((parsed['focus_enter'] - parsed['focus_request']) * 1000), 435),
        ('no ANR', len(parsed['anrs']), 0),
    ]
    with_anr = parse_launch_events(events_text + '\n         1794968351.000   722   738 I am_anr: [0,8026,com.spritehollow.game,268435456,Input dispatching timed out]')
    checks.append(('ANR detected', len(with_anr['anrs']), 1))
    failures = 0
    for name, got, want in checks:
        ok = got == want
        failures += 0 if ok else 1
        log('  %-40s %s%s' % (name, 'ok' if ok else 'MISMATCH',
                              '' if ok else ': expected %s got %s' % (want, got)))
    log('parser self-test: %d case(s), %d mismatch(es)' % (len(checks), failures))
    return 0 if failures == 0 else 1


def self_test_gate():
    """Exercise the gate comparison without a device."""
    versions = {'versionName': '4.9.70', 'versionCode': '198'}
    base_summary = _fake_summary({'returning': {'boot_splash_ms': 900,
                                                'first_interactive_ms': 1500,
                                                'input_focus_margin_ms': 40,
                                                'am_total_ms': 1200,
                                                'focus_event_ms': 1300,
                                                'focus_transition_ms': 400}})
    baseline = baseline_from(base_summary, versions)
    cases = []

    def check(name, expected, summary, base=baseline, **kwargs):
        gate = evaluate_gate(summary, base)
        if kwargs.get('allow_device_change') and any('device changed' in f
                                                     for f in gate['failures']):
            gate = {'ok': True, 'failures': []}
        cases.append((name, expected, gate['ok'], gate['failures']))

    check('identical run passes', True, base_summary)
    check('slow boot inside abs tolerance passes', True,
          _fake_summary({'returning': {'boot_splash_ms': 1100,
                                       'first_interactive_ms': 1500,
                                       'input_focus_margin_ms': 40}}))
    check('boot regression fails', False,
          _fake_summary({'returning': {'boot_splash_ms': 1700,
                                       'first_interactive_ms': 1500,
                                       'input_focus_margin_ms': 40}}))
    check('first-interactive regression fails', False,
          _fake_summary({'returning': {'boot_splash_ms': 900,
                                       'first_interactive_ms': 2300,
                                       'input_focus_margin_ms': 40}}))
    check('input margin regression fails', False,
          _fake_summary({'returning': {'boot_splash_ms': 900,
                                       'first_interactive_ms': 1500,
                                       'input_focus_margin_ms': 400}}))
    check('failed run fails the gate', False,
          _fake_summary({'returning': {'boot_splash_ms': 900,
                                       'first_interactive_ms': 1500,
                                       'input_focus_margin_ms': 40}}, passed=2))
    check('missing state fails', False,
          _fake_summary({'fresh': {'boot_splash_ms': 900,
                                   'first_interactive_ms': 1500,
                                   'input_focus_margin_ms': 40}}))
    check('device change fails', False,
          _fake_summary({'returning': {'boot_splash_ms': 900,
                                       'first_interactive_ms': 1500,
                                       'input_focus_margin_ms': 40}},
                        model='Pixel 9'))
    check('missing baseline fails', False, base_summary, base=None)
    check('focus event regression fails', False,
          _fake_summary({'returning': {'focus_event_ms': 1900}}))
    check('focus handshake regression fails', False,
          _fake_summary({'returning': {'focus_transition_ms': 900}}))
    check('new ANR fails', False,
          _fake_summary({'returning': {}}, anrs=1))
    check('upgrade missing from the baseline fails', False,
          _fake_summary({'returning': {}, 'upgrade': {}}))

    failures = 0
    for name, expected, got, why in cases:
        ok = expected == got
        failures += 0 if ok else 1
        log('  %-40s %s%s' % (name, 'ok' if ok else 'MISMATCH',
                              '' if ok else ': expected %s got %s %s'
                              % (expected, got, why)))
    log('self-test: %d case(s), %d mismatch(es)' % (len(cases), failures))
    return 0 if failures == 0 else 1


def _fake_summary(phase_metrics, passed=3, model='Pixel 8', emulator=False,
                  anrs=0):
    defaults = {'boot_splash_ms': 900, 'first_interactive_ms': 1500,
                'input_focus_margin_ms': 40, 'am_total_ms': 1200,
                'focus_event_ms': 1300, 'focus_transition_ms': 400}
    aggregate = {}
    for phase, metrics in phase_metrics.items():
        agg = {'runs': 3, 'passed': passed, 'anr_total': anrs,
               'devtools': True}
        for metric in GATE_METRICS:
            median = metrics.get(metric, defaults[metric])
            agg[metric] = {'n': 3, 'min': median - 5, 'median': median,
                           'max': median + 5}
        agg['anr_count'] = {'n': 3, 'min': anrs, 'median': anrs, 'max': anrs}
        aggregate[phase] = agg
    return {
        'schema': 1,
        'generated_at': '2026-01-01T00:00:00+00:00',
        'device': {'serial': 'test', 'manufacturer': 'Google', 'model': model,
                   'device': 'shiba', 'android_release': '14',
                   'android_sdk': '34', 'emulator': emulator,
                   'wm_size': '1080x2400', 'wm_density': '420'},
        'apk': None,
        'aggregate': aggregate,
        'runs': [{'phase': phase, 'ok': False, 'failure': 'x'}
                 for phase in phase_metrics] if passed < 3 else [],
    }


def write_report(out_root, summary):
    lines = []
    lines.append('# Sprite Hollow cold-start report')
    lines.append('')
    lines.append('Generated: %s' % summary['generated_at'])
    lines.append('')
    device = summary['device']
    lines.append('## Device')
    lines.append('')
    lines.append('- Serial: `%s`' % device['serial'])
    lines.append('- Model: %s %s (%s)' % (device['manufacturer'], device['model'],
                                         device['device']))
    lines.append('- Android: %s (API %s)' % (device['android_release'],
                                             device['android_sdk']))
    lines.append('- Screen: %s, %s' % (device['wm_size'], device['wm_density']))
    lines.append('- Emulator: %s' % ('yes' if device['emulator'] else 'no'))
    lines.append('')
    if summary.get('apk'):
        lines.append('## Build')
        lines.append('')
        lines.append('- APK available to the harness: `%s`' % summary['apk']['path'])
        lines.append('- Size: %d bytes' % summary['apk']['bytes'])
        lines.append('- SHA-256: `%s`' % summary['apk']['sha256'])
        lines.append('- Returning runs measure the installed app unless `--install` '
                     'was used; the installed version is recorded per run in '
                     '`summary.json`.')
        lines.append('')
    lines.append('## Definitions')
    lines.append('')
    for key in ('launch_t0', 'states', 'boot_splash', 'first_interactive',
                'input_focus_margin', 'focus_event', 'focus_handshake', 'anr',
                'devtools_free', 'page_relative', 'sampling'):
        lines.append('- **%s**: %s' % (key, summary['definitions'][key]))
    lines.append('')
    lines.append('## Results')
    lines.append('')
    lines.append('| Phase | Run | Attempt | Devtools | Boot splash | First interactive | '
                 'Input focus | Margin | am TotalTime | Focus event | Focus handshake | ANRs | Result |')
    lines.append('|---|---:|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|---|')
    for record in summary['runs']:
        lines.append('| %s | %s | %s | %s | %s | %s | %s | %s | %s | %s | %s | %s | %s |' % (
            record['phase'], record['run'], record['attempt'],
            'yes' if record.get('devtools', True) else 'no',
            _ms(record['boot_splash_ms']), _ms(record['first_interactive_ms']),
            _ms(record.get('input_focus_ms')),
            _ms(record.get('input_focus_margin_ms')),
            _ms(record['am_total_ms']), _ms(record.get('focus_event_ms')),
            _ms(record.get('focus_transition_ms')),
            record.get('anr_count') if record.get('anr_count') is not None else '-',
            'PASS' if record['ok'] else 'FAIL: ' + (record['failure'] or 'unknown')))
    lines.append('')
    if summary['aggregate']:
        lines.append('## Aggregate (passing runs)')
        lines.append('')
        lines.append('| Phase | Metric | n | Min | Median | Max |')
        lines.append('|---|---|---:|---:|---:|---:|')
        for phase in STATES:
            data = summary['aggregate'].get(phase)
            if not data:
                continue
            for metric in ('boot_splash_ms', 'first_interactive_ms',
                           'input_focus_margin_ms', 'am_total_ms',
                           'focus_event_ms', 'focus_transition_ms', 'anr_count'):
                stat = data.get(metric)
                if stat:
                    lines.append('| %s | %s | %d | %d | %d | %d |' % (
                        phase, metric, stat['n'], stat['min'], stat['median'],
                        stat['max']))
        lines.append('')
    lines.append('## Artifacts')
    lines.append('')
    lines.append('- `summary.json` -- machine-readable runs, definitions, device, APK.')
    lines.append('- `01-first-interactive.png` -- the control that stopped the clock.')
    lines.append('- `02-settled.png` -- 350 ms later, for a stable visual.')
    lines.append('- `03-*.png` -- failure evidence (missing save, timeout, etc.).')
    lines.append('- `visual/<phase>/boot-splash.png` -- the splash, captured in a '
                 'separate untimed launch so screenshot load never enters the '
                 'measured interval.')
    lines.append('- Timing screenshots are taken only after the clock they document '
                 'stops, so capture overhead does not bias the timing.')
    for phase, path in (summary.get('boot_splash_screenshots') or {}).items():
        lines.append('- Captured %s splash: `%s`' % (phase, path or 'unavailable'))
    lines.append('- `am-start.txt`, `logcat.txt`, `events.txt`, `samples.json`, '
                 '`result.json` -- raw launch output, event-buffer markers (focus '
                 'and ANR), and the per-poll timeline. In `--no-devtools` runs the '
                 'clock stops on the event-buffer focus marker and the evidence is '
                 '`01-focus.png` (a device screencap), not a DOM screenshot.')
    lines.append('')
    lines.append('## Notes')
    lines.append('')
    lines.append('- The screen was kept awake and the previous screen-off timeout '
                 'was restored at the end.')
    lines.append('- Returning mode never clears, uninstalls, or seeds data. Fresh '
                 'mode requires `--allow-data-clear --confirm-data-clear <serial>`.')
    lines.append('- First-interactive is a hit-test, not a synthetic tap; no save or '
                 'navigation state is changed by the measurement.')
    lines.append('- The input-focus probe tap is swallowed by a capture-phase '
                 'listener, so it reports input readiness without activating '
                 'anything.')
    if summary.get('gate'):
        lines.append('')
        lines.extend(gate_markdown(summary['gate']))
    if summary.get('seeded'):
        lines.append('- The returning save was seeded from `%s`.'
                     % summary['seeded']['fixture'])
    lines.append('')
    (out_root / 'report.md').write_text('\n'.join(lines), encoding='utf-8')


def _ms(value):
    return '-' if value is None else str(value)


def parse_args(argv):
    parser = argparse.ArgumentParser(
        description='Measure Sprite Hollow cold-start phases on a physical phone.',
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog=__doc__)
    parser.add_argument('--device', metavar='SERIAL',
                        help='adb serial of the phone (required except --list-devices)')
    parser.add_argument('--mode', choices=('returning', 'fresh', 'upgrade',
                                          'both', 'all'),
                        default='returning',
                        help='returning save (safe default), fresh install, '
                             'upgrade, fresh+returning (both), or all three')
    parser.add_argument('--apk', type=Path, default=DEFAULT_APK,
                        help='release APK for fresh installs and --install '
                             '(default: %(default)s)')
    parser.add_argument('--output', type=Path, default=DEFAULT_OUTPUT,
                        help='artifact root (default: %(default)s)')
    parser.add_argument('--fresh-runs', type=int, default=1,
                        help='fresh install measurements (default: %(default)s)')
    parser.add_argument('--returning-runs', type=int, default=3,
                        help='returning save measurements (default: %(default)s)')
    parser.add_argument('--upgrade-runs', type=int, default=3,
                        help='upgrade cold-start measurements (default: %(default)s)')
    parser.add_argument('--previous-apk', type=Path,
                        help='release the upgrade starts from (required for '
                             'upgrade/all): its data is seeded, then --apk is '
                             'installed over it')
    parser.add_argument('--no-devtools', action='store_true',
                        help='measure the timed launches with no devtools client: '
                             'first frame, window focus, and new ANRs from logcat')
    parser.add_argument('--retries', type=int, default=1,
                        help='retry timing misses such as a late WebView attach '
                             '(default: %(default)s)')
    parser.add_argument('--timeout', type=float, default=30,
                        help='seconds to wait for each phase (default: %(default)s)')
    parser.add_argument('--port', type=int, default=0,
                        help='host devtools port (default: choose a free port)')
    parser.add_argument('--install', action='store_true',
                        help='returning mode: install/refresh the APK with -r -g '
                             'without clearing data')
    parser.add_argument('--seed-returning', action='store_true',
                        help='returning mode: overwrite the save with the tracked '
                             'v2 fixture (also requires the destructive-run flags)')
    parser.add_argument('--returning-save', type=Path, default=DEFAULT_SAVE,
                        help='v2 fixture used for seeding (default: %(default)s)')
    parser.add_argument('--allow-data-clear', action='store_true',
                        help='allow fresh mode to uninstall the app and erase its '
                             'save (test phones only)')
    parser.add_argument('--confirm-data-clear', metavar='SERIAL',
                        help='must repeat --device exactly to authorise a data clear')
    parser.add_argument('--list-devices', action='store_true',
                        help='list attached adb devices and exit')
    parser.add_argument('--preflight', action='store_true',
                        help='check the device and its save against the returning '
                             'fixture, then exit: no install, clear or timing')
    parser.add_argument('--gate', action='store_true',
                        help='grade this run against the recorded baseline and '
                             'exit non-zero on a regression')
    parser.add_argument('--baseline', type=Path, default=DEFAULT_BASELINE,
                        help='baseline file the gate compares against '
                             '(default: %(default)s)')
    parser.add_argument('--update-baseline', action='store_true',
                        help='record this run as the baseline (refuses if any '
                             'measurement failed)')
    parser.add_argument('--allow-emulator', action='store_true',
                        help='let the gate grade an emulator (development only; '
                             'emulator timings are not phone timings)')
    parser.add_argument('--allow-device-change', action='store_true',
                        help='grade a different device model than the baseline, '
                             'ignoring the device-mismatch failure')
    parser.add_argument('--self-test', action='store_true',
                        help='check the gate comparison against synthetic runs '
                             'and exit (no device needed)')
    args = parser.parse_args(argv)

    if args.fresh_runs < 1 or args.returning_runs < 1 or args.upgrade_runs < 1:
        parser.error('run counts must be at least 1')
    if args.retries < 0:
        parser.error('--retries cannot be negative')
    if args.timeout <= 0:
        parser.error('--timeout must be positive')
    destructive = args.mode in ('fresh', 'both', 'upgrade', 'all')
    if destructive and not args.allow_data_clear:
        parser.error(
            'fresh and upgrade modes uninstall the app and erase its save. On a '
            'test phone, repeat: --allow-data-clear --confirm-data-clear '
            '<serial>. On a personal phone use --mode returning, which never '
            'clears data.')
    if destructive and not args.confirm_data_clear:
        parser.error('fresh/upgrade mode also needs --confirm-data-clear <serial>')
    if args.mode in ('upgrade', 'all') and not args.previous_apk:
        parser.error('upgrade mode needs --previous-apk <path> to the release '
                     'the seeded save is written by')
    if args.seed_returning and not args.allow_data_clear:
        parser.error('--seed-returning overwrites the live save; it also needs '
                     '--allow-data-clear --confirm-data-clear <serial>')
    if args.preflight and 'returning' not in phases_for(args.mode):
        parser.error('--preflight checks the save the returning state grades; it '
                     'cannot run with --mode %s' % args.mode)
    return args


def main(argv=None):
    args = parse_args(argv)
    if args.self_test:
        return self_test_gate() | self_test_parsers()
    adb_path = find_adb()
    if args.list_devices:
        devices = list_devices(adb_path)
        if not devices:
            log('No adb devices attached.')
            return 0
        for device in devices:
            log('%-30s %-12s %s %s' % (device['serial'], device['state'],
                                       device.get('model', ''),
                                       device.get('product', '')))
        return 0

    if not args.device:
        candidates = [d for d in list_devices(adb_path) if d['state'] == 'device']
        if len(candidates) == 1:
            args.device = candidates[0]['serial']
            log('Using the only attached device: %s' % args.device)
        else:
            fail('--device <serial> is required when %d devices are attached. '
                 'Run --list-devices to find it.' % len(candidates))
    choose_device(adb_path, args.device)
    if args.mode in ('fresh', 'both', 'upgrade', 'all') or args.seed_returning:
        if args.confirm_data_clear != args.device:
            fail('Refusing to clear data: --confirm-data-clear must exactly match '
                 '--device %s.' % args.device)

    adb = Adb(adb_path, args.device)
    if (args.mode in ('fresh', 'both', 'upgrade', 'all') or args.install) \
            and not args.apk.is_file():
        fail('APK not found: %s. Refusing to uninstall or install anything '
             'without a build to put back.' % args.apk)
    if args.mode in ('both', 'all', 'upgrade') or args.seed_returning:
        load_seed_fixture(args.returning_save)
    if args.mode in ('upgrade', 'all') and args.previous_apk \
            and not args.previous_apk.is_file():
        fail('Previous APK not found: %s' % args.previous_apk)
    device = device_info(adb)
    if args.preflight:
        return preflight(args, adb, device)
    if not device['emulator']:
        log('Device: %s %s (%s), Android %s'
            % (device['manufacturer'], device['model'], device['serial'],
               device['android_release']))
    if args.mode in ('fresh', 'both', 'upgrade', 'all'):
        log('WARNING: this run will uninstall %s and erase its save on this '
            'device (fresh and upgrade states require it).' % PACKAGE)

    stamp = datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%SZ')
    out_root = args.output / stamp
    suffix = 1
    while out_root.exists():
        suffix += 1
        out_root = args.output / ('%s-%d' % (stamp, suffix))
    out_root.mkdir(parents=True, exist_ok=True)

    old_timeout = keep_awake(adb)
    records = []
    seeded = None
    upgrade_info = None
    boot_splash_screenshots = {}
    phases = {'fresh': ('fresh',), 'returning': ('returning',),
              'both': ('fresh', 'returning'), 'upgrade': ('upgrade',),
              'all': ('fresh', 'returning', 'upgrade')}[args.mode]
    try:
        if 'fresh' in phases:
            records.extend(run_phase(args, adb, 'fresh', args.fresh_runs, out_root))
            if not args.no_devtools:
                boot_splash_screenshots['fresh'] = capture_boot_splash(
                    args, adb, 'fresh', out_root)
            if 'returning' in phases \
                    and any(r['phase'] == 'fresh' for r in records):
                # A fresh install has no started save; write the tracked fixture
                # so the returning run is deterministic.
                seed_returning_save(args, adb, out_root)
                seeded = {'fixture': str(args.returning_save)}
        if 'returning' in phases:
            if args.mode == 'returning' and args.install:
                install_apk(adb, args.apk)
            if args.mode == 'returning' and args.seed_returning:
                seed_returning_save(args, adb, out_root)
                seeded = {'fixture': str(args.returning_save)}
            if seeded:
                # Never grade a returning launch without proving the save loaded.
                seeded['verified'] = verify_seed(args, adb, load_seed_fixture(
                    args.returning_save), out_root)
            elif args.no_devtools:
                # No DOM probe is attached to the timed launch, so prove the
                # save in one separate, untimed launch first.
                fixture = load_seed_fixture(args.returning_save)
                info = read_seeded_state(args, adb)
                expected = len(fixture.get('sprites') or [])
                if not (info and info.get('started') is True
                        and info.get('sprites') == expected
                        and info.get('tourSeen') is True):
                    fail('The installed save is not a returning save (observed '
                         '%s); a devtools-free returning measurement would be '
                         'meaningless.' % (info,))
                seeded = {'fixture': str(args.returning_save), 'verified': info}
            records.extend(run_phase(args, adb, 'returning',
                                     args.returning_runs, out_root))
            if not args.no_devtools:
                boot_splash_screenshots['returning'] = capture_boot_splash(
                    args, adb, 'returning', out_root)
        if 'upgrade' in phases:
            upgrade_info = prepare_upgrade(args, adb, out_root)
            seeded = {'fixture': str(args.returning_save),
                      'verified': upgrade_info.get('data_preserved')}
            records.extend(run_phase(args, adb, 'upgrade',
                                     args.upgrade_runs, out_root))
            for record in records:
                if record['phase'] == 'upgrade':
                    record['upgrade_from'] = upgrade_info.get('from')
                    record['upgrade_to'] = upgrade_info.get('to')
            if not args.no_devtools:
                boot_splash_screenshots['upgrade'] = capture_boot_splash(
                    args, adb, 'upgrade', out_root)
    finally:
        restore_awake(adb, old_timeout)

    apk_info = None
    if args.apk.is_file():
        apk_info = {
            'path': str(args.apk),
            'bytes': args.apk.stat().st_size,
            'sha256': sha256(args.apk),
        }
    versions = next((r.get('installed_version') for r in reversed(records)
                     if r.get('installed_version')), None)
    summary = {
        'schema': 1,
        'generated_at': datetime.now(timezone.utc).isoformat(),
        'definitions': DEFINITIONS,
        'device': device,
        'apk': apk_info,
        'mode': args.mode,
        'no_devtools': args.no_devtools,
        'upgrade': upgrade_info,
        'seeded': seeded,
        'boot_splash_screenshots': boot_splash_screenshots,
        'runs': records,
        'aggregate': aggregate(records),
        'gate': None,
    }
    if args.gate or args.update_baseline:
        summary['gate'] = run_gate(args, summary, versions)
        if args.allow_emulator and device.get('emulator'):
            summary['gate']['graded_on_emulator'] = True
        (out_root / 'gate.json').write_text(json.dumps(summary['gate'], indent=2),
                                            encoding='utf-8')
    (out_root / 'summary.json').write_text(json.dumps(summary, indent=2),
                                           encoding='utf-8')
    write_report(out_root, summary)

    log('')
    log('== summary ==')
    for phase, data in summary['aggregate'].items():
        boot = data['boot_splash_ms']
        first = data['first_interactive_ms']
        log('%s: %d/%d passed; boot splash %s; first interactive %s'
            % (phase, data['passed'], data['runs'],
               _stat_text(boot), _stat_text(first)))
        if data.get('am_total_ms') or data.get('focus_event_ms'):
            log('    first frame %s; focus event %s; ANRs %d'
                % (_stat_text(data.get('am_total_ms')),
                   _stat_text(data.get('focus_event_ms')),
                   data.get('anr_total') or 0))
            log('    perceived %s; handoff %s'
                % (_stat_text(data.get('splash_drawn_ms')),
                   _stat_text(data.get('handoff_ms'))))
    failed = [r for r in records if not r['ok']]
    if failed:
        log('%d run(s) failed:' % len(failed))
        for record in failed:
            log('  %s run %d attempt %d: %s'
                % (record['phase'], record['run'], record['attempt'],
                   record['failure']))
    gate = summary.get('gate')
    if gate is not None:
        log('')
        log('== release gate ==')
        for row in gate['rows']:
            unit = '' if row.get('unit') == 'count' else ' ms'
            log('  %-9s %-22s baseline %4d%s  measured %4d%s  limit %4d%s  %s'
                % (row['phase'], row['metric'], row['baseline_ms'], unit,
                   row['measured_ms'], unit, row['limit_ms'], unit,
                   'PASS' if row['ok'] else 'FAIL'))
        log('  baseline: %s' % gate.get('baseline'))
        if gate.get('graded_on_emulator'):
            log('  emulator: graded with --allow-emulator (development check, '
                'not phone timings)')
        for failure in gate['failures']:
            log('  - %s' % failure)
        log('  gate: %s' % ('PASS' if gate['ok'] else 'FAIL'))
    log('artifacts: %s' % out_root)
    code = 0 if records and not failed else 1
    if gate is not None and not gate['ok']:
        code = 1
    return code


def _stat_text(stat):
    if not stat:
        return 'n/a'
    return '%d ms (min %d, median %d, max %d)' % (
        stat['median'], stat['min'], stat['median'], stat['max'])


if __name__ == '__main__':
    sys.exit(main())
