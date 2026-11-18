"""Render the 512px master for every kit garment, one slot at a time.

`make_lumi_hi.py` renders a single slot; this walks all of them, resolves the
kit's garment from the wardrobe table and logs one line per slot with its
runtime, so a long unattended pass can be tracked in the log:

    python tools/render_hi_all.py                 # every slot
    python tools/render_hi_all.py --only-missing   # slots without a 512 file
    python tools/render_hi_all.py --slots round-0,dragon-3

Each slot is a separate process, so a failure on one garment does not stop the
pass and the reason is kept in the log.
"""

import argparse
import json
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
KITS = ROOT / 'assets' / 'lumi' / 'kits'
HI = ROOT / 'assets' / 'lumi' / 'hi'


def slots():
    wardrobe = json.loads((ROOT / 'assets' / 'lumi' / 'wardrobe.json').read_text(encoding='utf-8'))
    found = []
    for folder in sorted(p for p in KITS.iterdir() if p.is_dir()):
        slot = folder.name
        if '-' not in slot:
            continue
        kit, index = slot.rsplit('-', 1)
        try:
            index = int(index)
        except ValueError:
            continue
        cloth = next((e['garment'] for e in wardrobe.get(kit, []) if int(e['slot']) == index), None)
        if not cloth:
            continue
        found.append((slot, f'{kit}:{cloth}'))
    return found


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--only-missing', action='store_true')
    parser.add_argument('--slots', default='')
    args = parser.parse_args()

    wanted = {s.strip() for s in args.slots.split(',') if s.strip()}
    plan = [(slot, key) for slot, key in slots() if not wanted or slot in wanted]
    if args.only_missing:
        plan = [(slot, key) for slot, key in plan if not (HI / f'{slot}@512.png').exists()]
    if not plan:
        print('nothing to render', flush=True)
        return

    print(f'render plan: {len(plan)} slots', flush=True)
    started = time.time()
    failures = []
    for done, (slot, key) in enumerate(plan, 1):
        tick = time.time()
        result = subprocess.run(
            [sys.executable, str(ROOT / 'tools' / 'make_lumi_hi.py'), '--slot', slot, '--kit', key],
            capture_output=True, text=True,
        )
        took = time.time() - tick
        state = 'ok' if result.returncode == 0 else f'FAILED rc={result.returncode}'
        if result.returncode != 0:
            failures.append(slot)
        elapsed = time.time() - started
        eta = (elapsed / done) * (len(plan) - done)
        print(f'[{done}/{len(plan)}] {slot} {key} {state} {took:.0f}s | elapsed {elapsed / 60:.1f}m eta {eta / 60:.1f}m', flush=True)
        if result.returncode != 0:
            print((result.stderr or result.stdout)[-600:], flush=True)
    print(f'done: {len(plan) - len(failures)}/{len(plan)} ok, failures: {", ".join(failures) or "none"}', flush=True)


if __name__ == '__main__':
    main()
