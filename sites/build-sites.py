#!/usr/bin/env python
"""Assemble the hosting build for Freebuff Sites.

`tools/build-web.py` copies every tracked runtime file, which suits GitHub Pages
(no upload cap). Sites rejects a payload over its limit, and most of the weight
is development art a browser never opens:

  assets/lumi/kits/**        163 MiB  per-form frame sheets
  assets/lumi/<form>/**      ~48 MiB  source sheets and thumbnails
  assets/lumi/art/**        ~25 MiB  written art briefs and master sheets

The hosted tree keeps the boot bundle, the runtime data and the assets the game
actually fetches. Of the painted puffle art it keeps the elemental atlas, whose
rows every Lumi-skinned puffle draws from, and drops the contact sheet the art
tool writes. The kit sheets stay out: they are 163 MiB, and the build tells the
game so through `window.LUMI_KIT_PACK = false`, which lands those skins on the
painted family sheet instead of requesting frames that are not there. The tree
lands around 9.5 MiB, under the 10 MiB upload limit. Everything is copied rather
than linked: the deployer refuses anything that is not a plain regular file.

    python tools/build-web.py      # refresh sites/site-dist from git
    python sites/build-sites.py    # stage sites/site-publish
    # then deploy sites/deploy.json with the Sites deploy tool
"""

import json
import os
import shutil
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'sites', 'site-dist')
DST = os.path.join(ROOT, 'sites', 'site-publish')
ROOT_FILES = {'index.html', 'manifest.webmanifest', 'sw.js', 'icon.png'}
CSS = {'styles.css', 'styles-arcade.css', 'styles-hollow-home.css'}
SRC_KEEP_FILES = {'src/boot-detail.css', 'src/lumi-hi.js'}
# Runtime art below assets/lumi that the hosted game loads.
LUMI_RUNTIME_ART = {'assets/lumi/art/puffle-elemental-atlas.png'}
# Art-tool output a browser never opens.
LUMI_ART_SKIP = {'assets/lumi/sheet-contact.png'}
KIT_PACK_FLAG = '<script>window.LUMI_KIT_PACK=false;</script>\n'
LIMIT = 10 * 1024 * 1024


def included(rel):
    if rel in ROOT_FILES or rel in CSS or rel in SRC_KEEP_FILES:
        return True
    if rel.startswith('src/boot/'):
        return True
    if rel.startswith('src/'):
        return False
    if rel.startswith('freebuff/'):
        return True
    if rel in LUMI_ART_SKIP:
        return False
    if rel.startswith('assets/lumi/'):
        # Runtime data files live at the root of assets/lumi and the painted
        # elemental atlas below it; the sheets, kits and briefs are dev art.
        return rel in LUMI_RUNTIME_ART or '/' not in rel[len('assets/lumi/'):]
    if rel.startswith('assets/'):
        return True
    return False


def inject_host_flags():
    """Tell the runtime what art this build carries before the boot bundle runs."""
    path = os.path.join(DST, 'index.html')
    with open(path, encoding='utf-8', newline='') as fh:
        html = fh.read()
    if 'window.LUMI_KIT_PACK' in html:
        return
    marker = '<script src="src/boot/core.min.js'
    if marker not in html:
        sys.exit('index.html has no boot bundle to attach the hosted art flags to.')
    html = html.replace(marker, KIT_PACK_FLAG + marker, 1)
    with open(path, 'w', encoding='utf-8', newline='') as fh:
        fh.write(html)


def main():
    if not os.path.isdir(SRC):
        sys.exit('Run python tools/build-web.py first; %s is missing.' % SRC)
    if os.path.isdir(DST):
        shutil.rmtree(DST)

    count = 0
    total = 0
    for dp, dn, fn in os.walk(SRC):
        dn[:] = [d for d in dn if not d.startswith('.')]
        rel_dir = os.path.relpath(dp, SRC).replace(os.sep, '/')
        rel_dir = '' if rel_dir == '.' else rel_dir + '/'
        for name in fn:
            if name.startswith('.'):
                continue
            rel = rel_dir + name
            if not included(rel):
                continue
            target = os.path.join(DST, rel)
            os.makedirs(os.path.dirname(target), exist_ok=True)
            shutil.copy2(os.path.join(dp, name), target)
            count += 1
            total += os.path.getsize(os.path.join(dp, name))

    inject_host_flags()

    if total > LIMIT:
        sys.exit('Hosting build is %.2f MiB; the upload limit is 10 MiB.' % (total / 1048576))

    manifest = {
        'entrypoint': 'worker.js',
        'compatibilityDate': '2026-11-01',
        'modules': [{'name': 'worker.js', 'type': 'esm', 'path': './worker.js'}],
        'assetsDirectory': './site-publish',
    }
    with open(os.path.join(ROOT, 'sites', 'deploy.json'), 'w', encoding='utf-8') as fh:
        json.dump(manifest, fh, indent=2)
        fh.write('\n')

    print('Hosting build: %d files, %.2f MiB at %s' % (count, total / 1048576, DST))
    return 0


if __name__ == '__main__':
    sys.exit(main())
