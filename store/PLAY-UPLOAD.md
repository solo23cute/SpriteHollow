# Play upload — Sprite Hollow 4.9.77 (versionCode 205)

The upload itself is manual; everything above it is built and checked here.

## The files

| What | Path | Facts |
|---|---|---|
| App bundle | `SpriteHollow-release.aab` | 97.4 MiB (102,157,867 B), `versionName 4.9.77` / `versionCode 205`, SHA-256 `b5b8b3a2c02689009d01e57eeb702956d36d947c3fb65123817d38a63017b52b` |
| App icon | `store/play-icon-512.png` | 512×512, 32-bit RGBA, 73 KB |
| Feature graphic | `store/feature-graphic-1024x500.png` | 1024×500, 24-bit RGB, 69 KB |
| Upload key | `.artifacts/keys/spritehollow-upload.jks` | alias `hollow-upload`, cert SHA-256 `07:F6:41:13:BD:94:C4:5F:01:E6:E1:80:85:BC:FC:B0:FA:66:C2:6A:0B:72:AC:74:16:0A:80:0C:DB:82:77:AA`, password in `.artifacts/keys/spritehollow-upload.txt` |

Back up the `.jks` **and** the password file somewhere outside this repo before upload. The
first upload fixes the upload key for the app; losing it means a Play support reset. Accept
Play App Signing when it is offered, so Google holds the app signing key and the upload key
can be rotated.

## Console order (internal testing first)

1. **Create app**: name `Sprite Hollow`, default language English (US), type **Game**, **Free**.
2. **Internal testing → Create new release** → upload `SpriteHollow-release.aab`. Confirm the
   console shows `4.9.77 (205)`; it rejects a versionCode at or below anything already on the track.
3. **Release notes** (paste, under 500 characters):

   ```
   Sprite Puffles come home: this season's Steal a Sprite islanders, the Fortnite
   collection, and the marshmallow and Club Penguin families, each with its own tier,
   dish, toy and game. Room service now runs a full hotel: check a guest in, order any
   course from the kitchen, and let the floor look after them until dawn. Puffle faces
   now follow the family on every style, and the loader fixtures are playable.
   ```

4. **Review release → Start rollout to Internal testing.** Add your own address as a tester
   first; install from the opt-in link and confirm the app opens on a real device before
   promoting.
5. **Production** is the same bundle: Promote release (or recreate it on the Production track)
   and roll out, optionally at 20% staged.

## Store listing (Grow → Store presence → Main store listing)

- **App name** (≤30): `Sprite Hollow`
- **Short description** (≤80): `Raise, merge and befriend wild little sprites in a tiny sanctuary.`
- **Full description** (≤4000): the paragraph on the site, then a feature list (raise and merge,
  hundreds of families, room service hotel, mini-games, offline). Do not promise anything the
  build does not do.
- **App icon**: `store/play-icon-512.png`
- **Feature graphic**: `store/feature-graphic-1024x500.png`
- **Phone screenshots**: at least 2 (24-bit PNG or JPEG, 320–3840 px, 16:9 or 9:16, no device
  frame). `android-home-411x866.png`, `android-nest-411x866.png`, `android-roster-411x866.png`
  and `android-studio-411x866.png` are the right shape — open each one first and keep the ones
  with no debug overlay or placeholder text.
- **Category**: Game → Casual. **Tags**: simulation, collection.
- **Contact email** and **website**: the support address you monitor, then the
  canonical origin from `site.json` (`https://www.spriteshollowsgames.com/`). A
  deployment URL belongs here only while that domain's DNS still points
  elsewhere.

## App content (required before the release can go live)

- **Privacy policy**: a URL is required once you declare any data collection. The APK currently
  ships no analytics, no ads and no Firebase config, so declaring "no data collected" is
  defensible — but the web build posts client errors to `/api/beacon`, so if that is ever
  enabled in the WebView, publish a policy page and declare it instead.
- **Ads**: No. **App access**: all functionality available without login. **Content rating**:
  complete the questionnaire (no user-generated content, no purchases, no ads).
- **Target audience**: 13+ or "all ages" as you prefer; answering under-13 brings Families
  policy obligations. **News app**: No. **Data safety**: no collection, no sharing.

## Rebuilding or regenerating

```bash
bash android/gradle-build.sh --bundle
```

The bundle path uses `.artifacts/keys/spritehollow-upload.jks` (alias `hollow-upload`) and its
`.txt` password by default. Set `KEYSTORE`, `KEYPASS`, `KS_ALIAS` and
`UPLOAD_CERT_SHA256` only to use a different real upload key. It refuses a bundle that is
unsigned, signed by the wrong certificate, names the
wrong version, exceeds 200 MiB, or packages assets that are not in the staged
`android/assets/www` tree — that last check exists because a stale asset merge once produced a
223 MiB bundle of untrimmed dev art. Clear `android/app/build/intermediates/assets*` and rebuild
if it ever fires.

Store art is composed from the master, never hand-edited:

```bash
python tools/build-brand-assets.py --store --write
python tools/check-brand-assets.py --update && python tools/check-launcher-icon.py
```

The upload targets API 36. The bundle above was built from the working tree at commit `43a46ce`
plus local edits, so it has no archive entry yet; commit and run `python android/apk-manifest.py`
if you want the provenance recorded.
