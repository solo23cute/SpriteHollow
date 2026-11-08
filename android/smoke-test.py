#!/usr/bin/env python
"""Smoke-test Sprite Hollow inside the running app on an emulator or device.

Drives the WebView over its devtools socket, so it does not need taps: it
navigates with `App.go(...)`, reads real element boxes, and fails when a
screen clips, scrolls sideways, or falls outside the viewport.

    python android/smoke-test.py
    python android/smoke-test.py --width 800 --height 1280 --screens home,nest,studio
    python android/smoke-test.py --screens home,studio --shots /tmp/shots

Needs an installed build with `WebView.setWebContentsDebuggingEnabled(true)`
and `adb` (found through ANDROID_SDK_ROOT or PATH). Exits 1 if a check fails.
"""

import argparse
import base64
import json
import os
import socket
import struct
import subprocess
import sys
import time
import urllib.request
from urllib.parse import urlparse

PACKAGE = 'com.spritehollow.game'
DEFAULT_WIDTH, DEFAULT_HEIGHT = 411, 866

HELPERS = (
    "const R=(q)=>{const e=document.querySelector(q); if(!e) return null;"
    " const b=e.getBoundingClientRect();"
    " return {x:+b.x.toFixed(1), w:+b.width.toFixed(1), r:+(b.x+b.width).toFixed(1), h:+b.height.toFixed(1)};};"
    " const NOH=()=>document.documentElement.scrollWidth===document.documentElement.clientWidth;"
    " const INSIDE=(b)=>!!b && b.x>=-0.5 && b.r<=innerWidth+0.5;"
    " const ALL=(list)=>list.every(b=>b.x>=-0.5 && b.x+b.width<=innerWidth+0.5);"
)

HOME_JS = (
    "(() => {" + HELPERS +
    " const s=document.querySelector('#screen');"
    " const sb=R('#screen'), db=R('.care-dock'), tb=R('.tabbar');"
    " return {screen:sb, dock:db, tabbar:tb, noHScroll:NOH(),"
    " dockFits:INSIDE(db) && db.x>=8,"
    # Home must fit without scrolling in portrait; a short landscape screen scrolls.
    " fitsInside:s.scrollHeight<=s.clientHeight+2 || innerWidth>innerHeight,"
    # Portrait keeps the bottom bar centred; landscape turns it into a left rail.
    " tabbarCentred:!!tb && (Math.abs((tb.x+tb.w/2)-innerWidth/2)<2 "
    " || (Math.round(tb.w)===60 && tb.x<12 && tb.h>innerHeight*0.6))}; })()"
)

NEST_JS = (
    "(() => {" + HELPERS +
    " const cards=[...document.querySelectorAll('.egg-card')];"
    " const bs=cards.map(e=>e.getBoundingClientRect());"
    " return {cards:cards.length,"
    " left:bs.length?+Math.min(...bs.map(b=>b.x)).toFixed(1):null,"
    " right:bs.length?+Math.max(...bs.map(b=>b.x+b.width)).toFixed(1):null,"
    " allInside:ALL(bs), noHScroll:NOH()}; })()"
)

ROSTER_JS = (
    "(() => {" + HELPERS +
    " const cards=[...document.querySelectorAll('.roster-card')];"
    " const bs=cards.map(e=>e.getBoundingClientRect());"
    " const grid=document.querySelector('.roster-grid');"
    " return {cards:cards.length, cols:grid?getComputedStyle(grid).gridTemplateColumns"
    ".split(' ').filter(Boolean).length:null,"
    " cardW:bs.length?+bs[0].width.toFixed(1):null, allInside:ALL(bs), noHScroll:NOH()}; })()"
)

FOODS_JS = (
    "(() => {" + HELPERS +
    " const cards=[...document.querySelectorAll('.food-card')];"
    " const bs=cards.map(e=>e.getBoundingClientRect());"
    " const strip=document.querySelector('.type-rarities');"
    " return {cards:cards.length, cardW:bs.length?+bs[0].width.toFixed(1):null,"
    " allInside:ALL(bs), cardsNoHScroll:cards.every(c=>c.scrollWidth<=c.clientWidth+1),"
    " stripScrolls:strip?strip.scrollWidth>strip.clientWidth:null, noHScroll:NOH()}; })()"
)

STUDIO_JS = (
    "(() => {" + HELPERS +
    " const sh=R('.sheet'), body=document.querySelector('.sheet-body')||document.querySelector('.sheet');"
    " const opts=[...document.querySelectorAll('.style-opt')].map(e=>e.getBoundingClientRect());"
    " const rowsY=[...new Set(opts.map(b=>Math.round(b.y)))];"
    " const h2=document.querySelector('.sheet .section-title h2');"
    " const egg=document.querySelector('.sheet .egg-decor-card');"
    " const eb=egg?egg.getBoundingClientRect():null;"
    " return {sheet:sh, inside:INSIDE(sh),"
    " centred:!!sh && Math.abs((sh.x+sh.w/2)-innerWidth/2)<=2,"
    " pickers:opts.length, pickerRows:rowsY.length,"
    " optW:opts.length?+opts[0].width.toFixed(1):null,"
    " h2:h2?getComputedStyle(h2).fontSize:null,"
    # eb is a DOMRect (left/right), not the helper's {x,w,r} box.
    " eggTop:eb?+eb.top.toFixed(1):null,"
    " eggInside:!!eb && eb.left>=-0.5 && eb.right<=innerWidth+0.5,"
    " eggX:eb?+eb.left.toFixed(1):null, eggR:eb?+eb.right.toFixed(1):null,"
    # The decorator has to start high enough to be the thing being compared, not
    # a sliver at the bottom edge of the sheet.
    " eggFramed:!!eb && eb.top>=-1 && eb.top<=innerHeight*0.5,"
    " eggTiles:document.querySelectorAll('.sheet .egg-tile').length,"
    " eggPatterns:document.querySelectorAll('.sheet .egg-pattern').length,"
    " eggSwatches:document.querySelectorAll('.sheet [data-egg-palette]').length,"
    # Overflow alone does not prove the body scrolls, so try a real scroll and
    # put it back before the screenshot is taken.
    " bodyScrolls:(()=>{if(!body)return false;const b=body.scrollTop;"
    " body.scrollTop=b+80;const moved=body.scrollTop>b;body.scrollTop=b;"
    " return moved; })(), noHScroll:NOH()}; })()"
)

