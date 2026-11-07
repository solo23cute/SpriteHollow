#!/usr/bin/env python
"""Write a manifest of the version-stamped APK archive.

The APKs themselves are git-ignored, so this manifest is what the repository
records about them: size, checksum, version code and what can actually be
proven about where each build came from.

    python android/apk-manifest.py

Provenance is reported as evidence rather than assumption: an archive is only
called committed when a commit holds a byte-identical APK for that version. A
commit carrying the same version built differently is reported as another
binary, because the version is confirmed there but the bytes are not. Archives
older than the repository carry no commit, and say so.
"""

import hashlib
import os
import re
import shutil
import subprocess
import tempfile
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PATTERN = re.compile(r'^SpriteHollow-v([0-9.]+)-release\.apk$')
SDK = os.environ.get('ANDROID_SDK_ROOT') or os.environ.get('ANDROID_HOME') or ''
AAPT = None

COMMITTED = 'APK in commit'
COMMITTED_OTHER = 'APK in commit, another binary'
BUMP_MATCHES = 'bump commit, versionCode matches'
BUMP_DIFFERS = 'bump commit, versionCode differs'
NO_RECORD = 'no commit on record'
ORIGINS = (COMMITTED, COMMITTED_OTHER, BUMP_MATCHES, BUMP_DIFFERS, NO_RECORD)

# The repository starts with APP_VERSION already at 4.7.2, so every archive
# below that was built before the project was imported here and no amount of
# history can prove it further.
FIRST_RECORDED = '4.7.2'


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


def built_stamp(path):
    """The newest timestamp inside the APK's own zip entries."""
    try:
        with zipfile.ZipFile(path) as archive:
            stamps = [entry.date_time[:5] for entry in archive.infolist()]
    except (OSError, zipfile.BadZipFile):
        return None
    if not stamps:
        return None
    return '%04d-%02d-%02d %02d:%02d' % max(stamps)


def sdk_roots():
    roots = [SDK] if SDK else []
    # A release run without the SDK exported still regenerates this manifest, so
    # the platform's default install location counts as a root too.
    roots += [os.path.expanduser('~/AppData/Local/Android/Sdk'),
              os.path.expanduser('~/Android/Sdk')]
    return [root for root in roots if root and os.path.isdir(root)]


def find_aapt():
    """Newest installed aapt2, so a hidden SDK fails loudly instead of guessing."""
    for root in sdk_roots():
        tools = os.path.join(root, 'build-tools')
        if not os.path.isdir(tools):
            continue
        for name in sorted(os.listdir(tools), reverse=True):
            for binary in ('aapt2.exe', 'aapt2'):
                candidate = os.path.join(tools, name, binary)
                if os.path.exists(candidate):
                    return candidate
    return shutil.which('aapt2')


def badging(path):
    # Without a reader every versionCode is unknown, which would quietly report
    # every archive as unverifiable; refusing is the honest answer.
    if not AAPT:
        raise SystemExit('aapt2 not found; set ANDROID_SDK_ROOT or put aapt2 on PATH')
    text = subprocess.run([AAPT, 'dump', 'badging', path], capture_output=True).stdout.decode('utf-8', 'replace')
    name = re.search(r"versionName='([^']+)'", text)
    code = re.search(r"versionCode='([^']+)'", text)
    return (name.group(1) if name else None, code.group(1) if code else None)


