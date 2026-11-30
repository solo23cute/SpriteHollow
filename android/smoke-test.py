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

A devtools stall restarts the WebView and replays the screen that was being
measured (SMOKE_SCREEN_ATTEMPTS, default 3), so one wedged screenshot at one
viewport does not fail a whole size.
"""

import argparse
import base64
import contextlib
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
FORWARD_READY_ATTEMPTS = 40
FORWARD_READY_PAUSE = 0.25

# Transport failures on the devtools channel (a recv timeout, a socket closed
# mid-frame, a dropped adb forward) say nothing about the app: the WebView wedges
# under a long capture run, most often at the largest landscape viewport and most
# often after several heavy screenshots. Each screen is replayed after a
# reconnect instead of the whole gate dying at that size.
TRANSPORT_ERRORS = (TimeoutError, ConnectionError, OSError)
SCREEN_ATTEMPTS = int(os.environ.get('SMOKE_SCREEN_ATTEMPTS', '3'))

# the family sprite sheet is optional art: the game falls back to its procedural
# sprites when the PNG is not there. Only tolerate its 404 while the packaged
# build really lacks the file, so the same error is fatal once the sheet ships.
SHEET_PNG = os.path.join(os.path.dirname(os.path.abspath(__file__)),
                         'assets', 'www', 'freebuff', 'assets', 'sprite-hollow',
                         'sprite_hollow_master_atlas.png')
SHEET_OPTIONAL_ABSENT = not os.path.exists(SHEET_PNG)

# The painted title plate is optional art too: the title screen probes for it
# and keeps its vector scene when the file is not there. Tolerate those 404s
# only while the packaged build really lacks the plate.
ART_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)),
                       'assets', 'www', 'assets', 'title-screen')
ART_NAMES = ('key-art.webp', 'key-art.jpg', 'key-art.png')
TITLE_ART_OPTIONAL_ABSENT = not any(os.path.exists(os.path.join(ART_DIR, name)) for name in ART_NAMES)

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
    " const sb=R('#screen'), db=R('.hollow-quick-care'), tb=R('.tabbar');"
    " const dockEl=document.querySelector('.hollow-quick-care'), tabEl=document.querySelector('.tabbar');"
    " const everyoneHome=/Everyone is home/i.test(document.body.innerText||'');"
    # A brand-new Hollow shows the First Flight card above the dock, and that
    # card is taller than the slack at 320x720, so the first-run screen cannot
    # keep the dock clear of the tab bar. The rule is graded on a settled Hollow
    # and reported as 'first-run' (not graded) while the card is up.
    " const flight=document.querySelector('[data-flight-card] .flight-card');"
    " const firstRun=!!flight;"
    " const cb=flight?flight.getBoundingClientRect():null;"
    " const dockBox=dockEl?dockEl.getBoundingClientRect():null;"
    " const tabBox=tabEl?tabEl.getBoundingClientRect():null;"
    # The weaker first-run rules below. The card may push content below the fold,
    # but it must stay fully on screen and above the fixed bar, the dock must
    # still be scrollable clear of that bar, and the dock's own overhang must
    # account for the overflow: nothing else may hang below the fold. Measured at
    # 320x720 with a dock, the dock hangs 181px past the bar and the screen
    # overflows by 211px; at 411x866 it is 41px against 71px. Both keep 40px for
    # rounding and small spacing changes. In landscape the bar is a left rail, so
    # only the horizontal and card rules apply there.
    " const portrait=innerWidth<=innerHeight;"
    " const overflow=s?s.scrollHeight-s.clientHeight:0;"
    " return {screen:sb, dock:db, tabbar:tb, everyoneHome, noHScroll:NOH(),"
    " dockFits:INSIDE(db) && db.x>=8, firstRun, overflow,"
    " dockRule:firstRun?'first-run':'graded',"
    " cardInside:!cb || (cb.left>=-0.5 && cb.right<=innerWidth+0.5 && cb.top>=-0.5 && cb.bottom<=innerHeight+0.5),"
    " cardAboveBar:!portrait || !cb || !tabBox || cb.bottom<=tabBox.top+0.5,"
    " dockReachable:!portrait || !(s && dockBox && tabBox) || s.scrollHeight>=s.clientHeight+(dockBox.bottom-tabBox.top)-2,"
    " overflowOk:!portrait || overflow<=(dockBox && tabBox ? Math.max(0, dockBox.bottom-tabBox.top) : 0)+40,"
    # A settled Hollow must keep its care dock clear of the tab bar in portrait;
    # scrollHeight includes the screen's bottom padding, so compare the two
    # visible edges.
    " fitsInside:(dockEl && tabEl ? dockEl.getBoundingClientRect().bottom <= tabEl.getBoundingClientRect().top+0.5"
    " : s.scrollHeight<=s.clientHeight+2) || innerWidth>innerHeight,"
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

SMOKE_EGG_CLEAR_JS = (
    "(() => {"
    " if (typeof state!=='object') return 'no-state';"
    " const before=(state.sprites||[]).length;"
    " state.sprites=(state.sprites||[]).filter(s=>s.name!=='Smoke Frost Egg' && s.name!=='Smoke Warm Egg');"
    " const removed=before-state.sprites.length;"
    " if(removed && typeof saveState==='function') saveState();"
    " return removed;"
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
    "   framed:cb.top>=-1 && cb.bottom<=innerHeight+1,"
    "   canvas:Math.round(cb.width)+'x'+Math.round(cb.height), coverage, mean, samples, light,"
    "   slots:slots.length, labels:slots.map(s=>s.textContent.trim()),"
    "   sheets:document.querySelectorAll('.sheet').length,"
    "   dot:dot?dot.style.left+'/'+dot.style.top:null,"
    "   readout:(document.querySelector('.sheet [data-wheel-hex]')||{}).textContent||null,"
    "   all:(document.querySelector('.sheet [data-wheel-all]')||{}).textContent||null,"
    "   noHScroll:NOH()}; })()"
)

# Frozen breeds are the one hatch path that can silently regress: the egg is
# born with a breed that refuses ordinary warmth, so a missing gate would still
# look like a working Nest. Build a frozen egg of our own, prove a heat source
# stalls it, then prove the Chill Stone warms and hatches it, and drop the test
# sprite again so repeated gate runs do not grow the save.
COLD_HATCH_JS = (
    "(() => (async () => {"
    " const wait=(ms)=>new Promise(r=>setTimeout(r,ms));"
    " const out={};"
    " if (typeof Actions==='undefined' || !Actions.warmEgg || typeof makeSprite!=='function')"
    "   return {missingApi:true};"
    " document.querySelectorAll('.sheet [data-close]').forEach(b=>b.click());"
    " document.querySelectorAll('.overlay').forEach(o=>o.classList.add('hidden'));"
    " const prevInc = typeof getIncubatorState==='function' ? getIncubatorState().active : 'warm';"
    " App.go('nest');"
    " for (let i=0;i<12;i++) { if (document.querySelector('[data-incubator=\"chill\"]')) break; await wait(250); }"
    " out.chillButton = !!document.querySelector('[data-incubator=\"chill\"]');"
    " out.heatOffButton = !!document.querySelector('[data-incubator=\"off\"]');"
    " const egg = makeSprite({ element: 'water', breed: 'frozenpuff', stage: 'egg', level: 1,"
    "   palette: 'native', pattern: 'spots', accessory: 'none', personality: 'sunny',"
    "   needs: { hunger: 80, energy: 80, joy: 80, clean: 80 }, hatch: 10, bond: 0 });"
    " egg.name = 'Smoke Frost Egg';"
    " state.sprites.unshift(egg);"
    " if (typeof saveState==='function') saveState();"
    " const cardNote=(id)=>{"
    "   const card=[...document.querySelectorAll('.egg-card[data-hatch]')]"
    "     .find(c=>c.dataset.hatch===id)||null;"
    "   const note=card?card.querySelector('.ec-chill'):null;"
    "   return {card:!!card, note:!!note, role:note?note.getAttribute('role'):null,"
    "     text:note?(note.textContent||'').trim():null};"
    " };"
    " Actions.setIncubator('warm');"
    " const refused = Actions.warmEgg(egg.id, 5);"
    " out.refused = !!refused && refused.ok===false && refused.reason==='cold';"
    " out.hatchAfterRefusal = Math.round(egg.hatch);"
    " out.blockedNote=cardNote(egg.id);"
    " for(let i=0;i<12 && !out.blockedNote.note;i++){ await wait(100); out.blockedNote=cardNote(egg.id); }"
    " Actions.setIncubator('chill');"
    " await wait(150);"
    " out.chilledNote=cardNote(egg.id);"
    " out.noteOnlyWhileBlocked = !!out.blockedNote.note && !out.chilledNote.note;"
    " let warmed=null;"
    " for (let i=0;i<12 && egg.hatch<100;i++) warmed = Actions.warmEgg(egg.id, 25);"
    " out.chillWarmed = !!warmed && warmed.ok===true;"
    " out.hatch = Math.round(egg.hatch);"
    " const hatched = egg.hatch>=100 ? Actions.hatchEgg(egg.id) : null;"
    " out.hatched = !!hatched && hatched.ok===true && egg.stage==='baby';"
    " out.breed = egg.breed;"
    # The free Heat off button must only stop the warmth bonus, not every hatch:
    # an ordinary egg still has to warm at its own pace.
    " const plain = makeSprite({ element: 'bloom', breed: 'floof', stage: 'egg', level: 1,"
    "   palette: 'native', pattern: 'spots', accessory: 'none', personality: 'sunny',"
    "   needs: { hunger: 80, energy: 80, joy: 80, clean: 80 }, hatch: 10, bond: 0 });"
    " plain.name = 'Smoke Warm Egg';"
    " state.sprites.unshift(plain);"
    " Actions.setIncubator('off');"
    " const offRes = Actions.warmEgg(plain.id, 5);"
    " out.offWarmed = !!offRes && offRes.ok===true;"
    " out.offGain = Math.round(plain.hatch) - 10;"
    # Leave no trace: the gate must not change the collection it just measured.
    " state.sprites = state.sprites.filter(s=>s.id!==egg.id && s.id!==plain.id);"
    " if (typeof saveState==='function') saveState();"
    " Actions.setIncubator(prevInc);"
    " App.go('nest');"
    " await wait(300);"
    " return out;"
    " })())()"
)

# The Eternal Harmony card is the widest collectible in the game, so a phone is
# where its layout breaks: the legend banner, a full art window with a five-gem
# stat strip, and the copy column all have to stack inside the sheet without
# spilling past its edges. The card only exists inside the turtle guide.
ETERNAL_HARMONY_FRAME_JS = (
    "(() => {"
    " const card=document.querySelector('.sheet .ehc-showcase');"
    " if(!card) return {scrolled:null, top:null, scroll:null};"
    " let el=card.parentElement, sc=null;"
    " while(el && el!==document.body){"
    "   const s=getComputedStyle(el);"
    "   if(/(auto|scroll)/.test(s.overflowY) && el.scrollHeight>el.clientHeight+2){sc=el; break;}"
    "   el=el.parentElement;"
    " }"
    " if(!sc) return {scrolled:null, top:null, scroll:null};"
    " const b=sc.getBoundingClientRect();"
    " const delta=card.getBoundingClientRect().top-b.top;"
    " sc.scrollTop=Math.max(0, sc.scrollTop+delta-10);"
    " try{sc.scrollTo({top:sc.scrollTop, behavior:'instant'});}catch(e){}"
    " return {scrolled:Math.round(sc.scrollTop), top:+card.getBoundingClientRect().top.toFixed(1),"
    "   scroll:sc.className || sc.tagName.toLowerCase()};"
    " })()"
)

ETERNAL_HARMONY_JS = (
    "(() => {" + HELPERS +
    " const show=R('.sheet .ehc-showcase');"
    " const card=document.querySelector('.sheet .ehc-card');"
    " const layout=document.querySelector('.sheet .ehc-layout');"
    " const art=document.querySelector('.sheet .ehc-art-window');"
    " const svg=document.querySelector('.sheet .ehc-art-window .ehc-art');"
    " const stats=document.querySelector('.sheet .ehc-stats-corner');"
    " const copy=document.querySelector('.sheet .ehc-copy');"
    " if(!show || !card || !layout) return {missing:true, noHScroll:NOH()};"
    " const cb=R('.sheet .ehc-card'), lb=layout.getBoundingClientRect();"
    " const ct=card.getBoundingClientRect().top;"
    " const ab=art?art.getBoundingClientRect():null, sb=stats?stats.getBoundingClientRect():null;"
    " const cols=getComputedStyle(layout).gridTemplateColumns.split(' ').filter(Boolean).length;"
    " return {missing:false, phone:innerWidth<=520,"
    "   cols,"
    "   card:cb, inside:INSIDE(show) && INSIDE(cb),"
    "   framed:ct>=-1 && ct<=innerHeight*0.85,"
    # The card is width-capped and centred, so compare it with the grid it sits in
    # rather than with the viewport: the sheet adds its own padding.
    "   cardFits:!!cb && cb.x>=lb.x-0.5 && cb.r<=lb.x+lb.width+0.5,"
    "   centred:!!cb && Math.abs((cb.x+cb.w/2)-(lb.x+lb.width/2))<=2,"
    "   bannerInside:INSIDE(R('.sheet .ehc-banner')),"
    "   stripInside:INSIDE(R('.sheet .ehc-strip')),"
    "   copyInside:INSIDE(R('.sheet .ehc-copy')),"
    "   art:!!svg && svg.getBoundingClientRect().width>40,"
    "   artFills:!!svg && !!ab && Math.abs(svg.getBoundingClientRect().width-ab.width)<=2,"
    "   statsPos:stats?getComputedStyle(stats).position:null,"
    "   statsCols:stats?getComputedStyle(stats).gridTemplateColumns.split(' ').filter(Boolean).length:0,"
    # At phone width the gem readout becomes a strip along the bottom of the art
    # window, still inside its rounded frame, and spans the five gems.
    "   statsStacked:!!stats && getComputedStyle(stats).position==='relative',"
    "   statsInside:!!ab && !!sb && sb.x>=ab.x-0.5 && sb.x+sb.width<=ab.x+ab.width+0.5"
    "     && sb.y>=ab.y-0.5 && sb.y+sb.height<=ab.y+ab.height+0.5,"
    # These boxes clip their overflow, so scrollWidth is the only way to see a
    # child that is wider than the face it is painted in.
    "   cardHScroll:card.scrollWidth<=card.clientWidth+1,"
    "   copyHScroll:!!copy && copy.scrollWidth<=copy.clientWidth+1,"
    "   sheets:document.querySelectorAll('.sheet').length,"
    "   noHScroll:NOH()}; })()"
)

# The turtle guide ends in two fusion guardians, each carrying a chip row for all
# eight bloodlines. The cards are wider than an element card (260px minimum), so
# at phone width they are where a chip row or a note can push past the sheet.
FUSION_FRAME_JS = (
    "(() => {"
    " const sec=document.querySelector('.sheet .spt-fusion');"
    " if(!sec) return {scrolled:null, top:null};"
    " let el=sec.parentElement, sc=null;"
    " while(el && el!==document.body){"
    "   const s=getComputedStyle(el);"
    "   if(/(auto|scroll)/.test(s.overflowY) && el.scrollHeight>el.clientHeight+2){sc=el; break;}"
    "   el=el.parentElement;"
    " }"
    " if(!sc) return {scrolled:null, top:null};"
    " const b=sc.getBoundingClientRect();"
    " sc.scrollTop=Math.max(0, sc.scrollTop+(sec.getBoundingClientRect().top-b.top)-10);"
    " try{sc.scrollTo({top:sc.scrollTop, behavior:'instant'});}catch(e){}"
    " return {scrolled:Math.round(sc.scrollTop), top:+sec.getBoundingClientRect().top.toFixed(1)};"
    " })()"
)

FUSION_JS = (
    "(() => {" + HELPERS +
    " const sec=document.querySelector('.sheet .spt-fusion');"
    " if(!sec) return {missing:true, noHScroll:NOH()};"
    " const grid=sec.querySelector('.ap-grid');"
    " const cards=[...sec.querySelectorAll('.spt-fusion-card')];"
    " if(!cards.length) return {missing:true, noHScroll:NOH()};"
    " const bs=cards.map(e=>e.getBoundingClientRect());"
    " const chips=[...sec.querySelectorAll('.spt-fusion-card .family-chip-row')].map(e=>e.getBoundingClientRect());"
    " const body=document.querySelector('.sheet-body')||document.querySelector('.sheet');"
    " const bb=body?body.getBoundingClientRect():null;"
    # The card face clips its children, so a long guardian name or note only
    # shows up in scrollWidth or by escaping the card box.
    " const texts=[...sec.querySelectorAll('.spt-fusion-card .ap-family b, .spt-fusion-card .ap-family small, .spt-fusion-card .ap-note, .spt-fusion-card .ap-effect')];"
    " const textClipped=texts.filter(e=>e.scrollWidth>e.clientWidth+1);"
    " const textOutside=texts.filter(e=>{const r=e.getBoundingClientRect();"
    "   const c=e.closest('.spt-fusion-card').getBoundingClientRect();"
    "   return r.left<c.left-0.5 || r.right>c.right+0.5;});"
    " return {missing:false, cards:cards.length, phone:innerWidth<=520,"
    "   cols:grid?getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length:0,"
    "   cardW:bs.length?+bs[0].width.toFixed(1):null,"
    "   allInside:ALL(bs), sectionInside:INSIDE(R('.sheet .spt-fusion')),"
    "   chipsInside:ALL(chips),"
    "   cardFitsBody:!!bb && bs.every(b=>b.x>=bb.x-0.5 && b.x+b.width<=bb.x+bb.width+0.5),"
    "   bodyBox:bb?{x:+bb.x.toFixed(1), w:+bb.width.toFixed(1), r:+(bb.x+bb.width).toFixed(1)}:null,"
    "   cardsBox:bs.length?{l:+Math.min(...bs.map(b=>b.x)).toFixed(1), r:+Math.max(...bs.map(b=>b.x+b.width)).toFixed(1)}:null,"
    # Both rows clip their overflow, so a chip wider than the card only shows up
    # in scrollWidth, not in the box it reports.
    "   cardsNoHScroll:cards.every(c=>c.scrollWidth<=c.clientWidth+1),"
    "   bodyHScroll:body?body.scrollWidth<=body.clientWidth+1:null,"
    "   chipRows:chips.length,"
    "   textClipped:textClipped.length,"
    "   textOutside:textOutside.length,"
    "   textSample:textClipped.slice(0,3).map(e=>(e.textContent||'').trim().slice(0,26)),"
    "   art:sec.querySelectorAll('.spt-fusion-card .ap-puffle-art').length,"
    "   sheets:document.querySelectorAll('.sheet').length, noHScroll:NOH()}; })()"
)

# The Animal Puffle encyclopedia is the widest grid in the wiki: at tablet width
# it has to keep the two-column silhouette cards without clipping a guardian or
# stage name, and without the page scrolling sideways.
GUARDIAN_GRID_JS = (
    "(() => {" + HELPERS +
    " const sec=document.querySelector('.sheet .ap-tier');"
    " if(!sec) return {missing:true, noHScroll:NOH()};"
    " const grid=sec.querySelector('.ap-grid');"
    " const cards=[...sec.querySelectorAll('.ap-card')];"
    " if(!grid || !cards.length) return {missing:true, noHScroll:NOH()};"
    " const cols=getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length;"
    # Buttons and small text clip their overflow, so scrollWidth is the only way
    # to see a guardian name wider than the card face it is painted in.
    " const text=[...sec.querySelectorAll('.ap-family b, .ap-family small, .ap-stage > span:not(.ap-orb-slot), .ap-note, .ap-effect')];"
    " const clipped=text.filter(e=>e.scrollWidth>e.clientWidth+1);"
    " const outside=text.filter(e=>{const r=e.getBoundingClientRect();"
    "   const c=e.closest('.ap-card').getBoundingClientRect();"
    "   return r.left<c.left-0.5 || r.right>c.right+0.5;});"
    " const bs=cards.map(e=>e.getBoundingClientRect());"
    " return {missing:false, cols, twoCols:cols===2, narrow:innerWidth<=900, tiny:innerWidth<=360, cards:cards.length,"
    "   cardW:+bs[0].width.toFixed(1), allInside:ALL(bs), sectionInside:INSIDE(sec),"
    "   textNodes:text.length, clipped:clipped.length,"
    "   clippedSample:clipped.slice(0,3).map(e=>(e.textContent||'').trim().slice(0,26)),"
    "   outside:outside.length,"
    "   medals:sec.querySelectorAll('.ap-orb-slot .ap-puffle-art').length,"
    "   sheets:document.querySelectorAll('.sheet').length, noHScroll:NOH()}; })()"
)

SUMMON_FLOW_JS = r"""
(() => (async () => {
 const wait=(ms)=>new Promise(r=>setTimeout(r,ms));
 const out={};
 const KEY='__SUMMON_KEY__';
 const COVERS=__SUMMON_COVERS__;
 const PRICE=__SUMMON_PRICE__;
 if (typeof openSummonFlow!=='function' || typeof state!=='object') return {missingApi:true};
 document.querySelectorAll('.sheet [data-close]').forEach(b=>b.click());
 document.querySelectorAll('.overlay').forEach(o=>o.classList.add('hidden'));
 const snap={coins:state.coins, summons:state.stats.summons||0,
   shinies:state.stats.shinies||0, activeId:state.activeId,
   ids:state.sprites.map(s=>s.id),
   pity:localStorage.getItem('sprite-hollow.summon-pity.v1'),
   history:localStorage.getItem('sprite-hollow.summon-history.v1'),
   covers:state.theme?state.theme.summonCovers:null};
 window.__shSummon=snap;
 state.coins=Math.max(state.coins, PRICE);
 if(COVERS){
   App.go('studio'); await wait(250);
   if(typeof openStudioSheet==='function') openStudioSheet();
   await wait(450);
   let sw=document.querySelector('[data-toggle="summonCovers"]');
   out.studioSwitch=!!sw;
   out.studioBefore=!!(state.theme&&state.theme.summonCovers);
   if(sw && state.theme.summonCovers!==true) sw.click();
   await wait(300);
   sw=document.querySelector('[data-toggle="summonCovers"]');
   out.studioAfter=!!(state.theme&&state.theme.summonCovers);
   out.studioOn=!!sw && sw.classList.contains('on');
   document.querySelectorAll('.sheet [data-close]').forEach(b=>b.click());
   document.querySelectorAll('.overlay').forEach(o=>o.classList.add('hidden'));
 } else if(state.theme) state.theme.summonCovers=false;
 out.coversSetting=!!(state.theme&&state.theme.summonCovers);
 App.go('summon');
 await wait(400);
 const quick=KEY==='omni'?document.querySelector('[data-summon-quick="omni"]'):null;
 const banner=KEY==='astral'?document.querySelector('[data-summon-banner="astral"]'):null;
 out.gate=KEY==='omni'?!!quick:!!banner;
 if(quick) quick.click(); else if(banner) banner.click(); else openSummonFlow(KEY);
 await wait(150);
 const cinema=document.querySelector('.summon-cinema');
 out.cinema=!!cinema;
 out.banner=cinema?cinema.dataset.summonBanner:null;
 out.orbs=cinema?cinema.querySelectorAll('.summon-orb').length:0;
 const stage=cinema?cinema.querySelector('.summon-cinema-stage'):null;
 out.stageLabel=stage?stage.getAttribute('aria-label'):null;
 out.phaseAtTap=stage?Number(stage.dataset.phase||0):null;
 out.phone=innerWidth<=599;
 const t0=performance.now();
 if(stage) stage.click();
 let res=null, maxPhase=out.phaseAtTap||0;
 for(let i=0;i<80;i++){res=document.querySelector('[data-summon-results]');
   if(res) break;
   const cur=document.querySelector('.summon-cinema-stage');
   if(cur) maxPhase=Math.max(maxPhase, Number(cur.dataset.phase||0));
   await wait(100);}
 out.maxPhase=maxPhase;
 out.skipMs=Math.round(performance.now()-t0);
 out.results=!!res;
 out.cinemaGone=!document.querySelector('.summon-cinema');
 if(!res) return out;
 const cards=[...res.querySelectorAll('[data-summon-result]')];
 out.count=cards.length;
 out.dataCount=Number(res.dataset.count||0);
 out.mobile=res.classList.contains('is-mobile');
 out.big=res.classList.contains('is-big');
 for(let i=0;i<200;i++){
   if(!res.querySelectorAll('[data-summon-art]:not([data-art-ready="1"])').length) break;
   await wait(80);
 }
 out.pendingArt=res.querySelectorAll('[data-summon-art]:not([data-art-ready="1"])').length;
 out.placeholders=res.querySelectorAll('.src-art-ph').length;
 out.svgCards=res.querySelectorAll('.src-art svg').length;
 out.revealAll=!!res.querySelector('[data-summon-reveal-all]');
 const countCovered=()=>cards.filter(c=>{const cv=c.querySelector('.src-cover');
   return !!cv && Number(getComputedStyle(cv).opacity)>0.01;}).length;
 out.initialFaceUp=cards.filter(c=>c.dataset.revealed==='1').length;
 out.initialCovered=countCovered();
 if(COVERS){
   const first=cards.find(c=>c.dataset.revealed==='0')||cards[0];
   if(first) first.click();
   await wait(600);
   out.tapFaceUp=cards.filter(c=>c.dataset.revealed==='1').length;
   out.tapCovered=countCovered();
   out.tapPreview=!!document.querySelector('.summon-preview');
   const all=res.querySelector('[data-summon-reveal-all]');
   if(all) all.click();
   for(let i=0;i<40;i++){
     if(!cards.some(c=>c.dataset.revealed==='0')) break;
     await wait(100);
   }
   await wait(450);
   out.revealAllDone=!!all && all.classList.contains('is-done');
   out.revealAllText=all?all.textContent.trim():null;
 }
 out.faceUp=cards.filter(c=>c.dataset.revealed==='1').length;
 out.covered=countCovered();
 out.filters=res.querySelectorAll('[data-summon-filter]').length;
 out.sort=!!res.querySelector('[data-summon-sort]');
 out.continueBtn=!!res.querySelector('[data-summon-continue]');
 out.newSprites=state.sprites.filter(s=>!snap.ids.includes(s.id)).length;
 out.coins=state.coins;
 const grid=res.querySelector('.summon-result-grid');
 const cardsBox=cards.map(c=>c.getBoundingClientRect());
 const gb=grid?grid.getBoundingClientRect():null;
 out.gridCols=grid?getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length:0;
 out.gridInside=!!gb && gb.left>=-0.5 && gb.right<=innerWidth+0.5;
 out.cardW=cardsBox.length?+cardsBox[0].width.toFixed(1):null;
 out.allInside=cardsBox.length>0 && cardsBox.every(b=>b.left>=-0.5 && b.right<=innerWidth+0.5);
 out.gridScroll=!!grid && grid.scrollWidth<=grid.clientWidth+2;
 out.noHScroll=document.documentElement.scrollWidth<=document.documentElement.clientWidth;
 return out;
})())()
"""

# The summon probes draw random sprites (and a reveal card when the random pull
# is rare), so two captures of the same build never match. Pin Math.random to a
# fixed PRNG for the probe body and restore it afterwards: the screenshot then
# shows the same pull in every capture, so these screens are gated for drift like
# any other and shot-compare.py needs no exemption list.
PIN_RANDOM_JS = (
    "(() => {"
    " if (Math.__shRealRandom) return 'already-pinned';"
    " Math.__shRealRandom = Math.random; let t = 0x5EED1234 >>> 0;"
    " Math.random = () => {"
    "  t = (t + 0x6D2B79F5) >>> 0;"
    "  let r = Math.imul(t ^ (t >>> 15), 1 | t);"
    "  r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);"
    "  return ((r ^ (r >>> 14)) >>> 0) / 4294967296;"
    " };"
    " return 'pinned';"
    " })()"
)
RESTORE_RANDOM_JS = (
    "(() => {"
    " if (!Math.__shRealRandom) return 'not-pinned';"
    " Math.random = Math.__shRealRandom; delete Math.__shRealRandom; return 'restored';"
    " })()"
)

@contextlib.contextmanager
def pinned_random(client, name):
    """Pin Math.random while a probe renders, so the screen it leaves behind
    is the same pull in every capture of the same build."""
    print('%-10s random: %s' % (name, client.eval(PIN_RANDOM_JS)))
    try:
        yield
    finally:
        # Cosmetic restore; a stall here must not hide the one that got us here.
        try:
            client.eval(RESTORE_RANDOM_JS)
        except TRANSPORT_ERRORS:
            pass


SUMMON_CLEAR_JS = (
    "(() => {"
    " const snap=window.__shSummon;"
    " if(!snap) return 'no-snapshot';"
    " const res=document.querySelector('[data-summon-results]');"
    " const closeBtn=res?res.querySelector('[data-close]'):null;"
    " if(closeBtn) closeBtn.click();"
    " document.querySelectorAll('.overlay').forEach(o=>o.classList.add('hidden'));"
    # Any overlay that outlived its close button has to go, or a later screen reads
    # a stale copy of the page.
    " document.querySelectorAll('.summon-results, .summon-cinema, .summon-preview').forEach(el=>{"
    "   const ov=el.closest('.overlay'); if(ov) ov.remove();"
    " });"
    " const ids=new Set(snap.ids);"
    " const before=state.sprites.length;"
    " state.sprites=state.sprites.filter(s=>ids.has(s.id));"
    " state.coins=snap.coins;"
    " if(state.stats){ state.stats.summons=snap.summons; state.stats.shinies=snap.shinies; }"
    " state.activeId=snap.activeId;"
    " if(state.theme) state.theme.summonCovers=snap.covers;"
    " try{ if(snap.pity==null) localStorage.removeItem('sprite-hollow.summon-pity.v1');"
    "   else localStorage.setItem('sprite-hollow.summon-pity.v1', snap.pity); }catch(e){}"
    " try{ if(snap.history==null) localStorage.removeItem('sprite-hollow.summon-history.v1');"
    "   else localStorage.setItem('sprite-hollow.summon-history.v1', snap.history); }catch(e){}"
    " if(typeof saveState==='function') saveState();"
    " delete window.__shSummon;"
    " if(typeof App!=='undefined') App.go('hollow');"
    " return {removed:before-state.sprites.length, coins:state.coins};"
    " })()"
)

def summon_flow_js(name):
    key = 'omni' if name == 'omni' else 'astral'
    price = 18000 if key == 'omni' else 7500
    covers = 'true' if name == 'astralcovers' else 'false'
    return (SUMMON_FLOW_JS.replace('__SUMMON_KEY__', key)
            .replace('__SUMMON_COVERS__', covers)
            .replace('__SUMMON_PRICE__', str(price)))


# The seasonal bonus card on a sprite's detail sheet promises a jump straight to
# the matching wardrobe set. Wear a known set, open the detail sheet, and the
# card's button has to carry that set and its shelf -- then the wardrobe has to
# open on the collection itself rather than the shelf's first set.
SEASON_CARD_JS = (
    "(() => (async () => {"
    " const wait=(ms)=>new Promise(r=>setTimeout(r,ms));"
    " const out={};"
    " if (typeof openSpriteDetail!=='function' || typeof state!=='object'"
    "   || typeof FASHION_COLLECTIONS==='undefined' || !FASHION_COLLECTIONS.length"
    "   || typeof FASHION_TABS==='undefined' || !FASHION_TABS.length)"
    "   return {missingApi:true};"
    " document.querySelectorAll('.sheet [data-close]').forEach(b=>b.click());"
    " document.querySelectorAll('.overlay').forEach(o=>o.classList.add('hidden'));"
    " const sprite=state.sprites.find(s=>s.id===state.activeId && s.stage!=='egg')"
    "   || state.sprites.find(s=>s.stage!=='egg');"
    " if(!sprite) return {missingSprite:true};"
    " const tab=FASHION_TABS[0];"
    " const set=FASHION_COLLECTIONS.find(c=>c.id===((tab.sets||[])[0])) || FASHION_COLLECTIONS[0];"
    " out.sprite=sprite.id; out.set=set.id; out.setName=set.name; out.tab=tab.id;"
    " window.__shSeasonCard={sprite:sprite.id, look:sprite.wardrobeLook||null};"
    # Put the set on first: the card is about the look the sprite is wearing.
    " sprite.wardrobeLook={ setId:set.id };"
    " openSpriteDetail(sprite.id);"
    " for(let i=0;i<60;i++){ if(document.querySelector('.wd-season-card [data-wardrobe-open]')) break; await wait(100);}"
    " const card=document.querySelector('.wd-season-card');"
    " out.card=!!card;"
    " const link=card?card.querySelector('[data-wardrobe-open]'):null;"
    " out.link=!!link;"
    " out.linkSet=link?link.dataset.wardrobeSet:null;"
    " out.linkTab=link?link.dataset.wardrobeTab:null;"
    " out.linkSprite=link?link.dataset.spriteId:null;"
    " out.label=link?link.textContent.trim():null;"
    " if(link) link.click();"
    " for(let i=0;i<60;i++){ if(document.querySelector('[data-wardrobe-body] .wd-detail')) break; await wait(100);}"
    " const body=document.querySelector('[data-wardrobe-body]');"
    " out.wardrobe=!!body;"
    " const detail=body?body.querySelector('.wd-detail'):null;"
    " out.detail=!!detail;"
    " out.head=detail?((detail.querySelector('.wd-detail-head b')||{}).textContent||'').trim():null;"
    " out.preview=((body||document).querySelector('.wd-preview-label b')||{}).textContent||null;"
    " out.back=!!(body && body.querySelector('[data-wd-nav=\"outfits\"]'));"
    " const strip=body?body.querySelector('[data-wd-tabs]'):null;"
    " const next=body?body.querySelector('[data-wd-tabs-next]'):null;"
    " out.chevron=!!(strip && next);"
    " if(strip && next){"
    "   const hidden=()=>next.classList.contains('is-hidden');"
    "   out.chevronOverflow=strip.scrollWidth>strip.clientWidth+2;"
    "   out.chevronStartVisible=!hidden() && getComputedStyle(next).visibility!=='hidden';"
    "   const start=strip.scrollLeft; out.chevronStartLeft=Math.round(start);"
    "   if(out.chevronOverflow){"
    "     for(let attempt=0;attempt<3 && strip.scrollLeft<=start+1;attempt+=1){"
    "       next.click();"
    "       for(let i=0;i<20 && strip.scrollLeft<=start+1;i++){ await wait(100); }"
    "     }"
    "     out.chevronScrolled=strip.scrollLeft>start+1;"
    "     out.chevronClickedLeft=Math.round(strip.scrollLeft);"
    "     for(let i=0;i<40;i++){"
    "       const remaining=strip.scrollWidth-strip.clientWidth-strip.scrollLeft;"
    "       if(remaining<=2) break;"
    "       next.click(); await wait(250);"
    "     }"
    "     await wait(220);"
    "     out.chevronRemaining=Math.round(strip.scrollWidth-strip.clientWidth-strip.scrollLeft);"
    "     out.chevronAtEnd=out.chevronRemaining<=2;"
    "   } else {"
    "     out.chevronScrolled=false;"
    "     out.chevronClickedLeft=Math.round(strip.scrollLeft);"
    "     out.chevronRemaining=Math.round(strip.scrollWidth-strip.clientWidth-strip.scrollLeft);"
    "     out.chevronAtEnd=true;"
    "   }"
    "   out.chevronEndHidden=hidden();"
    "   out.chevronEndVisibility=getComputedStyle(next).visibility;"
    " }"
    " out.pieces=detail?detail.querySelectorAll('.wd-pieces li').length:0;"
    " out.setPieces=set.sprite.length+set.puffle.length;"
    " out.sheets=document.querySelectorAll('.sheet').length;"
    " return out;"
    " })())()"
)

SEASON_CARD_CLEAR_JS = (
    "(() => {"
    " const snap=window.__shSeasonCard;"
    " const sprite=snap && typeof state==='object' ? state.sprites.find(s=>s.id===snap.sprite) : null;"
    " if(sprite) sprite.wardrobeLook=snap.look;"
    " document.querySelectorAll('.sheet [data-close]').forEach(b=>b.click());"
    " document.querySelectorAll('.overlay').forEach(o=>o.classList.add('hidden'));"
    " document.querySelectorAll('[data-wardrobe-body]').forEach(el=>{"
    "   const ov=el.closest('.overlay'); if(ov) ov.remove();"
    " });"
    " if(typeof saveState==='function') saveState();"
    " delete window.__shSeasonCard;"
    " if(typeof App!=='undefined') App.go('hollow');"
    " return {restored: !sprite || sprite.wardrobeLook===snap.look};"
    " })()"
)

# The detail sheet's seasonal card and the wardrobe's seasonal banner are built
# from the same shelf table. Drive the current-season, off-season and mixed-look
# states, compare what both screens print, and check each state's live flag.
SEASON_MODS_JS = (
    "(() => (async () => {"
    " const wait=(ms)=>new Promise(r=>setTimeout(r,ms));"
    " const norm=(t)=>String(t||'').replace(/\\s+/g,' ').trim();"
    " const readMods=(root)=>root?[...root.querySelectorAll('[data-wd-season-mod]')].map(e=>({"
    "   kind:e.dataset.wdSeasonMod, active:e.dataset.wdActive==='true', text:norm(e.textContent)"
    " })):[];"
    " const MODE='__MODE__';"
    " const out={mode:MODE};"
    " if (typeof openSpriteDetail!=='function' || typeof state!=='object'"
    "   || typeof FASHION_TABS==='undefined' || typeof FASHION_COLLECTIONS==='undefined'"
    "   || typeof seasonOf!=='function' || typeof fashionMixInfo!=='function') return {missingApi:true};"
    " const season=seasonOf().key;"
    " let tab=null, set=null, mixPieces=null, mixPuffle=null;"
    " if(MODE==='offseason'){"
    "   tab=FASHION_TABS.find(t=>t.id!==season && ['spring','summer','autumn','winter'].includes(t.id));"
    "   if(!tab) return {skipped:true, season};"
    "   set=FASHION_COLLECTIONS.find(c=>(tab.sets||[]).includes(c.id));"
    "   if(!set) return {skipped:true, season, tab:tab.id};"
    "   out.tab=(typeof fashionTabForSet==='function' && fashionTabForSet(set)) || tab.id;"
    "   out.set=set.id; out.setName=set.name;"
    " } else if(MODE==='mixed'){"
    "   tab=FASHION_TABS.find(t=>t.id===season);"
    "   if(!tab) return {skipped:true, season};"
    "   const base=FASHION_COLLECTIONS.filter(c=>(tab.sets||[]).includes(c.id));"
    "   if(!base.length) return {skipped:true, season, tab:tab.id};"
    "   let pick=null;"
    "   for(const a of base){ for(const b of base){ if(a.id===b.id) continue;"
    "     const sp=a.sprite.concat(b.sprite.slice(0,1)); const pf=a.puffle.concat(b.puffle.slice(0,1));"
    "     const info=fashionMixInfo(sp,pf);"
    "     if(info.score>=FASHION_MIX_HARMONY && info.season && info.season.toLowerCase()===season){ pick={sprite:sp,puffle:pf}; break; } }"
    "     if(pick) break; }"
    "   if(!pick){ const a=base[0]; pick={sprite:a.sprite.slice(), puffle:a.puffle.slice()}; }"
    "   mixPieces=pick.sprite; mixPuffle=pick.puffle;"
    "   const info=fashionMixInfo(mixPieces,mixPuffle);"
    "   out.tab=season; out.set='mixed'; out.setName='Mixed look'; out.mixScore=info.score; out.mixSeason=info.season;"
    "   if(info.score<FASHION_MIX_HARMONY || !info.season) return {skipped:true, reason:'mix did not harmonise', season, score:info.score};"
    " } else if(MODE==='puffle'){"
    "   tab=FASHION_TABS.find(t=>t.id===season);"
    "   if(!tab) return {skipped:true, season};"
    "   set=FASHION_COLLECTIONS.find(c=>(tab.sets||[]).includes(c.id));"
    "   if(!set) return {skipped:true, season, tab:tab.id};"
    "   out.tab=tab.id; out.set=set.id; out.setName=set.name;"
    " } else {"
    "   tab=FASHION_TABS.find(t=>t.id===season);"
    "   if(!tab) return {skipped:true, season};"
    "   set=FASHION_COLLECTIONS.find(c=>(tab.sets||[]).includes(c.id));"
    "   if(!set) return {skipped:true, season, tab:tab.id};"
    "   out.tab=tab.id; out.set=set.id; out.setName=set.name;"
    " }"
    " out.tabName=(FASHION_TABS.find(t=>t.id===out.tab)||{}).name||null;"
    " document.querySelectorAll('.sheet [data-close]').forEach(b=>b.click());"
    " document.querySelectorAll('.overlay').forEach(o=>o.classList.add('hidden'));"
    " const sprite=state.sprites.find(s=>s.id===state.activeId && s.stage!=='egg')"
    "   || state.sprites.find(s=>s.stage!=='egg');"
    " if(!sprite) return {missingSprite:true};"
    " window.__shSeasonMods={sprite:sprite.id, look:sprite.wardrobeLook||null, puffle:sprite.puffleWardrobeLook||null};"
    " if(MODE==='puffle'){"
    "   sprite.wardrobeLook=null;"
    "   sprite.puffleWardrobeLook={setId:set.id};"
    "   openWardrobeSheet({tab:tab.id});"
    "   for(let i=0;i<60;i++){ if(document.querySelector('[data-wardrobe-body] .wd-bonus')) break; await wait(100);}"
    "   const wbody=document.querySelector('[data-wardrobe-body]');"
    "   out.wardrobe=!!wbody; if(!wbody) return out;"
    "   const bonus=wbody.querySelector('.wd-bonus'); out.bonus=!!bonus;"
    "   if(!bonus) return out;"
    "   out.wardrobeLive=bonus.classList.contains('is-live') && /active/.test((bonus.querySelector('b')||{}).textContent||'');"
    "   out.wardrobeHead=((bonus.querySelector('b')||{}).textContent||'').trim();"
    "   out.wardrobeNote=((bonus.querySelector('small')||{}).textContent||'').trim();"
    "   out.bannerMods=readMods(bonus);"
    "   const item=wbody.querySelector('[data-wd-card=\"'+set.id+'\"]');"
    "   out.itemCard=!!item;"
    "   out.itemLabel=item?((item.querySelector('.wd-badge')||{}).textContent||'').trim():null;"
    "   out.itemMods=readMods(item);"
    "   const on=wbody.querySelector('.wd-tab.on');"
    "   out.wardrobeShelf=on?on.dataset.wdTab:null;"
    "   out.sheets=document.querySelectorAll('.sheet').length;"
    "   return out;"
    " }"
    " sprite.wardrobeLook=MODE==='mixed' ? {setId:'mixed', pieces:mixPieces, name:'Mixed look'} : {setId:set.id};"
    " if(MODE==='mixed') sprite.puffleWardrobeLook={setId:'mixed', pieces:mixPuffle};"
    " openSpriteDetail(sprite.id);"
    " for(let i=0;i<60;i++){ if(document.querySelector('.wd-season-card')) break; await wait(100);}"
    " const card=document.querySelector('.wd-season-card');"
    " out.card=!!card;"
    " if(!card) return out;"
    " const statusEl=card.querySelector('.between .chip');"
    " out.status=statusEl?statusEl.textContent.trim():null;"
    " out.detailLive=!!out.status && /active/.test(out.status);"
    " out.detailChips=[...card.querySelectorAll('.chip')].map(c=>c.textContent.trim()).filter(t=>/[+-]\\d+\\s*%/.test(t)).map(norm);"
    " const link=card.querySelector('[data-wardrobe-open]');"
    " out.link=!!link;"
    " out.linkTab=link?(link.dataset.wardrobeTab||null):null;"
    " out.linkSet=link?(link.dataset.wardrobeSet||null):null;"
    " if(link) link.click();"
    " for(let i=0;i<60;i++){ if(document.querySelector('[data-wardrobe-body] .wd-detail, [data-wardrobe-body] .wd-bonus')) break; await wait(100);}"
    " const wbody=document.querySelector('[data-wardrobe-body]');"
    " out.wardrobe=!!wbody;"
    " out.detailMods=wbody?readMods(wbody.querySelector('.wd-detail')):[];"
    " const back=wbody?wbody.querySelector('[data-wd-nav=outfits]'):null;"
    " out.back=!!back;"
    " const openHead=wbody?wbody.querySelector('.wd-detail-head b'):null;"
    " out.openHead=openHead?openHead.textContent.trim():null;"
    " if(back) back.click();"
    " for(let i=0;i<40;i++){ if(wbody && wbody.querySelector('.wd-bonus')) break; await wait(100);}"
    " const bonus=wbody?wbody.querySelector('.wd-bonus'):null;"
    " out.bonus=!!bonus;"
    " if(!bonus) return out;"
    " out.wardrobeLive=bonus.classList.contains('is-live') && /active/.test((bonus.querySelector('b')||{}).textContent||'');"
    " out.wardrobeHead=((bonus.querySelector('b')||{}).textContent||'').trim();"
    " out.wardrobeNote=((bonus.querySelector('small')||{}).textContent||'').trim();"
    " out.bannerMods=readMods(bonus);"
    " out.wardrobeChips=[...bonus.querySelectorAll('span')].map(s=>norm(s.textContent));"
    " const on=wbody?wbody.querySelector('.wd-tab.on'):null;"
    " out.wardrobeShelf=on?on.dataset.wdTab:null;"
    " out.sheets=document.querySelectorAll('.sheet').length;"
    " return out;"
    " })())()"
)

SEASON_STATE_MODES = {'seasonmods': 'current', 'seasonoff': 'offseason', 'seasonmix': 'mixed', 'seasonpuffle': 'puffle'}


def season_state_js(name):
    return SEASON_MODS_JS.replace('__MODE__', SEASON_STATE_MODES[name])


SEASON_MODS_CLEAR_JS = (
    "(() => {"
    " const snap=window.__shSeasonMods;"
    " const sprite=snap && typeof state==='object' ? state.sprites.find(s=>s.id===snap.sprite) : null;"
    " if(sprite){ sprite.wardrobeLook=snap.look; sprite.puffleWardrobeLook=snap.puffle; }"
    " document.querySelectorAll('.sheet [data-close]').forEach(b=>b.click());"
    " document.querySelectorAll('.overlay').forEach(o=>o.classList.add('hidden'));"
    " document.querySelectorAll('[data-wardrobe-body]').forEach(el=>{"
    "   const ov=el.closest('.overlay'); if(ov) ov.remove();"
    " });"
    " if(typeof saveState==='function') saveState();"
    " delete window.__shSeasonMods;"
    " if(typeof App!=='undefined') App.go('hollow');"
    " return {restored: !sprite || sprite.wardrobeLook===snap.look};"
    " })()"
)

# The seasonal card has to be a real route to wearing a set: open the wardrobe
# from the card, pick the collection it opens, wear it with the wardrobe's own
# button, then come back to the detail card and check the bonus went live.
SEASON_WEAR_JS = (
    "(() => (async () => {"
    " const wait=(ms)=>new Promise(r=>setTimeout(r,ms));"
    " const norm=(t)=>String(t||'').replace(/\\s+/g,' ').trim();"
    " const readMods=(root)=>root?[...root.querySelectorAll('[data-wd-season-mod]')].map(e=>({"
    "   kind:e.dataset.wdSeasonMod, active:e.dataset.wdActive==='true', text:norm(e.textContent)"
    " })):[];"
    " const out={mode:'wear'};"
    " if (typeof openSpriteDetail!=='function' || typeof state!=='object'"
    "   || typeof FASHION_TABS==='undefined' || typeof FASHION_COLLECTIONS==='undefined'"
    "   || typeof seasonOf!=='function') return {missingApi:true};"
    " const season=seasonOf().key;"
    " const tab=FASHION_TABS.find(t=>t.id===season);"
    " if(!tab) return {skipped:true, season};"
    " const candidates=(tab.sets||[]).map(id=>FASHION_COLLECTIONS.find(c=>c.id===id)).filter(Boolean);"
    " const unlocked=candidates.filter(c=>typeof wardrobeSetUnlocked!=='function'||wardrobeSetUnlocked(c));"
    " const set=unlocked[0]||candidates[0];"
    " if(!set) return {skipped:true, season, tab:tab.id};"
    " out.season=season; out.tab=tab.id; out.tabName=tab.name;"
    " out.set=set.id; out.setName=set.name; out.unlocked=!!unlocked.length;"
    " out.shelfChips=(tab.bonuses||[]).map(norm);"
    " document.querySelectorAll('.sheet [data-close]').forEach(b=>b.click());"
    " document.querySelectorAll('.overlay').forEach(o=>o.classList.add('hidden'));"
    " document.querySelectorAll('[data-wardrobe-body]').forEach(el=>{"
    "   const ov=el.closest('.overlay'); if(ov) ov.remove();"
    " });"
    " const sprite=state.sprites.find(s=>s.id===state.activeId && s.stage!=='egg')"
    "   || state.sprites.find(s=>s.stage!=='egg');"
    " if(!sprite) return {missingSprite:true};"
    " window.__shSeasonWear={sprite:sprite.id, look:sprite.wardrobeLook||null, puffle:sprite.puffleWardrobeLook||null};"
    " sprite.wardrobeLook=null; sprite.puffleWardrobeLook=null;"
    " openSpriteDetail(sprite.id);"
    " for(let i=0;i<60;i++){ if(document.querySelector('.wd-season-card')) break; await wait(100);}"
    " const card=document.querySelector('.wd-season-card');"
    " out.card=!!card; if(!card) return out;"
    " const statusOf=(c)=>{ const el=c&&c.querySelector('.between .chip'); return el?el.textContent.trim():null; };"
    " const chipsOf=(root)=>[...root.querySelectorAll('.chip')].map(c=>c.textContent.trim()).filter(t=>/[+-]\\d+\\s*%/.test(t)).map(norm);"
    " out.beforeStatus=statusOf(card); out.beforeLive=/active/.test(out.beforeStatus||'');"
    " out.beforeChips=chipsOf(card);"
    " const link=card.querySelector('[data-wardrobe-open]');"
    " out.linkTab=link?(link.dataset.wardrobeTab||null):null;"
    " out.linkSet=link?(link.dataset.wardrobeSet||null):null;"
    " if(link) link.click();"
    " for(let i=0;i<60;i++){ if(document.querySelector('[data-wardrobe-body] .wd-item, [data-wardrobe-body] .wd-detail')) break; await wait(100);}"
    " const wbody=document.querySelector('[data-wardrobe-body]');"
    " out.wardrobe=!!wbody; if(!wbody) return out;"
    " const on=wbody.querySelector('.wd-tab.on');"
    " out.wardrobeShelf=on?on.dataset.wdTab:null;"
    " const item=wbody.querySelector('[data-wd-card=\"'+set.id+'\"]');"
    " out.setCard=!!item;"
    " if(item) item.click();"
    " for(let i=0;i<40;i++){ if(wbody.querySelector('.wd-detail')) break; await wait(100);}"
    " const detail=wbody.querySelector('.wd-detail'); out.setDetail=!!detail;"
    " const wearBtn=detail?detail.querySelector('[data-wd-wear=\"both\"]'):null;"
    " out.wearButton=!!wearBtn;"
    " if(wearBtn) wearBtn.click();"
    " for(let i=0;i<40;i++){ if(sprite.wardrobeLook && sprite.wardrobeLook.setId===set.id) break; await wait(100);}"
    " out.worn=!!(sprite.wardrobeLook && sprite.wardrobeLook.setId===set.id);"
    " const back=wbody.querySelector('[data-wd-nav=outfits]'); if(back) back.click();"
    " for(let i=0;i<40;i++){ if(wbody.querySelector('.wd-bonus')) break; await wait(100);}"
    " const bonus=wbody.querySelector('.wd-bonus'); out.wardrobeBonus=!!bonus;"
    " out.wardrobeLive=!!bonus && bonus.classList.contains('is-live') && /active/.test((bonus.querySelector('b')||{}).textContent||'');"
    " out.wardrobeMods=readMods(bonus);"
    " out.wardrobeChips=bonus?[...bonus.querySelectorAll('span')].map(s=>norm(s.textContent)):[];"
    " out.wardrobeNote=bonus?((bonus.querySelector('small')||{}).textContent||'').trim():null;"
    " document.querySelectorAll('.sheet [data-close]').forEach(b=>b.click());"
    " openSpriteDetail(sprite.id);"
    " for(let i=0;i<60;i++){ if(document.querySelector('.wd-season-card')) break; await wait(100);}"
    " const after=document.querySelector('.wd-season-card');"
    " out.afterCard=!!after;"
    " if(after){"
    "   out.afterStatus=statusOf(after); out.afterLive=/active/.test(out.afterStatus||'');"
    "   out.afterLiveClass=after.classList.contains('is-live');"
    "   out.afterChips=chipsOf(after);"
    "   const worn=after.querySelector('.row b'); out.afterWorn=worn?worn.textContent.trim():null;"
    " }"
    " out.sheets=document.querySelectorAll('.sheet').length;"
    " return out;"
    " })())()"
)

SEASON_WEAR_CLEAR_JS = (
    "(() => {"
    " const snap=window.__shSeasonWear;"
    " const sprite=snap && typeof state==='object' ? state.sprites.find(s=>s.id===snap.sprite) : null;"
    " if(sprite){ sprite.wardrobeLook=snap.look; sprite.puffleWardrobeLook=snap.puffle; }"
    " document.querySelectorAll('.sheet [data-close]').forEach(b=>b.click());"
    " document.querySelectorAll('.overlay').forEach(o=>o.classList.add('hidden'));"
    " document.querySelectorAll('[data-wardrobe-body]').forEach(el=>{"
    "   const ov=el.closest('.overlay'); if(ov) ov.remove();"
    " });"
    " if(typeof saveState==='function') saveState();"
    " delete window.__shSeasonWear;"
    " if(typeof App!=='undefined') App.go('hollow');"
    " return {restored: !sprite || sprite.wardrobeLook===snap.look};"
        " })()"
)

# A saved mixed look is worn as a pair even when it has no Pufflea pieces.
# Applying one has to replace the companion's old collection instead of leaving
# it half dressed from the previous look. Drive the real Looks-tab Apply button.
SAVED_MIXED_LOOK_JS = (
    "(() => (async () => {"
    " const wait=(ms)=>new Promise(r=>setTimeout(r,ms));"
    " const clone=(v)=>v?JSON.parse(JSON.stringify(v)):null;"
    " const SNAP_KEY='sprite-hollow.smoke.saved-mixed-look';"
    " const out={mode:'saved-mixed-look'};"
    " if (typeof openWardrobeSheet!=='function' || typeof Actions!=='object'"
    "   || !Actions.wearLook || !Actions.saveLook || !Actions.applyLook"
    "   || typeof state!=='object') return {missingApi:true};"
    " document.querySelectorAll('.sheet [data-close]').forEach(b=>b.click());"
    " document.querySelectorAll('.overlay').forEach(o=>o.classList.add('hidden'));"
    " document.querySelectorAll('[data-wardrobe-body]').forEach(el=>{"
    "   const ov=el.closest('.overlay'); if(ov) ov.remove();"
    " });"
    " const sprite=state.sprites.find(s=>s.id===state.activeId && s.stage!=='egg')"
    "   || state.sprites.find(s=>s.stage!=='egg');"
    " if(!sprite) return {missingSprite:true};"
    " out.spriteId=sprite.id;"
    " const set=(typeof FASHION_COLLECTIONS!=='undefined' && FASHION_COLLECTIONS[0])||null;"
    " const spritePiece=set&&set.sprite&&set.sprite[0] ? set.sprite[0] : 'Smoke sprite piece';"
    " const pufflePiece=set&&set.puffle&&set.puffle[0] ? set.puffle[0] : 'Smoke old Pufflea piece';"
    " const oldSetId=set?set.id:'smoke-old';"
    " window.__shSavedLook={sprite:sprite.id, look:clone(sprite.wardrobeLook),"
    "   puffle:clone(sprite.puffleWardrobeLook), outfit:sprite.outfit||null,"
    "   puffleOutfit:sprite.puffleOutfit||null, looks:clone(state.looks||[]),"
    "   clothes:clone(state.customClothes||[])};"
    " try{localStorage.setItem(SNAP_KEY, JSON.stringify(window.__shSavedLook));}catch(e){}"
    " const old=Actions.wearLook({spriteId:sprite.id, target:'both',"
    "   name:'Smoke old pair', setId:oldSetId, style:'cape', pattern:'plain',"
    "   primary:'#123456', secondary:'#654321', effects:[],"
    "   pieces:[spritePiece],"
    "   puffle:{setId:oldSetId, name:'Smoke old Pufflea', style:'cape',"
    "     pattern:'plain', primary:'#654321', secondary:'#123456', effects:[],"
    "     pieces:[pufflePiece]}});"
    " out.oldWear=!!old && old.ok;"
    " const oldPuffle=clone(sprite.puffleWardrobeLook);"
    " const oldPuffleOutfit=sprite.puffleOutfit||null;"
    " out.oldPuffleId=oldPuffle?oldPuffle.setId:null;"
    " out.oldPufflePieces=oldPuffle&&Array.isArray(oldPuffle.pieces)?oldPuffle.pieces.slice():[];"
    " const saved=Actions.saveLook({spriteId:sprite.id, name:'Smoke mixed no Pufflea',"
    "   setId:'mixed', style:'cape', pattern:'plain',"
    "   colors:{primary:'#8b7bff', secondary:'#ffd166', glow:'#bde8ff', particle:'#ffe58a'},"
    "   effects:['sparkle'], pieces:[spritePiece], puffle:null});"
    " out.saved=!!saved && saved.ok;"
    " if(!out.saved) return out;"
    " out.lookId=saved.look.id; out.lookPuffle=saved.look.puffle;"
    " out.spritePiece=spritePiece;"
    " out.savedPieces=Array.isArray(saved.look.pieces)?saved.look.pieces.slice():[];"
    " window.__shSavedLook.lookId=saved.look.id; window.__shSavedLook.spriteId=sprite.id;"
    " window.__shSavedLook.spritePiece=spritePiece;"
    " try{localStorage.setItem(SNAP_KEY, JSON.stringify(window.__shSavedLook));}catch(e){}"
    " openWardrobeSheet({spriteId:sprite.id});"
    " await wait(450);"
    " const body=document.querySelector('[data-wardrobe-body]');"
    " out.wardrobe=!!body; if(!body) return out;"
    " const looksNav=body.querySelector('[data-wd-nav=looks]');"
    " out.looksNav=!!looksNav; if(looksNav) looksNav.click();"
    " await wait(250);"
    " const applyBtn=[...body.querySelectorAll('[data-wd-apply]')]"
    "   .find(b=>b.dataset.wdApply===saved.look.id)||null;"
    " out.applyButton=!!applyBtn; if(applyBtn) applyBtn.click();"
    " await wait(350);"
    " out.spriteLook=clone(sprite.wardrobeLook);"
    " out.newPuffle=clone(sprite.puffleWardrobeLook);"
    " out.oldPuffleOutfit=oldPuffleOutfit; out.newPuffleOutfit=sprite.puffleOutfit||null;"
    " out.puffleReplaced=!!sprite.puffleOutfit && sprite.puffleOutfit!==oldPuffleOutfit;"
    " out.newPufflePieces=out.newPuffle&&Array.isArray(out.newPuffle.pieces)?out.newPuffle.pieces.slice():null;"
    " out.newPufflePieceCount=Array.isArray(out.newPufflePieces)?out.newPufflePieces.length:null;"
    " out.oldPiecesGone=!out.newPufflePieces || !out.newPufflePieces.includes(pufflePiece);"
    " out.spriteLookMixed=!!(sprite.wardrobeLook && sprite.wardrobeLook.setId==='mixed'"
    "   && Array.isArray(sprite.wardrobeLook.pieces) && sprite.wardrobeLook.pieces.includes(spritePiece));"
    " out.puffleLookMixed=!!(sprite.puffleWardrobeLook && sprite.puffleWardrobeLook.setId==='mixed');"
    " out.sheets=document.querySelectorAll('.sheet').length;"
    # Flush the applied look before the Python side reloads the page; the normal
    # commit save is debounced, and a reload must not race that timer.
    " if(typeof saveState==='function') saveState(true);"
    " return out;"
    " })())()"
)

# After applying the Sprite-only mixed look, the Python side reloads the page
# and this probe reads the restored save. It is the regression that proves the
# pair survives an app restart, not just the in-memory Apply click.
SAVED_MIXED_LOOK_RELOAD_JS = (
    "(() => {"
    " const SNAP_KEY='sprite-hollow.smoke.saved-mixed-look';"
    " let snap=null;"
    " try{ const raw=localStorage.getItem(SNAP_KEY); snap=raw?JSON.parse(raw):null; }catch(e){}"
    " if(!snap) return {missingSnapshot:true};"
    " const sprite=typeof state==='object' ? state.sprites.find(s=>s.id===snap.spriteId) : null;"
    " if(!sprite) return {missingSprite:true, snapshot:!!snap};"
    " const puffle=sprite.puffleWardrobeLook||null;"
    " const look=(state.looks||[]).find(entry=>entry.id===snap.lookId)||null;"
    " const spritePieces=sprite.wardrobeLook&&Array.isArray(sprite.wardrobeLook.pieces)?sprite.wardrobeLook.pieces:[];"
    " const pufflePieces=puffle&&Array.isArray(puffle.pieces)?puffle.pieces:[];"
    " return {loaded:true, savedAt:Number(state.savedAt)||0,"
    "   spriteLookMixed:!!(sprite.wardrobeLook&&sprite.wardrobeLook.setId==='mixed'"
    "     && spritePieces.includes(snap.spritePiece)),"
    "   spritePieces,spritePiece:snap.spritePiece,"
    "   puffleLookMixed:!!(puffle&&puffle.setId==='mixed'),"
    "   pufflePieces:pufflePieces.slice(),pufflePieceCount:pufflePieces.length,"
    "   puffleOutfit:sprite.puffleOutfit||null,"
    "   pufflePaired:!!(sprite.puffleOutfit&&puffle&&puffle.setId==='mixed'),"
    "   lookPresent:!!look,lookPuffle:look?look.puffle:null,"
    "   lookPieces:look&&Array.isArray(look.pieces)?look.pieces.slice():[]};"
    " })()"
)

SAVED_MIXED_LOOK_CLEAR_JS = (
    "(() => {"
    " const SNAP_KEY='sprite-hollow.smoke.saved-mixed-look';"
    " let snap=window.__shSavedLook;"
    " if(!snap){ try{ const raw=localStorage.getItem(SNAP_KEY); snap=raw?JSON.parse(raw):null; }catch(e){} }"
    " const sprite=snap && typeof state==='object' ? state.sprites.find(s=>s.id===snap.sprite) : null;"
    " if(sprite){"
    "   sprite.wardrobeLook=snap.look; sprite.puffleWardrobeLook=snap.puffle;"
    "   sprite.outfit=snap.outfit; sprite.puffleOutfit=snap.puffleOutfit;"
    " }"
    " if(snap && Array.isArray(state.looks)) state.looks=snap.looks;"
    " if(snap && Array.isArray(state.customClothes)) state.customClothes=snap.clothes;"
    " document.querySelectorAll('.sheet [data-close]').forEach(b=>b.click());"
    " document.querySelectorAll('.overlay').forEach(o=>o.classList.add('hidden'));"
    " document.querySelectorAll('[data-wardrobe-body]').forEach(el=>{"
    "   const ov=el.closest('.overlay'); if(ov) ov.remove();"
    " });"
    " try{localStorage.removeItem(SNAP_KEY);}catch(e){}"
    " if(typeof saveState==='function') saveState(true);"
    " delete window.__shSavedLook;"
    " if(typeof App!=='undefined') App.go('hollow');"
    " return {restored: !!sprite && sprite.wardrobeLook===snap.look"
    "   && sprite.puffleWardrobeLook===snap.puffle};"
    " })()"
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

# Every themed species names its own Puffle style. If the Collection falls back
# to the common style, a themed card paints the wrong badge (and wrong eyes).
# This walks every themed element, then checks the unthemed and explicit cases.
BADGES_JS = (
    "(() => {"
    " const out={themed:0, mismatched:[], fallback:[], missing:[]};"
    " if(typeof ELEMENTS==='undefined' || typeof puffleVariantOf!=='function'"
    "   || typeof puffleVariantBadge!=='function') return {missingApi:true};"
    " const keys=Object.keys(ELEMENTS).filter(k=>ELEMENTS[k] && ELEMENTS[k].puffleStyle);"
    " out.themed=keys.length;"
    " keys.forEach(k=>{"
    "   const style=ELEMENTS[k].puffleStyle;"
    "   const sample={element:k};"
    "   const got=puffleVariantOf(sample);"
    "   const badge=puffleVariantBadge(sample);"
    "   if(got!==style) out.mismatched.push(k+':'+got);"
    "   if(got==='common'||badge.indexOf('data-variant-badge=\"common\"')>=0) out.fallback.push(k);"
    "   if(!badge||badge.indexOf('data-variant-badge=\"'+style+'\"')<0) out.missing.push(k);"
    " });"
    " const plain=Object.keys(ELEMENTS).find(k=>ELEMENTS[k] && !ELEMENTS[k].puffleStyle);"
    " if(plain){"
    "   const got=puffleVariantOf({element:plain});"
    "   const badge=puffleVariantBadge({element:plain});"
    "   out.plain={key:plain, style:got, badge:badge};"
    "   if(got!==''||badge!=='') out.fallback.push('plain:'+plain);"
    " }"
    " const explicit=puffleVariantOf({element:plain, puffleVariant:'moonlight'});"
    " const explicitBadge=puffleVariantBadge({element:plain, puffleVariant:'moonlight'});"
    " out.explicit={style:explicit, hasBadge:explicitBadge.indexOf('data-variant-badge=\"moonlight\"')>=0};"
    " if(explicit!=='moonlight'||!out.explicit.hasBadge) out.mismatched.push('explicit:moonlight');"
    " return out; })()"
)

# Surprise me has to return a cross-collection mix at or above the harmony bar,
# and the builder has to name the seasonal/palette theme it chose. Roll three
# times through the real button so a lucky first result cannot hide a failure.
SURPRISE_JS = (
    "(() => (async () => {"
    " const wait=(ms)=>new Promise(r=>setTimeout(r,ms));"
    " const out={rolls:[], missing:null};"
    " if(typeof openWardrobeSheet!=='function' || typeof fashionMixInfo!=='function'"
    "   || typeof FASHION_MIX_HARMONY==='undefined') return {missingApi:true};"
    " document.querySelectorAll('.sheet [data-close]').forEach(b=>b.click());"
    " document.querySelectorAll('.overlay').forEach(o=>o.classList.add('hidden'));"
    " if(!openWardrobeSheet({})) return {noWardrobe:true};"
    " let body=null;"
    " for(let i=0;i<60;i++){ body=document.querySelector('[data-wardrobe-body]'); if(body) break; await wait(100);}"
    " if(!body) return {noWardrobe:true};"
    " body.querySelector('[data-wd-nav=\"match\"]')?.click();"
    " for(let i=0;i<40;i++){ if(body.querySelector('[data-wd-mix-surprise]')) break; await wait(100);}"
    " out.button=!!body.querySelector('[data-wd-mix-surprise]');"
    " if(!out.button) return out;"
    " for(let roll=0;roll<3;roll++){"
    "   body.querySelector('[data-wd-mix-surprise]').click();"
    "   await wait(250);"
    "   const sprite=[...body.querySelectorAll('[data-wd-mix^=\"sprite:\"]')].map(s=>s.value).filter(Boolean);"
    "   const puffle=[...body.querySelectorAll('[data-wd-mix^=\"puffle:\"]')].map(s=>s.value).filter(Boolean);"
    "   const info=fashionMixInfo(sprite,puffle);"
    "   const theme=body.querySelector('[data-wd-mix-theme]');"
    "   out.rolls.push({score:info.score, collections:info.sets.length, palette:info.palette,"
    "     seasonScore:info.seasonScore, season:info.season, pieces:sprite.length+puffle.length,"
    "     theme:theme?theme.textContent.trim():null,"
    "     themeSeason:theme?theme.dataset.themeSeason:null,"
    "     themePalette:theme?Number(theme.dataset.themePalette):null});"
    " }"
    " document.querySelectorAll('.sheet [data-close]').forEach(b=>b.click());"
    " document.querySelectorAll('.overlay').forEach(o=>o.classList.add('hidden'));"
    " return out; })())()"
)

# The Wiki's quick-jump strip is the first thing under the search box. Turtles is
# meant to lead it, and the leading chip must be readable without scrolling the
# strip sideways on a phone.
WIKI_JUMP_JS = (
    "(() => {" + HELPERS +
    " const strip=document.querySelector('.wiki-shortcuts');"
    " if(!strip) return {missing:true, noHScroll:NOH(),"
    "   tab:typeof App!=='undefined'?App.tab:null,"
    "   h1:((document.querySelector('.screen-head h1')||{}).textContent||'').trim()||null,"
    "   screens:document.querySelectorAll('.screen').length,"
    "   chips:document.querySelectorAll('.chip').length};"
    " const chips=[...strip.querySelectorAll('.chip')];"
    " const first=chips[0]||null;"
    " const r=first?first.getBoundingClientRect():null;"
    " const sr=strip.getBoundingClientRect();"
    " return {missing:false, chips:chips.length,"
    "   first:first?(first.textContent||'').trim():null,"
    "   firstTurtles:!!first && /Turtles/i.test(first.textContent||''),"
    "   firstInside:!!r && r.left>=sr.left-0.5 && r.right<=sr.right+0.5,"
    "   firstVisible:!!r && r.left>=-0.5 && r.right<=innerWidth+0.5,"
    "   firstUnclipped:!!r && r.left>=-0.5 && r.right<=innerWidth+0.5"
    "     && r.left>=sr.left-0.5 && r.right<=sr.right+0.5,"
    "   stripStart:strip.scrollLeft<=0.5,"
    "   scrollLeft:+strip.scrollLeft.toFixed(1),"
    "   stripScrolls:strip.scrollWidth>strip.clientWidth,"
    "   stripInside:INSIDE(R('.wiki-shortcuts')),"
    "   noHScroll:NOH()}; })()"
)

# Screen and toon hybrids keep their hard split rail and round fluff halo on
# both summon results and home cards. Build one of each wave from the live
# sprite data, attach the real card markup offscreen, and read the pseudo
# elements so a missing selector cannot pass on the data attribute alone.
HYBRID_FRAME_JS = r"""
(() => {
 const base = (state.sprites || []).find((s) => s && s.stage !== 'egg') || (state.sprites || [])[0];
 if (!base) return { missing: true, reason: 'no sprite' };
 const make = (parents) => {
   const s = JSON.parse(JSON.stringify(base));
   s.hybridParents = parents;
   s.hybrid = 'Smoke Hybrid';
   s.stage = 'sprite';
   s.level = Math.max(5, Number(s.level) || 5);
   s.retired = false;
   s.atHome = false;
   s.asleep = false;
   s.hatch = 100;
   return s;
 };
 const host = document.createElement('div');
 host.id = '__hybrid_frame_probe';
 host.style.cssText = 'position:fixed;left:-10000px;top:0;width:360px;display:block;visibility:visible;pointer-events:none';
 document.body.appendChild(host);
 const pseudo = (el, which) => {
   const cs = getComputedStyle(el, which);
   return {
     content: cs.content, width: cs.width, height: cs.height,
     backgroundImage: cs.backgroundImage, borderRadius: cs.borderRadius,
     animationName: cs.animationName, left: cs.left,
   };
 };
 const card = (wrap, kind) => {
   const el = wrap.querySelector(kind === 'summon' ? '.summon-result-card' : '.home-window');
   const art = el && el.querySelector(kind === 'summon' ? '.src-art' : '.home-actor');
   return {
     split: el ? el.getAttribute('data-frame-split') : null,
     a: el ? el.style.getPropertyValue('--split-a') : '',
     b: el ? el.style.getPropertyValue('--split-b') : '',
     rail: el ? pseudo(el, '::before') : null,
     halo: art ? pseudo(art, '::before') : null,
   };
 };
 const out = { missing: false, cards: [] };
 const cases = [
   { wave: 'screen', parents: ['toonster', 'gaggle'] },
   { wave: 'toon', parents: ['rubberhose', 'pieeye'] },
 ];
 for (const item of cases) {
   const s = make(item.parents);
   const wrap = document.createElement('div');
   wrap.innerHTML = summonResultCardHTML(s, {}) + homeWindowHTML(s);
   host.appendChild(wrap);
   out.cards.push({
     wave: item.wave,
     summon: card(wrap, 'summon'),
     home: card(wrap, 'home'),
   });
 }
 const control = make(null);
 delete control.hybridParents;
 control.hybrid = '';
 const wrap = document.createElement('div');
 wrap.innerHTML = summonResultCardHTML(control, {}) + homeWindowHTML(control);
 host.appendChild(wrap);
 out.control = {
   summonSplit: wrap.querySelector('.summon-result-card')?.getAttribute('data-frame-split') || null,
   homeSplit: wrap.querySelector('.home-window')?.getAttribute('data-frame-split') || null,
 };
 host.remove();
 return out;
})()
"""

# name -> (screen id, selector to wait for, probe, extra check names)
SCREENS = {
    'wikijump': ('wiki', '.wiki-shortcuts .chip', WIKI_JUMP_JS, ('pill',)),
    'home': ('hollow', '.care-btn', HOME_JS, ('pill',)),
    'nest': ('nest', '.egg-card', NEST_JS, ('pill',)),
    'roster': ('roster', '.roster-card', ROSTER_JS, ('pill',)),
    'foods': ('foods', '.food-card', FOODS_JS, ('pill',)),
    'collection': ('collection', '.sprite-card', COLLECTION_JS, ('pill',)),
    'badges': ('collection', '.sprite-card', BADGES_JS, ('pill',)),
    'surprise': ('hollow', '.care-btn', SURPRISE_JS, ('pill',)),
}
# hybridframes grades computed styles inside a card host parked off-screen, so
# the frame on screen is never the thing under test. It takes no capture at all:
# a shot there would only be whatever overlay happened to be up, which is
# exactly what a pixel gate cannot compare.
NO_CAPTURE = {'hybridframes'}

ORDER = ['home', 'nest', 'roster', 'foods', 'studio', 'collection', 'badges', 'wikijump', 'guardiangrid', 'wheel',
         'eternalharmony', 'fusioncards', 'astral', 'astralcovers', 'omni', 'seasoncard', 'seasonmods', 'seasonoff',
         'seasonmix', 'seasonpuffle', 'seasonwear', 'surprise', 'savedlook', 'hybridframes', 'boot']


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
    "   hold: !!(boot && boot.dataset.hold === 'true'),"
    "   title: ((document.querySelector('.sh-title__title') || {}).textContent || '').trim(),"
    "   version: ((document.querySelector('.sh-title__version') || {}).textContent || '').trim()"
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
                text = str(entry.get('text'))[:300]
                # Browser log entries name the file only in entry.url; without it
                # a failed-resource line cannot be tied to an optional asset.
                url = str(entry.get('url') or '')
                if url:
                    text = '%s @ %s' % (text, url)
                self.events.append((self.label, 'log', text))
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
    exe = 'adb.exe' if os.name == 'nt' else 'adb'
    candidates = []
    if sdk:
        candidates.append(os.path.join(sdk, 'platform-tools', exe))
    local = os.environ.get('LOCALAPPDATA')
    if local:
        candidates.append(os.path.join(local, 'Android', 'Sdk', 'platform-tools', exe))
    candidates.append(os.path.join(os.path.expanduser('~'), 'AppData', 'Local',
                                   'Android', 'Sdk', 'platform-tools', exe))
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


def open_socket(adb, port, wait_seconds=60):
    """Connect to the WebView, waiting out a cold start and a dropped forward.

    A just-launched app can take tens of seconds to expose its devtools socket,
    and `adb forward` promises nothing about the abstract socket behind it: it
    happily forwards to a port nothing answers, which shows up as a closed
    connection rather than a refused one. Re-reading the pid and re-forwarding
    on every attempt covers a cold start, a restart mid-run and a stale forward.
    """
    deadline = time.time() + wait_seconds
    started = time.time()
    err = None
    targets = None
    restarted = False
    while time.time() < deadline:
        if adb:
            pid = subprocess.run([adb, 'shell', 'pidof', PACKAGE],
                                 capture_output=True, text=True).stdout.strip()
            if not pid:
                err = 'app is not running yet'
                time.sleep(FORWARD_READY_PAUSE)
                continue
            # A page that runs but never answers devtools is the other half of
            # the same wedge: the socket may be listed and still never reply, or
            # never appear at all. Waiting cannot fix either, so start the app
            # over once rather than burning the whole gate on one dead WebView.
            if not restarted and time.time() - started > 25:
                err = 'the app is running but its devtools endpoint is not answering'
                restart_app(adb)
                restarted = True
                continue
            subprocess.run([adb, 'forward', 'tcp:%d' % port,
                            'localabstract:webview_devtools_remote_%s' % pid],
                           capture_output=True, check=False)
        try:
            with urllib.request.urlopen('http://127.0.0.1:%d/json' % port, timeout=5) as response:
                targets = json.load(response)
            if targets:
                return CDP(targets[0]['webSocketDebuggerUrl'])
            err = 'no WebView target yet'
        except OSError as exc:
            err = exc
        time.sleep(FORWARD_READY_PAUSE)
    if targets is not None:
        sys.exit('No WebView target on port %d.' % port)
    sys.exit('Cannot reach the WebView on port %d after %.0fs (%s). Is the build '
             'debuggable and running?' % (port, wait_seconds, err))

def verdict(name, data, width=None):
    """Judge a probe against the requested viewport.

    The probe also reports its own phone/narrow flags, but those come from the
    live WebView and can lag a device-metrics resize. The CLI width is the
    authority for layout verdicts, so a 1366px run never applies a phone-only
    cover-flow, one-column, or two-column rule by accident.
    """
    def at_most(limit, flag):
        return width <= limit if width is not None else bool(data.get(flag))

    def between(low, high, flag):
        return low < width <= high if width is not None else bool(data.get(flag))

    phone_results = at_most(599, 'phone')
    phone_520 = at_most(520, 'phone')
    guardian_tiny = at_most(360, 'tiny')
    guardian_narrow = between(360, 900, 'narrow')

    if data.get('skipped'):
        return []
    bad = []
    if not data.get('noHScroll', True):
        bad.append('document scrolls sideways')
    if name == 'home':
        # A resident Hollow with every sprite at home intentionally has no care
        # dock; the screen offers Open Homes / Visit the Nest instead.
        if data.get('dock') and not data.get('dockFits'):
            bad.append('care dock outside the viewport')
        elif not data.get('dock') and not data.get('everyoneHome'):
            bad.append('care dock missing')
        if not data.get('fitsInside'):
            if data.get('firstRun'):
                # Explicit, not silent: the First Flight card makes the rule
                # unreachable until the player clears it, so this run records
                # the screen and grades the rule on the settled Hollow instead.
                print('           first-run Hollow: care dock rule not graded',
                      '(First Flight card on screen)')
            else:
                bad.append('screen taller than the viewport')
        if data.get('firstRun'):
            # Weaker rules that do hold with the card up, so a first-run Hollow
            # is not entirely ungraded: the card itself cannot be clipped or run
            # under the fixed bar, the dock it pushes down must still scroll
            # clear of that bar, and only the card and the dock may add height
            # below the fold.
            if not data.get('cardInside'):
                bad.append('First Flight card clipped by the viewport')
            if not data.get('cardAboveBar'):
                bad.append('First Flight card runs under the tab bar')
            if not data.get('dockReachable'):
                bad.append('care dock cannot be scrolled clear of the tab bar')
            if not data.get('overflowOk'):
                bad.append('home overflows beyond the dock\'s own overhang '
                           '(%spx)' % data.get('overflow'))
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
    elif name == 'guardiangrid':
        if data.get('missing'):
            bad.append('Animal Puffle guide missing')
        else:
            if guardian_tiny:
                if (data.get('cols') or 0) != 1:
                    bad.append('small-phone guardian grid is not one column')
            elif guardian_narrow and not data.get('twoCols'):
                bad.append('guardian grid is not two columns')
            if data.get('clipped'):
                bad.append('%d name(s) clipped' % data['clipped'])
            if data.get('outside'):
                bad.append('%d label(s) outside their card' % data['outside'])
            if not data.get('allInside'):
                bad.append('guardian card clipped')
            if (data.get('medals') or 0) < 3:
                bad.append('stage medallion silhouettes missing')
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
    elif name == 'eternalharmony':
        if data.get('missing'):
            bad.append('Eternal Harmony card missing')
        else:
            if not data.get('framed'):
                bad.append('Eternal Harmony card not in frame')
            if not data.get('inside'):
                bad.append('Eternal Harmony card clipped')
            if not data.get('cardFits'):
                bad.append('Eternal Harmony card wider than its column')
            if not data.get('bannerInside') or not data.get('stripInside'):
                bad.append('Eternal Harmony card face clipped')
            if not data.get('copyInside'):
                bad.append('Eternal Harmony copy column clipped')
            if not data.get('art'):
                bad.append('Eternal Harmony card art missing')
            if not data.get('artFills'):
                bad.append('Eternal Harmony card art does not fill the window')
            if (data.get('cols') or 0) < 1:
                bad.append('Eternal Harmony layout has no columns')
            if data.get('cardHScroll') is False or data.get('copyHScroll') is False:
                bad.append('Eternal Harmony card scrolls sideways')
            if phone_520:
                # A phone is the layout this check exists for: one column, the card
                # centred, and the gem readout stacked under the art.
                if data.get('cols') != 1:
                    bad.append('phone card is not stacked over its copy')
                if not data.get('centred'):
                    bad.append('phone card off centre')
                if not data.get('statsStacked') or not data.get('statsInside'):
                    bad.append('phone gem readout not stacked in the art window')
                if (data.get('statsCols') or 0) < 5:
                    bad.append('phone gem readout lost columns')
            if (data.get('sheets') or 0) > 1:
                bad.append('leftover sheets on the page')
    elif name == 'wikijump':
        if data.get('missing'):
            bad.append('Wiki quick-jump strip missing')
        else:
            if not data.get('firstTurtles'):
                bad.append('Wiki quick-jump strip does not start on Turtles (%s)' % data.get('first'))
            if not data.get('firstInside') or not data.get('firstVisible') or not data.get('firstUnclipped'):
                bad.append('leading Turtles chip is clipped by the strip or viewport')
            if not data.get('stripStart'):
                bad.append('Wiki quick-jump strip is not at its start (scrollLeft=%s)'
                           % data.get('scrollLeft'))
            if not data.get('stripInside'):
                bad.append('Wiki quick-jump strip clipped')
            if (data.get('chips') or 0) < 10:
                bad.append('Wiki quick-jump strip lost its guide chips')
            if data.get('noHScroll') is False:
                bad.append('Wiki page scrolls sideways')
    elif name == 'fusioncards':
        if data.get('missing'):
            bad.append('fusion guardian cards missing')
        else:
            if data.get('cards') != 2:
                bad.append('expected 2 fusion guardian cards, found %s' % data.get('cards'))
            if not data.get('allInside') or not data.get('sectionInside'):
                bad.append('fusion guardian cards clipped')
            if not data.get('chipsInside'):
                bad.append('fusion bloodline chips spill out of their card')
            if data.get('textClipped'):
                bad.append('%d fusion label(s) clipped' % data['textClipped'])
            if data.get('textOutside'):
                bad.append('%d fusion label(s) outside their card' % data['textOutside'])
            if data.get('cardFitsBody') is False:
                bad.append('fusion card wider than the sheet body')
            if data.get('cardsNoHScroll') is False or data.get('bodyHScroll') is False:
                bad.append('fusion cards scroll sideways')
            if (data.get('art') or 0) != 2:
                bad.append('fusion portraits missing')
            if (data.get('chipRows') or 0) < 3:
                bad.append('fusion cards lost a bloodline or tag row')
            if phone_520 and (data.get('cols') or 0) != 1:
                bad.append('phone fusion cards are not one per row')
            if (data.get('sheets') or 0) > 1:
                bad.append('leftover sheets on the page')
    elif name in ('astral', 'astralcovers', 'omni'):
        expected = 100 if name == 'omni' else 50
        key = 'omni' if name == 'omni' else 'astral'
        if data.get('missingApi'):
            bad.append('summon API missing, %s gate could not run' % key)
        elif not data.get('results'):
            bad.append('%s gate never reached results after the tap' % key)
        else:
            if not data.get('cinema'):
                bad.append('%s gate opened no cinematic to skip' % key)
            if data.get('banner') != key:
                bad.append('wrong gate opened (%s)' % data.get('banner'))
            if (data.get('orbs') or 0) != expected:
                bad.append('cinematic did not stage %d shells' % expected)
            if data.get('cinemaGone') is False:
                bad.append('cinematic stayed on screen after the tap')
            if (data.get('maxPhase') or 0) > 1:
                bad.append('cinematic kept playing after the tap')
            # The whole animation is about three seconds; a tap that lands after
            # that did not skip anything, it just waited for the reveal.
            if (data.get('skipMs') or 0) >= 2900:
                bad.append('tap did not skip the cinematic (%sms)' % data.get('skipMs'))
            if data.get('count') != expected or data.get('dataCount') != expected:
                bad.append('results did not list %d new friends' % expected)
            if data.get('newSprites') != expected:
                bad.append('results did not add %d sprites' % expected)
            if data.get('pendingArt') or data.get('placeholders'):
                bad.append('lazy card art never finished')
            if (data.get('svgCards') or 0) != (data.get('count') or -1):
                bad.append('results cards without art')
            if not data.get('gridInside') or not data.get('allInside'):
                bad.append('results grid clipped')
            if data.get('gridScroll') is False:
                bad.append('results grid scrolls sideways')
            if not data.get('sort') or not data.get('continueBtn'):
                bad.append('results controls missing')
            if (data.get('filters') or 0) < 1:
                bad.append('results have no rarity filters')
            if phone_results:
                if not data.get('mobile') or not data.get('big'):
                    bad.append('phone results missing their layout class')
                if data.get('gridCols') != 2:
                    bad.append('phone results grid is not two cards wide')
            if name == 'astralcovers':
                if not data.get('studioSwitch'):
                    bad.append('Studio has no tap-to-reveal switch')
                if not data.get('studioAfter') or not data.get('studioOn'):
                    bad.append('Studio switch did not turn tap-to-reveal on')
                # The cover flow is a phone reveal: desktop results stay face up.
                if phone_results:
                    if data.get('initialFaceUp') != 0:
                        bad.append('50x cover flow did not start face down')
                    if data.get('initialCovered') != expected:
                        bad.append('50x cover flow did not cover every card')
                    if not data.get('revealAll'):
                        bad.append('covered results have no Reveal all button')
                    if data.get('tapFaceUp') != 1:
                        bad.append('tapping one cover did not reveal one card')
                    if data.get('tapCovered') != expected - 1:
                        bad.append('tapping one cover left the wrong number covered')
                    if data.get('tapPreview'):
                        bad.append('tapping a cover opened the preview instead of flipping')
                    if data.get('faceUp') != expected:
                        bad.append('Reveal all did not turn every card face up')
                    if data.get('covered'):
                        bad.append('Reveal all left covers on the results')
                    if not data.get('revealAllDone'):
                        bad.append('Reveal all button did not mark itself done')
                    if 'Revealed' not in (data.get('revealAllText') or ''):
                        bad.append('Reveal all button did not change its label')
            else:
                if data.get('faceUp') != expected:
                    bad.append('results are not face up by default')
                if data.get('covered'):
                    bad.append('face-up results still sit behind covers')
                if data.get('revealAll'):
                    bad.append('face-up results still offer Reveal all')
            if name == 'omni' and not data.get('gate'):
                bad.append('100x Omni Genesis quick gate missing')
    elif name == 'seasoncard':
        if data.get('missingApi'):
            bad.append('detail or outfit API missing, seasonal card could not run')
        elif data.get('missingSprite'):
            bad.append('no grown sprite for the seasonal card')
        elif not data.get('card'):
            bad.append('sprite detail has no seasonal bonus card')
        elif not data.get('link'):
            bad.append('seasonal card has no wardrobe button')
        else:
            if data.get('linkSet') != data.get('set'):
                bad.append('seasonal card links to the wrong set')
            if data.get('linkTab') != data.get('tab'):
                bad.append('seasonal card links to the wrong shelf')
            if data.get('linkSprite') != data.get('sprite'):
                bad.append('seasonal card links to the wrong sprite')
            if data.get('setName') and data.get('setName') not in (data.get('label') or ''):
                bad.append('seasonal card button does not name its set')
            if not data.get('wardrobe'):
                bad.append('wardrobe never opened from the seasonal card')
            elif not data.get('detail'):
                bad.append('wardrobe opened on the shelf instead of the set')
            else:
                if data.get('head') != data.get('setName'):
                    bad.append('wardrobe opened the wrong collection')
                if data.get('preview') != data.get('setName'):
                    bad.append('wardrobe preview shows the wrong collection')
                if not data.get('back'):
                    bad.append('wardrobe set has no way back to the shelf')
                if (data.get('pieces') or 0) != (data.get('setPieces') or -1):
                    bad.append('wardrobe set lost its pieces')
                if not data.get('chevron'):
                    bad.append('wardrobe tab strip has no chevron')
                elif data.get('chevronOverflow'):
                    if not data.get('chevronStartVisible'):
                        bad.append('wardrobe chevron is hidden before the strip is scrolled')
                    elif not data.get('chevronScrolled'):
                        bad.append('wardrobe chevron did not scroll the strip')
                    elif not data.get('chevronAtEnd') or not data.get('chevronEndHidden'):
                        bad.append('wardrobe chevron did not hide at the end of the strip')
                elif data.get('chevronStartVisible'):
                    bad.append('wardrobe chevron is visible on a strip that fits')
                elif not data.get('chevronEndHidden'):
                    bad.append('wardrobe chevron did not hide on a strip that fits')
    elif name == 'seasonwear':
        if data.get('missingApi'):
            bad.append('season or wardrobe API missing, wear check could not run')
        elif data.get('missingSprite'):
            bad.append('no grown sprite for the seasonal wear check')
        elif data.get('skipped') or not data.get('unlocked'):
            bad.append('no unlocked current-season set to wear')
        elif not data.get('card'):
            bad.append('sprite detail has no seasonal card before wearing')
        elif data.get('beforeLive'):
            bad.append('bonus was already live before the set was worn')
        elif data.get('linkTab') != data.get('tab') or data.get('linkSet'):
            bad.append('seasonal card does not link to the current shelf')
        elif not data.get('setCard') or not data.get('setDetail') or not data.get('wearButton'):
            bad.append('wardrobe did not open the set with a wear button')
        elif data.get('wardrobeShelf') != data.get('tab'):
            bad.append('wardrobe opened on the wrong shelf')
        elif not data.get('worn'):
            bad.append('wearing the set did not update the sprite')
        elif not data.get('wardrobeLive'):
            bad.append('wardrobe banner did not go live after wearing the set')
        elif not data.get('afterCard'):
            bad.append('seasonal card missing after returning to the detail')
        elif not data.get('afterLive') or not data.get('afterLiveClass'):
            bad.append('detail card did not turn the bonus live after wearing the set')
        elif data.get('setName') not in (data.get('afterWorn') or ''):
            bad.append('detail card does not name the newly worn set')
        elif data.get('beforeChips') != data.get('shelfChips'):
            bad.append('detail chips before wearing differ from the shelf')
        elif data.get('afterChips') != data.get('shelfChips'):
            bad.append('detail chips after wearing differ from the shelf')
        elif not data.get('wardrobeMods'):
            bad.append('wardrobe banner has no live multipliers after wearing the set')
        elif any(not mod.get('active') for mod in data['wardrobeMods']):
            bad.append('wardrobe banner multipliers are not active after wearing the set')
        elif any('\u00d7' not in (mod.get('text') or '') for mod in data['wardrobeMods']):
            bad.append('wardrobe banner multipliers lost their \u00d7 values')
    elif name in ('seasonmods', 'seasonoff', 'seasonmix'):
        if data.get('missingApi'):
            bad.append('season or outfit API missing, modifiers could not be read')
        elif data.get('missingSprite'):
            bad.append('no grown sprite for the seasonal modifiers')
        elif data.get('skipped'):
            bad.append('seasonal state could not be set up (%s)'
                       % (data.get('reason') or 'no matching shelf'))
        elif not data.get('card'):
            bad.append('sprite detail has no seasonal bonus card')
        elif not data.get('link') or not data.get('wardrobe'):
            bad.append('wardrobe could not be opened to compare values')
        elif not data.get('bonus'):
            bad.append('wardrobe seasonal banner missing')
        else:
            banner = data.get('bannerMods') or []
            if not data.get('detailChips'):
                bad.append('detail card lists no modifiers')
            if not banner:
                bad.append('wardrobe seasonal banner lists no live multipliers')
            elif any('\u00d7' not in (mod.get('text') or '') for mod in banner):
                bad.append('wardrobe seasonal banner lost its \u00d7 values')
            if name == 'seasonoff':
                if any(mod.get('active') for mod in banner):
                    bad.append('off-season wardrobe multiplier is still active')
            elif any(not mod.get('active') for mod in banner):
                bad.append('seasonal wardrobe multiplier is not active')
            if name != 'seasonmix':
                if not data.get('detailMods'):
                    bad.append('wardrobe collection does not list its multipliers')
                elif data.get('detailMods') != banner:
                    bad.append('collection multipliers differ from the banner (%s vs %s)'
                               % (data.get('detailMods'), banner))
            if data.get('linkTab') != data.get('tab'):
                bad.append('seasonal card links to the wrong shelf')
            if name == 'seasonmix':
                if data.get('linkSet'):
                    bad.append('mixed seasonal card links to a whole set')
            elif data.get('linkSet') != data.get('set'):
                bad.append('seasonal card links to the wrong set')
            if data.get('wardrobeShelf') != data.get('linkTab'):
                bad.append('opened wardrobe is on the wrong shelf')
            if name != 'seasonmix' and data.get('setName') and data.get('openHead') != data.get('setName'):
                bad.append('opened wardrobe is on the wrong collection')
            if name == 'seasonoff':
                if data.get('detailLive'):
                    bad.append('off-season detail still marks the bonus live')
                if data.get('wardrobeLive'):
                    bad.append('off-season wardrobe still marks the bonus live')
                if 'off-season' not in (data.get('status') or ''):
                    bad.append('detail card does not mark the set off-season')
                if not data.get('tabName') or data.get('tabName') not in (data.get('wardrobeNote') or ''):
                    bad.append('off-season wardrobe note names the wrong shelf')
            else:
                if not data.get('detailLive'):
                    bad.append('detail card does not mark the bonus live')
                if not data.get('wardrobeLive'):
                    bad.append('wardrobe does not mark the bonus live')
                if data.get('setName') and data.get('setName') not in (data.get('wardrobeNote') or ''):
                    bad.append('wardrobe banner names the wrong worn set')
    elif name == 'seasonpuffle':
        if data.get('missingApi'):
            bad.append('season or outfit API missing, Puffle-only modifiers could not be read')
        elif data.get('missingSprite'):
            bad.append('no grown sprite for the Puffle-only seasonal modifiers')
        elif data.get('skipped'):
            bad.append('Puffle-only state could not be set up (%s)'
                       % (data.get('reason') or 'no matching shelf'))
        elif not data.get('wardrobe') or not data.get('bonus'):
            bad.append('Puffle-only wardrobe seasonal banner missing')
        else:
            banner = data.get('bannerMods') or []
            items = data.get('itemMods') or []
            if data.get('wardrobeLive'):
                bad.append('Puffle-only wardrobe banner is marked live')
            if not banner:
                bad.append('Puffle-only wardrobe banner lists no multipliers')
            elif any('\u00d7' not in (mod.get('text') or '') for mod in banner):
                bad.append('Puffle-only wardrobe banner lost its \u00d7 values')
            elif any(mod.get('active') for mod in banner):
                bad.append('Puffle-only wardrobe banner multipliers are active')
            if not data.get('itemCard'):
                bad.append('Puffle-only collection card is missing')
            elif data.get('itemLabel') != 'PUFFLE':
                bad.append('collection card is not marked Puffle-only (%s)' % data.get('itemLabel'))
            elif not items:
                bad.append('Puffle-only collection card lists no multipliers')
            elif any(mod.get('active') for mod in items):
                bad.append('Puffle-only collection card multipliers are active')
            elif items != banner:
                bad.append('Puffle-only card multipliers differ from the banner (%s vs %s)'
                           % (items, banner))
            if data.get('wardrobeShelf') != data.get('tab'):
                bad.append('Puffle-only wardrobe opened on the wrong shelf')
    elif name == 'savedlook':
        if data.get('missingApi'):
            bad.append('wardrobe or saved-look API missing, mixed look could not run')
        elif data.get('missingSprite'):
            bad.append('no grown sprite for the saved mixed look')
        elif not data.get('oldWear'):
            bad.append('could not install an old Pufflea outfit')
        elif not data.get('oldPuffleId') or not data.get('oldPufflePieces'):
            bad.append('old Pufflea outfit was not recorded')
        elif not data.get('saved') or data.get('lookPuffle'):
            bad.append('mixed look saved as a pair instead of Sprite-only pieces')
        elif not data.get('savedPieces') or data.get('savedPieces') != [data.get('spritePiece')]:
            bad.append('saved mixed look lost its Sprite piece')
        elif not data.get('wardrobe') or not data.get('looksNav'):
            bad.append('wardrobe saved-looks tab did not open')
        elif not data.get('applyButton'):
            bad.append('saved mixed look has no Apply button')
        elif not data.get('spriteLookMixed'):
            bad.append('applying the saved mixed look did not dress the Sprite')
        elif not data.get('puffleLookMixed'):
            bad.append('applying the saved mixed look left the old Pufflea collection on')
        elif data.get('newPufflePieceCount') != 0:
            bad.append('saved mixed look carried %s Pufflea pieces'
                       % data.get('newPufflePieceCount'))
        elif not data.get('puffleReplaced'):
            bad.append('applying the saved mixed look did not replace the companion outfit')
        elif not data.get('oldPiecesGone'):
            bad.append('old Pufflea pieces remained on the companion')
        else:
            reload = data.get('reload') or {}
            if reload.get('missingApp') or reload.get('error'):
                bad.append('could not reload the app for the saved mixed look (%s)'
                           % (reload.get('error') or 'no app shell'))
            elif not reload.get('loaded'):
                bad.append('saved mixed look disappeared after reload')
            elif not reload.get('spriteLookMixed'):
                bad.append('saved mixed look lost its Sprite pieces after reload')
            elif not reload.get('puffleLookMixed') or not reload.get('pufflePaired'):
                bad.append('saved mixed look left the pair split after reload')
            elif reload.get('pufflePieceCount') != 0:
                bad.append('saved mixed look gained %s Pufflea pieces after reload'
                           % reload.get('pufflePieceCount'))
            elif not reload.get('lookPresent') or reload.get('lookPuffle'):
                bad.append('saved mixed look was not restored as a Sprite-only look after reload')
            elif reload.get('lookPieces') != [data.get('spritePiece')]:
                bad.append('saved mixed look changed its pieces after reload')
    elif name == 'hybridframes':
        if data.get('missing'):
            bad.append('hybrid frame probe could not find a sprite (%s)' % data.get('reason'))
        else:
            control = data.get('control') or {}
            if control.get('summonSplit') or control.get('homeSplit'):
                bad.append('non-hybrid cards gained a split frame')
            cards = data.get('cards') or []
            if len(cards) != 2:
                bad.append('expected screen and toon hybrid cards, found %d' % len(cards))
            for expected in ('screen', 'toon'):
                item = next((c for c in cards if c.get('wave') == expected), None)
                if not item:
                    bad.append('%s hybrid card case missing' % expected)
                    continue
                for where in ('summon', 'home'):
                    part = item.get(where) or {}
                    label = '%s %s' % (expected, where)
                    if part.get('split') != expected:
                        bad.append('%s card has no %s split frame (%s)' % (label, expected, part.get('split')))
                    if not part.get('a') or not part.get('b') or part.get('a') == part.get('b'):
                        bad.append('%s card has no two-colour split palette' % label)
                    rail = part.get('rail') or {}
                    if rail.get('content') in (None, 'none', 'normal', ''):
                        bad.append('%s card has no split rail' % label)
                    elif rail.get('height') != '3px' or 'linear-gradient' not in (rail.get('backgroundImage') or ''):
                        bad.append('%s split rail is not a 3px hard gradient' % label)
                    halo = part.get('halo') or {}
                    if halo.get('content') in (None, 'none', 'normal', ''):
                        bad.append('%s card has no fluff halo' % label)
                    elif 'conic-gradient' not in (halo.get('backgroundImage') or ''):
                        bad.append('%s fluff halo is not a two-colour ring' % label)
                    elif '50%' not in (halo.get('borderRadius') or ''):
                        bad.append('%s fluff halo is not round' % label)
                    elif halo.get('width') in (None, '0px', 'auto') or halo.get('height') in (None, '0px', 'auto'):
                        bad.append('%s fluff halo has no size' % label)
    elif name == 'coldhatch':
        blocked_note = data.get('blockedNote') or {}
        chilled_note = data.get('chilledNote') or {}
        if data.get('missingApi'):
            bad.append('nest API missing, cold hatch could not run')
        else:
            if not blocked_note.get('card'):
                bad.append('frozen egg card is missing from the Nest')
            elif not blocked_note.get('note'):
                bad.append('frozen egg card has no note while the egg is blocked')
            elif blocked_note.get('role') != 'note':
                bad.append('cold-hatch note is not exposed as a note')
            elif 'Chill Stone' not in (blocked_note.get('text') or ''):
                bad.append('cold-hatch note does not name the Chill Stone')
            elif not chilled_note.get('card'):
                bad.append('frozen egg card disappeared under the Chill Stone')
            elif chilled_note.get('note'):
                bad.append('cold-hatch note stayed after switching to the Chill Stone')
            elif not data.get('noteOnlyWhileBlocked'):
                bad.append('Nest card note did not appear only while the egg was blocked')
            if not data.get('chillButton'):
                bad.append('nest has no Chill Stone button')
            if not data.get('heatOffButton'):
                bad.append('nest has no heat-off button')
            if not data.get('refused'):
                bad.append('frozen egg warmed on a heat source')
            if data.get('hatchAfterRefusal') != 10:
                bad.append('heat source still advanced the frozen egg')
            if not data.get('chillWarmed'):
                bad.append('frozen egg never warmed under the Chill Stone')
            if not data.get('hatched'):
                bad.append('frozen egg never hatched')
            if data.get('breed') != 'frozenpuff':
                bad.append('hatched sprite lost its frozen breed')
            if not data.get('offWarmed'):
                bad.append('normal egg would not warm with the heat off')
            if data.get('offGain') != 5:
                bad.append('heat off changed the warm-up amount')
    if name == 'collection' and not data.get('artCentred'):
        bad.append('sprite art off centre')
    if name == 'badges':
        if data.get('missingApi'):
            bad.append('Collection badge API missing, themed styles could not run')
        else:
            if not data.get('themed'):
                bad.append('no themed species declared a Puffle style')
            if data.get('mismatched'):
                bad.append('themed species resolved the wrong Puffle style: %s' % data['mismatched'][:4])
            if data.get('fallback'):
                bad.append('fallback Puffle badge found: %s' % data['fallback'][:4])
            if data.get('missing'):
                bad.append('themed species has no Puffle badge: %s' % data['missing'][:4])
            plain = data.get('plain') or {}
            if plain and (plain.get('style') != '' or plain.get('badge')):
                bad.append('unthemed species gained a Puffle badge')
            if not (data.get('explicit') or {}).get('hasBadge'):
                bad.append('an explicit Puffle style no longer wins')
    elif name == 'surprise':
        if data.get('missingApi') or data.get('noWardrobe'):
            bad.append('wardrobe/fashion API missing, Surprise me could not run')
        elif not data.get('button'):
            bad.append('Matching builder has no Surprise me button')
        elif len(data.get('rolls') or []) < 3:
            bad.append('Surprise me did not complete three rolls')
        else:
            for i, roll in enumerate(data['rolls']):
                tag = 'roll %d' % (i + 1)
                if roll.get('score', 0) < 80:
                    bad.append('%s is below the harmony bar (%s)' % (tag, roll.get('score')))
                if roll.get('collections', 0) < 2:
                    bad.append('%s did not cross collections' % tag)
                if not roll.get('theme'):
                    bad.append('%s did not show its theme in the builder' % tag)
                if roll.get('themeSeason') != (roll.get('season') or ''):
                    bad.append('%s theme season does not match the mix' % tag)
                if roll.get('themePalette') != roll.get('palette'):
                    bad.append('%s theme palette does not match the mix' % tag)
                if roll.get('palette', 0) < 20 or roll.get('seasonScore', 0) < 20:
                    bad.append('%s did not prefer a strong palette/season theme' % tag)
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
    """Wait through a reload; a missing execution context is transient."""
    for _ in range(int(seconds / 0.5)):
        try:
            if c.eval("typeof state==='object' && !!document.querySelector('.topbar')", timeout=10):
                return True
        except (TimeoutError, ConnectionError, RuntimeError, OSError):
            pass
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
    if not adb:
        sys.exit('Cannot find adb; set ANDROID_SDK_ROOT or put it on PATH.')
    wake_device(adb)
    c = open_socket(adb, args.port)

    def setup():
        """Bring the page to the point every screen assumes: topbar up, seeded
        save, target viewport, frozen state. Replayed like a screen after a stall,
        so a wedge during boot costs one restart instead of the whole size.
        """
        nonlocal c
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

    for attempt in range(1, SCREEN_ATTEMPTS + 1):
        try:
            setup()
            break
        except TRANSPORT_ERRORS as err:
            if attempt >= SCREEN_ATTEMPTS:
                raise
            print('    setup stalled (%s); restarting the WebView (attempt %d of %d)'
                  % (err.__class__.__name__, attempt, SCREEN_ATTEMPTS))
            c = reconnect(c, adb, args.port, args.width, args.height, restart=True)

    results = []
    masks = {}

    def run_screen(name):
        """One screen end to end: set it up, measure it, capture it, restore.

        Everything here drives the same live UI, so a transport stall cannot be
        retried in place: the app may come back on another screen. The caller
        replays this whole function instead, which is why every branch starts by
        closing overlays and navigating to its own screen.
        """
        nonlocal c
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
                return {'skipped': True}, None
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
        elif name == 'eternalharmony':
            # The card lives in the turtle guide, so open that guide and frame the
            # showcase top, the way the studio passes frame their sheets.
            c.eval("document.querySelectorAll('.sheet [data-close]').forEach(b=>b.click())")
            c.eval("document.querySelectorAll('.overlay').forEach(o=>o.classList.add('hidden'))")
            c.eval("openWikiGuide('turtles')")
            for _ in range(60):
                if c.eval("!!document.querySelector('.sheet .ehc-showcase')"):
                    break
                time.sleep(0.4)
            time.sleep(1.2)
            print('card frame:', json.dumps(c.eval(ETERNAL_HARMONY_FRAME_JS)))
            time.sleep(0.8)
            data = c.eval(ETERNAL_HARMONY_JS)
        elif name == 'fusioncards':
            # The two fusion guardians sit at the end of the turtle guide; frame
            # them the way the Eternal Harmony card is framed, then measure both
            # cards and their eight-bloodline chip rows.
            c.eval("document.querySelectorAll('.sheet [data-close]').forEach(b=>b.click())")
            c.eval("document.querySelectorAll('.overlay').forEach(o=>o.classList.add('hidden'))")
            c.eval("openWikiGuide('turtles')")
            for _ in range(60):
                if c.eval("!!document.querySelector('.sheet .spt-fusion .ap-card')"):
                    break
                time.sleep(0.4)
            time.sleep(1.2)
            print('fusion frame:', json.dumps(c.eval(FUSION_FRAME_JS)))
            time.sleep(0.8)
            data = c.eval(FUSION_JS)
        elif name == 'guardiangrid':
            # The Animal Puffle guide is the one card grid built for tablet too:
            # open it and measure the first tier at the current viewport (768px).
            c.eval("document.querySelectorAll('.sheet [data-close]').forEach(b=>b.click())")
            c.eval("document.querySelectorAll('.overlay').forEach(o=>o.classList.add('hidden'))")
            c.eval("openWikiGuide('animalpuffles')")
            for _ in range(60):
                if c.eval("!!document.querySelector('.sheet .ap-grid .ap-card')"):
                    break
                time.sleep(0.4)
            time.sleep(1.2)
            data = c.eval(GUARDIAN_GRID_JS)
        elif name in ('astral', 'astralcovers', 'omni'):
            # A replay can start with the interrupted run's pull still in the
            # save; clear it before the snapshot or the retry inherits it.
            if c.eval('!!window.__shSummon'):
                print('%s leftover cleared:' % name, json.dumps(c.eval(SUMMON_CLEAR_JS)))
            # Behaviour, not layout: the 50x cover flow and the 100x Omni gate
            # must skip on one tap, lay out every card, and restore the save.
            with pinned_random(c, name):
                data = c.eval(summon_flow_js(name), timeout=180)
        elif name == 'seasoncard':
            # Behaviour, not layout: the detail card's button has to land in the
            # wardrobe on the worn collection. The clear pass puts the look back.
            data = c.eval(SEASON_CARD_JS, timeout=120)
        elif name == 'seasonwear':
            # Behaviour, not layout: wear the set the card's wardrobe opens, then
            # come back to the detail card and confirm the bonus is live.
            data = c.eval(SEASON_WEAR_JS, timeout=120)
        elif name == 'savedlook':
            # Apply a saved mixed look with no Pufflea pieces from the Looks tab,
            # capture that state, then reload the app and prove the pair survived.
            data = c.eval(SAVED_MIXED_LOOK_JS, timeout=120)
            if not data.get('missingApi') and not data.get('missingSprite') and data.get('saved'):
                if not args.no_shots:
                    shot = c.shot('%s-%s-%dx%d.png'
                                  % (args.shots, name, args.width, args.height))
                try:
                    c.call('Page.reload', {'ignoreCache': True})
                    # Page.reload returns before the old context is gone; wait for
                    # the restored sprite itself, not just for a topbar to exist.
                    sprite_id = data.get('spriteId')
                    ready = False
                    for _ in range(70):
                        time.sleep(0.5)
                        try:
                            if c.eval("typeof state==='object' && (state.sprites||[]).some(s=>s.id===%s)"
                                      % json.dumps(sprite_id), timeout=10):
                                ready = True
                                break
                        except (TimeoutError, ConnectionError, RuntimeError, OSError):
                            continue
                    if ready:
                        data['reload'] = c.eval(SAVED_MIXED_LOOK_RELOAD_JS, timeout=60)
                    else:
                        data['reload'] = {'missingApp': True}
                except (TimeoutError, ConnectionError, RuntimeError, OSError) as err:
                    data['reload'] = {'error': str(err)}
        elif name == 'hybridframes':
            # Build screen and toon hybrid cards from the live card helpers and
            # verify the split rail and fluff halo in summon and home layouts.
            with pinned_random(c, name):
                data = c.eval(HYBRID_FRAME_JS, timeout=60)
        elif name in ('seasonmods', 'seasonoff', 'seasonmix', 'seasonpuffle'):
            # Behaviour, not layout: read both screens' printed modifiers and
            # their live state for the current, off-season, mixed and Puffle-only states.
            data = c.eval(season_state_js(name), timeout=120)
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
            # The splash holds at full with one action; the enabled Play button
            # is the ready signal. Its star field is fixed, so the capture does
            # not need the random-layer scrub the old splash needed.
            data['ready'] = False
            for _ in range(24):
                if c.eval("!!document.querySelector('[data-boot-enter]:not([disabled])')"):
                    data['ready'] = True
                    break
                time.sleep(0.25)
            if not data.get('missing') and not args.no_shots:
                shot = c.shot('%s-%s-%dx%d.png' % (args.shots, name, args.width, args.height))
            if not data.get('missing'):
                # The splash waits for its one action; press it like a player would.
                c.eval("document.querySelector('[data-boot-enter]')?.click()")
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
        if name in NO_CAPTURE:
            # Nothing on screen belongs to this probe, so it leaves no capture.
            shot = None
        elif not args.no_shots and shot is None:
            path = '%s-%s-%dx%d.png' % (args.shots, name, args.width, args.height)
            shot = c.shot(path)
        if name in ('studio', 'wheel', 'eternalharmony', 'fusioncards', 'guardiangrid'):
            # App.closeSheet is not an entry point the app exposes, so the try/catch
            # that used to sit here silently left every sheet in the DOM. Click the
            # sheet's own close button, which is what removes the overlay.
            c.eval("document.querySelectorAll('.sheet [data-close]').forEach(b=>b.click());"
                   "document.querySelectorAll('.overlay').forEach(o=>o.classList.add('hidden'))")
            if name in ('studio', 'wheel'):
                # Leave the hollow as it was found, so the next size's nests do not
                # gain an egg the previous release never captured.
                print('egg cleared:', c.eval(STUDIO_EGG_CLEAR_JS))
        if name in ('astral', 'astralcovers', 'omni'):
            # Restore the coins, sprites and history the gate spent and added.
            print('%s cleared:' % name, json.dumps(c.eval(SUMMON_CLEAR_JS)))
        if name == 'seasoncard':
            print('season card cleared:', json.dumps(c.eval(SEASON_CARD_CLEAR_JS)))
        if name == 'seasonwear':
            print('season wear cleared:', json.dumps(c.eval(SEASON_WEAR_CLEAR_JS)))
        elif name == 'savedlook':
            print('saved look cleared:', json.dumps(c.eval(SAVED_MIXED_LOOK_CLEAR_JS)))
        elif name in ('seasonmods', 'seasonoff', 'seasonmix', 'seasonpuffle'):
            print('season state cleared:', json.dumps(c.eval(SEASON_MODS_CLEAR_JS)))

        return data, shot

    for name in wanted:
        data = None
        shot = None
        for attempt in range(1, SCREEN_ATTEMPTS + 1):
            try:
                data, shot = run_screen(name)
                break
            except TRANSPORT_ERRORS as err:
                if attempt >= SCREEN_ATTEMPTS:
                    raise
                print('    %s stalled (%s); restarting the WebView '
                      '(attempt %d of %d)'
                      % (name, err.__class__.__name__, attempt, SCREEN_ATTEMPTS))
                c = reconnect(c, adb, args.port, args.width, args.height, restart=True)
        if data is None:
            print('%-10s no measurement' % name)
        else:
            print('%-10s %s%s' % (name, json.dumps(data),
                                  ' (%d bytes)' % shot if shot else ''))
            results.append((name, data))

    # The Nest's cold hatch is behaviour, not layout, so it runs as its own
    # named check after the shots are taken and needs a live screen to drive.
    if 'nest' in wanted:
        for attempt in range(1, SCREEN_ATTEMPTS + 1):
            c.label = 'coldhatch'
            try:
                stale = c.eval(SMOKE_EGG_CLEAR_JS)
                if stale:
                    print('stale smoke eggs cleared:', stale)
                cold = c.eval(COLD_HATCH_JS, timeout=90)
                break
            except TRANSPORT_ERRORS as err:
                if attempt >= SCREEN_ATTEMPTS:
                    raise
                print('    coldhatch stalled (%s); restarting the WebView '
                      '(attempt %d of %d)'
                      % (err.__class__.__name__, attempt, SCREEN_ATTEMPTS))
                c = reconnect(c, adb, args.port, args.width, args.height, restart=True)
        print('%-10s %s' % ('coldhatch', json.dumps(cold)))
        results.append(('coldhatch', cold))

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

    try:
        c.call('Emulation.clearDeviceMetricsOverride')
    except TRANSPORT_ERRORS:
        pass  # the run is over; the device is disposable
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
    events = c.events
    if SHEET_OPTIONAL_ABSENT and events:
        expected = [e for e in events if 'sprite_hollow_master_atlas.png' in e[2]]
        if expected:
            events = [e for e in events if e not in expected]
            print('ignored    %d optional family-sheet 404(s); the PNG is not in this build'
                  % len(expected))
    if TITLE_ART_OPTIONAL_ABSENT and events:
        expected = [e for e in events if any(name in e[2] for name in ART_NAMES)]
        if expected:
            events = [e for e in events if e not in expected]
            print('ignored    %d optional title-plate 404(s); the plate is not in this build'
                  % len(expected))
    if events:
        for label, kind, text in events:
            print('%-10s %-9s %s' % (label, kind, text))
    else:
        print('none')

    print('\n== smoke test verdict ==')
    failed = False
    for name, data in results:
        bad = verdict(name, data, args.width)
        failed = failed or bool(bad)
        print('%-10s %s' % (name, 'PASS' if not bad else 'FAIL (' + '; '.join(bad) + ')'))
    if events and not args.ignore_console:
        print('console   FAIL (%d problem%s)' % (len(events), '' if len(events) == 1 else 's'))
        failed = True
    else:
        print('console   PASS' if not events else 'console   PASS (ignored)')
    print('OVERALL:', 'FAIL' if failed else 'PASS')
    return 1 if failed else 0


if __name__ == '__main__':
    sys.exit(main())