# The egg decorator only paints when a shell is waiting, and the seed above
# hatches a baby, so the studio pass adds an egg of its own and frames the card
# the visual gate exists to protect. The egg is removed again afterwards so the
# other screens keep capturing the layout they captured before.
STUDIO_EGG_ADD_JS = (
    "(() => {"
    " if (typeof state !== 'object' || typeof makeSprite !== 'function') return 'no-state';"
    " if ((state.sprites || []).some(s => s.stage === 'egg' && s.name === 'Smoke Egg'))"
    "   return 'already-present';"
    " const e = makeSprite({ element: 'water', breed: 'plain', stage: 'egg', level: 1,"
    "   palette: 'native', pattern: 'spots', accessory: 'none', personality: 'sunny',"
    "   needs: { hunger: 80, energy: 80, joy: 80, clean: 80 }, hatch: 60, bond: 0 });"
    " e.name = 'Smoke Egg';"
    # eggState lives inside openStudioSheet and starts empty, so the sheet shows
    # the first waiting egg. Put ours first, so the captured preview does not
    # depend on whichever egg the device kept from earlier testing.
    " state.sprites.unshift(e);"
    " return 'egg-added:' + e.id;"
    " })()"
)

STUDIO_EGG_FRAME_JS = (
    "(() => {"
    " const card=document.querySelector('.sheet .egg-decor-card');"
    " if(!card) return {scrolled:null, top:null, scroll:null};"
    # Include the section title above the card, so the shot shows which section
    # it belongs to rather than starting mid-card.
    " const prev=card.previousElementSibling;"
    " const anchor=prev && prev.classList.contains('section-title')?prev:card;"
    " let el=card.parentElement, sc=null;"
    " while(el && el!==document.body){"
    "   const s=getComputedStyle(el);"
    "   if(/(auto|scroll)/.test(s.overflowY) && el.scrollHeight>el.clientHeight+2){sc=el; break;}"
    "   el=el.parentElement;"
    " }"
    " if(!sc) return {scrolled:null, top:null, scroll:null};"
    " const b=sc.getBoundingClientRect();"
    " const delta=anchor.getBoundingClientRect().top-b.top;"
    " sc.scrollTop=Math.max(0, sc.scrollTop+delta-10);"
    # scroll-behavior may be smooth in the sheet, so pin it rather than animate.
    " try{sc.scrollTo({top:sc.scrollTop, behavior:'instant'});}catch(e){}"
    " const c=card.getBoundingClientRect();"
    " return {scrolled:Math.round(sc.scrollTop), top:+c.top.toFixed(1),"
    "   scroll:sc.className || sc.tagName.toLowerCase()};"
    " })()"
)

STUDIO_EGG_CLEAR_JS = (
    "(() => {"
    " if (typeof state !== 'object') return 'no-state';"
    " const before=(state.sprites || []).length;"
    " state.sprites = (state.sprites || []).filter(s => s.name !== 'Smoke Egg');"
    " return before - state.sprites.length;"
    " })()"
)

# The colour wheel lives in the personaliser card, which the compact layout
# hides on short screens, so this pass frames the card and checks the wheel
# itself: a painted canvas, five slots, a hex readout and a marker.
WHEEL_FRAME_JS = (
    "(() => {"
    " const card=document.querySelector('.sheet .personaliser-card');"
    " const block=document.querySelector('.sheet [data-wheel-block]');"
    " if(!card || !block) return {scrolled:null, top:null, scroll:null};"
    " const prev=card.previousElementSibling;"
    " const anchor=prev && prev.classList.contains('section-title')?prev:card;"
    " let el=card.parentElement, sc=null;"
    " while(el && el!==document.body){"
    "   const s=getComputedStyle(el);"
    "   if(/(auto|scroll)/.test(s.overflowY) && el.scrollHeight>el.clientHeight+2){sc=el; break;}"
    "   el=el.parentElement;"
    " }"
    " if(!sc) return {scrolled:null, top:null, scroll:null};"
    " const b=sc.getBoundingClientRect();"
    " const delta=anchor.getBoundingClientRect().top-b.top;"
    " sc.scrollTop=Math.max(0, sc.scrollTop+delta-10);"
    " try{sc.scrollTo({top:sc.scrollTop, behavior:'instant'});}catch(e){}"
    " return {scrolled:Math.round(sc.scrollTop), top:+block.getBoundingClientRect().top.toFixed(1)};"
    " })()"
)

WHEEL_JS = (
    "(() => {" + HELPERS +
    " const block=document.querySelector('.sheet [data-wheel-block]');"
    " const canvas=document.querySelector('.sheet [data-color-wheel]');"
    " const slots=[...document.querySelectorAll('.sheet [data-wheel-slot]')];"
    " if(!block || !canvas) return {missing:true, slots:slots.length, noHScroll:NOH()};"
    " const bb=block.getBoundingClientRect(), cb=canvas.getBoundingClientRect();"
    # A drawn disc fills pi/4 of its box, so coverage tells a painted wheel from a
    # blank one. One readback only, to avoid the canvas readback warning.
    " let coverage=0, mean=0, samples=null;"
    " const ctx=canvas.getContext('2d');"
    " if(ctx && canvas.width && canvas.height){"
    "   const w2=canvas.width, h2=canvas.height;"
    "   const px=ctx.getImageData(0,0,w2,h2).data;"
    "   let lit=0, sum=0;"
    "   for(let y=0;y<h2;y++){for(let x=0;x<w2;x++){const i=(y*w2+x)*4;"
    "     if(px[i+3]>0){lit++; sum+=Math.max(px[i],px[i+1],px[i+2]);}}}"
    "   coverage=+(100*lit/(w2*h2)).toFixed(1);"
    "   mean=lit?+(sum/lit).toFixed(1):0;"
    "   const at=(fx,fy)=>{const sx=Math.max(0,Math.min(w2-1,Math.round(w2/2+fx*w2/2)));"
    "     const sy=Math.max(0,Math.min(h2-1,Math.round(h2/2+fy*h2/2)));"
    "     const i=(sy*w2+sx)*4;"
    "     return '#'+[px[i],px[i+1],px[i+2]].map(v=>v.toString(16).padStart(2,'0')).join('');};"
    "   samples={n:at(0,-0.8), e:at(0.8,0), s:at(0,0.8), w:at(-0.8,0)};"
    " }"
    " const light=(document.querySelector('.sheet [data-wheel-light]')||{}).value||null;"
    " const dot=document.querySelector('.sheet [data-wheel-dot]');"
    " return {missing:false,"
    "   top:+bb.top.toFixed(1), inside:bb.left>=-0.5 && bb.right<=innerWidth+0.5,"
    "   framed:bb.top>=-1 && bb.top<=innerHeight*0.5,"
    "   canvas:Math.round(cb.width)+'x'+Math.round(cb.height), coverage, mean, samples, light,"
    "   slots:slots.length, labels:slots.map(s=>s.textContent.trim()),"
    "   sheets:document.querySelectorAll('.sheet').length,"
    "   dot:dot?dot.style.left+'/'+dot.style.top:null,"
    "   readout:(document.querySelector('.sheet [data-wheel-hex]')||{}).textContent||null,"
    "   all:(document.querySelector('.sheet [data-wheel-all]')||{}).textContent||null,"
    "   noHScroll:NOH()}; })()"
)

