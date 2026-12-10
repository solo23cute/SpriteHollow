## The Android app

Sprite Hollow ships as the Android APK built from this repository, and it plays
fully offline: the app packages the runtime into its own WebView assets and
never needs a network, an account or a server. The website build, the
installable PWA and the hosted deploy were removed, so `index.html` is only the
WebView shell now - there is no service worker, web manifest, hosting tree or
deploy target left in the repository.

`bash android/build.sh` stages the runtime files into `android/assets/www` and
builds the APK. `bash android/release.sh <version>` cuts a signed release; see
[docs/release-runbook.md](docs/release-runbook.md) for the release steps and
the failures they have hit.

## Art and design docs

Written art direction lives in `assets/lumi/art/`, one brief per subject, beside the sheets and atlases it describes. The [art brief index](assets/lumi/art/README.md) is the at-a-glance table; each link below carries a one-line summary of what it covers.

- **Character and species**
  - [Mascot direction](assets/lumi/art/puffle-brief.md) — fluffy leaf-cat anatomy, the turnaround, expressions and pose list.
  - [Species collection](assets/lumi/art/puffle-collection-brief.md) — the full species target sheet: every puffle form on one roster.
  - [Animal Puffle reference](assets/lumi/art/animal-puffle-reference.md) — the eight-tier Guardian roster, contact sheets, silhouette profiles and duplicate audit.
  - [Palettes](assets/lumi/art/puffle-palettes.md) — exact colour palettes by rarity, mirrored as data in `src/lumi-palettes.js`.
  - [Elemental variants](assets/lumi/art/puffle-elemental-brief.md) — the 26 elemental variants, their hexes and effect motifs, plus the shared werewolfpuff atlas and lineup.
  - [Collection map](assets/lumi/art/collection-map.md) — which brief lines the procedural generator already draws, and which still need painted art.
- **Sheets and production**
  - [Master sheet](assets/lumi/art/puffle-master-sheet.md) — the large master sheet: rarity blocks, rows and the expression strip.
  - [64 px master sheet](assets/lumi/art/puffle-master-sheet-64.md) — the 1024 px, 64 px-cell export and its cell layout.
  - [Clip timing](assets/lumi/art/clip-timing.md) — animation clip frame counts and FPS from the animation spec.
  - [Evolution prompt pack](assets/lumi/art/evolution-prompt-pack.md) — one image prompt per family for four-stage evolution lineups that match `src/data-evolution-lines.js`.
- **Cards, world and UI**
  - [Eternal Harmony card prompts](assets/lumi/art/eternal-harmony-turtle-card-prompts.md) — prompt kit and card copy for the Legendary and Secret Eternal Harmony Turtle showcase cards.
  - [Biome atlas](assets/lumi/art/world-biome-atlas.md) — the 12 named biomes: transitions, weather, day/night and homes, written against the existing `SCENES`.
  - [Home UI wireframes](assets/lumi/art/home-ui-wireframes.md) — home customisation UI: home view, decor mode, furniture card states and the re-skin decision.

## Release builds

- **`SpriteHollow-release.apk` is the only shipping artifact and the only committed APK.** `android/release.sh` builds it through Gradle and refuses to commit a release above 160 MiB. The current build is 137,166,411 bytes. `/SpriteHollow.apk` is the legacy untrimmed Gradle output (241 MB locally) and `/SpriteHollow-fallback.apk` is the local aapt2 fallback; both are non-shipping and gitignored.
- **Per-version archives stay local.** `SpriteHollow-v<version>-release.apk` files are matched by `.gitignore` (`SpriteHollow-v*-release.apk`) and are never pushed, so each release does not add roughly 850 KB of superseded binaries to history. The `v4.5.1`, `v4.7.1` and `v4.9.8` archives predate that rule and are still tracked; delete them deliberately if you want one policy everywhere.
- **Root-level QA screenshots are ignored too** (`/*.png` in `.gitignore`). Captures taken while testing sit at the repo root and stay local; shipped art lives under `assets/` and `src/`.
- **Releases are tagged** `v<versionName>` (for example `v4.9.46`) at the commit that holds the matching `SpriteHollow-release.apk`, so the source and the binary can be checked out together. Rename a mistaken tag on both ends (`git tag -d <tag>` and `git push origin :refs/tags/<tag>`) before creating the new one.
- **Releasing:** `bash android/release.sh <version> -m "one-line summary"` bumps `APP_VERSION`, the manifest `versionCode`/`versionName` and `android/build.sh`, re-stamps cache busters for changed assets, rebuilds `SpriteHollow-release.apk`, asks the built binary what version it carries and **refuses to continue** unless its `versionName`/`versionCode` match the release and the APK is at most 160 MiB (`android/verify-apk.py`, which also fails closed when aapt2 or the APK is unreadable), runs the emulator smoke gate, then commits and tags `v<version>`. Add `--push` to publish the commit and tag, `--dry-run` to preview the bump, or `--no-smoke` when no emulator is attached. The startup gate then grades cold start against the recorded baseline and refuses to grade an emulator; `STARTUP_GATE_ALLOW_EMULATOR=1` is the documented opt-in for a machine with no phone attached, and every run it allows says so in its log and `report.md`. The release build line is written into the new version's own changelog section, so older sections keep their own version, size and checksum. The gate saves its captures and per-size logs under `qa/releases/<version>/` and writes a self-contained `index.html` contact sheet there for review, images and logs inlined (git-ignored), and, when the previous release's archive exists, a side-by-side `qa/compare/<old>-vs-<new>/index.html`; the gate stops if a screen changed by more than `VISUAL_MAX` percent (default 10, set `VISUAL_MAX=0` to disable). Captures freeze the live state they can (needs, weather, season, day phase, animations) and record the rectangles of what stays volatile — home's needs strip, summary, mood and atmosphere chips, and the stage — which `shot-compare.py` paints flat on both sides, so a weather change is not counted as drift; `--no-freeze` restores the old captures. Because that freeze also pins the sky, `--home-variants` (which the release gate passes) additionally captures home under all eleven weathers at midday and the other three day phases, each compared against the same variant of the previous release; those captures mask only the randomly placed particle layer, so the stage's weather and phase styling is still compared. The default comes from measurement rather than guesswork: the 4.9.47 → 4.9.48 comparison peaked at 2.64% from the version label and live sprite state alone. Each run also writes a version-stamped copy, `SpriteHollow-v<version>-release.apk`, beside the canonical APK (git-ignored) and refreshes `SpriteHollow-apk-archive.md` plus `SpriteHollow-apk-archive.sha256`, which record each archive's size, checksum, build time and whether a commit holds that exact binary; an archive whose provenance git cannot prove says so rather than borrowing a nearby commit's.
- **Build steps:** `bash android/release.sh <version> -m "summary"` bumps `APP_VERSION` in `src/util.js`, `versionCode`/`versionName` in `android/AndroidManifest.xml`, `android/app/build.gradle.kts` and `android/build.sh`, refreshes cache busters, rebuilds the shipping `SpriteHollow-release.apk`, and adds the changelog entry. The aapt2 fallback is `bash android/build.sh`, which writes non-shipping `SpriteHollow-fallback.apk`; with a device attached it also installs the APK and runs `android/smoke-test.py` at small-phone (320×720), phone (411×866) and short-laptop (1366×768) sizes. `SKIP_SMOKE=1` builds without a device, and `SMOKE_SIZES="…"` overrides the sizes.
- **Test gate:** `python tools/gate.py` runs every `tests/run_*.py` suite in one pass, preflights the boot bundle so no suite grades stale code, prints one PASS/FAIL line per suite with the failing check names, and exits non-zero if anything failed. `--list` names the suites, `--only cp_puffle` filters by substring, `--jobs 4` runs four at a time, and `CHROME_BIN` is filled in automatically on Windows when it is unset. Measurement harnesses such as the large-save performance rig run report-only: they must finish cleanly, but their frame numbers are not a pass/fail, so the gate no longer keeps them permanently red.
- **Emulator checks need host headroom.** The `Medium_Phone_API_37.0` AVD wants roughly 2 GB free; on a 4 GB machine with little free memory `adb install` and `screencap` hang instead of failing and the launcher throws ANR dialogs. Start it detached with `emulator -avd Medium_Phone_API_37.0 -no-snapshot-load -no-boot-anim -gpu swiftshader_indirect -memory 2048`, use `MSYS_NO_PATHCONV=1` for `/sdcard` paths in Git Bash, and drive the WebView through its devtools socket (`adb forward tcp:9223 localabstract:webview_devtools_remote_<pid>`) when taps are too slow.

**Emulator smoke test** — run after each release build, phone-width AVD:
- **Home** — dock buttons and the stage fit without scrolling; the tab bar stays centred.
- **Nest** — egg cards and the incubator row start at the 16px padding and none is cut at the side.
- **Roster** — two columns, first card flush with the screen padding.
- **Foods** — rows span the full content width; the filter strip is the only sideways scroller.
- **Studio** — the sheet fills the phone width, pickers wrap, sections scroll inside the sheet.
- **Collection** — two columns with the sprite art centred in each card.
- Judge fit by numbers (`document.documentElement.scrollWidth` vs `clientWidth`, element `x`/`width`), not by a crop of a wide screenshot.

`android/smoke-test.py` automates that list against the running app: it navigates the WebView over its devtools socket, reads the same boxes, saves one screenshot per screen and exits non-zero on a clip. `python android/smoke-test.py` checks every screen at phone size; `--width 800 --height 1280 --screens home,nest,studio` checks tablet metrics, and `--shots` changes the screenshot prefix. The studio pass adds a waiting egg and scrolls the sheet to the egg decorator, so the card sits inside the visual gate instead of above it, and fails the run if the card is unframed or empty. A `wheel` pass frames the personaliser and checks its colour wheel canvas, five slots, hex readout and marker; short screens skip it, because the compact personaliser hides the wheel there. A `boot` pass replays the studio's title preview, tapping through the splash and the Hollow loading card, and fails if the studio sheet is left behind, if the splash stops waiting for a tap, or if the app does not land back on the Hollow. It also picks two loader patterns back to back, which must leave one loading card rather than two.

`android/evolution-frames.py` covers what stills cannot: a full-screen `Page.captureScreenshot` takes about as long as the 2.4s evolution runs, so every still lands after the sequence has finished. The tool starts a devtools screencast instead, dilates the page clock (`EVO_SLOW`, default 3) so the run stretches to roughly 7s while CSS keeps its normal look, plays the evolution, acknowledges every frame, and keeps the frames nearest each stage under `qa/releases/<version>/device/evolution-frames/` (git-ignored) with an `index.json`. The clock and sound setting are restored afterwards; WebView screencast manages only a few frames per second, which is why the dilation exists. It builds on the frame buffer and `Page.screencastFrame` acknowledgement added to `android/smoke-test.py`.

**Physical-device smoke test (wireless debugging)** — `android/device-test.sh` runs the same checks on real hardware. On the phone open Settings → Developer options → Wireless debugging → *Pair device with pairing code*, then `bash android/device-test.sh --pair <ip>:<pair-port> <code> <ip>:<port>`. After the first pairing, `bash android/device-test.sh <ip>:<port>` is enough; the port changes whenever wireless debugging restarts, so re-pair if `adb connect` starts refusing the address. The script exports `ANDROID_SERIAL`, connects, waits for the device, then runs the 411×866 and 1366×768 passes and stores `android/device-phone*.png` and `android/device-wide*.png`.

## 4.9.97 The Puffle Dex with spoken entries, both catalogues and an in-app dock tile

- A new **Puffle Dex** page holds both puffle catalogues: all **57 Sprite Puffle species** with their 23 forms and all **26 Puffle Book families** with their 12 named tiers, for **1,623 entries**.
- Every entry has a **Read entry** button. It speaks the ability, skills, likes, dislikes, favourite foods and toys, rarity, shiny, special or secret form, habitat and family. **Read on select**, **Stop** and **Random** are beside it.
- The entry shows the puffle art, species and form rarity, habitat, family, collection, texture, body, voice and lore. Search and the family chips filter each catalogue; a form link opens directly, such as `puffledex.html#pb_classic_secret`.
- The **Home dock** gains a **Dex** tile, so the page opens inside the app without leaving the room. The dock sheet loads the shipped page in the same WebView.

- **Release build**: `versionName 4.9.97` / `versionCode 225`; the release APK is 101,888,744 bytes with SHA-256 `5abb88a9a94bc3372dfd613d45e808e0368deea06b7d20e2a044659799994327`.

## 4.9.96 Six Out of Time families, new rainbow kin and a recorded away repair

- The three **Out of Time** families each gain three more colourways, so every family now offers four coats: **Rose Event Horizon**, **Tidal Singularity** and **Dawn Singularity** for the black holes, **Golden Mire**, **Blue Bog** and **Lilac Mire** for the swamp, and **Golden Paruparo**, **Rose Mariposa** and **Jade Anahaw** for the butterflies. Each colourway keeps its family silhouette and brings its own **power, three skills, foods, toys and five-step affection track**.
- Three **rainbow families** join Out of Time, drawn from the neon sheet: **Rainbow Nebula Puffies**, **Rainbow Lotus Puffies** and **Rainbow Glow Moth Puffies**. They bring three new builds (nebula spiral, blooming bog, glowing moth) and six new shape traits, and the Puffle Book carries all six Out of Time families with their own secret combinations.
- The Sprite Puffles catalogue now holds **57 species, 26 families and 1,311 rows**; the Puffle Book holds **26 families and 312 rows**. The family, evolution and reward tracks read the new totals.
- The **while-you-were-away repair** now books its dish in the food ledger, so the purse charge is recorded even when the same tick pays care rewards back (12 coins a level-up).

- **Release build**: `versionName 4.9.96` / `versionCode 224`; the release APK is 101,846,838 bytes with SHA-256 `bce3f05aef73d18680474b7bea05c9f9f4065780600f4e5de4275236f84bbcbd`.

## 4.9.95 Sprite Puffles book tab, variant finishes, rewards and photo fur skins

- The **Puffle Book** gains a **Sprite Puffles** tab with search, collection, family, rarity and status filters, sorting and 60-card paging, all drawn in the in-game pom-pom art.
- Every Sprite variant now has its **own pattern and finish name**, so the 23 variants no longer repeat the same few looks.
- A nine-step **reward track** pays coins as the Sprite tab fills, from 10 found up to all 1,035, and keeps its claims in their own store.
- Four **photo fur skins** (aurora, pastel, silk mist and nebula cloud) can be picked in the book, the Sprite book detail and the sprite customiser.

- **Release build**: `versionName 4.9.95` / `versionCode 223`; the release APK is 101,838,014 bytes with SHA-256 `549839bd53ec88b9e938ea4710f3615a42e632d70050f4c52e828f775195a54c`.

## 4.9.78 Care payouts and companion skills, gear rung upgrades and hatch pity

- **Release build**: `versionName 4.9.78` / `versionCode 206`; the release APK is 101,131,057 bytes with SHA-256 `cd51c0667971f5fd06a4ec3b7fef1e6b97e4a38c4e5bc582e803fb660fefdc80`.

## 4.9.77 Steal a Sprite and loader-fixture puffles, plus a hosted web build

- **Release build**: `versionName 4.9.77` / `versionCode 205`; the release APK is 102,104,026 bytes with SHA-256 `c1783614f12e7639ac621b234e792cdf47bcb4943a079ce92da4cd1081330854`.

## 4.9.76 Painted animal portraits, a round launcher puffle, the Mythical Puffle Codex and home layout gates

## 4.9.75 Add sunstroke and food/weather sickness risk, finish the frame controls and tour fixes, and publish the web build

- **Release build**: `versionName 4.9.75` / `versionCode 203`; the release APK is 101,740,351 bytes with SHA-256 `a2a79983c6080aa8b63433d96ee8190860d674ad1ab25e7bf2d2c0a7fbaa01d1`.

## 4.9.74 Use the in-game blue puffle for the app icon

## 4.9.73 Family personality and coat themes, Fahrenheit temperatures, a breed-weighted clinic scale, and frame-coloured control rims

## 4.9.72 Defer the reminder prompt, TTS binding and Voice startup until after the first committed frame

## 4.9.71 Keep coins through a save reset, add the Daily Wheel and three mini games

4.9.71 makes starting over less costly and gives Activities a daily reason to return. Coins now live outside the save, a daily wheel pays a free spin, and three new mini games join the Play shelf; Voice startup also waits for the first committed frame.

- **Coins survive a new Hollow**: the wallet is kept in its own record (`sprite-hollow.coin-bank.v1`) outside the save. Deleting the save file, choosing **Start over**, or recovering from a damaged save still wipes sprites, eggs, unlocks, streaks and the journal, but the exact coin balance comes back on the next boot, is announced with a toast, and is written into the fresh save. A new Hollow still opens with at least the 215 starter coins.
- **Daily Wheel**: Activities gains a 12-segment coin wheel with one free spin a day and up to two 60-coin bonus spins. Prizes run from 5 to 250 coins, with one dud stop; the card shows today's spins and lifetime winnings, and the free spin and paid allowance reset each day while the lifetime total stays on the save. It is deliberately separate from the Lucky Spin arcade game (three spins, XP and game rewards) and sits in its own **Daily bonus** group above the games list.
- **Three new mini games**: **Ember Balance** (hold left or right to keep a flame inside a drifting glow band), **Word Sprout** (tap shuffled letters in order to grow hidden nature words) and **Glimmer Grid** (tap ✨ glimmers before they fade and avoid 🌵 thorns). All three appear in Activities with the rest of the games and collect the daily first-play bonus and generated achievements automatically.
- **Voice and reminders**: TTS binding and Voice startup wait until after the first committed frame. The notification permission prompt waits for the first interaction on Home or Play, so it never covers the title or first screen.
- **Build fix**: `tools/boot-bundle.py` now shields template literals from rjsmin, which was collapsing nested `${...}` templates (`${a} egg` became `${a}egg`). That corrupted rendered HTML (`disabled title` became `disabledtitle`, so starter cards were never disabled) and dropped spaces from copy across the app. The bundler refuses to write a bundle if a shield placeholder ever survives.

## 4.9.70 Add the sprite-puffle app icon and release size guards

## 4.9.69 World gates: 51 puffle families, 20 new hatch forms, planet summons and two new mini games

4.9.69 is the world-tour content release. Four new Animal Puffle families and four five-stage evolution lines bring the hatchable roster to 51 families and 49 lines, while four planet gates open themed summon pools for moon, sun, terra and frost eggs. Two new mini games and a new motion pass make the expanded collection easier to explore.

- **Four new families**: Cloud Sheep, Cinder Fox, Geode Bear and Nebula Owl join the Animal Puffle encyclopedia with their own kits, hues and silhouette profiles.
- **Twenty new hatch forms**: Nova, Geode, Terra and Solar each grow through five stages, from their pup or seed form to a Sovereign or Worldheart guardian.
- **Planet & world gates**: Lunar Lowlands, Solar Foundry, Terra Verde and Frost Expanse draw from themed egg pools and show orbiting portals in their summon cinematics, bringing the gate count to 19.
- **Three more events**: Orbit Weekend, Sunspot Weekend and Geode Weekend join the rotation with Orbit Otter, Solar Moth and Crystal Fawn event-only species and matching festivals.
- **Two new mini games**: Star Lane is a three-lane reflex game with streaks and score feedback; Portal Pairs is a six-world memory board. Both appear in Activities with the rest of the 96 games and trails.
- **UI and game motion**: screens and game boards enter with staggered motion, world-gate rings orbit, summon banners float, and hits, misses, scores and matched portals get feedback cues, all disabled under reduced motion.
- **Release build**: `versionName 4.9.70` / `versionCode 198`; the release APK is 137,166,411 bytes with SHA-256 `00a9325cf1101ff446b2d10149795cb0777b4c47c167a43332f373a500d44f68`.

## 4.9.67 Guardian turtles: round puffle portraits, Guardian fusion names and a steadier guardian grid

