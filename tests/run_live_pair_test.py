#!/usr/bin/env python
"""Paired deployment check regression.

The post-deploy proof has to compare both environments and then audit both
origins. These checks fake `/api/version` and the child audit, so they never
touch the network, and assert that a stale preview, a stale production, or a
failing site audit all make the paired command fail.

    python tests/run_live_pair_test.py
"""

import contextlib
import importlib.util
import io
import json
import pathlib
import sys
import tempfile
from types import SimpleNamespace
from unittest import mock

ROOT = pathlib.Path(__file__).resolve().parents[1]
TOOL = ROOT / 'tools' / 'check-live-pair.py'

META = {'ok': True, 'stamp': 'aaa111', 'boot': 'bbb222', 'manifest': 'ccc333'}


def load_tool(name='check_live_pair'):
    spec = importlib.util.spec_from_file_location(name, TOOL)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def load_verify():
    path = ROOT / 'tools' / 'verify-deploy.py'
    spec = importlib.util.spec_from_file_location('verify_deploy', path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def main():
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    except AttributeError:  # pragma: no cover - very old interpreters
        pass

    checks = []

    def add(name, ok, detail=''):
        checks.append((name, bool(ok), str(detail)))

    pair = load_tool()
    tmp = tempfile.TemporaryDirectory()
    build = pathlib.Path(tmp.name)
    (build / 'build.json').write_text(json.dumps({
        'ok': True, 'version': '1.2.3', **META,
    }), encoding='utf-8')

    def run(metadata, audits=(0, 0), extra=()):
        """Run the paired check with fake live metadata and fake audits."""
        calls = []
        order = list(audits)

        def fake_fetch(origin, timeout):
            return 200, dict(metadata[origin])

        def fake_audit(origin, build_path, timeout):
            calls.append((origin, build_path, timeout))
            return order.pop(0) if order else 0

        stdout = io.StringIO()
        with mock.patch.object(pair, 'fetch', side_effect=fake_fetch), \
                mock.patch.object(pair, 'run_site_audit', side_effect=fake_audit), \
                contextlib.redirect_stdout(stdout):
            code = pair.main(['--build', str(build), *extra,
                              'https://preview.test', 'https://production.test'])
        return code, stdout.getvalue(), calls

    both = {
        'https://preview.test': META,
        'https://production.test': META,
    }
    code, output, calls = run(both)
    add('the paired check compares preview and production stamps',
        code == 0 and output.count('PASS preview and production agree on the stamp') == 1,
        f'exit {code}')
    add('the paired check runs the live-site audit for both origins',
        [call[0] for call in calls] == ['https://preview.test', 'https://production.test'],
        ', '.join(call[0] for call in calls) or 'no audits')
    add('the live-site audit receives the staged build',
        bool(calls) and all(call[1] == build.resolve() for call in calls)
        and all(call[2] == 30.0 for call in calls),
        f'{calls[0][1] if calls else "no audit"}')

    stale = {
        'https://preview.test': dict(META, stamp='old999'),
        'https://production.test': META,
    }
    code, output, _ = run(stale)
    add('a stale preview fails the paired check',
        code > 0 and 'FAIL preview and production agree on the stamp' in output,
        f'exit {code}')

    stale_production = {
        'https://preview.test': META,
        'https://production.test': dict(META, manifest='old999'),
    }
    code, output, _ = run(stale_production)
    add('a stale production fails the paired check',
        code > 0 and 'FAIL preview and production agree on the file manifest' in output,
        f'exit {code}')

    code, output, _ = run(both, audits=(0, 3))
    add('a failing live-site audit fails the paired check',
        code == 3 and 'OVERALL: FAIL' in output,
        f'exit {code}')

    _, output, calls = run(both, extra=('--no-site-audit',))
    add('the metadata-only mode skips both site audits',
        not calls and 'site audits skipped' in output,
        f'{len(calls)} audits')

    audit_calls = []

    def fake_runner(argv, **kwargs):
        audit_calls.append((argv, kwargs))
        return SimpleNamespace(stdout='FAIL stale page\nPASS other page\n',
                               stderr='', returncode=1)

    with contextlib.redirect_stdout(io.StringIO()):
        audit_failed = pair.run_site_audit('https://preview.test', build.resolve(),
                                           12.0, runner=fake_runner)
    audit_argv = audit_calls[0][0] if audit_calls else []
    add('the site audit invokes check-live-site.py for its origin',
        audit_failed == 1 and audit_argv[:3] == [sys.executable, str(TOOL.parent / 'check-live-site.py'),
                                                  'https://preview.test']
        and '--build' in audit_argv and '--timeout' in audit_argv,
        ' '.join(str(part) for part in audit_argv) or 'not called')

    verify = load_verify()
    with mock.patch.object(verify, 'run', return_value=0) as paired, \
            contextlib.redirect_stdout(io.StringIO()):
        code = verify.main(['https://preview.test/', 'https://production.test/'])
    argv = paired.call_args.args[0] if paired.called else []
    add('verify-deploy sends two origins to the paired check',
        code == 0 and argv[:3] == [verify.PAIR, 'https://preview.test',
                                   'https://production.test']
        and '--build' in argv,
        ' '.join(str(part) for part in argv) or 'not called')

    tmp.cleanup()

    failed = 0
    for name, ok, detail in checks:
        failed += 0 if ok else 1
        print('%s %s%s' % ('PASS' if ok else 'FAIL', name,
                           ('  - ' + detail) if detail else ''))
    print('OVERALL: %s' % ('PASS' if not failed else 'FAIL'))
    return 0 if not failed else 1


if __name__ == '__main__':
    sys.exit(main())