COLLECTION_JS = (
    "(() => {" + HELPERS +
    " const grid=document.querySelector('.collection-grid');"
    " const card=document.querySelector('.sprite-card');"
    " if(!card) return {cards:0, cols:null, artCentred:false, allInside:false, noHScroll:NOH()};"
    " const art=document.querySelector('.sprite-card .sc-art svg')"
    " || document.querySelector('.sprite-card .sc-art');"
    " const cb=card.getBoundingClientRect(), ab=art.getBoundingClientRect();"
    " const bs=[...document.querySelectorAll('.sprite-card')].map(e=>e.getBoundingClientRect());"
    " return {cards:bs.length, cols:getComputedStyle(grid).gridTemplateColumns"
    ".split(' ').filter(Boolean).length,"
    " cardW:+cb.width.toFixed(1), art:+ab.width.toFixed(1),"
    " artCentred:Math.abs((ab.x+ab.width/2)-(cb.x+cb.width/2))<1.5,"
    " allInside:ALL(bs), noHScroll:NOH()}; })()"
)

# name -> (screen id, selector to wait for, probe, extra check names)
SCREENS = {
    'home': ('hollow', '.care-btn', HOME_JS, ('pill',)),
    'nest': ('nest', '.egg-card', NEST_JS, ('pill',)),
    'roster': ('roster', '.roster-card', ROSTER_JS, ('pill',)),
    'foods': ('foods', '.food-card', FOODS_JS, ('pill',)),
    'collection': ('collection', '.sprite-card', COLLECTION_JS, ('pill',)),
}
ORDER = ['home', 'nest', 'roster', 'foods', 'studio', 'collection', 'wheel', 'boot']


# The studio's title preview replays the app's own opening. It has to close the
# studio sheet for real — the old code only hid overlays, which left an invisible
# copy behind — and then hand over to the Hollow loading card.
BOOT_PREVIEW_JS = (
    "(() => {"
    " const preview = document.querySelector('[data-title-preview]');"
    " if (!preview) return { missing: true };"
    " const hiddenBefore = document.querySelectorAll('.overlay.hidden').length;"
    " const sheetsBefore = document.querySelectorAll('.sheet').length;"
    " preview.click();"
    " const boot = document.querySelector('.boot-screen');"
    " return {"
    "   missing: false,"
    "   sheets: document.querySelectorAll('.sheet').length,"
    "   sheetsBefore: sheetsBefore,"
    "   hiddenBefore: hiddenBefore,"
    "   overlays: document.querySelectorAll('.overlay').length,"
    "   hidden: document.querySelectorAll('.overlay.hidden').length,"
    "   boot: !!boot,"
    "   hold: !!(boot && boot.classList.contains('is-hold')),"
    "   hint: ((document.querySelector('.boot-hint') || {}).textContent || '').trim(),"
    "   title: ((document.querySelector('.boot-title') || {}).textContent || '').trim(),"
    "   version: ((document.querySelector('.boot-version') || {}).textContent || '').trim()"
    " };"
    " })()"
)

# A loader pattern previews the Hollow loading screen without closing the sheet,
# so two quick picks exercise the same double-overlay path the title preview had.
BOOT_LOADER_JS = (
    "(() => {"
    # The app also puts data-loader on <body> for the theme, so read the picker.
    " const wrap = document.querySelector('[data-loaders]');"
    " const btns = wrap ? [...wrap.querySelectorAll('[data-loader]')] : [];"
    " if (!btns.length) return { missing: true, buttons: 0 };"
    " const before = String((state.theme || {}).loader || '');"
    " const other = btns.find(b => b.dataset.loader !== before) || btns[btns.length - 1];"
    " btns[0].click();"
    # The first click rebuilds the picker, so ask the live wrap for the other one.
    " const pick = document.querySelector('[data-loaders] [data-loader=' + other.dataset.loader + ']');"
    " (pick || other).click();"
    " return {"
    "   missing: false,"
    "   buttons: document.querySelectorAll('[data-loaders] [data-loader]').length,"
    "   before,"
    "   after: String((state.theme || {}).loader || ''),"
    "   cards: document.querySelectorAll('.load-screen').length,"
    "   sheets: document.querySelectorAll('.sheet').length"
    " };"
    " })()"
)

BOOT_LOADING_JS = (
    "(() => ({"
    " boot: !!document.querySelector('.boot-screen'),"
    " load: !!document.querySelector('.load-screen'),"
    " line: ((document.querySelector('[data-load-line]') || {}).textContent || '').trim(),"
    " topbar: !!document.querySelector('.topbar'),"
    " cards: document.querySelectorAll('.load-screen').length,"
    " sheets: document.querySelectorAll('.sheet').length"
    " }))()"
)

BOOT_AFTER_JS = (
    "(() => ({"
    " boot: !!document.querySelector('.boot-screen'),"
    " load: !!document.querySelector('.load-screen'),"
    " sheets: document.querySelectorAll('.sheet').length,"
    " overlays: document.querySelectorAll('.overlay').length,"
    " visible: document.querySelectorAll('.overlay:not(.hidden)').length,"
    " hidden: document.querySelectorAll('.overlay.hidden').length,"
    " topbar: !!document.querySelector('.topbar'),"
    " hollow: !!document.querySelector('.screen.is-hollow'),"
    " tab: typeof App !== 'undefined' ? App.tab : null,"
    " noHScroll: document.documentElement.scrollWidth <= window.innerWidth + 1"
    " }))()"
)