def committed_apk_commits():
    """version -> [(commit, sha256 of that blob)], read from the APKs in history."""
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
            if not version:
                continue
            mapping.setdefault(version, []).append((rev, hashlib.sha256(blob.stdout).hexdigest()))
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
    global AAPT
    AAPT = find_aapt()
    if not AAPT:
        raise SystemExit('aapt2 not found; set ANDROID_SDK_ROOT or put aapt2 on PATH')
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

    # Two archive names holding identical bytes are one build, so neither label
    # can be treated as a separate release.
    digests = {}
    for version, path in entries:
        digests.setdefault(sha256(path), []).append(version)

    rows = []
    checksums = []
    totals = dict.fromkeys(ORIGINS, 0)
    shared = {digest: names for digest, names in digests.items() if len(names) > 1}
    for version, path in entries:
        code = badging(path)[1]
        size = os.path.getsize(path)
        digest = sha256(path)
        checksums.append('%s  %s' % (digest, os.path.basename(path)))
        blobs = apk_commits.get(version) or []
        exact = [(rev, blob) for rev, blob in blobs if blob == digest]
        if exact:
            origin, commit = COMMITTED, exact[0][0][:9]
        elif blobs:
            origin, commit = COMMITTED_OTHER, blobs[0][0][:9]
        elif version in bumps:
            expected = commit_version_code(bumps[version])
            commit = bumps[version][:9]
            origin = BUMP_MATCHES if expected and code and expected == code else BUMP_DIFFERS
        else:
            origin, commit = NO_RECORD, '-'
        notes = []
        if not code:
            notes.append('versionCode unreadable')
        twins = [other for other in digests[digest] if other != version]
        if twins:
            notes.append('same binary as %s' % ', '.join(twins))
        totals[origin] += 1
        if notes:
            origin = '%s (%s)' % (origin, '; '.join(notes))
        rows.append((version, code or '-', size, digest, commit, origin, built_stamp(path) or '-'))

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
        '- `%s`: a commit holds this exact binary, so the archive is that release.'
        % COMMITTED,
        '- `%s`: the commit holds an APK reporting this version, but built'
        % COMMITTED_OTHER,
        '  differently. The version is confirmed there; the bytes are not.',
        '- `%s`: no committed APK carries the version, but the commit'
        % BUMP_MATCHES,
        '  that set it agrees on the versionCode, so the binary is consistent with',
        '  that release.',
        '- `%s`: same situation but the numbers disagree, so the archive'
        % BUMP_DIFFERS,
        '  is mislabelled or from another build.',
        '- `%s`: nothing in this repository records the version. History begins'
        % NO_RECORD,
        '  at commit `c4d4691` with `APP_VERSION` already set to %s, so every'
        % FIRST_RECORDED,
        '  archive stamped below it was built before the project was imported.',
        '  4.7.3 through 4.9.7 were built while `src/util.js` still read %s,'
        % FIRST_RECORDED,
        '  and its next change jumps to 4.9.8, so no commit ever set those either.',
        '  Neither group can be resolved from git.',
        '',
        '`Built` is the newest timestamp inside the APK\'s own zip entries: written',
        'by the build rather than by git, so it orders events without proving a',
        'commit. A `same binary as ...` note means two filenames hold identical',
        'bytes, so at most one of those labels is a separate build.',
        '',
        '| Version | versionCode | Size | SHA-256 | Source commit | Provenance | Built |',
        '| --- | --- | --- | --- | --- | --- | --- |',
    ]
    for version, code, size, digest, commit, origin, built in rows:
        lines.append('| %s | %s | %s | `%s` | %s | %s | %s |'
                     % (version, code, '{:,}'.format(size).replace(',', ' '),
                        digest[:16] + '\u2026', commit, origin, built))
    lines += ['', '## Totals', '']
    for origin in ORIGINS:
        lines.append('- %s: %d' % (origin, totals[origin]))
    for names in shared.values():
        lines.append('- one binary under %d names: %s' % (len(names), ', '.join(names)))
    lines.append('')

    with open(os.path.join(ROOT, 'SpriteHollow-apk-archive.md'), 'w', encoding='utf-8', newline='\n') as out:
        out.write('\n'.join(lines))
    with open(os.path.join(ROOT, 'SpriteHollow-apk-archive.sha256'), 'w', encoding='utf-8', newline='\n') as out:
        out.write('\n'.join(checksums) + '\n')
    print('%d builds, %.1f MB | ' % (len(rows), sum(r[2] for r in rows) / (1024 * 1024))
          + ' | '.join('%s: %d' % (origin, totals[origin]) for origin in ORIGINS))


if __name__ == '__main__':
    main()
