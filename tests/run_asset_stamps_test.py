#!/usr/bin/env python
"""Every local `?v=` a shipped page carries must be its file's content hash.

The worker and service worker cache a `?v=` URL forever, so a stylesheet edited
without a new stamp keeps serving old bytes - a bug this project has shipped
twice, and one docs/release-runbook.md lists as a known failure mode. These
checks prove the stamp tool agrees with the page, that a stale stamp is a hard
failure, that writing repairs it idempotently, and that the boot tags it leaves
alone already match their bundles' digests.

    python tests/run_asset_stamps_test.py
    python tools/gate.py --only asset_stamps
"""

import hashlib
import importlib.util
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TOOL = ROOT / 'tools/stamp-assets.py'
PROBE = ROOT / '.artifacts/stamp-probe.html'

checks = []


def check(name, ok, detail=''):
    # The Windows console is cp1252; keep tool output to characters it can print.
    text = str(detail or '').encode('ascii', 'replace').decode('ascii')
    checks.append((name, bool(ok), text))


def run(*args):
    proc = subprocess.run([sys.executable, str(TOOL), *args], cwd=str(ROOT),
                          capture_output=True, text=True, encoding='utf-8', errors='replace')
    return proc.returncode, (proc.stdout or '') + (proc.stderr or '')


CRLF = bytes([13, 10])
LF = bytes([10])


def digest(path):
    return hashlib.sha256(path.read_bytes().replace(CRLF, LF)).hexdigest()[:10]


def main():
    PROBE.parent.mkdir(exist_ok=True)
    try:
        code, out = run('--page', 'index.html')
        check('the shipped page carries current stamps', code == 0, out.strip().splitlines()[-1] if out.strip() else '')

        page = (ROOT / 'index.html').read_text(encoding='utf-8')
        assets = re.findall(r'(?:href|src)="((?![a-zA-Z][a-zA-Z0-9+.-]*:|//)[^"?#]+\.(?:css|js))(?:\?v=([^"&]*))?"', page)
        check('the page names local assets to stamp', len(assets) >= 6, '%d assets' % len(assets))
        missing = [rel for rel, _ in assets if not (ROOT / rel).is_file()]
        check('every stamped asset exists on disk', not missing, ', '.join(missing))

        # A page copy in the repo root resolves the same assets; corrupt one stamp.
        current = re.search(r'styles-kingdom\.css\?v=([^"&]+)', page)
        # Keep any release number, corrupt only the digest: the tool cannot invent a
        # number that was thrown away, and should not.
        stale_value = (current.group(1).split('-')[0] + '-0000000000') if current and '-' in current.group(1) else 'stale00'
        stale = page.replace('styles-kingdom.css?v=' + current.group(1),
                             'styles-kingdom.css?v=' + stale_value, 1) if current else page
        check('the probe page could be written with a stale stamp', stale != page)
        PROBE.write_text(stale, encoding='utf-8', newline='\n')
        code, out = run('--check', '--page', '.artifacts/stamp-probe.html', '--base', '.')
        check('a stale stamp fails the check', code == 1 and 'stale' in out, out.strip().splitlines()[-1] if out.strip() else '')

        code, _ = run('--write', '--page', '.artifacts/stamp-probe.html', '--base', '.')
        repaired = PROBE.read_text(encoding='utf-8')
        check('writing repairs the stamp to the shipped one',
              code == 0 and repaired == page, 'exit %d' % code)

        before = PROBE.read_bytes()
        code, _ = run('--write', '--page', '.artifacts/stamp-probe.html', '--base', '.')
        check('a second write changes nothing', code == 0 and PROBE.read_bytes() == before, 'exit %d' % code)

        numbered = re.search(r'styles\.css\?v=(\d+\.\d+\.\d+)-([0-9a-f]{10})', page)
        check('a release number keeps its number and gains the digest',
              bool(numbered) and numbered.group(2) == digest(ROOT / 'styles.css'),
              numbered.group(0) if numbered else 'no numbered stamp')

        # A checkout policy must not change a stamp: the repository holds LF and
        # a Windows checkout hands the file back as CRLF.
        spec = importlib.util.spec_from_file_location('stamp_assets', TOOL)
        stamp_assets = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(stamp_assets)
        lf_probe = PROBE.parent / 'stamp-lf.css'
        crlf_probe = PROBE.parent / 'stamp-crlf.css'
        lf_probe.write_bytes(b'a{}' + LF)
        crlf_probe.write_bytes(b'a{}' + CRLF)
        try:
            same = stamp_assets.digest(lf_probe) == stamp_assets.digest(crlf_probe)
        finally:
            lf_probe.unlink(missing_ok=True)
            crlf_probe.unlink(missing_ok=True)
        check('a stamp does not depend on line endings', same,
              'LF and CRLF agree' if same else 'LF and CRLF disagree')

        core = re.search(r'src="src/boot/core\.min\.js\?v=([0-9a-f]+)"', page)
        check('the boot tag is the bundle digest it ships',
              bool(core) and core.group(1) == digest(ROOT / 'src/boot/core.min.js'),
              core.group(1) if core else 'no core tag')
    finally:
        if PROBE.exists():
            PROBE.unlink()

    width = max(len(name) for name, _, _ in checks) + 2
    failures = 0
    for name, ok, detail in checks:
        if not ok:
            failures += 1
        print('%s %s%s' % ('PASS' if ok else 'FAIL', name.ljust(width), ('  - ' + detail) if detail else ''))
    print('OVERALL: %s (%d checks)' % ('FAIL' if failures else 'PASS', len(checks)))
    return 1 if failures else 0


if __name__ == '__main__':
    sys.exit(main())