class CDP:
    def __init__(self, ws_url, timeout=30):
        u = urlparse(ws_url)
        self.sock = socket.create_connection((u.hostname, u.port), timeout=timeout)
        key = base64.b64encode(os.urandom(16)).decode()
        req = ("GET %s HTTP/1.1\r\nHost: %s:%s\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n"
               "Sec-WebSocket-Key: %s\r\nSec-WebSocket-Version: 13\r\n\r\n"
               % (u.path, u.hostname, u.port, key))
        self.sock.sendall(req.encode())
        resp = b''
        while b'\r\n\r\n' not in resp:
            chunk = self.sock.recv(4096)
            if not chunk:
                raise ConnectionError('devtools socket closed during handshake')
            resp += chunk
        if b'101' not in resp.split(b'\r\n')[0]:
            raise ConnectionError('devtools handshake failed: %r' % resp[:120])
        self.mid = 0
        self.events = []
        self.label = 'startup'
        # Filled by Page.screencastFrame while a screencast is running; stills
        # are too slow to catch a short animation mid-flight.
        self.frames = []

    def _frame(self, op, payload):
        head = bytearray([0x80 | op])
        n = len(payload)
        mask = os.urandom(4)
        if n < 126:
            head.append(0x80 | n)
        elif n < 65536:
            head.append(0x80 | 126)
            head += struct.pack('>H', n)
        else:
            head.append(0x80 | 127)
            head += struct.pack('>Q', n)
        head += mask
        self.sock.sendall(bytes(head) + bytes(b ^ mask[i % 4] for i, b in enumerate(payload)))

    def _exact(self, n):
        buf = b''
        while len(buf) < n:
            chunk = self.sock.recv(n - len(buf))
            if not chunk:
                raise ConnectionError('devtools socket closed mid-frame')
            buf += chunk
        return buf

    def call(self, method, params=None, timeout=60):
        self.mid += 1
        mid = self.mid
        self._frame(1, json.dumps({'id': mid, 'method': method, 'params': params or {}}).encode())
        self.sock.settimeout(timeout)
        while True:
            b1, b2 = self._exact(2)
            op = b1 & 0x0F
            ln = b2 & 0x7F
            if ln == 126:
                ln = struct.unpack('>H', self._exact(2))[0]
            elif ln == 127:
                ln = struct.unpack('>Q', self._exact(8))[0]
            data = self._exact(ln)
            if op == 9:
                self._frame(0xA, data)
                continue
            if op != 1:
                continue
            msg = json.loads(data.decode())
            if 'id' not in msg and 'method' in msg:
                self._record(msg)
                continue
            if msg.get('id') == mid:
                if 'error' in msg:
                    raise RuntimeError(msg['error'])
                return msg.get('result')

    def _record(self, msg):
        """Collect error-level console output and uncaught exceptions."""
        method = msg.get('method')
        params = msg.get('params') or {}
        if method == 'Runtime.consoleAPICalled':
            kind = params.get('type')
            if kind not in ('error', 'assert', 'warning'):
                return
            text = ' '.join(str(a.get('value', a.get('description', '')))
                            for a in params.get('args', []))
            self.events.append((self.label, kind, text.strip()[:300] or '(empty)'))
        elif method == 'Runtime.exceptionThrown':
            details = params.get('exceptionDetails') or {}
            exc = details.get('exception') or {}
            text = exc.get('description') or details.get('text') or 'uncaught exception'
            # Keep the top frames: a bare message cannot point at the line that
            # threw, which is what a release gate needs to report.
            trace = details.get('stackTrace') or exc.get('stackTrace') or {}
            where = ' < '.join(
                '%s:%s' % ((f.get('url') or '?').rsplit('/', 1)[-1],
                           (f.get('lineNumber') or 0) + 1)
                for f in (trace.get('callFrames') or [])[:3])
            note = str(text).splitlines()[0][:300]
            if not where:
                # Scripts injected through evaluateJavascript often carry no
                # frames, so fall back to the details' own url/line.
                url = str(details.get('url') or '').rsplit('/', 1)[-1] or '?'
                where = '%s:%s' % (url, (details.get('lineNumber') or 0) + 1)
            self.events.append((self.label, 'exception', note + ' @ ' + where))
        elif method == 'Log.entryAdded':
            entry = params.get('entry') or {}
            if entry.get('level') in ('error', 'warning'):
                self.events.append((self.label, 'log', str(entry.get('text'))[:300]))
        elif method == 'Page.screencastFrame':
            metadata = params.get('metadata') or {}
            data = params.get('data')
            if data:
                self.frames.append({'t': time.time(), 'ts': metadata.get('timestamp'), 'data': data})
            session = params.get('sessionId')
            if session is not None:
                # Chrome pauses the stream until every frame is acknowledged.
                self.mid += 1
                self._frame(1, json.dumps({'id': self.mid, 'method': 'Page.screencastFrameAck',
                                           'params': {'sessionId': session}}).encode())

    def eval(self, expr, timeout=60):
        res = self.call('Runtime.evaluate',
                        {'expression': expr, 'returnByValue': True, 'awaitPromise': True},
                        timeout)
        if res.get('exceptionDetails'):
            raise RuntimeError(res['exceptionDetails'].get('text'))
        return res.get('result', {}).get('value')

    def shot(self, path, timeout=90):
        res = self.call('Page.captureScreenshot', {'format': 'png'}, timeout)
        with open(path, 'wb') as fh:
            fh.write(base64.b64decode(res['data']))
        return os.path.getsize(path)

    def screencast_pump(self, seconds, interval=0.03):
        """Drain screencast frames for a while.

        Frames only arrive while the devtools socket is being read, and _record
        collects and acknowledges them as a side effect of any call. Cheap
        evaluate calls keep the reader moving without blocking on the page.
        """
        end = time.monotonic() + seconds
        while time.monotonic() < end:
            try:
                self.eval('document.title', timeout=10)
            except (TimeoutError, ConnectionError, RuntimeError, OSError):
                pass
            time.sleep(interval)


def find_adb():
    sdk = os.environ.get('ANDROID_SDK_ROOT') or os.environ.get('ANDROID_HOME')
    candidates = []
    if sdk:
        candidates.append(os.path.join(sdk, 'platform-tools',
                                       'adb.exe' if os.name == 'nt' else 'adb'))
    candidates.append('adb')
    for path in candidates:
        try:
            subprocess.run([path, 'version'], capture_output=True, check=True)
            return path
        except (OSError, subprocess.CalledProcessError):
            continue
    return None