4.9.67 finishes the turtle lineup. The guardian, mythic and fusion cards in the Sprite Puffle Turtle guide now wear the round puffle body instead of a shelled kit portrait, and the two fusion cards take Guardian names so every top form matches: **Eternal Harmony Guardian** and **Omniverse Guardian**.

- **Round-body guardians**: legendary, mythic and fusion turtle cards draw the round puffle art, while the common, rare and epic tiers keep their elemental shell portraits; each line still tints its own hue.
- **Guardian names**: the Legendary Fusion is now the Eternal Harmony Guardian and the ascended form is the Omniverse Guardian; the guide summary and fusion copy use the new names.
- **Split frames and cleaner silhouettes**: summon results and home cards use the split element frame, the pom-pom silhouette no longer clips its crest, and guardian silhouettes soften to an aura glow with family silhouettes on the stage medallions.
- **Steadier guardian grid**: the Animal Puffle guardian grid stays at two columns from 521–900 px, and the smoke gate gains a `guardiangrid` probe for the layout.
- **Art brief index**: the README art section links each brief with its one-line summary.
- **Release build**: `versionName 4.9.67` / `versionCode 195`; `util.js`, `family-atlas.js`, `sprite-data.js`, `egggift.js` and `loading.js` stamped `4.9.67`.

## 4.9.66 The Sprite Puffle art pass: painted families, 25 elemental forms, furnished homes and a cleaner phone collection

4.9.66 is a full art-and-collection release. Every sprite now uses the painted leaf-cat Sprite Puffle body and its Lumi wardrobe, with family atlases, per-species wings and abilities, and one animation map that drives idle, eating, drinking, washing, sleeping, catching, throwing, relaxing, bowing, speaking and flying. The Puffle sheets gain 15 expressions, a turnaround, rarity palettes and 512 px exports; the elemental collection grows to 25 variants, and every Animal Puffle card gets a family-tinted guardian portrait.

- **One painted body, many families**: new sprite waves and Puffle families share the leaf-cat build while keeping their own colours, silhouettes, wings and ability auras. Dark and Light turtle lines hatch alongside the Eternal Harmony Turtle collection secret, and past event badges stay on the Hollow shelf.
- **A wardrobe that sticks**: matching Sprite and Puffle outfits, saved looks that retain their harmony and pieces, seasonal bonus cards that open the right wardrobe set, and restored card styles. Wide phone summons reveal face-up with tap-to-skip, 25+ results stay responsive, and the collection guide gains rarity-frame and Turtle shortcuts.
- **Homes worth furnishing**: Home customization and decor mode, a furniture inventory with rarity frames, category filters, presets that can be renamed or overwritten, live card animations and audio cues, species facades, room presets, a Leaf Puffle home, and event transitions for every Hollow scene pair.
- **Clearer screens**: the cue and duel pass goes full-screen, duel status gains a sound toggle, Wiki cue auditions and data-health checks land, and the summon, wardrobe and collection layouts are tightened for phones.
- **Art pipeline**: the family sheet now ships with an atlas descriptor, frame-count manifest and SVG fallback; broken or optional sheets report their state instead of failing silently, and the release smoke test covers the cold-hatch path.
- **Release build**: `versionName 4.9.66` / `versionCode 194`; the APK ships the painted kit art and falls back to the 128 px sheets where the local 512 px pack is not packaged, with `util.js`, `egggift.js` and `loading.js` stamped `4.9.66`.

## 4.9.65 Puff families: one-tap Studio presets, cold-hatch frozen breeds, free Gene Lab, saved Dragon Nest types, breed temperaments, wiki and tour updates

## 4.9.64 Mini game bars stay clear of notches and side insets

## 4.9.63 Bubble Pop bubbles now spawn inside the play area and rise through it

## 4.9.62 Full screen app and mini games, with the system bars hidden edge to edge

## 4.9.61 Hollow Gene Lab, four switchable save slots, per-sprite voices with deeper chat, four new event species and festivals, nine new art genes, a full-screen evolution theatre with its own sound, and three original arcade games

## 4.9.60 Add food, rhythm and arcade mini games with a weekly battle pass, fullscreen and 19 world dishes

## 4.9.59 Keep saves local with Cloud Sync switched off

## 4.9.58 Deeper mini-games, a showcase tour, and fluid layouts

Treat Catch now has a basket you slide with a drag, the arrow buttons, or the keyboard, and chained catches pay ×2, ×3, and ×4. Pulse Match names its judgment windows (PERFECT!!, GREAT!, GOOD, MISS), stacks a combo multiplier, and answers the spacebar. Coin Dig is a 4×4 dig with radar numbers, three hearts, and a Cash Out button. Zombie Siege adds a four-second freeze and a single lane-clearing cherry bomb; Hollow Duel adds an ⚠️ telegraph, a 2.2-second parry stun, a Super gauge, and a 75-damage finisher. The tour gains four live showcase steps (mini-games, arcade duels, Fortnite chapters, screen sizes) rendered from real species art, and its translations now match steps by key so the Spanish and French tours stay aligned. Collection and roster grids use auto-fill from 680 px, desktop sheets widen at 1024 px, and a new theme wave adds twelve video-game, TV, meme, and virtual-pet species. Hollow Grand Prix and Pet Adventure join the arcade track. Cloud Sync is now wired end to end: Firestore offline persistence, an auto-sync that backs up after every change, a pending queue retried when the network, tab visibility, or sign-in returns, and newest-wins conflict handling that keeps the losing copy on the device. A second wave adds sixteen retro-arcade, emote, cartoon, anime, and legendary-pet species.

## 4.9.57 Gate loader previews on one loading card

## 4.9.56 Keep one Hollow loading screen at a time.

## 4.9.55 Walk the studio's boot replay in the smoke gate, and keep that replay to one loading screen.

## 4.9.54 Replace a sheet that opens again instead of leaving a copy behind.

## 4.9.53 Add a smoke pass that watches the personaliser colour wheel.

## 4.9.52 Dye any sprite from a colour wheel in the personaliser, and point the smoke gate at the egg decorator.

## 4.9.51 Rebuilt the egg decorator with shell thumbnails, live pattern previews and a checked swatch grid.

## 4.9.50 Release guard and a documented APK archive

## 4.9.49 Reliable build and release smoke gates.

## 4.9.48 Visual regression gate with a drift limit.

## 4.9.47 One-command release tooling and a self-seeding smoke test.

## 4.9.46 Distinct names for copied outfits
- **Copies stay distinct**: a copy trims the source name to make room for " copy", " copy 2" and so on, so a 24-character outfit still produces two clearly different rows instead of two identical ones.

## 4.9.45 Copy an outfit as a starting point
- **Duplicate a design**: each wardrobe row gains a copy button that saves "<name> copy" (numbered when that name is taken) with the same style, pattern, stitch and colours, then opens the copy for restyling, so a variation starts from a finished outfit instead of from scratch.

## 4.9.44 Correct preview hint while restyling
- **Hint follows the mode**: the live preview under the maker now says to press **Save changes** while an outfit is being restyled, instead of pointing at the Add clothes button that is not shown in that mode.

## 4.9.43 Restyle a saved outfit in place
- **Edit instead of rebuild**: every outfit in the wardrobe gains a pencil button that loads it back into the clothes maker with its name, style, pattern, stitch and colours filled in. The card switches to a "Restyling" note with **Save changes** and **Cancel**, and saving keeps the outfit's id so every sprite already wearing it updates at once.

## 4.9.42 Live outfit preview in Studio
- **See it before you add it**: the custom clothes maker now draws the outfit on the chosen sprite as you change style, pattern, stitch size or either colour, and labels it with the style, pattern and stitch so it is clear what will be saved. Nothing is stored until **Add clothes** is pressed.

## 4.9.41 Softer stitches and a stitch size for clothes
- **Softer stitches**: garment patterns now rest at roughly a third of their old strength and drift gently from there, so a stitch reads as thread instead of a printed block.
- **Stitch size**: every outfit takes a fine, medium or bold stitch, scaled about the chest so checks and stripes stay legible on a small sprite. The size is saved with the outfit, shown in the wardrobe list, and defaults to medium for outfits made before this release.

## 4.9.40 More sprite shapes and noses, animated clothes, rotation-aware loading
- **More customising**: 12 head shapes (adds Mochi, Long, Chibi, Petite, Grand and Jelly), 18 ear styles (adds Bunny, Antlers, Horns, Bat, Frill and Gills), 17 eye styles (adds Dots, Anime, Lashes, Pixel, Teary and Dizzy), 11 arm styles (adds Mittens, Claws, Tentacles and Hooves) and a brand-new **nose** picker with 8 shapes.
- **Clothes look worn**: every garment is grouped in fabric classes, so capes billow, dresses and kimonos sway, scarves flutter, hoodies and armour breathe, hats perch and boots step. Each outfit also takes one of 8 stitch patterns (stripes, dots, checks, stars, hearts, zigzag, trim) for a neater, more finished look.
- **Loading screen follows rotation**: it re-fits the viewport when the device turns and switches to a compact layout on short screens instead of overflowing.
- `versionName 4.9.40` / `versionCode 168`; `styles.css?v=4.9.54`, `styles-hollow-home.css?v=103`, `sprites.js`/`state.js`/`loading.js`/`studio.js`/`wiki.js`/`util.js?v=4.9.40`.

## 4.9.39 An animated title, custom backdrops and a full-bleed loading screen
- The title screen is now animated: the logo floats, pulses its glow inside a slowly spinning halo and its icon twinkles, the title rises in, sways and its highlighted word glows, and the loading bar's gradient flows. Everything stops for reduced-motion players.
- **Title backdrop** in Studio -> UI theme offers **Theme**, **Gradient** (two colours and an angle) and **Image** (a local picture up to 96 KB, with a darken slider), applied to both the splash and the loading screen. The 96 KB cap is calculated from the 5 MB localStorage budget and the 17 save copies the app can retain (live, four slots, three backups, cloud safety, three quarantined saves and five restore points), so the image cannot fill the save store on its own.
- The Hollow loading screen fills the whole device at any size instead of floating as a rounded card: it is sized from its overlay inline and its art and type scale with the viewport, including short landscape screens.
- `versionName 4.9.39` / `versionCode 167`; `styles.css?v=4.9.54`, `styles-hollow-home.css?v=102`, `boot.js`/`loading.js`/`studio.js`/`state.js`/`util.js?v=4.9.39`.

## 4.9.37 One custom title-and-loading screen, full-screen rewards, themed menus
- The **boot splash and the Hollow loading screen** now share one name and tagline from the theme, so the opening reads as a single screen sequence instead of two unrelated ones.
- Studio -> UI theme gains **Title screen text** and **Tagline** fields plus a single **🖥 Preview both** button that plays the splash and then the loading card with your wording.
- Game **reward summaries are full screens**: the sprite, every reward chip and the collect button fill the viewport instead of sitting in a 270px card.
- Every sheet and dialog is painted from your theme palette, so custom colours reach the menus too.
- `versionName 4.9.37` / `versionCode 165`; `styles.css?v=4.9.53`, `styles-hollow-home.css?v=98`, `boot.js`/`loading.js`/`studio.js`/`state.js`/`util.js?v=4.9.37`.

## 4.9.36 A busier Shell Shine and an Incubator Rush activity
- **Shell Shine** keeps three sparkles on the field at once instead of one, so there is always something to tap and the playfield feels busy.
- New **Incubator Rush** nest activity: 18 seconds of tapping glowing eggs, then the score is banked as hatch progress on every waiting egg through `Actions.warmEgg`, so the active warmer's multiplier applies. It is the eighth tile in the Nest hub and appears in Activities too.
- `versionName 4.9.36` / `versionCode 164`; `styles.css?v=4.9.50`, `games-nest.js`/`screens/nest.js`/`util.js?v=4.9.36`.
- Checked in the emulator at 411x866 and 914x363: three sparks live, an Incubator Rush run banked +14 hatch on all ten eggs with the 1.5x Warm Lamp, and both smoke passes report PASS with a clean console.

## 4.9.30 Music, weather sound, feeding animations and a landscape rail
- The app now plays **synthesized background music** as soon as the first tap unlocks audio, from the same no-file synth as the effects.
- **Weather beds** follow the Hollow sky: filtered-noise rain and storm, a breezed band for wind and fog, and a soft hush for snow and frost.
- Fed and watered sprites **chew and sip**: `Sfx.eat()` and the new `Sfx.sip()` drive CSS animations on the selected sprite.
- Landscape turns the tab bar into a **60px side rail**, handing its height back to the stage and clearing `#screen` past it.
- The rail stacks the seven tabs in one column with ellipsised labels, so nothing spills out of the 60px strip.
- `versionName 4.9.30` / `versionCode 158`; `styles.css?v=4.9.45`, `music.js` (new), `audio.js`/`main.js`/`hollow.js`/`util.js?v=4.9.30`.
- Checked in the emulator at 914x363, 411x866 and 1366x768: rail sits 6px in and 60px wide with the screen padded 74px, the sky sheet and a short dialog both stay inside the 363px-tall screen, and the build gate PASSes with a clean console.

## 4.9.29 Home fits a rotated phone
- Home compacts in landscape: the wide-screen summary card hides, the stage keeps a usable height and the care dock caps its height, so the rotated layout has no sideways overflow and only scrolls vertically.
- The smoke test now requires Home to fit without scrolling only in portrait, since a short landscape screen scrolls by design.
- `versionName 4.9.29` / `versionCode 157`; `styles.css?v=4.9.42`, `util.js?v=4.9.29`.

## 4.9.28 Auto rotation for the whole app
- The app now follows the device's auto-rotate setting (`fullUser`) instead of being locked to portrait: the manifest and the WebView host both allow landscape, and the activity keeps the WebView alive across the change.
- A landscape pass fills the rotated screen: safe-area insets clear a notch on either side, the top bar and tab bar compact, the stage keeps a usable height and the care dock scrolls instead of squeezing the layout.
- `versionName 4.9.28` / `versionCode 156`; `styles.css?v=4.9.41`, `util.js?v=4.9.28`.

## 4.9.27 Grouped previews and calm pattern tiles
- The **boot splash** and **loading card** previews now share one labelled row of two buttons, so the two screens are easy to compare.
- Loading-pattern tiles hold their animation still until selected, so the picker is calmer and only one pattern animates at a time; the chosen tile keeps playing.
- `versionName 4.9.27` / `versionCode 155`; `styles.css?v=4.9.40`, `studio.js`/`util.js?v=4.9.27`.

## 4.9.26 Held previews for the splash and the loading card
- **✨ Preview boot splash** now holds at 100% with a *Tap anywhere to continue* hint instead of vanishing after 1.5s, so the colours, glow and pattern can be studied.
- A new **💫 Preview loading card** button plays the in-app Hollow loading card (sprite, scene tip, progress) with the same hold-and-tap behaviour.
- `versionName 4.9.26` / `versionCode 154`; `boot.js`/`loading.js`/`studio.js`/`util.js?v=4.9.26`, `styles-hollow-home.css?v=97`.

## 4.9.25 Boot splash preview and an even pattern grid
- Studio -> UI theme gains a **✨ Preview boot splash** button that plays the real startup splash with the current colours, glow and pattern, then returns to Home.
- The loading-pattern tiles sit in a four-column grid, so the fifth tile keeps the same width as the rest instead of stretching.
- `versionName 4.9.25` / `versionCode 153`; `studio.js`/`util.js?v=4.9.25`.

## 4.9.24 Animated loading pattern previews
- Each loading pattern in Studio -> UI theme now plays a small animated preview inside its own tile, drawn in your current colours, so Starlight, Pixel rain, Orbit rings, Confetti and Pulse can be compared before one is chosen.
- `versionName 4.9.24` / `versionCode 152`; `styles.css?v=4.9.39`, `studio.js`/`util.js?v=4.9.24`.

## 4.9.23 Eleven themes, every font, glows, loaders and Surprise me
- The UI now carries **11 colour themes**, **10 font stacks**, **5 glow styles** (Soft, Neon, Aurora, Ember, off) and **5 loading patterns** (Starlight, Pixel rain, Orbit rings, Confetti, Pulse). Glow and loading pattern live under Studio -> UI theme, and the theme grid reflows for the extra swatches.
- **🎲 Surprise me** rolls a theme, font, glow, loading pattern and a fresh accent pair in one tap and applies it immediately.
- The **boot splash and the Hollow loading screen** now paint with your own backdrop, panel and accent colours plus the chosen pattern and glow, instead of the fixed default gradient.
- Short confirmation dialogs are vertically centred inside the full-screen modal, while long ones still scroll from the top.
- `versionName 4.9.23` / `versionCode 151`; `styles.css?v=4.9.38`, `styles-hollow-home.css?v=96`, `data.js`/`ui.js`/`state.js`/`boot.js`/`loading.js`/`studio.js?v=4.9.23`.

## 4.9.22 Full-screen menus and a filterable achievement panel
- **Every menu, the induction tour and every mini-game now fill the screen**: sheets, modals and `openModal` dialogs stretch edge to edge with safe-area padding and a readable 720px column inside, the tour card uses that full height, and the game overlay is fixed to the viewport.
- The Activities **achievements panel** gains a search box and a **Played only** toggle, and its header now shows the completion percentage and the **total coins still available** alongside the earned/total count.
- `versionName 4.9.22` / `versionCode 150`; `styles.css?v=4.9.37`, `styles-hollow-home.css?v=95`, `wave-rewards.js?v=3`.

## 4.9.21 Achievements for every game
- The **daily bonus and achievement shelf now covers every mini-game**, not just the three newest: each older game pays +1,200 coins for its first completed run each day and has three play-based milestones (3, 10 and 25 runs) with coin rewards, while Beat Lane, Brick Bash and Coin Cliff keep their score-based tiers.
- Activities has a new **Achievements panel** listing every game with the milestones already earned and the next one, its play count and an earned/total count, played games first.
- `versionName 4.9.21` / `versionCode 149`; `wave-rewards.js?v=2`, `play.js?v=4.9.21`, `styles.css?v=4.9.36`.

## 4.9.20 Scene unlocks, daily game bonuses and achievements
- **Toon Town, Prime Studio and Drama Lane now unlock through play**: each opens once you own two species from its genre, and the Studio picker shows the requirement and progress (`🔒 1/2`) instead of a dead locked tile; tapping an eligible tile opens the scene and travels there.
- The three newest games have their own **daily bonus** (+1,200 coins for the first completed run each day) and **three achievements apiece** with coin rewards, shown in the game result and summarised on their Activities cards.
- `versionName 4.9.20` / `versionCode 148`; `games.js`/`play.js`/`studio.js?v=4.9.19`, `data-toon-drama.js?v=2`, `wave-rewards.js?v=1`.

## 4.9.18 Toon and drama homes, three more game types
- **Twelve cartoon and television archetypes** as new species — Rubberhose, Pie-Eye, Slapstick, Cereal Mascot, Toon Villain, Sitcom Dad, Sitcom Roommate, Soap Baron, Telenovela Star, Prime Doctor, Courtroom Queen and Noir Detective — each with a palette, trait, greeting, gene power, Titan name and a 150-coin egg.
- **Three new home scenes** built around those archetypes: **Toon Town** (cartoon), **Prime Studio** (sitcom and soap) and **Drama Lane** (medical, legal and noir), each with its own habitat bonus and tint, so the new species have somewhere of their own to live.
- **Three more mini-game types** in Activities: **Beat Lane** (four-lane falling notes, hit them on the line), **Brick Bash** (drag the paddle, clear a twenty-brick wall with three lives) and **Coin Cliff** (push-your-luck digging — every tap raises the bust risk, so bank before it goes).
- `versionName 4.9.18` / `versionCode 147`; `data-toon-drama.js?v=1`, `games-wave2.js?v=1`.

