"""Render the remaining 512px slots with several workers at once.

The single-worker driver takes hours because each slot is one Python process on
one core. This shards the missing slots into disjoint chunks, runs one
`render_hi_all.py` per chunk, and finishes by rebuilding the slot manifest from
the files on disk, so a registration lost to a concurrent rewrite is restored.

    python tools/render_hi_parallel.py --workers 4
"""

import argparse
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'tools'))
from render_hi_all import HI, slots  # noqa: E402
import finish_hi_pack  # noqa: E402

SIZES = (512, 128, 64, 32)


def missing():
    return [slot for slot, _ in slots()
            if not all((HI / f'{slot}@{size}.png').exists() for size in SIZES)]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--workers', type=int, default=4)
    args = parser.parse_args()

    pending = missing()
    print(f'{len(pending)} slots to render with {args.workers} workers', flush=True)
    if pending:
        chunks = [pending[i::args.workers] for i in range(args.workers)]
        started = time.time()
        procs = []
        for n, chunk in enumerate(chunks):
            if not chunk:
                continue
            log = ROOT / f'hi_worker_{n}.log'
            print(f'worker {n}: {len(chunk)} slots -> {log.name}', flush=True)
            procs.append(subprocess.Popen(
                [sys.executable, str(ROOT / 'tools' / 'render_hi_all.py'), '--slots', ','.join(chunk)],
                stdout=open(log, 'w', encoding='utf-8'), stderr=subprocess.STDOUT,
            ))
        failed = [p.wait() for p in procs]
        print(f'workers finished in {(time.time() - started) / 60:.1f}m, codes {failed}', flush=True)

    code = finish_hi_pack.main(wait=False)
    print(f'finish: {"ok" if code == 0 else "incomplete"}', flush=True)
    return code


if __name__ == '__main__':
    sys.exit(main())