def wake_device(adb):
    """Keep the display awake for the whole run.

    A sleeping screen stops the WebView's animation frames, so the boot splash
    stays on "Waking the Hollow" forever and its tap-to-continue never fires;
    the gate then blames the splash for what is really a dark screen. release.sh
    does this for the gate, but a direct run needs it just as much.
    """
    if not adb:
        return
    for cmd in (['shell', 'svc', 'power', 'stayon', 'true'],
                ['shell', 'settings', 'put', 'system', 'screen_off_timeout', '1800000'],
                ['shell', 'input', 'keyevent', 'KEYCODE_WAKEUP'],
                ['shell', 'wm', 'dismiss-keyguard']):
        try:
            subprocess.run([adb] + cmd, capture_output=True, timeout=20)
        except (OSError, subprocess.SubprocessError):
            pass


def open_socket(adb, port):
    if adb:
        pid = subprocess.run([adb, 'shell', 'pidof', PACKAGE],
                             capture_output=True, text=True).stdout.strip()
        if not pid:
            sys.exit('App is not running: launch %s first.' % PACKAGE)
        subprocess.run([adb, 'forward', 'tcp:%d' % port,
                        'localabstract:webview_devtools_remote_%s' % pid],
                       capture_output=True, check=False)
    try:
        targets = json.load(urllib.request.urlopen('http://127.0.0.1:%d/json' % port, timeout=20))
    except OSError as err:
        sys.exit('Cannot reach the WebView on port %d (%s). Is the build debuggable '
                 'and running?' % (port, err))
    if not targets:
        sys.exit('No WebView target on port %d.' % port)
    return CDP(targets[0]['webSocketDebuggerUrl'])


def verdict(name, data):
    if data.get('skipped'):
        return []
    bad = []
    if not data.get('noHScroll', True):
        bad.append('document scrolls sideways')
    if name == 'home':
        if not data.get('dockFits'):
            bad.append('care dock outside the viewport')
        if not data.get('fitsInside'):
            bad.append('screen taller than the viewport')
        if not data.get('tabbarCentred'):
            bad.append('tab bar off centre')
    elif name == 'nest':
        if not data.get('allInside'):
            bad.append('egg card clipped')
    elif name in ('roster', 'foods', 'collection'):
        if not data.get('allInside'):
            bad.append('card clipped')
        if data.get('cardsNoHScroll') is False:
            bad.append('card scrolls sideways')
        if data.get('cols') is not None and (data.get('cols') or 0) < 1:
            bad.append('grid has no columns')
    elif name == 'studio':
        if not data.get('inside'):
            bad.append('sheet outside the viewport')
        if not data.get('centred'):
            bad.append('sheet off centre')
        if not data.get('bodyScrolls'):
            bad.append('sheet body cannot scroll')
        if not data.get('pickers'):
            bad.append('style pickers missing')
        if not data.get('eggFramed'):
            bad.append('egg decorator not in frame')
        if not data.get('eggInside'):
            bad.append('egg decorator clipped')
        if not data.get('eggTiles'):
            bad.append('egg decorator shows no shells')
        if not data.get('eggPatterns'):
            bad.append('egg decorator shows no patterns')
        if not data.get('eggSwatches'):
            bad.append('egg decorator shows no colours')
    elif name == 'wheel':
        if data.get('missing'):
            bad.append('colour wheel missing')
        else:
            if not data.get('framed'):
                bad.append('colour wheel not in frame')
            if not data.get('inside'):
                bad.append('colour wheel clipped')
            if (data.get('slots') or 0) < 5:
                bad.append('colour wheel shows no slots')
            coverage = data.get('coverage') or 0
            if coverage < 60 or coverage > 92:
                bad.append('colour wheel canvas not painted (%.1f%%)' % coverage)
            if not (data.get('readout') or '').startswith('#'):
                bad.append('colour wheel has no hex readout')
            if not data.get('dot'):
                bad.append('colour wheel has no marker')
            # Sheets are closed through their own close button; if one is left
            # behind, every later selector reads a stale copy of the page.
            if (data.get('sheets') or 0) > 1:
                bad.append('leftover sheets on the page')
    elif name == 'boot':
        if data.get('missing'):
            bad.append('title preview button missing')
        else:
            if data.get('sheets'):
                bad.append('studio sheet left behind the splash')
            if (data.get('hidden') or 0) > (data.get('hiddenBefore') or 0):
                bad.append('overlays hidden instead of closed')
            if not data.get('boot'):
                bad.append('title preview did not show the boot splash')
            if not data.get('hold'):
                bad.append('boot splash is not waiting for a tap')
            if not data.get('ready'):
                bad.append('boot splash never reached its ready state')
            loader = data.get('loader') or {}
            if loader.get('missing'):
                bad.append('loader patterns missing from the personaliser')
            else:
                if (loader.get('cards') or 0) > 1 or (loader.get('cardsLater') or 0) > 1:
                    bad.append('loading screen stacked on a loader preview')
                if (loader.get('sheets') or 0) != 1:
                    bad.append('loader preview closed the studio sheet')
                # A selector that silently matches nothing would make this pass
                # vacuously, so the pick has to change the chosen pattern.
                if not loader.get('after') or loader.get('after') == loader.get('before'):
                    bad.append('loader preview did not take effect')
            loading = data.get('loading') or {}
            if not loading.get('load'):
                bad.append('splash never reached the Hollow loading card')
            if not (loading.get('line') or '').strip():
                bad.append('loading card has no status line')
            if (loading.get('maxCards') or 0) > 1:
                bad.append('loading screen stacked twice')
            if not loading.get('topbar'):
                bad.append('app shell not rebuilt after the splash')
            after = data.get('after') or {}
            if after.get('boot') or after.get('load'):
                bad.append('splash still on screen after tapping through')
            if after.get('sheets'):
                bad.append('sheet left behind after the replay')
            if after.get('visible'):
                bad.append('overlays still on screen after the replay')
            if not after.get('hollow') or after.get('tab') != 'hollow':
                bad.append('replay did not land on the Hollow')
            if after.get('noHScroll') is False:
                bad.append('document scrolls sideways after the replay')
    if name == 'collection' and not data.get('artCentred'):
        bad.append('sprite art off centre')
    return bad