## 4.9.17 Screen wave, new game types, streak and reset strip
- **Twelve new species** from cartoons, sitcoms, dramas, superhero shows, films and retro cartridges (Toonster, Gaggle Gag, Prime Time, Pixel Knight, Cape Crasher, Cel Shade, Reel Ranger, Binge Bug, Cartridge Kid, Laugh Track, Serial Sleuth, Arcade Ghost), each with its own palette, trait, greeting, gene power, Titan name and a 140-coin egg; they join the catalog, wild eggs and gift eggs automatically.
- **Two new kinds of mini-game** in Activities: **Sort Sprint** (send each fruit or treat to the right basket, with combo bonuses) and **Orbit Tap** (tap the moment an orbiting spark crosses the gate, which speeds up with every hit).
- The Hollow **summary card** now shows the daily **check-in streak** and a live **countdown to the daily reset** beneath the XP bar.
- **Physical-device smoke test**: `android/device-test.sh` runs the same checks on a real phone over wireless debugging at phone and wide metrics.
- `versionName 4.9.17` / `versionCode 146`; `styles.css?v=4.9.35`, `hollow.js?v=4.9.17`, `data-screen-wave.js?v=1`, `games-wave.js?v=1`.

## 4.9.16 Limbs, full-screen menus, living weather and games
- Every sprite now has **arms and legs**, with seven arm styles (nubs, paws, reach, wave, fins, wings, none) and six leg styles picked in the Studio next to ears and eyes; both default to a small, gentle set so old saves grow them automatically. Arms sway and legs step through CSS on the SVG groups.
- **Every menu is full screen** instead of a bottom sheet, so long lists and wide pickers use the whole device.
- **Weather keeps moving**: rain now slants as it falls, petals pulse and tumble, the weather layer breathes, and the existing snow, fog, heat, frost, breeze and storm effects keep looping.
- **Mini-games fill the screen** with larger falling treats and a larger game pet, plus motion on the board (drifting aurora, bobbing pieces, pulsing pads, floating memory cards, a pulsing play button and a popping result card). All of it respects `prefers-reduced-motion`.
- The Studio search now **finds eggs too** (tap an egg result to select it in the decorator), **remembers what you typed** between openings, has a one-tap **clear** button, and adds **type chips** so any species can be picked without typing.
- The **Hollow** becomes a two-column workspace on desktop: the scene takes the wider left column (1080px frame, 1280px on screens 1600px and up) and a compact **summary card** with mood, XP progress and the active district quest sits above the care dock in the right column. Every other screen keeps its 820px reading column, and the top bar and tab bar span the wide frame. Roaming sprites scale up to 1.8x (1.9x at 1600px and wider) on tall stages so a big window never reads empty.
- `versionName 4.9.16` / `versionCode 145`; `styles.css?v=4.9.34`, `styles-hollow-home.css?v=94`, `sprites.js?v=4.9.16`, `state.js?v=4.9.16`, `studio.js?v=4.9.16`, `hollow.js?v=4.9.16`, `util.js?v=4.9.16`.

## 4.9.15 Studio search and egg decorator
- A **search box** above the Studio sprite strip filters the collection by name, type, breed or species, so a big roster no longer means scrolling the strip.
- The Studio gains an **Egg decorator** section: pick a waiting egg, preview its shell, and choose a new pattern or shell colour right there (40 coins per repaint, same as the Nest decorator).
- `versionName 4.9.15` / `versionCode 144`; `styles.css?v=4.9.29`, `studio.js?v=4.9.15`, `util.js?v=4.9.15`.

## 4.9.14 Full-screen studio, more looks
- The wrapped pickers stop the wardrobe from hiding behind a side-scroller, while the sprite strip stays a single horizontal row so the first sections are still on screen.
- The **Studio** opens as a **full-screen workspace** rather than a sheet, and its pickers wrap into the extra width, so the whole wardrobe is reachable without side-scrolling.
- More looks for every sprite: **6 body shapes** (Mochi, Gem, Tower, Petal, Cone, Pillow), **8 colours**, **6 patterns**, **5 ear sets**, **5 eye styles**, **6 accessories** and **8 extra dye presets**.
- The Nest **egg decorator** picks up the new patterns and colours automatically, so eggs share the expanded palette.
- `android/smoke-test.py` now fails on console warnings as well as errors.
- `android/build.sh` now **repacks the APK zip** instead of appending `classes.dex` to aapt2's archive, which removes the duplicate-name warning and the ~150 `header mismatch` lines every build printed, and makes a repeated build safe.
- **Nest**, **Roster** and **Foods** follow the same wide-screen scale: eggs at a 120px minimum with 96px art and a four-up incubator row, roster cards three across with 54px art and a four-up tab strip, food rows with 48px emoji tiles and 14px names, and every non-Studio sheet widened to 560px with 22px headings.
- Home now **fits a short desktop window without scrolling**: inside the 820px column the stage is the flexible element (`flex: 1 1 220px`), so it grows to fill a tall window and gives height back at 800px tall instead of pushing the care dock under the tab bar.
- Short laptop windows (under 820px tall) compact the dock instead of scrolling: 50px care buttons, 8px dock padding, 24px icons and a 200px stage floor, so Home still fits a 768px-tall screen.
- The **Collection** and **Studio** scale up in that column too: collection cards go to a 180px minimum with 12px gaps, 120px art, 14px names and 22px corners, and the Studio sheet widens from 460px to 680px with larger section headings, pickers and swatches.

- A bright **Backdrop** pick in the personaliser no longer floods the page. `body`'s background was propagating to the canvas, so the colour painted everything outside the app frame; `html` now owns a dark canvas (`#07060f`) and the body's base layer is a 16% tint of the chosen backdrop, so the colour reads as a soft glow around the frame instead of a flat slab.
- The personaliser's **Dark** and **Light** samples now hold their contrast whatever colours are picked: both cards sit on controlled surfaces tinted by the pick (26%/22% dark, 9%/12% light), the sample copy is 82% white, and the Primary button takes white or near-black text from the accent pair's luminance and nudges each gradient stop until it clears 4.5:1.
- Custom **Panel** and **Backdrop** picks are now capped at a dark luminance when applied (0.04 relative for the panel, 0.02 for the backdrop), mixed toward the app base so the chosen hue survives but a near-white pick can no longer wash out the frame.
- The Studio's Backdrop and Panel readouts now show the **effective** colour the app draws — `#0A2837 · capped` in the accent tint when a pick was too bright — while the swatch still holds the colour you chose.
- The Studio's Dark and Light sample cards paint with those same clamped colours, so the preview can no longer promise a backdrop or panel the app would tone down.
- The Studio now warns under the samples when the chosen accent is too close to the backdrop and panel colours: the Ghost and Chip pills only tint the card at 18%/22%, so those pairs melt them into it. The check composites the pill fill and flags either pill that drops under 1.2:1 against the card (or whose label falls under 4.5:1). Tapping the strip lifts the failing accent toward white until the pills separate again — preview only, nothing reaches the app until Apply.
- The Home screen's season chip (**🍂 Autumn · Temperate**) now opens the **Hollow sky** picker instead of dropping you into the whole Studio, so the season is one tap away: Auto, Spring, Summer, Autumn or Winter, with the weather row right underneath. The chip now ends in **· change**, matching the weather chip, so it reads as tappable.
- The game is now **full-bleed at every size**, the way the loading screen is: `.app` and `.portal` are `100vw × 100dvh` with no capped 460/660/720px frame, no rounded border and no drop shadow, so the main UI uses the whole screen instead of floating as a phone-shaped panel. On very wide screens the shell stays full-bleed but its content keeps an 820px centred column — screens and the top bar share it and the tab bar pulls its insets in to match — so cards and tabs stop stretching across a desktop. Inside that column the Home screen scales up too: a stage with 30px corners that grows to fill a tall window and keeps a 220px floor on a short one, so Home fits an 800px-tall desktop without scrolling, a roomier care dock (12px padding, 60px buttons, 30px icons, 8px gaps), wider screen and quick-chip padding, 7px need bars, and roaming sprites rendered 1.5× larger through a `--sprite-scale` custom property, so they re-scale on a window resize instead of waiting for a re-render.
- `versionName 4.9.14` / `versionCode 143`; `styles.css?v=4.9.28`, `studio.js?v=4.9.8`, `screens/hollow.js?v=4.8.4`, `ui.js?v=4.8.1`, `util.js?v=4.9.13`.

## 4.9.9 Mini-game sprite animations

- Every mini-game now moves: the player's sprite, guardian-duel art and the reward sprite breathe on a slow 3.2 s scale, while each game's pieces glint — falling treats and candies, beat notes, zombies, tower blocks, nests, ships, runners, cars, grids and duelers — and tappable pads and cards also glow, staggered so a board never pulses in unison.
- Positioned pieces animate only `filter`/`box-shadow`, so `top`/`left` movement and `translate(-50%,-50%)` centring stay untouched; existing spawn animations (`popin`, `walk-token-in`) are preserved and `prefers-reduced-motion` switches the whole layer off.
- A sprite now glows and swells before its evolved form replaces it, and buttons gained a blip with a completion chime when a mini-game ends.
- `versionName 4.9.9` / `versionCode 138`; `styles.css?v=4.9.10`, `util.js?v=4.9.9`, `save-code.js?v=4.9.9`, `cloud-sync.js?v=4.9.9`.

## 4.9.8 Config-change listener

- The Save screen now actually subscribes to `cloud-config-changed` and repaints its Cloud row in place, so saving or forgetting a pasted config closes onto one refreshed Save sheet instead of a stale one.
- `versionName 4.9.8` / `versionCode 137`; `save-code.js?v=4.9.8`, `cloud-sync.js?v=4.9.8`, `util.js?v=4.9.8`.

## 4.9.7 Cloud setup refresh, applied

- 4.9.6 bumped the version but its patch aborted before editing the cloud files, so the APK still stacked a second Save sheet. 4.9.7 actually dispatches `cloud-config-changed` from `saveCloudConfig`/`removeCloudConfig`, and the open Save screen updates its Cloud status in place; the setup sheet closes onto it and only opens Save itself when no sheet is left.
- `versionName 4.9.7` / `versionCode 136`; `cloud-sync.js?v=4.9.7`, `save-code.js?v=4.9.7`, `util.js?v=4.9.7`.

## 4.9.6 Cloud setup refresh

- Saving or forgetting a device config now dispatches `cloud-config-changed`; the open Save screen updates its Cloud status in place instead of opening a second Save sheet over the old one. The setup sheet closes onto the refreshed screen (and only opens Save itself when no sheet remains).
- `versionName 4.9.6` / `versionCode 135`; `cloud-sync.js?v=4.9.6`, `save-code.js?v=4.9.6`, `util.js?v=4.9.6`.

## 4.9.5 In-app Cloud setup

- New **Cloud setup** screen (Save backup → ☁️ Cloud Sync → Cloud setup) with a textarea for the Firebase web config. It accepts the full `const firebaseConfig = { … }` block or plain JSON, validates apiKey/authDomain/projectId/appId, saves to `localStorage` (`sprite-hollow.cloud-config.v1`), and can **Save & test sign-in**, **Save only**, or **Forget** the device config.
- `cloudConfig()` now prefers the device config, then `src/firebase-config.js`; saving or forgetting resets the Firebase app so the next attempt uses the new project. The Save screen shows **not set up** with a pointer to Cloud setup.
- `versionName 4.9.5` / `versionCode 134`; `cloud-sync.js?v=4.9.5`, `save-code.js?v=4.9.5`, `util.js?v=4.9.5`.

## 4.9.4 Cloud Sync actually works

- Cloud Sync was a stub: `index.html` loaded `src/cloud-sync.js` but no Firebase SDK and no config, and the APK had no `INTERNET` permission, so sign-in could only fail. The Save screen now detects a missing config and says so, loads the Firebase 10.12.5 compat SDK on demand, initialises Auth with local persistence, restores redirect sign-ins, maps Firebase error codes to plain advice, and offers Sign out.
- Add your Firebase web config in the new **`src/firebase-config.js`** (steps and Firestore rules are in the file). Until then save codes remain the working transfer path.
- The APK now requests `INTERNET` and `ACCESS_NETWORK_STATE`; Google still blocks OAuth inside Android WebView, so the game tells you to open it in Chrome instead of failing silently.
- `versionName 4.9.4` / `versionCode 133`; `firebase-config.js?v=4.9.4`, `cloud-sync.js?v=4.9.4`, `save-code.js?v=4.9.4`, `util.js?v=4.9.4`.

## 4.9.3 Wider tablet frame

- The game frame and the portal (sheets/modals) now widen together: up to 660px on tablets 520px+ wide and 720px tall, and up to 720px on screens 900px+ wide. Both use the same width so sheets stay aligned with the app, and phones/landscape phones keep the 460px/100vw frame.
- The preview pair can now reach its 560px cap, so tablet cards use the large tier (68px art, 14px title, 11px copy) with room to spare.
- `versionName 4.9.3` / `versionCode 132`; `styles.css?v=4.9.3`, `util.js?v=4.9.3`.

## 4.9.2 Tablet tier + live auto label

- The large-card tier now starts at a 380px pair (the tablet/460px app produces a 405px pair), so tablets get the 68px art, 14px title and 11px copy; 430px phones stay on the compact two-column sizing.
- The compact button also listens to `window.resize`, so the **auto** label and `aria-pressed` update when a phone is rotated or a window resized while Studio is open, not only when the sheet opens.
- `versionName 4.9.2` / `versionCode 131`; `styles.css?v=4.9.2`, `studio.js?v=4.9.2`, `util.js?v=4.9.2`.

## 4.9.1 CSS applied + auto label

- 4.9.0 shipped the JS auto-label but its CSS patch aborted on a CRLF assertion, so the app was built with the old 148px/303px/360px thresholds. 4.9.1 applies the intended rules: `minmax(168px, 1fr)` pair capped at 560px, stacking container query at 344px, viewport fallback and compact art overrides at 410px, and the large-phone/tablet tier at container `min-width: 440px` (68px art, 14px title, 11px copy, 10px buttons).
- `versionName 4.9.1` / `versionCode 130`; `styles.css?v=4.9.1`, `studio.js?v=4.9.1`, `util.js?v=4.9.1`.

## 4.9.0 Narrow stacking, tablet scale

- The preview pair keeps two cards only when each card can be at least 168px wide; below a 344px pair (a 410px viewport with the sheet inset) it stacks to one full-width card in the horizontal layout, so sample copy is no longer squeezed on small phones. The media fallback and compact art overrides move to the same 410px breakpoint.
- Large phones and tablets get a wider pair (up to 560px) plus a `min-width: 440px` container tier that enlarges the art (68px), title (14px), sample copy (11px), buttons (10px) and chip.
- The Compact layout button now shows **Compact layout: auto** with `aria-pressed="true"` when a short screen is forcing compact mode and no manual preference is set; it listens to the height media query, and a manual press switches to on/off.
- `versionName 4.9.0` / `versionCode 129`; `styles.css?v=4.9.0`, `studio.js?v=4.9.0`, `util.js?v=4.9.0`.

## 4.8.10 Compact toggle state sync

- The Personaliser markup is built once per sheet definition, so template interpolation left the compact class and button label stale when Studio reopened. The toggle now syncs `is-compact`, `aria-pressed` and its label from `state.theme.compact` every time the section renders, and the click handler only patches state and calls that sync.
- `versionName 4.8.10` / `versionCode 128`; `studio.js?v=4.8.10`, `util.js?v=4.8.10`.

## 4.8.9 Manual compact toggle

- The personaliser gains a **Compact layout** button (on/off) that applies the compact styling on any screen, not just short ones, and stores the choice as `state.theme.compact` so it survives reopening Studio and reloading. It toggles the `is-compact` class live without re-rendering the section, and updates its own `aria-pressed`/label.
- Automatic compact on screens under 640px tall still applies on top, so the button reads on where the layout is already compact; its tooltip explains that.
- `versionName 4.8.9` / `versionCode 127`; `studio.js?v=4.8.9`, `styles.css?v=4.8.9`, `util.js?v=4.8.9`.

## 4.8.8 Compact personaliser

- On short screens (`max-height: 640px`) the personaliser card switches to a compact layout: smaller font chips, tighter colour/ preset spacing, a 40px art tile, and the sample's descriptive line and chip hidden, so the preview, presets and Apply row need far less vertical space. Below 360px wide in compact mode the art becomes a 46px square beside the text.
- Compact mode is automatic and CSS-only; the desktop/tablet layout is unchanged above 640px height.
- `versionName 4.8.8` / `versionCode 126`; `studio.js?v=4.8.8`, `styles.css?v=4.8.8`, `util.js?v=4.8.8`.

## 4.8.7 Responsive preview pair

- The pair is now fluid: `repeat(auto-fit, minmax(148px, 1fr))` keeps two cards on phone sheets and caps the pair at 480px and centres it on wide sheets. When the pair column is 303px or narrower (container query, with a 360px viewport media fallback for older WebViews) it switches to a single full-width card in a horizontal layout with a fixed 62px art tile, so nothing is squeezed at 320px or in split-screen.
- Long Hollow names and copy wrap with `overflow-wrap: anywhere`; cards carry `min-width: 0` so grid children can shrink.
- `versionName 4.8.7` / `versionCode 125`; `styles.css?v=4.8.7`, `util.js?v=4.8.7`.

## 4.8.6 Side-by-side samples

- The preview now shows **both sample surfaces at once** — a dark card using your chosen panel/backdrop and a light ivory card — in a two-column pair, each labelled, sharing the same pending font, accent, sprite and buttons. The light/dark toggle and its saved `previewMode` are gone from the UI.
- Pair layout stacks the art, title, copy and buttons vertically inside two narrow columns so both fit a phone sheet without scrolling the preview.
- `versionName 4.8.6` / `versionCode 124`; `studio.js?v=4.8.6`, `styles.css?v=4.8.6`, `util.js?v=4.8.6`.

## 4.8.5 Remembered sample mode

- The light/dark preview choice is stored as `state.theme.previewMode` through `Actions.setTheme`, so Studio reopens on the last sample surface instead of always dark. The value is read safely (anything but `light` falls back to dark) and is saved with the rest of the theme.
- `versionName 4.8.5` / `versionCode 123`; `studio.js?v=4.8.5`, `util.js?v=4.8.5`.

## 4.8.4 Light & dark preview samples

- The personaliser preview gains a **Dark sample / Light sample** segmented toggle. Dark keeps the chosen panel/backdrop with white copy; Light renders an ivory card with dark copy so pale palettes and accents can be judged before applying. The choice is preview-only and never touches the theme.
- `versionName 4.8.4` / `versionCode 122`; `studio.js?v=4.8.4`, `styles.css?v=4.8.4`, `util.js?v=4.8.4`.

## 4.8.3 Live personaliser preview

- The Personaliser now renders a **preview card** — sample sprite, heading, line of copy, primary/ghost buttons and a chip — using the pending font and colours. Colour fields and font chips update it live through `input`, but nothing touches the app until **Apply to the app**. Reset restores the theme and preview together; switching UI theme clears the pending colours.
- Preview colours are scoped to the card (`--uip-accent`, `--uip-panel`, `--uip-bg`), so it can show a palette the app is not using yet.
- `versionName 4.8.3` / `versionCode 121`, `studio.js?v=4.8.3`, `styles.css?v=4.8.3`, `util.js?v=4.8.3`.

## 4.8.2 Wiki guide opens Studio

- The **Make it yours** guide's Open Studio button now has its click handler; the previous patch missed the anchor because the source uses CRLF line endings.
- `versionName 4.8.2` / `versionCode 120`, `wiki.js?v=4.8.2`, `util.js?v=4.8.2`.

## 4.8.1 Make-it-yours guide links to Studio

- The new Wiki guide's **Open Studio** button now actually opens Studio (the click handler was missing from the 4.8.0 packaging pass).
- `versionName 4.8.1` / `versionCode 119`, `wiki.js?v=4.8.1`, `util.js?v=4.8.1`.

## 4.8.0 Customise everything

