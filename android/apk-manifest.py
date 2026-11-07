#!/usr/bin/env python
"""Write a manifest of the version-stamped APK archive.

The APKs themselves are git-ignored, so this manifest is what the repository
records about them: size, checksum, version code and the commit each build came
from. It writes SpriteHollow-apk-archive.md plus a sha256sum-compatible
SpriteHollow-apk-archive.sha256.

    python android/apk-manifest.py

Provenance is reported as evidence rather than assumption: an archive is only
called committed when a commit contains an APK whose own badging matches that
version. When only the version bump exists, the manifest says so and reports
whether the archive's versionCode agrees with the manifest at that commit.
"""

import hashlib
import os
import re
import subprocess
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PATTERN = re.compile(r'^SpriteHollow-v([0-9.]+)-release\.apk$')
SDK = os.environ.get('ANDROID_SDK_ROOT') or os.environ.get('ANDROID_HOME') or ''
AAPT = os.path.join(SDK, 'build-tools', '34.0.0', 'aapt2.exe')

COMMITTED = 'APK in commit'
BUMP_MATCHES = 'bump commit, versionCode matches'
BUMP_DIFFERS = 'bump commit, versionCode differs'
NO_RECORD = 'no commit on record'
ORIGINS = (COMMITTED, BUMP_MATCHES, BUMP_DIFFERS, NO_RECORD)


def git(*args):
    return subprocess.run(['git'] + list(args), cwd=ROOT, capture_output=True)


def version_key(text):
    return tuple(int(part) for part in text.split('.'))


def sha256(path):
    digest = hashlib.sha256()
    with open(path, 'rb') as handle:
        for chunk in iter(lambda: handle.read(1 << 20), b''):
            digest.update(chunk)
    return digest.hexdigest()


def badging(path):
    if not os.path.exists(AAPT):
        return None, None
    text = subprocess.run([AAPT, 'dump', 'badging', path], capture_output=True).stdout.decode('utf-8', 'replace')
    name = re.search(r"versionName='([^']+)'", text)
    code = re.search(r"versionCode='([^']+)'", text)
    return (name.group(1) if name else None, code.group(1) if code else None)


def committed_apk_commits():
    """version -> commit, read from the APK binaries in history, not the source."""
    mapping = {}
    revs = git('log', '--format=%H', '--', 'SpriteHollow-release.apk').stdout.decode().split()
    handle = tempfile.NamedTemporaryFile(suffix='.apk', delete=False)
    handle.close()
    try:
        for rev in revs:
            blob = git('show', '%s:SpriteHollow-release.apk' % rev)
            if blob.returncode or not blob.stdout:
                continue
            with open(handle.name, 'wb') as out:
                out.write(blob.stdout)
            version, _ = badging(handle.name)
            if version and version not in mapping:
                mapping[version] = rev
    finally:
        os.unlink(handle.name)
    return mapping


def bump_commits():
    """version -> commit that first set that APP_VERSION."""
    mapping = {}
    revs = git('log', '--format=%H', '-G', 'APP_VERSION', '--', 'src/util.js').stdout.decode().split()
    for rev in revs:
        source = git('show', '%s:src/util.js' % rev)
        if source.returncode:
            continue
        match = re.search(r"APP_VERSION\s*=\s*['\"]([0-9.]+)['\"]", source.stdout.decode('utf-8', 'replace'))
        if match and match.group(1) not in mapping:
            mapping[match.group(1)] = rev
    return mapping


def commit_version_code(rev):
    manifest = git('show', '%s:android/AndroidManifest.xml' % rev)
    if manifest.returncode:
        return None
    match = re.search(r'android:versionCode="(\d+)"', manifest.stdout.decode('utf-8', 'replace'))
    return match.group(1) if match else None


def main():
    entries = []
    for name in os.listdir(ROOT):
        match = PATTERN.match(name)
        if match:
            entries.append((match.group(1), os.path.join(ROOT, name)))
    if not entries:
        raise SystemExit('No SpriteHollow-v*-release.apk files found in %s' % ROOT)
    entries.sort(key=lambda item: version_key(item[0]))

    apk_commits = committed_apk_commits()
    bumps = bump_commits()
    rows = []
    checksums = []
    totals = dict.fromkeys(ORIGINS, 0)
    for version, path in entries:
        code = badging(path)[1]
        size = os.path.getsize(path)
        digest = sha256(path)
        checksums.append('%s  %s' % (digest, os.path.basename(path)))
        if version in apk_commits:
            origin, commit = COMMITTED, apk_commits[version][:9]
        elif version in bumps:
            expected = commit_version_code(bumps[version])
            commit = bumps[version][:9]
            origin = BUMP_MATCHES if expected and code and expected == code else BUMP_DIFFERS
        else:
            origin, commit = NO_RECORD, '-'
        if not code:
            origin = '%s (unreadable)' % origin
        key = origin if origin in totals else origin.replace(' (unreadable)', '')
        totals[key] += 1
        rows.append((version, code or '-', size, digest, commit, origin))

    lines = [
        '# Sprite Hollow APK archive',
        '',
        'Generated by `python android/apk-manifest.py`; do not edit by hand. The',
        'version-stamped APKs are git-ignored, so this file records what they are',
        'and what can actually be proven about each one.',
        '',
        '%d builds, %.1f MB in total. Checksums are verifiable with'
        % (len(rows), sum(r[2] for r in rows) / (1024 * 1024)),
        '`sha256sum -c SpriteHollow-apk-archive.sha256`.',
        '',
        '- `%s`: a commit contains an APK whose own badging reports this version.'
        % COMMITTED,
        '- `%s`: the version bump exists but no committed APK carries it, and this'
        % BUMP_MATCHES,
        '  archive\u2019s versionCode agrees with the manifest at that commit, so the',
        '  binary is consistent with that release.',
        '- `%s`: same situation but the numbers disagree, so the archive is'
        % BUMP_DIFFERS,
        '  mislabelled or from another build.',
        '- `%s`: predates this repository\u2019s history; provenance unknown.'
        % NO_RECORD,
        '',
        '| Version | versionCode | Size | SHA-256 | Source commit | Provenance |',
        '| --- | --- | --- | --- | --- | --- |',
    ]
    for version, code, size, digest, commit, origin in rows:
        lines.append('| %s | %s | %s | `%s` | %s | %s |'
                     % (version, code, '{:,}'.format(size).replace(',', ' '),
                        digest[:16] + '\u2026', commit, origin))
    lines += ['', '## Totals', '']
    for origin in ORIGINS:
        lines.append('- %s: %d' % (origin, totals[origin]))
    lines.append('')

    with open(os.path.join(ROOT, 'SpriteHollow-apk-archive.md'), 'w', encoding='utf-8', newline='\n') as out:
        out.write('\n'.join(lines))
    with open(os.path.join(ROOT, 'SpriteHollow-apk-archive.sha256'), 'w', encoding='utf-8', newline='\n') as out:
        out.write('\n'.join(checksums) + '\n')
    print('%d builds, %.1f MB | ' % (len(rows), sum(r[2] for r in rows) / (1024 * 1024))
          + ' | '.join('%s: %d' % (origin, totals[origin]) for origin in ORIGINS))


if __name__ == '__main__':
    main()