SEED_JS = (
    "(() => {"
    " if (typeof state !== 'object' || typeof makeSprite !== 'function') return 'no-state';"
    # A freshly installed app has no sprite, which hides the care dock and leaves
    # the collection empty, so the layout checks have nothing to measure.
    " if ((state.sprites || []).some(s => s.stage !== 'egg' && !s.retired)) return 'already-seeded';"
    " const s = makeSprite({ element: 'water', breed: 'plain', stage: 'baby', level: 5,"
    "   palette: 'native', pattern: 'spots', accessory: 'none', personality: 'sunny',"
    "   needs: { hunger: 80, energy: 80, joy: 80, clean: 80 }, hatch: 100, bond: 40 });"
    " s.name = 'Smoke';"
    " state.sprites.push(s);"
    " state.activeId = s.id;"
    " state.started = true;"
    " if (state.seen) state.seen.intro = true;"
    " return 'seeded:' + s.id;"
    " })()"
)


# Home renders live state (needs drain, weather cycles, sprites roam, the daily
# countdown ticks), so two captures of an unchanged build differ. Freeze what can
# be frozen, and let the comparison mask the regions that stay volatile.
FREEZE_JS = (
    "(() => {"
    " if (typeof state !== 'object') return 'no-state';"
    " const s = (state.sprites || []).find(x => x.id === state.activeId) || (state.sprites || [])[0];"
    " if (!s) return 'no-sprite';"
    " s.needs = { hunger: 80, energy: 80, joy: 80, clean: 80 };"
    " s.asleep = false;"
    " state.world = { ...(state.world || {}), weather: 'clear', season: 'spring', climate: 'temperate' };"
    " state.gift = null;"
    " try { timePhase = () => window.__shPhase || { key: 'day', label: 'Day', icon: '' }; } catch (e) {}"
    " if (!document.getElementById('sh-freeze')) {"
    "   const style = document.createElement('style');"
    "   style.id = 'sh-freeze';"
    "   style.textContent = '*,*::before,*::after{animation:none!important;"
    "transition:none!important}';"
    "   document.head.appendChild(style);"
    " }"
    " try { App.go('hollow'); } catch (e) {}"
    " return 'frozen';"
    " })()"
)

# The reset countdown only repaints on a timer, so pin its text after the render.
PIN_COUNTDOWN_JS = (
    "(() => {"
    " const stats = document.querySelectorAll('[data-hollow-summary] .hs-stat');"
    " if (stats.length < 2) return 'no-summary';"
    " stats[1].innerHTML = '<b>\u23f3 12h 0m</b> to daily reset';"
    " return 'pinned';"
    " })()"
)

# Exact rectangles of the live-state regions, measured in the page rather than
# guessed as fractions of the image, so the comparison can skip just these.
MASK_JS = (
    "(() => {"
    " const selectors = ['[data-needs]', '[data-hollow-summary]', '[data-mood]',"
    "   '[data-weather]', '[data-world]', '[data-gift-chip]', '[data-whisper]', __EXTRA__];"
    " const rects = [];"
    " selectors.forEach((sel) => {"
    "   const el = document.querySelector(sel);"
    "   if (!el) return;"
    "   const b = el.getBoundingClientRect();"
    "   if (b.width < 1 || b.height < 1) return;"
    "   rects.push([Math.max(0, Math.floor(b.x)), Math.max(0, Math.floor(b.y)),"
    "     Math.ceil(b.width), Math.ceil(b.height)]);"
    " });"
    " return rects;"
    " })()"
)


WEATHERS = ['clear', 'sun', 'heat', 'rain', 'storm', 'snow', 'frost', 'fog',
            'petals', 'leaves', 'breeze']
PHASES = ['dawn', 'day', 'dusk', 'night']
# Every weather at midday, then the remaining phases under clear skies.
HOME_VARIANTS = ([(w, 'day') for w in WEATHERS]
                 + [(w, p) for w in ('clear',) for p in PHASES if p != 'day'])

VARIANT_JS = (
    "(() => {"
    " if (typeof state !== 'object') return 'no-state';"
    " window.__shPhase = { key: '%(phase)s', label: '%(phase)s', icon: '' };"
    " state.world = { ...(state.world || {}), weather: '%(weather)s',"
    "   season: 'spring', climate: 'temperate' };"
    " state.gift = null;"
    " try { App.go('hollow'); } catch (e) {}"
    " return 'applied';"
    " })()"
)

# Roaming sprites pick random spots, so pin them for the variant captures.
PIN_ACTORS_JS = (
    "(() => {"
    " const nodes = [...document.querySelectorAll('[data-actors] > *')];"
    " nodes.forEach((n) => {"
    "   n.style.animation = 'none'; n.style.transition = 'none';"
    "   n.style.left = '50%'; n.style.top = '62%';"
    " });"
    " return nodes.length;"
    " })()"
)


VARIANT_PAUSE = 0.35        # breathe between variant captures
VARIANT_SETTLE = 0.8        # let the repaint land before measuring
VARIANT_RETRY_PAUSE = 2.0   # back off before touching a stalled channel
VARIANT_ATTEMPTS = 3
SHOT_TIMEOUT = 45


def wait_for_app(c, seconds=25):
    for _ in range(int(seconds / 0.5)):
        try:
            if c.eval("!!document.querySelector('.topbar')", timeout=10):
                return True
        except (TimeoutError, ConnectionError, RuntimeError, OSError):
            return False
        time.sleep(0.5)
    return False


def restart_app(adb):
    if not adb:
        return
    try:
        subprocess.run([adb, 'shell', 'am', 'force-stop', PACKAGE], capture_output=True, timeout=30)
        subprocess.run([adb, 'shell', 'am', 'start', '-n', PACKAGE + '/.MainActivity'],
                       capture_output=True, timeout=30)
    except (OSError, subprocess.SubprocessError):
        return
    time.sleep(6)