- **More body types:** four new breeds — Orb, Lanky, Chonk, Tuft — each with its own silhouette, markings and passive perk, for 14 breeds in Studio.
- **Head, ears and eyes:** per-sprite `head` (Breed, Round, Wide, Tall, Pointed, Blocky), `ears` (Breed, Pointy, Tall, Round, Floppy, Fin, Antennae) and `eyes` (Classic, Sparkle, Sleepy, Wide, Star, Heart). Head shape reshapes the body path around the face; ears draw behind the body; eye styles apply to idle and happy.
- **Five-colour custom dye:** body, light, deep, accent and belly, set separately or from 12 presets. Validation lives in `Actions.customize`, which now accepts `palette: 'custom'` and merges safe hexes into `sprite.custom`.
- **More clothes:** crown, bow tie, glasses, overalls, kimono and backpack join the wardrobe (14 styles, unlimited named outfits).
- **More free decor:** paper lantern, book stack, floor cushion, tiny aquarium, flower garland and wall clock.
- **Personaliser:** six UI font stacks and custom accent / second accent / backdrop / panel colours in `state.theme.font` + `state.theme.custom`, applied through `setThemeVars` (`--font`, `--display`, colour vars). The loading screen now draws its background, border, glow, stars and progress bar from those colours.
- **Wash bubbles:** `soapBubbles()` spawns real rising bubbles on the bath modal, home cards and one-on-one visits.
- **Docs & tour:** new Wiki guide **Make it yours**, a Codex **Studio & personaliser** tile, a line in the Biome Atlas, and a rewritten STUDIO tour step covering every option.
- `versionName 4.8.0` / `versionCode 118`; busters bumped for styles.css, util, data, sprites, state, ui, data-home-extras, studio, loading, wiki, codex, biomes, tour, senthome, homes and hollow.

## 4.7.29 Old splits get swept too

- Loading a save now keeps `houseTints` / `houseTintStrengths` entries only for house ids that still exist in `houses`, so keys left behind by splits from earlier versions are dropped on the next load and written clean.
- Together with the split-time pruning in 4.7.28 the two maps can no longer drift from the house list, in either direction.
- `versionName 4.7.29` / `versionCode 117`, `state.js?v=88`, `util.js?v=4.7.29`.

## 4.7.28 Split houses forget their looks

- `Actions.leaveHouse` now deletes that house's entries from `state.houseTints` and `state.houseTintStrengths` when the departure drops it below two members, instead of leaving dead keys behind every time a house is split. A house that survives with two or more members keeps its tint and strength.
- The pruning runs inside the existing delete branch, so a single split writes one save and the colour/strength maps stay in step with `state.houses`.
- `versionName 4.7.28` / `versionCode 116`, `state.js?v=87`, `util.js?v=4.7.28`.

## 4.7.27 Per-house tint strength

- The in-place decor panel gains a **Stage** slider (0–100, step 5) under the tint swatches. It sets how strongly that house's colour reads on its hangout stage and one-on-one visit — the wash fades from invisible at 0 to full `color` blend at 100, default 72.
- Stored per house in `state.houseTintStrengths` (validated 0–100 on load and in `Actions.setHouseTintStrength`), emitted as `--house-tint-strength` from `houseTintVars` and consumed by `.house-tint-wash { opacity: var(--house-tint-strength, .72) }`. The room strip on the card is untouched.
- The readout follows the thumb on `input`; the save commits on `change`. The slider is disabled (and dimmed) until the house has a colour, and clearing the tint keeps the chosen strength for next time.
- `versionName 4.7.27` / `versionCode 115`, `state.js?v=86`, `senthome.js?v=80`, `styles-hollow-home.css?v=93`, `util.js?v=4.7.27`.

## 4.7.26 Readable stage tints

- Hangout and one-on-one stages now read the tint with `mix-blend-mode: color` at `0.72` opacity instead of the room strip's soft-light, so the pair's colour is obvious while the scene keeps its shading. A slight inner vignette (top highlight, bottom shade) stops the stage going flat.
- The room strip keeps soft-light `0.55`; only the two stage washes got the strong treatment, so the card stays a hint and the stage is the statement.
- `versionName 4.7.26` / `versionCode 114`, `styles-hollow-home.css?v=92`, `util.js?v=4.7.26`.

## 4.7.25 Tints follow the pair

- Each house's tint now also paints the hangout stage and the one-on-one visit: both stages get `--house-tint` plus a `.house-tint-wash` overlay (same soft-light blend as the room strip), so the colour follows the pair out of their room.
- One-on-one looks the tint up from the sprite's household (`spriteHouseTint`), and un-housed sprites keep their plain scene gradient. Everyhouse cards, hangouts and visits share the one stored colour.
- `versionName 4.7.25` / `versionCode 113`, `senthome.js?v=79`, `styles-hollow-home.css?v=91`, `util.js?v=4.7.25`.

## 4.7.24 Per-house room tint

- The in-place decor panel gained a **Room tint** row: a colour wheel, eight preset swatches (the room-theme glows) and Clear. Picking a colour tints that house's room strip only — the other houses, the sent-home cards and the Hollow keep their own colours.
- Tints live in `state.houseTints` (validated to `#rrggbb` on load and in `Actions.setHouseTint`), drawn as a `mix-blend-mode: soft-light` overlay above the room wash and below the furniture, so decor stays readable on any colour.
- Dragging the wheel previews live through the `input` event without saving on every pixel; `change` commits and repaints, and Clear removes the entry.
- `versionName 4.7.24` / `versionCode 112`, `senthome.js?v=78`, `state.js?v=85`, `styles-hollow-home.css?v=90`, `util.js?v=4.7.24`.

## 4.7.23 Housemate label fits

- Once two sprites shared a house, the card's share button switched to "Change housemate" and overflowed the two-up action row on a 174 px card (the label leaked past the button edge). It now reads **Housemate** with `title`/`aria-label` "Change housemate" for the full wording, so both states fit.
- `versionName 4.7.23` / `versionCode 111`, `senthome.js?v=77`, `styles-hollow-home.css?v=89`, `util.js?v=4.7.23`.

## 4.7.22 In-place decor picker

- Tapping a piece in an unfolded house room now opens a small picker **on the card** instead of the full sheet: piece name, current wall, Left / Centre / Right, Hide, an ✕ to dismiss, and an `All decor options →` link that opens the big decorator focused on that piece.
- Changes apply immediately to the strip behind the picker (`Actions.setRoomPiece`), and the card stays unfolded. Folding the room with 🛋️, hiding the piece, or tapping ✕ closes the picker; tapping a different piece switches it in place.
- Tapping the empty part of the strip still opens the house-labelled decorator, so the sheet hasn't gone away — it's just one tap further when you only want to nudge one piece.
- `decorPieceName()` now feeds both the strip's `aria-label`s and the picker heading.
- `versionName 4.7.22` / `versionCode 110`, `senthome.js?v=76`, `styles-hollow-home.css?v=88`, `util.js?v=4.7.22`.

## 4.7.21 Decorate a house from its room

- The unfolded room strip in a shared-house card is now a control: tap any furniture piece and the room decorator opens labelled for that house (`🛋️ Heart Keeper & Brimwee’s room`), with that piece's row highlighted and scrolled into view. Tapping the empty part of the strip opens the decorator with the house label too.
- `homeDecorLayer(true)` renders the strip pieces as real `<button>`s (`data-sh-decor-piece`) with per-piece `aria-label`/`title` from the upgrade or free-decor name; the strip gains `data-sh-house-room` plus a ✎ badge so it reads as editable. Every other room (home cards, hangouts, one-on-one) still renders plain spans.
- The decorator is shared state by design, so its subtitle says so when opened from a house.
- `versionName 4.7.21` / `versionCode 109`, `senthome.js?v=75`, `styles-hollow-home.css?v=87`, `util.js?v=4.7.21`.

## 4.7.20 House decor one tap away

- Each shared-house card carries a 🛋️ button in its head that unfolds the room strip (furniture, decor and theme wash) directly under the two partners, so the compact 250 px card keeps the furniture view without paying for it when closed.
- The strip animates with `height`/`margin`/`opacity` transitions and the toggle mutates the card class instead of repainting, so the unfold actually animates; `aria-expanded`, `title` and `aria-label` follow the state, and open houses are remembered across repaints for the rest of the session.
- `versionName 4.7.20` / `versionCode 108`, `senthome.js?v=74`, `styles-hollow-home.css?v=86`, `util.js?v=4.7.20`.

## 4.7.19 Shared-house cards compacted

- A house card no longer carries the 42 px decorative room strip (the decor already shows on the sent-home cards), a separate "beds filled" line, or three stacked full-width buttons. Members, bond bar and actions now fit one screen: 42 px member avatars, bond row with its bar, then **🎮 Hang out** full width with **💞 Snuggle** + **Split** sharing the row below.
- Button labels shortened to 11 px with ellipsis guards (`flex: 1 1 0`), and the mechanic note is clamped to two 9 px lines that now also carries `n/2 beds · family house`.
- Card padding 9/10 px, gap 6 px, radius 16 px; card height drops from ~360 px to ~240 px at 390 px wide, so a house (and the roster start) is visible without scrolling.
- `versionName 4.7.19` / `versionCode 107`, `senthome.js?v=73`, `styles-hollow-home.css?v=85`, `util.js?v=4.7.19`.

## 4.7.18 Share house label fits

- "Share house" needed 81 px but only had 75 px in a two-up row at 174 px card width, so it was ellipsised. Action buttons in home cards now use 11 px text with 5 px side padding, which fits the label at every width down to a 320 px screen.
- `versionName 4.7.18` / `versionCode 106`, `styles-hollow-home.css?v=84`, `util.js?v=4.7.18`.

## 4.7.17 Card buttons fit their row

- The compact action row pushed "💞 One on one" and "Share house" into each other on a 160 px card (`flex: 1 1 44%` let the labels overflow their buttons). Buttons now shrink with `flex: 1 1 0; min-width: 0` plus `text-overflow: ellipsis`, One on one takes the full row, and Share house shares the second row with a short `↩ Hollow` button (aria-label/title still "Back to the Hollow").
- `versionName 4.7.17` / `versionCode 105`, `senthome.js?v=72`, `styles-hollow-home.css?v=83`, `util.js?v=4.7.17`.

## 4.7.16 Home cards compacted

- The three stacked full-width buttons on each sent-home card (One on one, Share house, Back to the Hollow) now share one wrapped row, so a card is roughly a third shorter and two cards fit a phone screen.
- The per-sprite "Relaxing, grazing, and earning coins" line is gone for awake sprites (the section header already says it) and only appears for a long sleeper, where it is real information. The plate gap and padding tightened to 5/8 px.
- `versionName 4.7.16` / `versionCode 104`, `senthome.js?v=71`, `styles-hollow-home.css?v=82`, `util.js?v=4.7.16`.

## 4.7.15 Homes reordered

- **Order now matches what you act on:** At home → Shared houses → In the Hollow → Room upgrades. Upgrades were the first thing on the screen and pushed the roster down; they now sit last.
- **Upgrades fold into one row:** `details.sh-fold` shows `n/7 owned · coin cap · beds per house` and only expands when tapped; the open state survives collects, repaints and decorations. The Decorate button moved up beside the summary chips instead of living in the upgrades header.
- **Empty states stopped eating the page:** the two full-width cards (a 150 px moon card and the shared-houses explainer) are now single-line `.sh-void` notes with an icon, so "Nobody home yet" costs one row instead of a screen.
- **Tighter rhythm:** section heads are 12/7 px, the intro row wraps with Decorate pushed right, and the upgrades list keeps its compact rows inside the fold.
- **Version metadata:** `versionName 4.7.15` / `versionCode 103`, `senthome.js?v=70`, `styles-hollow-home.css?v=81`, `util.js?v=4.7.15`.

## 4.7.14 Scrolling and sizing pass