def reconnect(c, adb, port, width, height, restart=True):
    """Fresh devtools socket after a stall, carrying the console events over."""
    try:
        c.sock.close()
    except OSError:
        pass
    if restart:
        restart_app(adb)
    fresh = open_socket(adb, port)
    fresh.call('Runtime.enable')
    fresh.call('Log.enable')
    fresh.events = c.events + fresh.events
    fresh.label = c.label
    wait_for_app(fresh)
    # A new session and a reloaded page both forget these, so put them back.
    fresh.call('Emulation.setDeviceMetricsOverride',
               {'width': width, 'height': height, 'deviceScaleFactor': 1, 'mobile': True})
    try:
        fresh.eval(FREEZE_JS, timeout=20)
        fresh.eval("document.querySelectorAll('.overlay').forEach(o=>o.classList.add('hidden'))",
                   timeout=20)
    except (TimeoutError, ConnectionError, RuntimeError, OSError):
        pass
    time.sleep(0.6)
    return fresh


def capture_variant(c, adb, port, width, height, name, weather, phase, shot_path):
    """Apply one variant and capture it, recovering instead of dying on a stall."""
    for attempt in range(1, VARIANT_ATTEMPTS + 1):
        try:
            c.eval(VARIANT_JS % {'weather': weather, 'phase': phase}, timeout=30)
            time.sleep(VARIANT_SETTLE)
            c.eval(PIN_ACTORS_JS, timeout=20)
            c.eval(PIN_COUNTDOWN_JS, timeout=20)
            time.sleep(VARIANT_PAUSE)
            # The particle layer is randomly placed every render, so mask it; the
            # stage itself is compared so a broken weather style still shows up.
            rects = c.eval(MASK_JS.replace('__EXTRA__', "'[data-weather-fx]'"), timeout=20)
            shot = None if shot_path is None else c.shot(shot_path, timeout=SHOT_TIMEOUT)
            return rects, shot, c
        except (TimeoutError, ConnectionError, RuntimeError, OSError) as err:
            print('    %s stalled (%s); attempt %d of %d'
                  % (name, err.__class__.__name__, attempt, VARIANT_ATTEMPTS))
            if attempt == VARIANT_ATTEMPTS:
                return None, None, c
            time.sleep(VARIANT_RETRY_PAUSE)
            # A fresh socket alone rarely frees a wedged WebView, so restart it.
            c = reconnect(c, adb, port, width, height, restart=True)
    return None, None, c