- **Screens scroll predictably:** `.screen` now sets `overscroll-behavior-y: contain` and `touch-action: pan-y`, so a swipe scrolls the page instead of being stolen by a child or by pull-to-refresh. Verified every tab (Hollow, Sprites, Types, Nest, Play, Today, Homes) scrolls to its true end at both 320×420 and 320×640.
- **Mini-game panels scroll instead of clipping:** Talking Friend, bath, egg sort/deco/warming and hatchery use `justify-content: safe center` plus `overflow-y: auto`, so when the avatar and buttons are taller than the board the last row is reachable by scrolling, and when they fit they stay centred. At 320×420 the Sing/Poke row was previously cut off by the board's `overflow: hidden`.
- **Short phones:** `@media (max-height: 620px)` lets the game overlay scroll and trims the footer, so the timer and hint are never pushed off-screen.
- **Homes:** under 360 px the home cards, the sprite picker and the Homes rosters (`.homes-grid`, `.home-pick-grid`, `.sh-grid`, `.sh-house-grid`) drop to one column with a shorter art pane, so plates and buttons are readable instead of squeezed into 140 px halves.
- **Touch scrolling in panels:** the panel stages get a `.game-board >` rule with `overflow-y: auto`, so a real swipe scrolls them (the shared stage rule's `overflow: hidden` otherwise allowed only programmatic scrolling).
- **Version metadata:** `versionName 4.7.14` / `versionCode 102`, `util.js?v=4.7.14`, `styles.css?v=105`.

## 4.7.13 Layout readout on every screen

- **⤢ in the top bar:** every tab now has the layout toggle beside the coin pill, so the readout is one tap away outside games as well. The game-header ⤢ still works and both switch the same setting.
- **What the app badge reports:** `vp W×H · dpr · screen W×H · pad top/right/bottom · safe top/bottom · tab W×H` — viewport, the scrolling `#screen` box with its computed padding (including the 96 px tabbar reserve), the resolved `--safe-t`/`--safe-b` insets, and the tabbar box.
- **Placement:** the badge floats above the tabbar (`bottom: 76px + safe-b`), spans the shell width, ignores touches (`pointer-events: none`), and hides itself while a mini-game overlay is open so the two readouts never stack.
- **Stays current:** it is re-mounted after every screen change (`App.mount`), re-rendered on toggle, and refreshed every 500 ms, so it follows tab switches, rotation, and safe-area changes.
- **Version metadata:** `versionName 4.7.13` / `versionCode 101`, `util.js?v=4.7.13`, `layout-debug.js?v=3`, `main.js?v=78`, `styles.css?v=103`.

## 4.7.12 Game header can never clip its title

- **The title is now a shrinking flex item:** `.game-head` wraps the title and tag with `flex: 1 1 auto; min-width: 0; overflow: hidden`, and the `h2` uses `white-space: nowrap` with `text-overflow: ellipsis` at `clamp(13px, 4.6vw, 17px)`. Long titles shorten with an ellipsis instead of pushing the row past the overlay's clipped edge.
- **Fixed-size ends:** both icon buttons and the score block are `flex: 0 0 auto`, so the close button and score keep their full size at every width and the heading absorbs all the shrink.
- **Tag line matches:** the subtitle ellipsizes too, so a long game tag can't widen the row.
- **Version metadata:** `versionName 4.7.12` / `versionCode 100`, `util.js?v=4.7.12`, `games.js?v=84`, `styles.css?v=102`.

## 4.7.11 Layout debug overlay

- **Toggle:** a ⤢ chip in every game's top bar (or `toggleLayoutDebug()` from the console / devtools) turns on a tiny monospace readout; it is remembered in `sprite-hollow.layout-debug.v1`.
- **Reads live sizes:** `vp W×H · dpr · board W×H · stage W×H (fill%)`, refreshed every 500 ms and on every reopen, so you can see whether a mini-game stage really fills the board on the device.
- **Does not cover play:** the readout is a strip between the top bar and the board, so it never sits over touch targets, and it disappears with the overlay when the game closes.
- **Version metadata:** `versionName 4.7.11` / `versionCode 99`, `util.js?v=4.7.11`, `layout-debug.js?v=2`, `games.js?v=83`, `styles.css?v=101`.

## 4.7.10 Virtual pet mini-games resize to the board

- **Stages fill the play area:** the pet game stages used fixed pixel heights (240px, or no CSS at all), so on a phone they sat in a corner of a 630px board with empty space and unreadable targets. They now pin to `inset: 0` and scale their contents with the board.
- **Surfer got its layout:** `.surfer-track`, `.surfer-lanes`, `.surfer-lane`, `.surfer-runner`, obstacles and the left/right controls had no CSS at all — the track collapsed to 111px. It is now a full-height three-lane track with a bottom-docked runner and 1:1 button row.
- **Bigger touch targets:** groom bubbles 34px → 44px, the fetch toy gets a 56px hit area, falling snacks and memory cards scale with `vmin`, and pet/basket buttons stretch to fill their row.
- **Centred panels:** Talking Friend, bath, egg sort, deco, warming and hatchery screens now centre their sprite and buttons in the full board instead of hugging the top edge.
- **Replaces:** fixed `height: 240px` stages in `games-more-pets.js` (Flappy, snack slice) and `games-nest.js` (nest defense), plus inline pair-card sizing.
- **Nothing sits on the controls:** Hollow Surfer no longer draws the decorative pet sprite over its Left/Right row (it overlapped the Right button on a 390px screen).
- **Version metadata:** `versionName 4.7.10` / `versionCode 98`, `util.js?v=4.7.10`, `styles.css?v=100`, `games-nest.js?v=81`, `games-more-pets.js?v=81`, `games-pets-more.js?v=2`, `games-pet-classics.js?v=81`.

## 4.7.9 Dismiss the pinned egg

- **✕ on the quick-buy bar:** clears the pin without disturbing the rarity chip or the search text you had set.
- **Clears the memory too:** the dismiss writes the same empty focus to `sprite-hollow.nest-focus.v1`, so the next Nest visit starts unpinned; the strip repaints in its normal order and a short toast confirms.
- **Version metadata:** `versionName 4.7.9` / `versionCode 97`, `util.js?v=4.7.9`, `nest.js?v=89`, `styles.css?v=98`.

## 4.7.8 Remembered apex focus

- **The last jump sticks:** the pinned species and rank are saved under `sprite-hollow.nest-focus.v1`, so leaving the Nest and coming back (Sprites, Types, Play, anywhere) restores the pin, the rank filter, the focus glow, and the quick-buy bar.
- **Quiet on return:** the "tap to buy" toast only fires for a jump you just made, not for a remembered one.
- **Clearing is explicit:** tapping another rarity chip or typing in the search box clears the pin and the saved focus, so the Nest stops restoring it. Storage failures (private mode) simply leave focus unremembered.
- **Version metadata:** `versionName 4.7.8` / `versionCode 96`, `util.js?v=4.7.8`, `nest.js?v=88`.

## 4.7.7 Quick buy for the pinned apex egg

- **Quick-buy bar:** a deep-linked species now shows a bar above the type-egg strip with its name, rank, price, and a **Quick buy · N 🪙** button — no hunting for the card.
- **Same purchase path:** the bar and the card both call one `buyType(key, rank)` helper, so price checks, the toast, `Sfx.coin()`, and the hatch sheet behave identically.
- **Price-aware:** the button disables when coins are short, and repaints after every coin change. The bar hides as soon as the pin is cleared by a rarity chip or search.
- **Version metadata:** `versionName 4.7.7` / `versionCode 95`, `util.js?v=4.7.7`, `nest.js?v=87`, `styles.css?v=97`.

## 4.7.6 Jump from a type sheet to its apex egg

- **Apex chips are buttons:** the Celestial, Divine, and Eternal price chips on a type sheet now carry a `›` and deep-link into the Nest.
- **Deep link:** `openApexTypeEgg(key, rank)` stores a focus target, opens the Nest, sets the type-egg rarity filter to that rank, pins the species first in the strip, and scrolls its card into view with a `<rank>` glow for the moment you arrive.
- **Pinned card:** the type-egg strip now supports a pinned species (`typeFilter.pin`); changing the rarity chip or the search box clears the pin, so the strip behaves normally afterwards.
- **Version metadata:** `versionName 4.7.6` / `versionCode 94`, `util.js?v=4.7.6`, `nest.js?v=86`, `codex.js?v=84`, `styles.css?v=96`.

## 4.7.5 Apex availability in the Types tab

- **Apex filters:** the Types rarity row now shows all twelve ranks, including Celestial, Divine, and Eternal (the three apex chips are outlined in gold). They wrap instead of scrolling sideways.
- **What they filter:** an apex chip lists every species that actually has an apex type egg — the Nest roster, so Vault-only keepers and the Master secret are excluded (`hasApexTypeEgg`).
- **What they show:** each card re-labels to that rank and prices that rank's egg, e.g. *Ember · Celestial egg · 8,060 🪙*.
- **Type sheets** list all three apex prices for any Nest species, so a species' availability is visible without leaving the tab.
- **Version metadata:** `versionName 4.7.5` / `versionCode 93`, `util.js?v=4.7.5`, `codex.js?v=83`, `styles.css?v=95`.

## 4.7.4 Apex type egg bundles

- **Bulk buying:** while Celestial, Divine, or Eternal is the active type-egg filter, a bundle bar offers **5 random apex eggs at 12% off** and **10 at 20% off**. One tap drops every egg into Waiting eggs.
- **Pricing:** the bundle price follows the roster's average apex price (`typeEggAverageApexPrice`), rounded to 5 coins, so the discount is at least as good as picking the cheapest named eggs by hand.
- **Mechanics:** bulk eggs still carry the species' exact `rarityBoost`, so each one hatches at the purchased rank; the whole bundle is one `buyEgg` commit.
- **Version metadata:** `versionName 4.7.4` / `versionCode 92`, `util.js?v=4.7.4`, plus cache-busters for `data.js`, `state.js`, `nest.js`, and `styles.css`.

## 4.7.3 Celestial, Divine, and Eternal type eggs

- **Why they were missing:** `typeEggRarity()` only ever returns a base band up to Master, so the Celestial, Divine, and Eternal filters in the Nest's *Type eggs* section matched nothing and fell through to *No type eggs at that rank*. Only the point-of-no-return tier eggs sold those ranks.
- **Apex type eggs:** every species egg can now be bought at an apex rank. Price is the species egg plus a premium (`TYPE_EGG_APEX_PREMIUM`: 8,000 Celestial · 11,000 Divine · 15,000 Eternal), and the egg is stamped with the exact `rarityBoost` that lands the hatch on that rank — the species is guaranteed, only the rank is bought.
- **UI:** picking an apex rarity chip now lists the full type roster as glowing apex cards with the rank label and premium price; buying one opens the hatch preview as usual.
- **Rarity chips wrap:** the Nest's type-egg rarity filter is now a wrapped chip row, so all twelve ranks (including Celestial, Divine, and Eternal) are visible without side-scrolling.
- **Copy corrected:** the Type encyclopedia, World Evolution Atlas, and wiki no longer claim the apex ranks are trail-only.
- **Version metadata:** `versionName 4.7.3` / `versionCode 91`, `util.js?v=4.7.3`, plus cache-busters for `data.js`, `state.js`, `nest.js`, `codex.js`, `wiki.js`, `world-evolution.js`, and `styles.css`.

## 4.7.2 All twelve tier eggs visible in the Nest

- **Why the higher tiers looked missing:** the twelve tier eggs were rendered as full-width text rows with an empty `.tegg-art` span, placed below *Wild eggs* — about 1,500 px down the Nest — so the ladder read as a plain list and the upper ranks sat off-screen.
- **Moved to the top:** the Tier eggs block now sits directly under the Incubator Nursery card, above Waiting eggs, titled *Tier eggs — all 12 tiers*.
- **Compact egg grid:** two columns on phones (three at 430 px+), each card a tappable button with real shell artwork (inline SVG shell tinted by rank) plus rank name and price. Twelve cards now fit in six short rows, so Common through Eternal are visible at once.
- **Unchanged mechanics:** same prices (120 → 10,000 coins) and the same `Actions.buyTierEgg` path.
- **Version metadata:** `versionName 4.7.2` / `versionCode 90`, `util.js?v=4.7.2`, Nest and stylesheet cache-busters bumped.

## 4.7.1 Weekly relay colours fixed, Dusk Relay lighter

- **Root cause of the dark relay sprites:** `VAULT_WEEK_DEFS` entries are one field shorter than `VAULT_MONTH_DEFS` — they carry their window label instead of a title and clue — but `installRotatingVaultSecrets` destructured both shapes identically. The palette slot therefore received `'Thursday–Sunday'` and the trait string became the palette, so every weekly relay got `primary: 'T'`, `light: 'w'`, `deep: 'i'`, `accent: 'l'`. Invalid colours render near-black, which is why Dusk Relay and the other seven relays looked like dark blobs.
- **Fix:** the installer now normalises the two shapes (weekly defs get a title and a window-based clue), so all eight relays use their real palettes and traits.
- **Dusk Relay is lighter:** palette changed from `#b58ae8 / #f3e8ff / #4a2a6b / #ffd166` to `#c9a6f0 / #f7ecff / #5a3a7e / #ffe08a`.
- **Cache-buster:** `data-vault.js` had no `?v=` tag, so an edited palette could keep serving from cache; it is now `data-vault.js?v=1`.
- **Version metadata:** `versionName 4.7.1` / `versionCode 89`, `util.js?v=4.7.1`.

## 4.7.0 Tier eggs, warmer incubator, shell decorator, seasons, loading sky, collection fix

- **Tier eggs for the whole ladder.** A “Tier eggs” section in the Nest sells one egg per rank (Common → Eternal, 120 → 10,000 coins). Each hatches a random type raised to that exact rank with a `rarityBoost`, and all 12 tiers now appear as rarity chips above the type-egg shop. Hatch reveals and the collection detail sheet read the boosted rank, and the collection boost chip is labelled “Rarity +N” instead of claiming a trail reward.
- **Warmer incubator + working incubator UI.** Added the `warmer` tier (Ember Warmer, 7.5x warmth, +40% mutation, 600 coins) alongside Warm Lamp, Crystal Prism and Cosmic Nebula. `Actions.unlockIncubator` / `setIncubator` and the Nest incubator row select the active one, and `warmEgg` now multiplies each warm tap by the active incubator's `speedMult` (capped at 75% per tap).
- **Egg Shell Decorator.** A Nest sheet paints any waiting egg: pick the shell pattern and palette with a live preview, 40 coins per change (`Actions.decorateEgg`). `eggSVG` now honours the stored pattern, so decorated shells keep their look in the Nest, the hatch flow and the collection.
- **Seasons change like weather.** `state.world.season`, `Actions.setSeason` and a season picker in the “Hollow sky” sheet (Auto + Spring/Summer/Autumn/Winter). Manual seasons drive `seasonOf`, so day length, labels and the Auto weather pool follow the chosen season.
- **Loading screen sky.** 22 twinkling stars and 26 falling rain streaks layered behind the loading sprite.
- **Collection cards fixed.** The level chip and the badges were absolutely positioned from opposite corners, so long badge rows slid underneath the level chip and were clipped by the card; they now sit in a normal-flow header row that wraps. Cards are an auto-fill grid with a 96 px art box (88 px on narrow phones) whose SVG can no longer overflow, with wrapped name/meta text. Nearly-black palettes are lifted for display (`paletteIsDark` / `liftForDisplay` in `resolvePalette`) and flagged cards get a lighter backdrop and glow, so the Master Cheat and other very dark sprites are visible.
- **Version metadata:** `versionName 4.7.0` / `versionCode 88`, `styles.css?v=90`, `state.js?v=82`, `screens/collection.js?v=82`, `screens/nest.js?v=82`, `data-incubators.js?v=81`, `sprites.js?v=79`, `screens/hollow.js?v=76`, `screens/loading.js?v=70`, `util.js?v=4.7.0`, `world-evolution.js?v=82`, `wiki.js?v=85`.

## 4.6.6 Tier eggs for the whole ladder

- **A new “Tier eggs” section in the Nest sells one egg for every rank**: Common, Uncommon, Rare, Epic, Legendary, Mythic, Secret, Exotic, Master, Celestial, Divine, and Eternal (120 → 10,000 coins). Each egg hatches a random type from the type roster raised to that exact rank with a `rarityBoost`, so the full ladder is buyable without selling Vault keepers, the Master Cheat, or the trail-only apex rule. `rollEgg` now accepts `mutation`, `gen`, and `rarityBoost` overrides, and `Actions.buyTierEgg` handles the purchase, pool choice, and boost maths.
- **All 12 tiers now appear as rarity chips above the type-egg shop**, not just the tiers that happen to have type eggs. Filtering to a tier with no type eggs points the player at the matching tier egg above instead of a bare “no match”.
- **Version metadata:** `versionName 4.6.6` / `versionCode 87`, `data.js?v=78`, `state.js?v=81`, `screens/nest.js?v=81`, `styles.css?v=89`.

## 4.6.5 Vault header key no longer covers its heading

- **The 🗝️ icon in the Secret Vault header sat on top of “Progress doors & calendar windows”.** The emoji was a bare inline span: at `font-size: 30px` its glyph paints about 41 px wide while the flex item measured only ~16 px, so it spread over the heading and the paragraph beside it. `.secret-vault-icon` is now a fixed 38 × 38 px box (`flex: 0 0 38px`, grid-centred) at a 25 px glyph, so the key stays in its own column and the words wrap cleanly next to it. This applies to both the progress doors and the calendar-window copy, since they share the header.
- **Version metadata:** `versionName 4.6.5` / `versionCode 86`, `styles.css?v=88`.

## 4.6.4 Nest Vault button fits again

- **The Secret Vault button in the Nest no longer runs off the right edge.** `.btn` sets `white-space: nowrap`, so the label “🔐 Secret Vault · combinations, hybrids & possible children” needed 382 px inside a 358 px button and was clipped. The button now carries `nest-vault-btn`, and full-width buttons in sheets (`sheet-body .btn-block`, including “Browse all parent combinations & possible children”) wrap their label instead of overflowing.
- **Version metadata:** `versionName 4.6.4` / `versionCode 85`, `styles.css?v=87`, `screens/nest.js?v=80`.

## 4.6.3 Master Cheat repair

- **Fixed the Master Cheat being stuck at a low level and retired.** Retirement sets `retired: true` on a sprite, and `addXpRaw` returns 0 for retired sprites, so a retired sprite cannot level again. The collection only offers “Bring back” at Elder level 100+, so a Master Cheat saved at level 30 in a retired state had no exit at all. `normalizeSprite` now force-restores any `cheatmaster` sprite on load to `MAX_LEVEL`, `sensei`, `xp 0`, fully hatched, and not retired, which repairs existing saves as they open.
- **The Master Cheat can no longer be retired** — `Actions.retire` refuses it with a toast, and the Retire button is hidden on its detail sheet.
- **Copy fix:** the Vault panel said the Master arrives at level 1,000; it now prints the real cap (`MAX_LEVEL`, 10,000).
- **Version metadata:** `versionName 4.6.3` / `versionCode 84`, with `state.js`, `screens/collection.js`, and `screens/biomes.js` cache-busters bumped.

## 4.6.2 Daily Egg Gift fits on phone screens

- **Fixed the Daily Egg Gift actions** on the Today screen. Its two buttons were `flex:1` siblings with `white-space:nowrap` and the default `min-width:auto`, so their text set a minimum size the card could not shrink below and the second button ran off the right edge on narrow phones. They now live in `.egg-gift-actions`, which wraps and lets each button shrink (`flex:1 1 132px; min-width:0; white-space:normal`), so the pair sits side by side on wide screens and stacks cleanly on small ones.
- **Version metadata:** `versionName 4.6.2` / `versionCode 83`, with `styles.css` and `screens/today.js` cache-busters bumped.

## 4.6.1 More trails, sports, arcade & virtual-pet games

- **Sports (12 types)** — Field Goal, Slap Shot, Birdie Putt, Boundary Hit, Table Rally, and Bullseye Draw join the original six, all on a shared timing-meter engine that pays through the normal sport rewards, pantry food, sport gift, and bond track.
- **Arcade (11 games)** — the five Arcade & Mobile Hits games (Paper.io Territory, Galaxia Starfighter, Cookie Run Classic, Dancing Road Color, Run Sausage Run) are now loaded by `index.html` and registered as arcade challenges, so they earn arcade bonus coins. Their five sprites register with genes, titans, hybrids, prices, and habitats.
- **Virtual pets** — a dedicated Activities group with 15 games, including the new Fetch Frenzy, Fluff & Brush, and Dance Party.
- **Six new trails** — Fern Forest Trek, Tidepool Ramble, Snowdrift Trail, Ember Ridge Hike, Crystal Caverns, and Starlit Ridge. Each is a full walk game with its own spawn rate, stride, goal, rewards, food chance, and Trail Upgrade odds, unlocking at 12/16/20/24/28/32 walks.
- **Fixed scripts** — a stray apostrophe in `data-game-sprites.js` and a patched-in `targetContent` artifact in `save-code.js` had stopped both files from parsing; save codes and the 14 game-genre sprites work again.
- **Version metadata:** `android/AndroidManifest.xml` and `build.sh` now say `versionName 4.6.1` / `versionCode 82`, and cache-busters were bumped for every changed module.

## 4.4.0 Seaside sprites, tribrids, coin games & Sugar Swap

- **Merged four feature branches** onto the 4.3.0 base: more-sprites, tribrids, with-cash-games, and sugar-swap. The branches were cumulative, and the newest one was a strict superset (its `games-cash.js` already routes the Sugar Swap game), so the merge takes that copy and layers nothing on top.
- **Seaside & garden wave** — nine new sprites: **Koi, Owlet, Tortoise, Jellyfish, Honeybee, Seahorse, Bluebird, Ladybug, and Pufferfish**. Each ships with its own gene power, Titan, named hybrid, egg price, and habitats, and joins the Tide, Grove, Night, Savanna, Crystal, and Ember scenes.
- **Tribrids** — three-parent hybrids. Merging a two-element hybrid with a third sprite that completes one of **nine recipes** produces a tribrid: Thunder Omen, Tidefire Glasswing, Meadow Chorus, Abyss Lantern, Pond Sage, Wild Herd, Lantern Swarm, Stone Burrow, and Twilight Trickster. A tribrid stores all three parents and reads like any other hybrid everywhere in the game.
- **Coin Play games** — **Lucky Spin**, **Guess the Number**, and **Fruit Blast** pay only in-game coins. Nothing here involves real money.
- **Sugar Swap** — a 7×7 match-3 puzzle with cascading chains and 20 moves, sitting on the Play shelf beside the coin games.
- **Version metadata:** `android/AndroidManifest.xml` and `build.sh` now say `versionName 4.4.0` / `versionCode 79`, and cache-busters were bumped for the modules that changed (`games.js`, `state.js`, `collection.js`, `nest.js`).
- Existing saves, every 4.3.0 species and fix, and the Android asset mirror are unchanged in behaviour.

## 4.3.0 merge & bug fixes

- Merged the source: the web game is now the 4.3.0 code bundled in the release APK (it has about 40 more modules than the 3.4.1 zip). The Android project folder, build script, and README come from the zip.
- **Fixed HTML injection:** player-chosen sprite names were inserted as raw HTML in toasts. `toast()` now escapes its text, and sprite names have `<` and `>` removed when they are renamed or loaded from a save.
- **Fixed APK build:** `android/build.sh` did not copy `styles-hollow-home.css`, so a built APK would lose the home-screen styles. It is now copied.
- **Version metadata:** `android/AndroidManifest.xml` and `build.sh` now say `versionName 4.3.0` / `versionCode 78` (the code comes from the APK file name; it was 52 / 3.4.1 before).

## 3.4.1 Collection discovery: the roster browser

- Added a **Roster browser** for the four large widening collections: **92 ponies, 32 Care Bears, 100 TV Legends, and 90 Kingdom Hearts characters**.
- Four collection tabs keep the full roster compact. Filter ponies and Care Bears by family, TV Legends by show, and Kingdom Hearts by world, with live counts for every filter.
- Search works across names, groups, shows, worlds, genes, traits, and blurbs. Every card shows original art, its group label, its gene, and an **owned** marker; the active sprite is highlighted with a gold outline.
- Every roster card opens the full Wiki species file, including Titan, egg price, habitats, hybrids, and the Nest shortcut. Owned progress is shown per collection and per filter.
- The browser is available from the Wiki’s **Roster browser** launcher and the **🧭 Roster** button in Sprites. Back returns to the screen that opened it.
- This is a discovery layer only: all **2,828 species**, **2,825 named hybrids**, saves, and the 3.4.0 rosters are unchanged. Android uses `versionName=3.4.1` and `versionCode=52`.

## 3.4.0 Collection widening: ponies, Care Bears, TV & Disney worlds

- Expanded **My Little Pony from 32 to 92 ponies** with **60 additions**: 50 background favourites and 10 royal leaders. New entries include Doctor Whooves, Vinyl Scratch, Octavia, Spitfire, Silverstream, Ocellus, Yona, Diamond Tiara, Cheese Sandwich, Princess Flurry Heart, King Thorax, Queen Novo, Dragon Lord Ember, Nightmare Moon, and Daybreaker.
- Expanded **Care Bears from 17 to 32** with a **15-character Extended Care Family**: True Heart, Noble Heart, Grams, Baby Hugs, Baby Tugs, Champ, Secret, Share, Surprise, Harmony, Daydream, Take Care, Me, Messy, and Thanks-a-Lot.
- Expanded **TV Legends from 40 to 100** with **60 full-show roster additions** across Breaking Bad, Better Call Saul, Stranger Things, The Walking Dead, Dexter, House, Sherlock, The Office, Friends, The Big Bang Theory, Star Trek, The X-Files, Battlestar Galactica, Game of Thrones, Wednesday, The Addams Family, Futurama, and Pokémon.
- Expanded **Kingdom Hearts from 40 to 90** with **50 Disney-world characters** across Mickey’s castle, the princess worlds, Agrabah, Atlantica, Olympus, Wonderland, Neverland, Halloween Town, the Pride Lands, Hawaii, Andy’s room, Monstropolis, Arendelle, San Fransokyo, and the Grid.
- Every new entry has a gene, Titan, type egg, habitat, named hybrid, Wiki file, and original procedural art. The Hollow now has **2,828 species**, **2,825 named hybrids**, and **45 Wiki guides**.
- Existing saves, the 3.3.0 Legacy/WWE rosters, Vault progress, pony/Care-Bear bonuses, and care-dock games are preserved. Android uses `versionName=3.4.0` and `versionCode=51`.

## 3.3.0 Fortnite Legacy & WWE roster widening

- Expanded **Fortnite Legacy from 59 to 134 headliners**, adding 75 more Battle Pass outfits across every chapter and season grouping. New entries include Blue Squire, Midas, Meowscles, Iron Man, Spider-Man, Doctor Strange, Eren Jaeger, Miles Morales, Nisha, Korra, Wolverine, and more. The full Fortnite collection is now **177 sprites**.
- Expanded **WWE from 20 to 68 superstars** with 48 additions across seven new groups: **Golden Era, Attitude Era, Ruthless Aggression, PG Era, Women’s Legends, Tag Team Division, and NXT**. New entries include Hulk Hogan, André the Giant, Macho Man, Mankind, Kane, Batista, Rey Mysterio, Edge, Daniel Bryan, Chyna, Trish Stratus, Lita, The Road Warriors, The Usos, Johnny Gargano, and Adam Cole.
- Every new Legacy outfit has its chapter and season label, gene, Titan, type egg, habitats, and a named hybrid. Every new WWE superstar has an era group, nickname, gene, Titan, type egg, habitats, and named hybrid.
- Updated the Wiki rosters, entry counts, induction-tour text, and breeding-codex totals. The Hollow now has **2,643 species**, **2,640 named hybrids**, and **45 Wiki guides**.
- Existing 3.2.x saves, the original 59 Legacy and 20 WWE entries, pony/TV/realm/Kingdom Hearts waves, Vault progress, and care-dock controls are preserved. Android uses `versionName=3.3.0` and `versionCode=50`.

## 3.2.2 Care-dock layout fix

- Fixed the care-dock layout after adding Bed. The Bed button had inherited the bedroom’s global `.bed` component style, which made the entire second row 200px tall. The new actions now use namespaced classes: `care-rub`, `care-throw`, `care-catch`, and `care-bed`.
- The care dock is back to two compact rows: all ten buttons are 64px tall and the dock is 134px total, with no horizontal overflow at the tested phone viewport.
- Bed still opens the bedroom sheet with tuck-in, tuck-in-all, wake, and dream-journal controls.

## 3.2.1 Bed on the care dock

- Added **Bed** as the tenth care-dock action. It opens the existing bedroom sheet, where you can tuck in the active sprite, tuck in the whole Hollow, wake everyone, and read the dream journal.
- Updated the care guide and the first two induction-tour steps to include Bed alongside Feed, Play, Walk, Rub Belly, Throw Ball, Play Catch, Bath, Nap, and Talk.
- Existing saves, the four new collections, pony check-in/task bonuses, fetch game, breeding codex, and Vault progress are preserved. Android uses `versionName=3.2.1` and `versionCode=48`.

## 3.2.0 Ponies, TV, four realms, Kingdom Hearts & care play

- Added **32 My Little Pony friends**: the Mane Six, Cutie Mark Crusaders, royal alicorns, Ponyville regulars, sweethearts, and ponyvillains. Every pony has a cutie mark, pony type, gene, Titan, type egg, habitats, and named hybrid.
- Added **check-in and task bonuses** for ponies. While a pony is active, its gene adds bonus coins to every check-in and every completed daily, weekly, or monthly task. The Today screen shows the active pony bonus before you claim.
- Added **40 TV Legends** across five eras: prestige drama, sitcoms, sci-fi, fantasy, and animated television. The collection includes Breaking Bad, Stranger Things, The Walking Dead, The Office, Friends, Star Trek, The X-Files, Game of Thrones, Wednesday, Futurama, Avatar, and more.
- Added **32 realm sprites**: 8 Horror, 8 Dark Horror, 8 Light, and 8 Darkness. Each family has its own aura, gene, Titan, egg, habitat, and named hybrid.
- Added **40 Kingdom Hearts characters**: Destiny Islands, the full Organization XIII, the Sea-Salt trio, the Wayfinder trio, Seekers of Darkness, and Keyblade legacy.
- Added **Rub Belly**, **Throw Ball**, and **Play Catch** to the care dock alongside Feed, Play, Walk, Bath, Nap, and Talk. The two ball actions open a five-catch fetch game with coins, XP, bond, and Care Package progress.
- Added **four Wiki guides**, new recent cards, species infobox fields, search terms, breeding-codex links, and two new induction-tour steps covering the care games and all four collections.
- The Hollow now has **2,520 species**, **2,517 named hybrids**, and **45 Wiki guides**. Existing saves, sprites, Care Bears, Fortnite Legacy, WWE, Vault progress, and the 3.1.15 rewards are preserved. Android uses `versionName=3.2.0` and `versionCode=47`.

## 3.1.15 Fortnite Legacy, WWE & collection exotics

- Added **59 Fortnite Legacy headliners** covering every past season from Chapter 1 through Chapter 5, from Renegade Raider and Black Knight through Drift, Peely, Skye, Darth Vader, Geralt, Optimus Prime, Peter Griffin, Zeus, Gwenpool, and the Chapter 5 Remix.
- Added **20 WWE superstars**: The Undertaker, Stone Cold, The Rock, Triple H, Shawn Michaels, Bret Hart, John Cena, Roman Reigns, Cody Rhodes, Seth Rollins, Randy Orton, CM Punk, Drew McIntyre, AJ Styles, Becky Lynch, Charlotte Flair, Rhea Ripley, Bianca Belair, Sasha Banks, and Asuka.
- Every new species has original procedural ring gear or season gear, a gene, Titan, type egg, habitats, and a named hybrid. The type eggs and breeding pairs are live in the Nest and codex.
- Added four Vault milestones: **Season Keeper** at 8 Legacy species, **Ring Keeper** at 6 WWE species, the exotic **Rift Champion** at 16 Legacy species, and the exotic **Grand Slam** at 12 WWE species. The Hollow now has **24 exotic signatures**.
- The Wiki has a rebuilt **Fortnite current & legacy** guide covering every past season, a new **WWE superstars** guide, updated collection indexes, and live species infoboxes. The breeding codex now names the Legacy and WWE parent pools and their named hybrids.
- Existing saves, current Chapter 6/7 Fortnite species, Care Bears, roster, habitats, and Vault progress are preserved.

## 3.1.14 Care Bears & Cousins

- Added all **17 Care Bears & Cousins**: Cheer, Grumpy, Tenderheart, Good Luck, Funshine, Love-a-Lot, Wish, Bedtime, Birthday, Friend, Brave Heart Lion, Bright Heart Raccoon, Cozy Heart Penguin, Lotsa Heart Elephant, Swift Heart Rabbit, Treat Heart Pig, and Playful Heart Monkey.
- Every Care Bear and Cousin is a full collectible with original vector badge art, its own Care gene, a Legendary type egg, habitat homes, a Titan, and a named hybrid.
- Their genes always add **game coins** and speed up **normal gifts**, with extra joy, bond, snack, rest, or XP bonuses.
- Added **Care Packages**: with a Care Bear or Cousin active, every 3 completed activities — Hollow classics, Arcade challenges, trail walks, or sports — pays bonus coins, XP, a pantry food, and a snack. The meter is saved and persists across friends.
- Added a Care Package progress card to Activities, a full Wiki collection guide, species entries, and an induction-tour note. Existing saves, sprites, and progress are preserved.

## 3.1.13 Goal Kick & the sports court

- Added **Goal Kick** soccer to the sports court. Pick your moment while the keeper slides across the goal: open corners score 3, close shots score 2, and a save scores nothing.
- The Activities sports section now shows games played and the countdown to the next Sport Gift. Both Slam Dunk and Goal Kick always award pantry food, coins, XP, and bond.
- Updated the induction tour and release notes for 19 games and trails: 9 Hollow classics, 3 Arcade challenges, 5 trail activities, and 2 sports.
- Existing saves, sports progress, roster, lineage, Vault, and all previous rewards are preserved.

## 3.1.12 Jog, run, and Hoop Shot

- Added **Sunrise Jog** and **Wind Sprint** trail activities. Jog is open immediately; Run unlocks after 5 outings. Both pay higher coin, XP, and bond bonuses, with an increased chance of pantry food.
- Added **Hoop Shot** basketball in Activities: time the moving shot meter, sink baskets, and earn a guaranteed pantry food plus bonus coins and a sport gift every two games.
- Every movement activity now feeds the care loop: coins, XP, extra bond, joy, food chances, Trail Gifts every three outings, and Sport Gifts every two sports games.
- Fixed the trail loop with a visible countdown, an always-available **Head home** finish, a hard end timer, and reliable Reward collection.
- The induction tour now covers Jog, Run, Hoop Shot, food rewards, and sport gifts. Activities now lists **18 games and trails**.

## 3.1.11 Trail walks & a complete care tour

- Added **Walk** to the Hollow care dock and three playable trail routes: **Hollow Stroll**, **Moonlit Stroll**, and **Summit Scramble**.
- Walks are a real mini-game: tap pawprints, coins, and gift tokens, dodge puddles, and move the active sprite down the trail. Rewards include coins, XP toward levels, extra bond, joy, and a Trail Gift every three walks.
- Two routes unlock through play: **Moonlit Stroll after 3 walks** and **Summit Scramble after 8 walks**. Walk progress, distance, best walk, gifts, and unlocks are saved.
- Expanded the induction tour with a dedicated **Care & Trail Walks** step, plus updated Nest, growth, games, Vault, secrets, and final steps covering care, walking, retirement, rebirth, cross-type Vault previews, and all game routes.
- 15 games and trails, 31 secrets, 39 Wiki guides, and 2,276 species files.

## 3.1.10 Nest Vault, all-type merges & child previews

- Added a **Secret Vault** button directly in the Nest. Every unlocked secret now shows its parent types and named hybrids, with one-tap access to the full combination tree.
- Added a live **Possible child preview** to every species. Pick any other species or roll a random mate; the breeder generates a possible egg with its element, hybrid, breed, palette, finish, and shiny status.
- Removed the retired-parent restriction: **retired sprites can bond and merge**, and any two types can merge. Retired sprites still count toward Vault progress.
- Added the **Elder Keeper** secret for retiring a MAX sprite. The Vault now holds **31 secrets**; the Wiki has **39 guides** and **2,276 species files**.
- Existing saves, roster, collection slots, reincarnation, Space Kitchen, 18 biome guardians, and update lineage are preserved. Android uses `versionName=3.1.10` and `versionCode=41`.

# Sprite Hollow

A cozy mobile creature-collector about hatching, raising, talking to, and fusing wild little sprites. Built as an offline-first web game and packaged as an installable Android APK. No accounts, no network calls, no external assets — every sprite is drawn from its own genetics in SVG.

## Play

- **Hollow** — tap a sprite to pet it and switch who you're hanging out with. Sprites wander, emote at each other, and leave little ambient notes. Feed, play, bathe, nap, and talk from the care dock. Needs decay in real time, including while you're away. Your sprite greets you out loud when you arrive, says goodbye when you leave, and tells you what changed while you were gone; it also pipes up when a need gets low.
- **Bedroom** — a quiet room with a bed for everyone, reached from the 🛏️ Bedroom chip in the Hollow. Tuck a sprite in, tuck the whole Hollow in at once, or wake everyone up. Each bedtime runs two 90-second sleep cycles with a dream at the end; night tuck-ins build extra bond. The room's window follows the real sky, season, and weather. The **💭 Dream journal** keeps the last 100 dreams, filterable by sprite, so you can reread what everyone dreamed about.
- **Types** — the type encyclopedia. All 1,669 Nest-visible types with art, gene power, egg price, rarity, Titan name, and named hybrids (six more secrets live in the Vault). Search by name, filter by rarity (Common through Mythic), and tap any card for the full detail sheet. A **Finishes** strip below the grid shows the seven rare finishes any type can hatch with.
- **Wiki** — the **Sprite Wiki** / Spritepedia, reached from the callout at the top of Types or from any type's detail sheet. Search all species by name, trait, gene power, or habitat; read 2,197 cross-linked species articles with an infobox, behavior, home habitats, growth path, hybrids, and care notes; and browse thirty-eight system guides covering Hollow exotics, video games & FNAF, new & recent sprites, eggs, the Mythic Egg, habitats, animal field notes, candy and holidays, the Fortnite roster, the Fortnite Sprite field guide, merging, breeding, shines, evolution, care, check-ins, food, the World Kitchen, the Anime & Trainer Kitchen, crossover sprites, DC hero sprites, Marvel, myths, anime & cartoons, Marvel & DC villains, heroes & anti-heroes, the Disney signature collection, crossover legends, weather, the Pokédex wave, games, and gifts. The home page features **LIT-LadyBear**, plus live indexes for **video games & FNAF** and every recent wave.
- **Sprites** — your whole collection. Tap a card for needs, XP, bond, breed perk, personality, and lineage. Rename, style, or set the active sprite. Search the collection by name, element, **secret**, or **exotic**. Eggs and wild visitors can be any of 1,675 element types — the classic elements, the food and animal lines, the candy line (Cotton Candy, Lollipop, Gumball, Jellybean, Choco Bunny, Peppermint, Toffee Taffy, Candy Corn), the Halloween line (Scarecrow, Pumpkin Witch, Mummy, Frankenpal, Black Cat, Candy Cauldron), the Christmas line (Holiday Elf, Tinsel Reindeer, Gingerbread, Nutcracker, Snowman, Holly), the seasonal sprites (Pumpkin, Santa, Cupid, Charm), Snow, Zombie, Undead, Starfish, Pika, Unicorn, Devil, Yoga, Shark, White Whale, Dragon, Darker Joker, Jack Skull, Sally, Keke, Bestie, Dog, Karen, Mother Earth, ThatLadyBear, Werewolf, Normal, Gummy Bear, Muddy, Spot, Frozen, 67, Creeper, Sheep, Bull, Boss Baby, Hero6, and named character sprites like Batman, Superman, Sonic, Tails, Shadow, Ghost, Grim Reaper, One Wish Willow, Klombo, Crown, Meowscles, Peeky Peely, Boss, Vini Jr., Pollo, John Wick, plus animal sprites like Firefang Wolf, Beast Tamer, Sky Falcon, Night Raven, Ember Moth, Glass Dragonfly, Lantern Firefly, Moon Fox, River Otter, Stone Badger, Thistle Hare, and Aurora Elk.
- **Nest** — warm eggs with taps, hatch them into babies, buy wild eggs, or merge two level-3+ sprites into a new egg. Elements can blend into hybrids (Steam, Eclipse, Twilight…), colors mix, and rerolled breeds, patterns, accessories, personalities, and rare mutations can appear. Parents rest for a minute after. Wild eggs now cost 45 / 85 / 135 coins, and the **Mythic Egg** is 210 coins: every shell holds a Legendary or Mythic type, with Dragon and Mother Earth featured in its 33-type pool. Type eggs are 35% off their base prices. When a Mythic Egg is ready, an animated rarity reveal announces its fate before you break the shell. **Type eggs** then sell every element outright at its own price — a Water Egg always hatches Water, a Demon Egg always hatches Demon. Search any of the 1,669 type eggs or filter the strip by rarity (Common, Uncommon, Rare, Epic, Legendary, Mythic). The shop shows 60 type eggs at a time and loads more on demand.
- **Play** — nineteen games and trails, including three Arcade challenges, five trail activities, Slam Dunk basketball, and Goal Kick soccer. Treat Catch, Pulse Match, Sprite Says, and Coin Dig are always open; Nectar Pop unlocks at 4 check-ins, Green Toss at 6, Moon Match at 12, Candy Crunch at 14, and Holiday Lights at 20. Rune Slide, Zombie Siege, and Hollow Duel are always open and feed the arcade bonus and month-gift tracks. Each pays coins and XP to the active sprite, plus joy and bond, scaled by score. Common and Uncommon active sprites add **1,500 coins** to each completed game and make gifts arrive **25% sooner**. Rare, Epic, Legendary, and Mythic sprites add **2,700 / 4,000 / 6,750 / 10,000 coins**. Special sprites earn the normal payout plus their species' rarity bonus, and existing gene, habit, finish, and phase bonuses still stack.
- **Trail walks, jogs & runs** — tap Walk in the Hollow care dock to move with the active sprite. Hollow Stroll and Sunrise Jog are open immediately; Moonlit Stroll unlocks after 3 walks, Wind Sprint after 5, and Summit Scramble after 8. Tap pawprints, coins, and gift tokens while avoiding puddles. Every outing pays coins and XP, adds extra bond, restores joy, has a chance of pantry food, and moves toward a Trail Gift every three outings. Slam Dunk basketball and Goal Kick soccer are in Activities: leap to the rim and tap SLAM, or kick past the sliding keeper, and earn a guaranteed pantry food plus a Sport Gift every two games. Movement spends a little energy and hunger.
- **Today** — four check-in windows per day (morning, afternoon, evening, night), and daily, weekly, and monthly goals. A holiday card shows the current event, days remaining, coin and gift bonuses, and the daily themed treat; between events it counts down to the next holiday. Check-ins feed a weekly reward track (snacks at 4, a wild sprite at 8, a rare elder at 16), plus monthly milestones and a yearly mythic elder. Week, month, and year streaks track consistency over time.
- **Studio** (bottom **Settings** tab or the palette button) — five UI themes, 29 built-in hollow scenes (including 18 type biomes, each boosting its species' XP; Aurora Ridge and Crystal Caverns are gift unlocks), climate (free to switch), sound/motion/haptics toggles, a **voice picker (Off / Female / Male)**, your hollow's name, and full sprite styling: body breed, thirteen colorways, twelve patterns, twenty-two accessories (including warm clothes you buy once for the whole Hollow), plus a randomizer. The **unlimited custom wardrobe** adds named, two-colour outfits in eight procedural styles, and the **unlimited custom biome** builder names a habitat, picks its sky/ground/glow colors and XP bonus, and welcomes every species with no resident cap.

Growth: **Egg → Baby → Juvenile → Sprite → Elder** at levels 1 / 5 / 10 / 20, with a maximum level of **30**. Every level pays 12 coins. Talking is powered by a local personality + mood engine (seven personalities, needs-aware replies, jokes, and context keywords), not a cloud LLM.

- **Anime & Trainer Kitchen** — 42 anime meals, drinks, and desserts plus 18 Trainer foods, all with prices, need effects, and diet affinity. The market now has **264 foods**. Sixteen free snacks, including anime festival treats and Trainer berries, join the 32-snack pantry. The Food & snacks guide has dedicated **🍥 Anime** and **⚡ Trainer** filters, and the Wiki has a new Kitchen guide.
- **Heroes, villains & anti-heroes** — **61 new signature species** (28 heroes, 21 villains, and 12 anti-heroes) with original procedural masks, capes, emblems, flames, weapons, and tech motifs. Each has a gene power, Titan name, type egg, named hybrid, and habitat. The Marvel section also includes Deadpool and Gwenpool, with classic Spider-Man listed alongside them. Every character is available in the Nest and linked in the Wiki hero-wave guide.
- **Disney signature collection** — **75 Disney characters** across seven story families: **10 Mickey & Friends**, **10 Disney classics**, **11 princesses & heroes**, **12 animals & adventure**, **12 Pixar pals**, **10 villains**, and **10 modern Disney** characters. Mickey, Simba, and Stitch join from the existing cartoon wave. Each has a gene, Titan, type egg, habitat, named hybrid, and original procedural art. Every entry is available in the Nest and linked in the Wiki Disney guide.
- **Crossover legends** — **160 new characters** across nine curated families: **16 Five Nights at Freddy's**, **20 Super Mario Bros.**, **12 Spore creatures**, **11 new Tom & Jerry** plus Tom and Jerry, **17 new Looney Tunes** plus Bugs Bunny, **24 The Legend of Zelda**, **24 The Walking Dead**, **12 horror icons**, and **24 video game icons** plus Sonic, Tails, Shadow, Crash, Mega Man, Kirby, and Jazz Jackrabbit. Each new entry has a gene, Titan, type egg, habitat, named hybrid, and original procedural art.
- **Hollow exotics** — **YeallingZebra81**, **Supernora**, **WildTricky-JokerWolf**, and **LIT-LadyBear** are one-of-one exotic signatures with original procedural art. YeallingZebra81 has the pink-bob-and-headphones portrait and **Backstage Pass**; Supernora brings a star crown, comet trail, and **Supernova Heart**; WildTricky-JokerWolf has split purple-green ears, a jester grin, and **Wildcard Howl**; LIT-LadyBear has red-and-black tiger stripes, glowing gold eyes, a white fur hood, and a teal **LIT-LADYBEAR** plaque, with **LIT Roar**. Each has a 260-coin Mythic type egg (170 coins with the standard discount), a Titan, and three habitats. Search **exotic** in Sprites to surface them, or open their cards in the Biome Atlas.

## Deeper systems

- **Check-ins & rewards** — each of the four daily windows pays coins (the first of the day keeps the streak alive) and can drop one of 32 free pantry snacks. Weekly check-in count unlocks snack bundles, wild sprites at random ages and sizes, and rare elders. Month and year counters unlock bigger milestone creatures.
- **Habitats & leveling** — 29 built-in environments give every one of the 1,675 species a place to grow. Matching species earn **+40–50% XP**; visitors still earn **+10%**. **Sunny Grove** (Meadow), **Moon Hollow** (Moonlit), **Tidepool** (Tidal), **Neon Den** (Arcade), **Aurora Ridge** (Aurora), **Crystal Caverns** (Cavern), **Ember Forge** (Ember), **Sugar Kitchen** (Sugar), and **Dream Conservatory** (Dream) each have their own decor and species list. The 18 type biomes add a further +50% for their matching Pokémon and gather every Pokémon by standard type. The Hollow chip shows the active sprite's current bonus, and Studio lists exactly which species thrive in the selected habitat.
- **Sleep cycles** — a tuck-in sets two 90-second cycles and fills the bed with Zzzs. Every completed cycle restores energy and pays bond and XP when the sprite wakes; waking early keeps whatever energy was already recovered. Night tuck-ins give a bigger bond and XP bonus, and every wake leaves a dream that is saved to that sprite and the bedroom's dream journal. Quick 30-second naps are still available from the Hollow care dock.
- **Gifts** — your active sprite wraps a gift every few minutes. Open it in the Hollow for XP, coins, snacks, or a brand-new environment. Gale sprites and some combos speed gifts up.
- **Seasons & weather** — the real calendar drives **Spring, Summer, Autumn, and Winter**, layered over the dawn/day/dusk/night clock. Each season has its own sky tint, ground colours, and weather pool: spring petals and rain, summer heat and storms, autumn leaves and fog, winter snow and frost. Weather changes every three hours and is drawn on the Hollow stage. You can pick a **climate** (Temperate, Tropical, Arid, Arctic, Highland) in the Studio to shift the odds and even change what a season is called (Tropical winter becomes the wet season).
- **Candy & holidays** — ten candy-tagged foods build a sprite's **Sugar** (0–3). At 3, the sprite transforms into a random candy species, sugar resets, and the Hollow records the morph. Seven real-calendar events — New Year Spark, Sweetheart Week, Bloom Festival, Candy Carnival, Hollow Halloween, Harvest Homecoming, and Winterlight — boost coin payouts and gift speed, while the first check-in of each event day stocks a themed treat. The calendar adds **20 species**: 8 candy and 6 each for Halloween and Christmas, all with genes, Titans, type eggs, habitats, and signature art.
- **Pokédex wave** — all **1,025 base Pokémon species** across the 18 standard types, from Bulbasaur to Pecharunt. Each species is a full collectible with its own type egg, gene power, Titan name, habitat list, greeting, and **Bond** hybrid, drawn as original procedural vector art rather than imported sprites. The encyclopedia now holds **1,675 species** (1,669 Nest-visible plus six secrets); type eggs page through 60 at a time, and search reaches every name.
- **Custom wardrobe & biomes** — the Studio can create unlimited named outfits in eight styles, each with its own main and trim colours, and unlimited custom biomes with a name, habitat label, emoji, sky/ground/glow palette, and XP bonus. Every custom biome welcomes every species and displays the entire grown collection at once, with no resident cap.
- **Warm clothes** — cold and wet weather drains energy, joy, and cleanliness faster. A scarf, wool beanie, mittens, or snow parka keeps a sprite cozy; the Hollow shows a Chilly/Cozy chip and tapping it opens the Studio wardrobe. Scarves are free, the other three are bought once with coins and then wearable by anyone.
- **Breeding bonuses** — every merge slightly raises the odds of twins and of a signature combo (Steam Sovereign, Eclipse Crown, Twilight Halo, Storm Chime, Glacier Bloom, Solstice Song, Prismheart). Combos bring their own palette, pattern, accessory, and power.
- **Genes, habits & powers** — every sprite carries an element gene and a breed habit. Genes grant active perks (extra game coins, sooner gifts, slower needs decay) and habits add quieter ones. These stack with combo and evolution powers.
- **Market & pantry** — the feed sheet's market sells 264 items across produce, meat, vegetables, drinks, desserts, meals, and treats — including horchata, berry shakes, churros, macarons, tres leches, s'mores, bao, noodles, pot pie, candy apples, cotton candy, candy canes, and holiday cookies — at lowered prices; buying stocks the pantry. Feed from the pantry to consume what you bought, alongside free snacks from check-ins and gifts.
- **Finishes** — about 15% of eggs hatch with a rare finish: **Gold**, **Gummy**, **Galaxy**, **Holofoil**, **Cube**, **Quack**, or **Gem**. A finish retints the whole sprite, adds its own overlay and bonus, and can be passed to eggs through merging. Each finish stacks with gene powers, habits, combos, and evolutions.
- **Food evolutions** — feeding builds four diet affinities (Hearty, Sweet, Eerie, Wild). At level 10, a sprite with 12 affinity in a path can evolve into a **Dragon**, **Fairy**, **Ghoul**, or elemental **Titan**, with its own silhouette, size, and superpower.

## Run the web version

```bash
python -m http.server 5173
# open http://localhost:5173
```

Any static file server works. The game saves to `localStorage` after every action.

## Android APK

**Shipping download:** [`SpriteHollow-release.apk`](SpriteHollow-release.apk) — the trimmed, signed 4.9.69 build (137,166,411 bytes), fully offline.

`SpriteHollow.apk` and `SpriteHollow-fallback.apk` are local build outputs, not releases. The release pipeline uses `SpriteHollow-release.apk`; an APK over 160 MiB is refused before it can be committed or tagged.

- Minimum Android 8.0 (API 26); targets Android 16 (API 36).
- Install: open `SpriteHollow-release.apk` on the phone and allow installation from this source, or use `adb install -r SpriteHollow-release.apk`.
- The APK bundles the exact same game inside an Android WebView. A tiny asset interceptor serves it from an `https://appassets…` origin so `localStorage` saves persist across app restarts.
- Spoken lines use the device's offline text-to-speech engine through a small Java bridge, so voice works with no network and no audio files.
- Android back closes an open sheet/chat/game, then exits the game.

### Rebuild the APK

Requirements: Android SDK with build-tools 36+, platform `android-36`, a JDK, and Python.

```bash
bash android/build.sh
# writes the non-shipping SpriteHollow-fallback.apk
```

The fallback copies the current web assets into `android/assets/www`, compiles resources, dexes the three Java classes, aligns, signs with `android/debug.keystore` (auto-created on first run), and verifies the APK. It is not a shipping build.

To cut the shipping release, use `bash android/release.sh <version> -m "summary"`; it builds, version-checks, size-checks and signature-checks `SpriteHollow-release.apk` before committing. Add `--bundle` to also build and verify the Play upload bundle `SpriteHollow-release.aab` from the same commit:

```bash
bash android/release.sh <version> --bundle -m "summary"
```

The release APK is signed with `android/release.keystore`; the AAB is signed with the Play upload key at `.artifacts/keys/spritehollow-upload.jks`. Neither path falls back to `android/debug.keystore`: if the required key or password is missing, packaging stops. The fallback shell can be built with `bash android/build.sh` and signed separately with the release key and its rotation lineage so devices running the debug build can update in place:

```bash
bash android/build.sh   # leaves android/build/app-aligned.apk behind
KEYPASS=$(sed -n 's/^storePassword=//p' android/release-key.properties)
java -jar "$ANDROID_HOME/build-tools/34.0.0/lib/apksigner.jar" sign \
  --ks android/release.keystore --ks-pass "pass:$KEYPASS" --key-pass "pass:$KEYPASS" \
  --ks-key-alias spritehollow-release \
  --next-signer --ks android/debug.keystore --ks-pass pass:spritehollow --key-pass pass:spritehollow --ks-key-alias spritehollow \
  --lineage android/release-lineage.bin --v1-signing-enabled false \
  --out SpriteHollow-release.apk android/build/app-aligned.apk
```

Keep `android/release.keystore`, `android/release-key.properties`, and `android/release-lineage.bin` backed up: Android requires the same key for every future update to an installed app. An AES-256 encrypted archive of all four signing files (including `debug.keystore`) lives in `Documents/SpriteHollow-signing-backup`; its passphrase is the `backupPassphrase` entry in `android/release-key.properties`.

When signed with the lineage, apksigner puts the original key in the v2 block and the rotated key in the v3/v3.1 blocks. That means Android 8.0-8.1 (API 26-27), which does not support key rotation, still installs the release APK as an in-place update over the debug build; Android 9-12 verify the same original key, and Android 13+ uses the release key through the lineage.

### Restoring the signing material

The encrypted archive in `Documents/SpriteHollow-signing-backup` contains `android/release.keystore`, `android/release-key.properties`, `android/release-lineage.bin`, and `android/debug.keystore` under their normal `android/` paths.

```bash
cd /path/to/sprite-hollow
openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 \
  -in SpriteHollow-signing-2026-10-30.tar.gz.enc | tar xzf -
```

Use the `backupPassphrase` value that was stored in `android/release-key.properties` when the archive was made; keep that value somewhere other than the archive itself. After extraction, rebuild with `bash android/build.sh` and sign the aligned APK using the documented release command.

## Structure

```
index.html, styles.css        app shell + all UI styling
src/data.js                   elements, breeds, colorways, hybrids, foods, tasks, themes
src/state.js                  save data, needs simulation, growth, genetics, economy
src/sprites.js                parametric SVG sprite/egg art (1,675 species × 6 breeds × stages…)
src/data-disney.js            Disney signature collection and character art hooks
src/data-legends.js           160-character crossover legends wave and family data
src/legend-art.js             original procedural accents for the crossover legends
src/data-biomes.js            18 type biomes, exotic guardians, the Hollow exotic, and secret species
src/biome-art.js              original signature art for biome guardians, the Hollow exotic, and secrets
src/chat.js                   personality and mood dialogue engine
src/games.js                  core minigames
src/games-extra.js            Green Toss, Candy Crunch, and Holiday Lights
src/games-arcade.js           Rune Slide, Zombie Siege, and Hollow Duel
src/data-arcade.js            arcade bonus/month gifts and the Starpath Feast
src/data-candy.js             candy species, genes, foods, and hybrids
src/data-holidays.js          Halloween/Christmas species and the holiday calendar
src/data-fortnite.js          current Fortnite Chapter 6/7 roster
src/data-fortnite-legacy.js  59 past-season headliners, every season from Chapter 1 to Chapter 5
src/data-wwe.js               20 WWE legends, superstars, and women’s champions
src/data-franchise-waves.js 32 ponies, 40 TV legends, 32 realm sprites, 40 Kingdom Hearts characters
src/franchise-art.js          pony, TV, realm, and Keyblade signature art
src/fortnite-art.js            signature art for the current Fortnite wave
src/fortnite-legacy-art.js    original season and chapter accents for the Legacy roster
src/wwe-art.js                 original ring gear, masks, and title belts for WWE
src/data-crossovers.js         Fall Guys, Among Us, pocket monsters, and brick builders
src/data-dc.js                 DC hero species, genes, Titans, prices, and habitats
src/data-waves.js              Marvel, myths, anime, cartoons, villains, and the Hollow legend
src/data-heroes.js            60 heroes, villains, and anti-heroes with genes and hybrids
src/hero-art.js               original signature art for the hero wave
src/data-anime-food.js        anime kitchen and Trainer pantry foods + snacks
src/data-pokedex.js           1,025 base Pokémon species, types, genes, Titans, habitats, and Bond hybrids
src/pokedex-art.js            original procedural art for the Pokédex wave
src/crossover-art.js           signature art for the crossover wave
src/dc-art.js                 signature art for the DC hero wave
src/wave-art.js               signature art for the 61-species multiverse wave
src/seasonal-art.js           signature art for the 20 seasonal species
src/screens/                  hollow, collection, codex, wiki, nest, play, today, studio, chat, hatch, intro
android/                      Android WebView shell, offline TTS bridge, and APK build pipeline
```

## Notes

- Creature designs, names, and art are original; no Fortnite assets or code are used.
- Pokémon names are used for identification in this offline fan project; every sprite is original procedural vector work, and no official Pokémon artwork or sprites are included.
- Hero, villain, and Trainer names are used for identification in this offline fan project. All silhouettes, garments, and signature overlays are original procedural vector work; no official character artwork is included.
- To start over, open **Studio → Start a brand-new Hollow**. This erases the save on that device.
- Reinstalling the APK with a different signing key will not update over an existing install; delete the old app first if you regenerate the keystore.

## Breeding codex (1.2.0)

`src/screens/breeding.js` derives every hybrid pair from `HYBRID_NAMES` and `COMBOS`, so the codex cannot drift from the merge logic. Open it from the Wiki guide list, any species article, or the breeding panel on a sprite's detail sheet.

## Fortnite roster (1.3.0)

Chapter 7 Season 4 "Override": Wrixel, Phantom, Mali, Bastian, K1TTYW1NS, Grace Crowne, and Geno (Sonic already existed). Treasure Hunters mini-season: Nico Robin, Portgas D. Ace, Cuddle Team Leader, Charlotte, and Captain X (Jonesy already existed). Each has its own palette, gene power, Titan name, egg price, habitat, and signature silhouette.

### Chapter 6 & Chapter 7 Season 3 (2.1.0)

The Guardian and The Voidblade are the two original Chapter 7 Season 3 headliners. Chapter 6 is covered end to end: Hunters, Lawless, the Galactic Battle mini-season, Super, Shock ’N Awesome, and The Simpsons. The bonus/mid-season outfits — Godzilla Evolved, Outlaw Midas, Dino Megazord, and Springfielder Peely — are included. Superman and Killswitch already had species files, so they complete the pass without duplicates. Each new species has its own palette, gene, Titan, type egg, habitat, and original silhouette.

## 1.4.0 additions

- 24 new hybrid pairs for the Fortnite roster, plus four signature combos: Steam Fist, Team Hug, High Tide, and Blackout.
- Coin Dig mini-game: twelve buried tiles, coins worth 1, gems worth 3, bombs cost 2. Always unlocked and pays up to 85 coins.
- Three climates: Coastal, Savanna, and Monsoon.
- Two gift-unlockable locations: Coral Reef and Golden Savanna, each with their own species family and scene palette.

## 1.5.0 additions

- Kirby species: Copy Ability gene (+20% XP, +1 coin per pet), Star Warrior Titan, legendary 175-price egg, Sugar Kitchen habitat, and a star silhouette.
- Retirement: elders can be retired from their detail sheet and live in a Retirement home section of the Sprites screen. Retired sprites stop losing needs and stop earning XP, cannot be active or merged, and can still be petted, fed, and brought back.


## 1.6.0 additions

- Monthly check-in on Today: one crate per calendar month, paying 100 coins plus 5 per check-in day that month (up to 150), three pantry foods, and one brand-new monthly food (stocked x2).
- The first daily check-in now always stocks one pantry food alongside its coins and snack chance.
- Eight monthly foods: Honeycomb Cake, Moonberry Shake, Starfruit Pie, Dumpling Boat, Lagoon Stew, Aurora Bun, Solar Curry, and Cloud Sorbet. Locked monthly foods stay hidden from the market until their crate is claimed; the market notes how many remain.


## 1.7.0 additions

- 42 new foods bring the market to 100 items across all seven categories: produce, meat, vegetables, drinks, desserts, meals, and treats. New lines include steak, shrimp, crab, sushi, burgers, pizza, tacos, pasta, espresso, chai, brownies, donuts, cupcakes, berry tarts, pretzels, popcorn, and cocoa truffles.
- 12 new free snacks bring the snack pool to 16: fruit gummies, golden crackers, moon cheese, night olives, kettle pop, berry juice boxes, warm milk, trail nuts, toasted rice cakes, moon chocolate, starfruit gummies, and fizzy dew.
- A new **Food & snacks** field guide on the Sprites screen lists every food and snack with search, category filters, an in-pantry filter, effects, diet affinity, stock, source, and first-Friday-crate lock status. Tap any entry for the full detail sheet.
- Every new item has a diet affinity, so the expanded pantry feeds all four evolution paths.


## 1.8.0 additions

- 12 animal species: Firefang Wolf, Beast Tamer, Sky Falcon, Night Raven, Ember Moth, Glass Dragonfly, Lantern Firefly, Moon Fox, River Otter, Stone Badger, Thistle Hare, and Aurora Elk. Each has its own palette, gene power, Titan name, type-egg price and rarity, at least one habitat, and a signature silhouette.
- New hybrids: Moonfox, Stormwing, Cinderfang, Lanternwing, Glasswing, Riverbank, Burrowstone, Thistlehop, Froststag, Storm Omen, Packbond, and Glowflight.
- The type encyclopedia now carries 171 species; the old 146 count in this README was stale and is corrected here.


## 3.1.8 Retirement, reincarnation, codes & milestone secrets

- **MAX sprites now retire automatically.** Retirement pauses needs and XP, and can be undone, but the new path is the **Rebirth Meal**: a 600-coin pantry food that returns a MAX sprite to an egg at level 1 while keeping identity, finish, palette, breed, and collection slot.
- Each rebirth permanently adds **+8% XP, +1 game coin, and +3% gift speed**. A rebirth pays **500 + 150 × cycle coins**, two pantry foods, two snacks, and unlocks the **Rebirth Keeper** secret.
- Added four milestone Vault keepers: **Daily Keeper** at seven check-ins, **Task Keeper** at ten claimed goals, **Gift Keeper** at twenty opened gifts, and **Rebirth Keeper** after a rebirth. The Vault now holds **31 secrets**.
- Added reusable daily codes in the Vault console: **HOLLOW** (+150 coins and a snack), **STARS** (+80 coins and two snacks), and **REBIRTH** (one Rebirth Meal after the first rebirth). **MASTER** still unlocks the Master after the tour. Codes reset each day.
- Added the **Retirement & reincarnation** Wiki guide and a Rebirth quick jump. The app is **2,197 species**, **498 catalog species**, and **38 Wiki guides**. Android uses `versionName=3.1.8` and `versionCode=39`.
- Existing saves, roster, collection slots, 18 biome guardians, and update lineage are preserved.

## 3.1.7 Films, anime, Cartoon Network & world habitats

- Added **216 species**: **12 FNAF movie**, **24 Disney movie**, **14 Nickelodeon movie**, **12 PBS movie**, **30 anime**, **24 Cartoon Network**, **16 90s cartoon**, **16 early-2000s cartoon**, **16 classic TV**, **16 Sesame/Team Umizoomi/Clifford**, **16 Powerpuff hero/villain**, and **20 cartoon/anime food** signatures.
- Added **18 worldwide habitat scenes**: Serengeti, Amazon, Great Barrier Reef, Himalaya, Arctic, Sahara, Alps, Galápagos, Madagascar, Borneo, Okavango, Patagonia, Iceland, Tasmania, Bavaria, Nile, Kerala, and Hokkaido. They are in Studio and the Wiki, without replacing the 18 biome guardians.
- Added the **Movies, anime, CN & world habitats** Wiki guide and a **Movies & anime** Quick jump. Every new species is in the Type encyclopedia and Wiki, and every new parent is in the breeder.
- The breeder now has a dedicated **Secrets & Vault hybrids** section listing all 26 secret keepers as parents, alongside the full parent-type index.
- The app is **2,193 species** with **498 catalog species**, **37 Wiki guides**, and **216 new-wave species**. Android uses `versionName=3.1.7` and `versionCode=38`.

## 3.1.6 Cartoon multiverse, Vault calendar & type parents

- Added **282 new species**: **30 PBS Kids**, **14 Monster Jam**, **24 Nickelodeon**, **27 Nick Jr.**, **16 Nicktoons**, **18 Discovery Kids & Family**, **30 animated-movie**, **30 comic-book**, **20 Disney Jr.**, **24 Disney XD**, **12 Disney classics**, **18 video-game genre mascots**, **18 world type variants**, and the **Shortcut** pathfinder.
- Added **six Wiki guides** for cartoon worlds, comics and Disney, game genres, world variants, the Vault calendar, and shortcuts. The Wiki now exposes **2,197 species files**, including secret keepers, and a **Quick jump** row reaches every new collection, the Vault, and the breeder.
- The **Breeding codex** now includes **all 1,977 parent species** with search and **54 parent-type filters**, plus named hybrid cards and a parent-type profile for every species.
- The **Type encyclopedia** filters All, Exotic, Secret, and Master, while retaining rarity and search filters. Secret and Master species open the Vault instead of an egg purchase.
- The **Secret Vault** now has **26 keepers**: six progress doors, **12 monthly keepers**, and **8 twice-weekly relays** with Monday–Wednesday and Thursday–Sunday windows. Open the Vault during a live window and claim the keeper before it rotates.
- The induction tour covers the cartoon/comic/game catalog, world variants, Shortcut, and the rotating Vault windows.
- Existing collections, saves, 18 biome guardians, and update lineage are preserved. Android uses `versionName=3.1.6` and `versionCode=37`.

## 3.1.5 video games, FNAF & recent arrivals

- The Wiki adds a **Video games & FNAF** guide with all **103 video-game signatures** linked from the live rosters: **16 Five Nights at Freddy’s**, **20 Super Mario Bros.**, **12 Spore**, **24 The Legend of Zelda**, and **31 Video game icons** including seven classics.
- Every FNAF character—from Freddy, Bonnie, Chica, and Foxy through Springtrap, Circus Baby, Glamrock Freddy, and Vanny—now opens directly from the guide. Search **FNAF** in the Wiki to filter the full 16-character roster.
- A new **New & recent sprites** index links every recent family: Hollow exotics, video games & FNAF, heroes and villains, Disney, crossover legends, Pokémon, Fortnite, seasonal species, animals, crossovers, and DC heroes.
- Game species articles now include an **Open the video games & FNAF guide** backlink. The Wiki has **thirty guides** and all **2,197 species files** remain searchable.
- Existing collections, saves, habitats, and the 18 biome guardians are unchanged. The app shows **v3.1.5**; Android uses `versionName=3.1.5` with `versionCode=36` for an in-place update over build 35.

## 3.1.4 Sprite Wiki: LIT-LadyBear

- The **Sprite Wiki** home page now features **LIT-LadyBear** with original portrait art and a direct link to its species file.
- A new **Hollow exotics** guide covers all four one-of-one signatures: YeallingZebra81, Supernora, WildTricky-JokerWolf, and LIT-LadyBear. It documents their genes, eggs, habitats, hybrids, and the difference between a Hollow exotic and a biome guardian.
- Every exotic species article now includes an **Open the Hollow exotics guide** link. The Wiki search finds the guide under “Hollow exotics” and the species under `lit-ladybear`, `ladybear`, or `exotic`.
- The Wiki still holds **1,675 species** (1,669 Nest-visible plus six secrets); no roster, save, habitat, or guardian data changed.
- The app shows **v3.1.4**; Android uses `versionName=3.1.4` with `versionCode=35` for an in-place update over build 34.

## 3.1.3 LIT-LadyBear

- **LIT-LadyBear** joins as a fourth Hollow exotic with original procedural art: black tiger stripes over scarlet fur, glowing gold eyes, a white-and-pink fur hood, teal mantle, and a **LIT-LADYBEAR** plaque.
- **LIT Roar** pays **+6 game coins** and makes gifts arrive **20% sooner**. **LadyBear Titan**; a **260-coin Mythic type egg** (170 coins discounted); habitats **Ember Forge, Moon Hollow, and Neon Den**.
- The Biome Atlas now lists **four Hollow exotics** and **22 exotic signatures** total. The Sprites search finds it by name, “exotic”, and “ladybear”.
- The encyclopedia holds **1,675 species** (1,669 Nest-visible plus six secrets). Existing collections, unlocks, saves, and the 18 biome guardians remain untouched.
- The app shows **v3.1.3**; Android uses `versionName=3.1.3` with `versionCode=34` for an in-place update over build 33.

## 3.1.2 more Hollow exotics

- **Supernora** joins as a cosmic exotic signature: star crown, comet trail, and a gold-lined cape in original procedural art. **Supernova Heart** grants **+32% XP** and **+4 game coins**; **Supernova Titan**; habitats Aurora Ridge, Neon Den, and Dream Conservatory.
- **WildTricky-JokerWolf** joins as a wild trickster exotic: split purple-and-green ears, jester bells, a playing-card grin, and a bushy tail. **Wildcard Howl** grants **+5 game coins** and gifts **20% sooner**; **Jokerwolf Titan**; habitats Neon Den, Ember Forge, and Moon Hollow.
- The **Sprites** collection now has search. Match names, elements, genes, **secret**, and **exotic** tags, with visible **✦ Exotic** and **🔐 Secret** badges on matching cards.
- The Biome Atlas lists all **21 exotic signatures**, and species articles retain the **Exotic signature** class. The encyclopedia holds **1,674 species** (1,668 Nest-visible plus six secrets).
- Existing collections, unlocks, saves, and the 18 biome guardians remain untouched. The app shows **v3.1.2**; Android uses `versionName=3.1.2` with `versionCode=33` for an in-place update over build 32.

## 3.1.1 Hollow exotic

- **YeallingZebra81** joins as a one-of-one **exotic signature** with original procedural portrait art: a hot-pink bob, purple headphones with green-lit cups, teal eyes, and a green-trimmed purple top.
- **Backstage Pass** brings gifts **28% sooner** and pays **+3 chat coins**. The species also has the **Backstage Titan**, a **260-coin Mythic type egg**, and **Neon Den / Aurora Ridge / Sugar Kitchen** habitats.
- The **Biome Atlas** now includes a **Hollow exotic** card, and species articles show an **Exotic signature** class. The encyclopedia holds **1,672 species** (1,666 Nest-visible plus six secrets), with **19 exotic signatures**.
- Existing collections, unlocks, saves, and the 18 biome guardians remain untouched. The app shows **v3.1.1**; Android uses `versionName=3.1.1` with `versionCode=32` for an in-place update over build 31.

## 3.1.0 crossover legends

- **160 new signature species** join the encyclopedia across five nights, mushroom kingdoms, spore worlds, cartoon alleys, Hyrule, the zombie apocalypse, horror marathons, and save files everywhere.
- **Nine curated family rosters:** 16 Five Nights at Freddy's, 20 Super Mario Bros., 12 Spore creatures, 13 Tom & Jerry, 18 Looney Tunes, 24 The Legend of Zelda, 24 The Walking Dead, 12 horror icons, and 31 video game icons.
- **Ten existing Hollow icons are folded into the new families:** Tom, Jerry, Bugs Bunny, Sonic, Tails, Shadow, Crash Bandicoot, Mega Man, Kirby, and Jazz Jackrabbit keep their original genes and signature art and are marked **classic**.
- Every new character has its own palette, original procedural accent art, gene power, Titan name, type egg, at least one habitat, and named hybrid. No imported character sprites, screenshots, or film assets are used.
- The Spritepedia adds the **Crossover legends** guide, grouped by family and searchable by Mario, Zelda, FNAF, Looney, Walking Dead, horror, or video game.
- The encyclopedia now holds **1,671 species** (1,665 Nest-visible plus six secrets). Existing collections, unlocks, and saves remain untouched.
- The app now shows **v3.1.0**. The Android package uses `versionName=3.1.0` with `versionCode=31` so it installs in place over build 30 and keeps saves.

## 3.0.0 additions

- **18 type biomes & exotic guardians:** every standard type now has its own environment — Wildmeadow, Cinder Caldera, Azure Lagoon, Static Spire, Verdant Terrace, Frostglint Fjord, Iron Dojo, Miasma Marsh, Dustbadge Canyon, Cloudstep Aerie, Mindveil Observatory, Honeyshell Hive, Granite Amphitheater, Wispveil Cemetery, Wyrmbone Peak, Moonshade Bazaar, Alloy Foundry, and Wishbloom Court. Each gathers every Pokémon of that type, grants **+50% XP** to matching species, and has an original **exotic guardian** available through its type egg. Open the **Biome Atlas** in Types or pick a scene in Studio.
- **Secret Vault:** six hidden sprites are not sold in the Nest. Complete the induction tour, reach level 30, visit all 18 biomes, reach 100 bond, hatch 25 eggs, and decode the Master's name. The vault tracks every clue and unlocks each sprite directly into your collection.
- **Master Cheat:** the sixth secret arrives fully grown at level 30 with the Cheat Code gene — double XP, +10 game coins, double gifts, and needs that fade half as fast.
- **Hero, villain & anti-hero wave:** 61 new signature species — **28 heroes**, **21 villains**, and **12 anti-heroes** — sorted into **32 Marvel**, **22 DC**, and **7 Beyond Marvel & DC** characters. Every one has original procedural art, a gene power, Titan name, type egg, habitat, and signature hybrid. The Spritepedia adds a publisher-grouped **Heroes, villains & anti-heroes** guide with Deadpool, Spider-Man, and Gwenpool in the Marvel section, and species articles show publisher and role.
- **Disney signature collection:** 75 characters across seven groups, including 72 new species plus Mickey, Simba, and Stitch. The collection has its own Spritepedia guide, searchable group labels, and a Disney infobox row on every species article.
- **Induction tour:** a thirteen-step narrated first-run walkthrough covers the Hollow and care dock, daily care, trail walks, jogging, running, Slam Dunk basketball, Goal Kick soccer, Care Bears & Cousins, Care Packages, food and gift rewards, route unlocks, Nest and Vault merging, growth, retirement and rebirth, collection and food, 18 type biomes, all nine classic games, three Arcade challenges, two sports, Today and weather, the hero/villain/anti-hero wave, secrets, and Studio. Large read-along type highlights each spoken line, with Read aloud and Stop controls, and the tour can be replayed from Studio. Finishing it awards the Hollow Guide secret.
- **Level cap 30:** growth now ends at level 30 instead of continuing to 40. Existing sprites above the cap are safely brought down to 30; the UI shows **MAX** at the cap.

- The app now shows its version as **v3.0.0** in the top bar, the intro screen, and the Studio footer. The Android package reports `versionName=3.0.0` with `versionCode=30`.
- **All 1,025 base Pokémon species:** every species from Bulbasaur (#001) to Pecharunt (#1,025), covering all 18 standard types. The encyclopedia grows from 329 to **1,511 species** (1,505 Nest-visible plus six secrets), and existing saves are untouched.
- Every Pokémon is a full collectible: original procedural vector art, its own type egg, gene power, Titan name, at least one habitat, greeting, and **Bond** hybrid. No official Pokémon artwork, sprites, or external assets are used.
- The Nest type-egg shop now renders 60 cards at a time with a **Show more** button; name search covers all 1,505 Nest-visible species. The Types archive and Spritepedia search the entire roster too.
- Spritepedia adds a **Pokédex: 1,025 species** guide with all-type counts and sample entries, bringing the guide count to **23**. Existing collections, unlocks, and saves continue unchanged.

## 3.0.0 arcade update

- **Three Arcade challenges:** Rune Slide (a three-board sliding puzzle), Zombie Siege (a three-lane horde defense with three hearts), and Hollow Duel (a timed strike-and-guard fight). All are always open from Play.
- **Rune Slide difficulty pass:** the order strip shows the target sequence, correctly placed runes glow green, shuffles are gentler, and the three-board run now has two minutes.
- **Coin-powered bonus gifts:** every 5,000 coins earned in the Arcade challenges fills a claimable gift with coins, a pantry food, and a snack. Every third gift also contains a Starpath Feast.
- **Month gifts:** three monthly tiers at 5,000 / 12,000 / 25,000 Arcade coins pay coins, food, snacks, and up to two Starpath Feasts. The track resets on the first of each month.
- **Starpath Feast:** a gift-only pantry food that advances the active sprite to its next growth milestone (5, 10, 20, or 30). It is not sold in the market and is never consumed by a max-level sprite.
- The Android build remains **v3.0.0** and now uses `versionCode=30` so it installs in place over versionCode 29 and keeps saves.

## 2.9.0 additions

- **ThatLadyBear:** a rare signature **Mythic Hollow Legend** joins the encyclopedia as species **329**. Its original vector art is a red tiger-striped bear with oversized fangs and a teal **THATLADYBEAR** plaque, with a distinct face instead of a recolored base sprite.
- **Den Mother gene:** pets build **40% more bond** and needs fade **12% slower**. Its Titan is **ThatLadyBear Titan**, its type egg costs **180 coins**, and it thrives in **Dream Conservatory, Crystal Caverns, and Ember Forge**.
- **Ladybear Legacy:** its signature breeding pair with **Bear**. ThatLadyBear can hatch from its own type egg or appear in wild eggs, and existing saves keep every sprite and unlock. It is searchable in Types and the Spritepedia, with its own generated species article.

## 2.8.0 additions

- **Multiverse wave:** 60 new species arrive together. There are 10 **Marvel heroes**, 10 **mythical creatures**, 10 **anime legends**, 10 **cartoon pals**, 10 **Marvel villains**, and 10 **DC villains**. The encyclopedia now holds **328 species** and the Spritepedia has **22 guides**, including the new **Marvel, myths, anime & cartoons** and **Marvel & DC villains** guides.
- **Marvel heroes:** Spider-Man, Iron Man, Captain America, Thor, Hulk, Black Widow, Doctor Strange, Black Panther, Scarlet Witch, and Wolverine.
- **Mythical creatures:** Phoenix, Griffin, Kraken, Pegasus, Minotaur, Centaur, Mermaid, Cerberus, Chimera, and Sphinx.
- **Anime legends:** Goku, Naruto, Luffy, Sailor Moon, Ichigo, Sasuke, Hinata, Levi, Vegeta, and Tanjiro.
- **Cartoon pals:** Mickey Mouse, Bugs Bunny, Tom Cat, Jerry Mouse, SpongeBob, Patrick Star, Scooby-Doo, Shaggy, Simba, and Stitch.
- **Villains:** Thanos, Loki, Magneto, Doctor Octopus, Green Goblin, Venom, Mysterio, Ultron, Red Skull, Killmonger, The Joker, Harley Quinn, Catwoman, Poison Ivy, Lex Luthor, Darkseid, Deathstroke, Bane, Sinestro, and Cheetah.
- Every new species has a unique palette, trait, gene power, Titan, type egg, at least one habitat, a named hybrid, and original signature art. They are available in the Type encyclopedia, Nest, habitats, breeding codex, wild visits, and the two new wiki guides.

## 2.7.0 additions

- **DC hero wave:** 20 new DC heroes join Batman and Superman for a **22-hero roster**. The new species are Wonder Woman, The Flash, Green Lantern, Aquaman, Cyborg, Martian Manhunter, Green Arrow, Black Canary, Supergirl, Batgirl, Nightwing, Shazam, Zatanna, Raven, Starfire, Beast Boy, Blue Beetle, Static, John Constantine, and Swamp Thing.
- **Full collectible support:** every DC hero has its own palette, gene power, Titan name, type egg, at least one thriving habitat, a named hybrid, and original signature art. The new hybrids include Amazon Star, Speed Surge, Emerald Dawn, Ocean Crown, Boom Circuit, Mars Dust, Arrow Spark, Sonic Cry, Solar Kryptonian, Bat Signal, Acrobat Dash, Shazam Spark, Backwards Dream, Raven’s Shadow, Starbolt, Wild Green, Scarab Gem, Static Surge, Hellblazer, and Green Mire.
- The encyclopedia now holds **268 species** and the Spritepedia has **20 guides**, including the new **DC hero sprites** guide. Existing saves keep their collections and unlocks; the new species are available through type eggs and can appear in the wild.

## 2.6.0 additions

- **Common and Uncommon payouts:** both rarities now add **1,500 coins** to each completed game, and their gifts arrive **25% sooner** while they are the active sprite.
- **Gift bonus:** the faster gift timer stacks with holiday gift speed, gene powers, habits, finishes, and combo bonuses. The Play screen shows the active sprite's gift bonus.
- **Climate stays free:** switching between Temperate, Tropical, Arid, Arctic, and Highland costs no coins. The Studio labels it clearly.

## 2.5.0 additions

- **Crossover wave:** 14 new species. The **Fall Guys-inspired** trio is Fall Bean, Crown Bean, and Hurdle Bean; the **Among Us-inspired** trio is Crewmate, Impostor, and Ghostmate; the **pocket monsters** are Voltling, Emberling, Bulblet, and Bubblet; the **brick builders** are Brickling, Minipal, Brick Dragon, and Space Builder.
- Each crossover has its own palette, gene power, Titan name, type egg, habitat list, hybrid pairs, and original vector silhouette.
- The encyclopedia now holds **248 species** and the Spritepedia has **19 guides**, including the new Crossover sprites guide.

## 2.4.0 additions

- **Rarity play payouts:** a completed game with an active **Rare** sprite adds **2,700 coins**, **Epic** adds **4,000**, **Legendary** adds **6,750**, and **Mythic** adds **10,000**. The game result shows the base coins, rarity bonus, and total separately.
- **Normal and special sprites:** Common and Uncommon sprites keep their normal score payouts; special combos, mutations, and shinies earn the normal payout plus the rarity bonus for their species. Existing gene, habit, finish, day/night, and holiday bonuses still stack.
- The Play screen now shows the active sprite's rarity payout and the full rarity table.

## 2.3.0 additions

- **World Kitchen:** 96 new foods from Africa, Asia, the Middle East, Europe, Latin America, North America, the Caribbean, and Oceania, each with its own price, needs effects, category, and diet affinity. The market now carries **264 foods**.
- **World Kitchen guide:** a new Spritepedia guide groups every regional dish by cuisine and links each one to its pantry card. The Spritepedia now has **18 guides**.
- Existing saves keep their pantry and unlocks; the new dishes are ordinary market stock and require no migration.

## 2.2.0 additions

- **Dash Sprite:** the last missing base Fortnite Sprite item joins the encyclopedia as a normal type egg, with the Three Dashes gene, Afterimage Titan, Neon/Aurora/Grove habitats, and its own silhouette.
- **Fortnite Sprite field guide:** the Spritepedia now catalogs all 27 base sprites and all 189 Gold, Gummy, Galaxy, Holofoil, Cube, Quack, and Gem variants. The variants use the existing finish system rather than duplicating 189 species.
- The encyclopedia now holds **234 species**, and the Spritepedia has **17 guides**.

## 2.1.0 additions

- **Fortnite Chapter 7 Season 3:** The Guardian and The Voidblade, two original Runners headliners.
- **Fortnite Chapter 6:** 40 new species covering all six pass groups — Hunters, Lawless, Galactic Battle, Super, Shock ’N Awesome, and The Simpsons — including the Godzilla Evolved, Outlaw Midas, Dino Megazord, and Springfielder Peely bonus outfits. Superman and Killswitch were already in the encyclopedia. Every new entry has a gene, Titan, type egg, habitat, and signature art.
- The encyclopedia now holds **233 species**, and the Spritepedia has **16 guides**, including a linked Fortnite roster guide for all 42 new sprites.

## 2.0.0 additions

- **Candy sprites & sugar:** 8 candy species (Cotton Candy, Lollipop, Gumball, Jellybean, Choco Bunny, Peppermint, Toffee Taffy, Candy Corn) with genes, Titans, type eggs, habitats, hybrids, and signature art. Ten candy-tagged items build Sugar; at 3 the sprite morphs into a random candy species.
- **Holiday species:** 6 Halloween sprites (Scarecrow, Pumpkin Witch, Mummy, Frankenpal, Black Cat, Candy Cauldron) and 6 Christmas sprites (Holiday Elf, Tinsel Reindeer, Gingerbread, Nutcracker, Snowman, Holly), plus 8 themed foods.
- **Holiday events:** 7 real-calendar holidays with coin multipliers, faster gifts, a daily themed treat on the first check-in, and a Today card showing the active event and countdown to the next.
- **Three new games:** Green Toss (6 check-ins), Candy Crunch (14), and Holiday Lights (20), bringing Play to 9 games. A new Spritepedia guide covers candy, holidays, and all 20 seasonal species; the encyclopedia now holds 191 species and the market 108 foods.

## 1.9.0 additions

- Spritepedia refresh: a new **Animal field notes** guide links all 12 animal species, and species files continue to generate from the same live element data.
- The check-in guide now documents the guaranteed daily pantry food, the every-other-day type quiz, and the first Friday crate of each month (coins, pantry items, one new monthly food, and a free Vault secret).
- The food guide now lists all 265 foods (264 market foods plus the Starpath Feast) and 32 free snacks across all seven categories. The current Anime & Trainer pack adds 60 dishes and 16 snacks.