def main():
    ap = argparse.ArgumentParser(description='Smoke-test the Sprite Hollow app UI.')
    ap.add_argument('--width', type=int, default=DEFAULT_WIDTH)
    ap.add_argument('--height', type=int, default=DEFAULT_HEIGHT)
    ap.add_argument('--port', type=int, default=9223)
    ap.add_argument('--screens', default='all',
                    help='comma list of %s, or all' % '/'.join(ORDER))
    ap.add_argument('--shots', default='android',
                    help='prefix for saved screenshots, e.g. android or /tmp/shots/s')
    ap.add_argument('--no-shots', action='store_true')
    ap.add_argument('--ignore-console', action='store_true',
                    help='do not fail on console errors')
    ap.add_argument('--no-freeze', action='store_true',
                    help='leave live game state alone instead of pinning it for the shots')
    ap.add_argument('--home-variants', action='store_true',
                    help='also capture home under every weather and day phase')
    args = ap.parse_args()

    if not args.no_shots:
        shot_dir = os.path.dirname(args.shots)
        if shot_dir:
            os.makedirs(shot_dir, exist_ok=True)

    wanted = ORDER if args.screens == 'all' else [s.strip() for s in args.screens.split(',') if s.strip()]
    unknown = [s for s in wanted if s not in ORDER]
    if unknown:
        sys.exit('Unknown screen(s): %s. Choose from %s.' % (', '.join(unknown), ', '.join(ORDER)))

    adb = find_adb()
    wake_device(adb)
    c = open_socket(adb, args.port)
    c.call('Runtime.enable')
    c.call('Log.enable')
    c.call('Log.clear')
    for _ in range(40):
        if c.eval("!!document.querySelector('.topbar')"):
            break
        time.sleep(0.5)
    time.sleep(1.2)
    print('seed:', c.eval(SEED_JS))

    print('build:', c.eval("typeof APP_VERSION !== 'undefined' ? APP_VERSION : null"),
          '| label:', c.eval("(() => { const e=document.querySelector('.brand-version');"
                             " return e ? e.textContent.trim() : null; })()"))
    c.call('Emulation.setDeviceMetricsOverride',
           {'width': args.width, 'height': args.height, 'deviceScaleFactor': 1, 'mobile': True})
    c.eval("document.querySelectorAll('.overlay').forEach(o=>o.classList.add('hidden'))")
    print('viewport: %dx%d' % (args.width, args.height))
    if not args.no_freeze:
        print('freeze:', c.eval(FREEZE_JS))

    results = []
    masks = {}
    for name in wanted:
        c.label = name
        shot = None
        if name == 'studio':
            print('egg seed:', c.eval(STUDIO_EGG_ADD_JS))
            c.eval("document.querySelectorAll('.sheet [data-close]').forEach(b=>b.click())")
            c.eval("openStudioSheet()")
            for _ in range(60):
                if c.eval("!!document.querySelector('.sheet [data-preview-wrap]')"):
                    break
                time.sleep(0.4)
            time.sleep(1.5)
            print('egg frame:', json.dumps(c.eval(STUDIO_EGG_FRAME_JS)))
            time.sleep(0.8)
            data = c.eval(STUDIO_JS)
        elif name == 'wheel':
            # The compact personaliser hides the wheel by design on short screens.
            if c.eval("matchMedia('(max-height: 640px)').matches"):
                print('%-10s skipped (compact personaliser hides the wheel)' % name)
                results.append((name, {'skipped': True}))
                continue
            c.eval("document.querySelectorAll('.sheet [data-close]').forEach(b=>b.click())")
            c.eval("openStudioSheet()")
            for _ in range(60):
                if c.eval("!!document.querySelector('.sheet [data-color-wheel]')"):
                    break
                time.sleep(0.4)
            time.sleep(1.2)
            print('wheel frame:', json.dumps(c.eval(WHEEL_FRAME_JS)))
            time.sleep(0.7)
            data = c.eval(WHEEL_JS)
        elif name == 'boot':
            # The studio's title preview replays the app's own opening sequence,
            # so walk it the way a player does: the splash, the Hollow loading
            # card, then the landing screen — with nothing left behind.
            c.eval("document.querySelectorAll('.sheet [data-close]').forEach(b=>b.click())")
            c.eval("openStudioSheet()")
            for _ in range(60):
                if c.eval("!!document.querySelector('[data-title-preview]')"):
                    break
                time.sleep(0.4)
            time.sleep(0.5)
            # Two loader patterns picked back to back must leave one card, not two.
            saved_loader = c.eval("(state.theme || {}).loader || ''")
            loader = c.eval(BOOT_LOADER_JS)
            time.sleep(0.35)
            loader['cardsLater'] = c.eval("document.querySelectorAll('.load-screen').length")
            for _ in range(24):
                if not c.eval("!!document.querySelector('.load-screen')"):
                    break
                time.sleep(0.25)
            if saved_loader:
                c.eval("try { Actions.setTheme({ loader: %s });"
                       " if (typeof applyTheme === 'function') applyTheme(); } catch (e) {}"
                       % json.dumps(saved_loader))
            data = c.eval(BOOT_PREVIEW_JS)
            data['loader'] = loader
            # The splash's star sky is placed at random on every render, like the
            # home particle layer, so settle it on Ready and drop the sky before the
            # capture; otherwise the release comparison reports false drift.
            data['ready'] = False
            for _ in range(24):
                line = c.eval("(document.querySelector('[data-boot-line]')||{}).textContent||''") or ''
                if line.startswith('Ready'):
                    data['ready'] = True
                    break
                time.sleep(0.25)
            c.eval("document.querySelector('.boot-sky')?.remove()")
            if not data.get('missing') and not args.no_shots:
                shot = c.shot('%s-%s-%dx%d.png' % (args.shots, name, args.width, args.height))
            if not data.get('missing'):
                # Both screens wait for a tap, so tap them like a player would.
                c.eval("document.querySelector('.boot-screen')?.click()")
                for _ in range(48):
                    if c.eval("!!document.querySelector('.load-screen')"):
                        break
                    time.sleep(0.25)
                data['loading'] = c.eval(BOOT_LOADING_JS)
                # The splash hands over to a held loading card; dismiss every card
                # that is up and record the most that ever stacked, so a duplicate
                # hand-over is reported rather than the run merely timing out.
                top = 0
                for _ in range(24):
                    cards_now = c.eval("document.querySelectorAll('.load-screen').length")
                    top = max(top, cards_now)
                    if not cards_now:
                        break
                    c.eval("document.querySelector('.load-screen').click()")
                    time.sleep(0.3)
                data['loading']['maxCards'] = top
                time.sleep(0.4)
                data['after'] = c.eval(BOOT_AFTER_JS)
        else:
            screen, sel, js, _ = SCREENS[name]
            c.eval("App.go('%s')" % screen)
            for _ in range(50):
                if c.eval("!!document.querySelector('%s')" % sel):
                    break
                time.sleep(0.4)
            time.sleep(1.3)
            if name == 'home' and not args.no_freeze:
                c.eval(PIN_COUNTDOWN_JS)
                time.sleep(0.3)
            data = c.eval(js)
        if name == 'home':
            masks['home|%dx%d' % (args.width, args.height)] = c.eval(
                MASK_JS.replace('__EXTRA__', "'[data-stage]'"))
        if not args.no_shots and shot is None:
            path = '%s-%s-%dx%d.png' % (args.shots, name, args.width, args.height)
            shot = c.shot(path)
        print('%-10s %s%s' % (name, json.dumps(data), ' (%d bytes)' % shot if shot else ''))
        results.append((name, data))
        if name in ('studio', 'wheel'):
            # App.closeSheet is not an entry point the app exposes, so the try/catch
            # that used to sit here silently left every sheet in the DOM. Click the
            # sheet's own close button, which is what removes the overlay.
            c.eval("document.querySelectorAll('.sheet [data-close]').forEach(b=>b.click());"
                   "document.querySelectorAll('.overlay').forEach(o=>o.classList.add('hidden'))")
            # Leave the hollow as it was found, so the next size's nests do not
            # gain an egg the previous release never captured.
            print('egg cleared:', c.eval(STUDIO_EGG_CLEAR_JS))

    # Weather and day phase are frozen for the main capture so it stays
    # comparable, which would leave those layers untested; sweep them instead and
    # compare each variant against the same variant of the previous release.
    if args.home_variants and 'home' in wanted:
        for weather, phase in HOME_VARIANTS:
            name = 'home-%s-%s' % (weather, phase)
            c.label = name
            shot_path = None
            if not args.no_shots:
                shot_path = '%s-%s-%dx%d.png' % (args.shots, name, args.width, args.height)
            rects, shot, c = capture_variant(c, adb, args.port, args.width, args.height,
                                             name, weather, phase, shot_path)
            if rects is None:
                print('Variant %s could not be captured in %d attempts; the sweep would '
                      'leave a gap in the comparison, so the run fails.' % (name, VARIANT_ATTEMPTS),
                      file=sys.stderr)
                return 1
            masks['%s|%dx%d' % (name, args.width, args.height)] = rects
            print('%-18s %s%s' % (name, weather + '/' + phase,
                                  ' (%d bytes)' % shot if shot else ''))
            time.sleep(VARIANT_PAUSE)

    c.call('Emulation.clearDeviceMetricsOverride')
    if not args.no_shots and masks:
        # The release gate runs once per size into the same prefix, so merge
        # rather than overwrite: every size needs its own mask to be compared.
        path = '%s-mask.json' % args.shots
        merged = {}
        if os.path.exists(path):
            try:
                with open(path, encoding='utf-8') as fh:
                    merged = json.load(fh) or {}
            except (OSError, ValueError):
                merged = {}
        merged.update(masks)
        with open(path, 'w', encoding='utf-8') as fh:
            json.dump(merged, fh, indent=1, sort_keys=True)

    print('\n== console errors ==')
    if c.events:
        for label, kind, text in c.events:
            print('%-10s %-9s %s' % (label, kind, text))
    else:
        print('none')

    print('\n== smoke test verdict ==')
    failed = False
    for name, data in results:
        bad = verdict(name, data)
        failed = failed or bool(bad)
        print('%-10s %s' % (name, 'PASS' if not bad else 'FAIL (' + '; '.join(bad) + ')'))
    if c.events and not args.ignore_console:
        print('console   FAIL (%d problem%s)' % (len(c.events), '' if len(c.events) == 1 else 's'))
        failed = True
    else:
        print('console   PASS' if not c.events else 'console   PASS (ignored)')
    print('OVERALL:', 'FAIL' if failed else 'PASS')
    return 1 if failed else 0


if __name__ == '__main__':
    sys.exit(main())
