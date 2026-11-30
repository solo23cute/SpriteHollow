#!/usr/bin/env python
"""Static guards for the feature pass: scores, full-screen menus, seasons, Vault.

Runtime behaviour lives in tests/run_feature_flow_test.py; this file pins the
wiring, the counts and the class names that the browser test cannot see when a
piece is simply missing from a file.

    python tests/run_feature_contract_test.py
"""

import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
checks = []


def check(name, ok, detail=''):
    checks.append((name, bool(ok), str(detail or '')))


def read(rel):
    return (ROOT / rel).read_text(encoding='utf-8')


score_src = read('src/game-scores.js')
state_src = read('src/state.js')
games_src = read('src/games.js')
hollow_src = read('src/screens/hollow.js')
play_src = read('src/screens/play.js')
farwild_src = read('src/farwild.js')
farwild_data_src = read('src/data-farwild.js')
farwild_screen_src = read('src/screens/farwild.js')
band_src = read('src/screens/band-table.js')
band_data_src = read('src/data-band-table.js')
data_src = read('src/data.js')
util_src = read('src/util.js')
vault_src = read('src/data-vault.js')
weekly_src = read('src/weekly-challenge.js')
sports_src = read('src/games-sports.js')
walk_src = read('src/games-walk.js')
wave_src = read('src/wave-rewards.js')
quests_src = read('src/screens/quests.js')
styles = read('styles.css')
home_styles = read('styles-hollow-home.css')
index = read('index.html')
manifest = json.loads(read('tools/boot-bundle.json'))

check('the score record module is its own file',
      all(name in score_src for name in ('function sanitize', 'function record', 'function best', 'GameScores')))
check('the score module clamps junk instead of trusting the save',
      'cleanScore(row.best)' in score_src and 'MAX_GAMES' in score_src and '/^[a-z0-9_-]{1,32}$/i' in score_src)

scripts = [entry.get('src', '').split('?')[0] for entry in manifest.get('scripts', [])]
check('the score module loads before state.js',
      'src/game-scores.js' in scripts and 'src/state.js' in scripts
      and scripts.index('src/game-scores.js') < scripts.index('src/state.js'),
      str(scripts.index('src/game-scores.js')) + ' < ' + str(scripts.index('src/state.js')))

check('the save has a score table', 'gameScores: {},' in state_src)
check('a loaded save sanitizes its score table',
      'GameScores.sanitize(parsed.gameScores)' in state_src)
check('every finished game records its score',
      'GameScores.record(state, game, score)' in state_src)
check('sports and trails are scored on the same table',
      'GameScores.record(state, game, score)' in state_src
      and 'GameScores.record(state, route, score || steps)' in state_src
      and 'bestScore: sportRecord.best' in state_src
      and 'bestScore: walkRecord.best' in state_src)
check('the result carries the best back to the game',
      all(field in state_src for field in ('bestScore: scoreRecord.best', 'newBest: scoreRecord.isBest')))
check('the save-only health of a game record cannot be raised by a caller',
      'GameScores.record(state, game, score)' in state_src and 'score: scoreRecord.last' in state_src)

check('the game shell has a best stat', 'data-best' in games_src and 'gstat-best' in games_src)
check('the shell fills the best from the save', 'GameScores.best(state, kind)' in games_src)
check('the result card names the best and a new record',
      '🏅 Best ${record.bestLine}' in games_src and '✨ New best!' in games_src)
# Sports and trails record their own best now, so their panels have to say it
# too. One helper, three panels: a copy per panel is how one of them ends up
# silent after the next change.
check('the arcade, sports, trail and duel panels share one best line',
      'function bestChips(record, score)' in games_src
      and 'function card(save, key, score)' in score_src
      and 'bestChips(record, score)' in games_src
      and 'bestChips(bestRecord, data.score)' in sports_src
      and 'bestChips(bestRecord, recordScore)' in walk_src
      and 'bestChips(duelRecord)' in quests_src)
# The Club games also printed a best line from their own reward chips, so one
# result card showed two bests and two new-best badges.
check('a Club result prints no second best line',
      '<span class="chip">🏅 best ${best}</span>' not in wave_src and '✨ New best</span>' not in wave_src)
# The panels pass `kind`; the action reads `game` and defaults to hoop, so every
# sport was recording its best on hoop's row.
check('a sport records under the sport that was played',
      'const gameKind = data.game || data.kind;' in sports_src
      and 'game: gameKind' in sports_src,
      'the panel and the action name the same key')

check('the Hollow sends every sprite home', 'sendAllHome()' in state_src and 'data-send-all-home' in hollow_src)
check('the all-home button reports what happened',
      'went home to rest' in hollow_src and 'already home for the day' in hollow_src)

check('menus fill the screen',
      '.overlay > .sheet' in styles and '.overlay > .modal' in styles and 'height: 100dvh' in styles)

# The shell, its menus and the toast must use one measured viewport. A fixed
# overlay or a 100dvh sheet follows the layout viewport and its bottom edge
# disappears under a phone toolbar or keyboard even when the shell is correct.
check('menus stay inside the measured viewport',
      re.search(r'\.app\s*\{[^}]*height:\s*var\(--vp-h\);[^}]*max-height:\s*var\(--vp-h\)', styles)
      is not None
      and re.search(r'\.overlay > \.sheet,\s*\.overlay > \.modal\s*\{[^}]*height:\s*100%;[^}]*max-height:\s*100%;',
                    styles) is not None
      and re.search(r'\.overlay > \.sheet[^{]*\{[^}]*height:\s*100dvh', styles) is None
      and re.search(r'\.overlay > \.modal[^{]*\{[^}]*height:\s*100dvh', styles) is None
      and '.overlay { position: absolute; inset: 0; }' in styles,
      'menus are absolute in the measured portal; the shell uses --vp-h')

# A phone's visible height changes with a browser toolbar or keyboard, and the
# bottom inset can be a gesture area the CSS env() cannot see in the WebView.
# Every full-screen surface reads one measured viewport, and a toast clears the
# care dock instead of using a fixed offset that lands on its buttons.
ui_src = read('src/ui.js')
check('full-screen surfaces share one measured viewport',
      'var(--dock-h)' in styles
      and '.overlay, .overlay.center { height: 100%; max-height: 100%; }' in home_styles
      and 'visualViewport' in ui_src
      and "setProperty('--vp-h'" in ui_src
      and "setProperty('--dock-h'" in ui_src,
      '--vp-h from visualViewport; toast clears --dock-h')
# Full screen is not the same as edge to edge: on a 1440px window the sheet's
# header and its button rows ran the whole width while its body sat in a 720px
# column, so one sheet had two measures. The frame stays full-bleed; every
# direct child is capped, so the heading, the body and the buttons line up.
check('a full-screen menu keeps one readable column',
      re.search(r'\.sheet > \*\s*\{[^}]*width: 100%;[^}]*max-width: 720px;[^}]*margin-inline: auto;',
                home_styles) is not None,
      'the sheet stays full screen, its content is capped')
check('the best stat is styled and degrades on narrow phones',
      '.gstat-best' in styles and '@media (max-width: 380px)' in styles)

# A level-up result is taller than a phone with its toolbar showing. It cannot
# centre that overflow in a hidden flex panel: that puts the heading above the
# scrollport and Keep growing below it, so neither end can be reached.
check('the level-up result scrolls instead of clipping',
      re.search(r'\.overlay\.overlay-evo \.evo-seq\s*\{[^}]*overflow-y:\s*auto', styles) is not None
      and re.search(r'\.overlay\.overlay-evo \.evo-seq\.is-result\s*\{[^}]*justify-content:\s*flex-start', styles) is not None
      and 'justify-content: safe center' in styles,
      'safe centre falls back to the top when the panel overflows')

check('menus stay in the measured shell, not the layout viewport',
      re.search(r'\.sheet\s*\{[^}]*position:\s*absolute;', styles) is not None
      and re.search(r'\.sheet\s*\{[^}]*position:\s*fixed;', styles) is None,
      'a fixed sheet reaches under the browser toolbar')
check('the challenge event row is styled', '.weekly-event' in styles)

season_block = data_src[data_src.find('const SEASONS = {'):data_src.find('const SEASON_KEYS')]
check('four seasons follow the calendar',
      re.search(r"^const CALENDAR_SEASONS = \['spring', 'summer', 'autumn', 'winter'\]", data_src, re.M) is not None,
      'the manual seasons are not calendar candidates')
check('only the calendar seasons carry months', season_block.count('months: [') == 4,
      str(season_block.count('months: [')) + ' season(s) with months')
check('the calendar seasons keep their months',
      all(re.search(r"months: \[[0-9, ]+\]", season_block) for _ in ('spring', 'summer', 'autumn', 'winter')))
season_pools = re.findall(r"^  (\w+): \{[^\n]*weather: (\[[^\]]*\])", season_block, re.M)
check('every season names a weather pool', len(season_pools) == 11, str(len(season_pools)))
# The pause at the end of the season picker is a mode, not a season: it stays
# out of SEASONS so no season loop has to special-case it.
check('the season pause is a mode, not a season',
      'const SEASON_OFF = {' in data_src and "SEASON_OFF" in util_src
      and "state.world.season === 'off'" in util_src,
      'the picker pause returns its own light')

week_block = vault_src[vault_src.find('const VAULT_WEEK_DEFS = ['):vault_src.find('const VAULT_MONTH_EXTRA_KEYS')]
week_count = len(re.findall(r"^  \['vault_\w+',", week_block, re.M))
check('twelve weekly relays rotate', week_count == 12, str(week_count))
# A field shift once put the window label where the palette belongs, so every
# relay rendered near-black. A palette has to be four real colours.
palettes = re.findall(r"\[(?:'#[0-9a-fA-F]{6}', ){3}'#[0-9a-fA-F]{6}'\]", vault_src)
check('every rotating keeper has a four-colour palette', len(palettes) == 36, str(len(palettes)))
check('a second monthly keeper exists',
      'VAULT_MONTH_EXTRA_DEFS' in vault_src and 'VAULT_MONTH_EXTRA_KEYS[cal.month]' in vault_src)
check('both monthly doors are installed',
      'VAULT_MONTH_EXTRA_DEFS.forEach((def, month) => install(def' in vault_src)
check('both monthly doors open together',
      'VAULT_MONTH_EXTRA_KEYS[cal.month], VAULT_WEEKLY_KEYS[cal.activeCycle]].filter(Boolean)' in vault_src)

check('four biweekly events rotate', len(re.findall(r"key: '(?:goldrush|starlight|bondfair|goldmedals)'", weekly_src)) == 4)
check('the event is derived from the fortnight', 'function biweekIndex' in weekly_src and 'function eventFor' in weekly_src)
check('the challenge progress carries the event', 'event,\n    };' in weekly_src)
check('an event can make the medals easier', 'medalScale' in weekly_src and 'medalFrom(best, medals)' in weekly_src)
check('the challenge game pays the event boosts',
      'liveEvent.coinBoost' in state_src and 'liveEvent.xpBoost' in state_src and 'liveEvent.bondBonus' in state_src)
check('the play card shows the event and per-game bests',
      'data-weekly-event' in play_src and 'bestChip' in play_src)

check('a record pays a capped bonus',
      'function bonus(' in score_src and 'GameScores.bonus' in state_src
      and 'bestBonus' in state_src and 'GameScores.bonus(score)' in games_src)
# The arcade was the only path that paid for a new best, so a golf or trail
# record was worth less than a catch record for no stated reason.
check('a new best pays on trails and sports too',
      'GameScores.bonus(score || steps)' in state_src
      and 'GameScores.bonus(score)' in state_src
      and 'bestBonus' in walk_src and 'bestBonus' in sports_src)
# A duel already pays coins and season charges when it ends; its score line
# records a best for display, and nothing else.
check('the duel records a best without a payout',
      "GameScores.record(state, 'duel', score)" in state_src
      and 'recordDuel' in quests_src)
check('the records sheet shows the last run',
      'GameScores.last(state, key)' in play_src and '.record-last' in styles)
check('the challenge card shows the lifetime best',
      'GameScores.best(state, weekly.game)' in play_src)
check('the result preview includes the live event boost',
      'WeeklyChallenge.eventFor()' in games_src and 'boost.coinBoost' in games_src)
check('the play screen has a records sheet',
      'function openRecordsSheet' in play_src and 'data-records' in play_src
      and 'data-record-row' in play_src and '.record-row' in styles)
check('the play hub opens the Band Table',
      'data-bandtable' in play_src and 'openBandTable()' in play_src,
      'endgame is reachable from Play, not only the tier ladder')
check('the Band Table rotates one deterministic weekly rule',
      'BAND_TABLE_WEEKLY' in band_data_src and 'function bandTableWeeklyModifier' in band_data_src
      and 'bandTableWeeklyModifier' in band_src,
      'five rules, no clock state in the save')
check('the Farwild expansion has pens, apiaries, bosses and codex rewards',
      all(word in farwild_data_src for word in ('FARWILD_PEN_CAP', 'FARWILD_CODEX_REWARDS', 'farwildSectorBoss', 'farwildPlanetHasHive'))
      and all(word in farwild_src for word in ('keepBees(', 'faceBoss(', 'claimCodex(', 'shareText(')),
      'data owns the rules; actions own the state')
check('every Farwild loop is reachable from its screen',
      all(selector in farwild_screen_src for selector in ('data-fw-pen', 'data-fw-bees', 'data-fw-boss', 'data-fw-codex', 'data-fw-share')),
      'field journal exposes the expansion')
check('band trials can be played from the keyboard',
      'aria-keyshortcuts="1"' in band_src and "'1': 'strike'" in band_src
      and "'3': 'guard'" in band_src and 'aria-valuenow' in band_src,
      '1/2/3 stances and progressbar semantics')
check('a lost band trial can retry without dodging the loss',
      '↻ Try again' in band_src and 'Actions.recordBandTrial(trial.key, mode, score, false)' in band_src,
      'the retry files the loss before reopening the trial')
# The treeline the splash and the loading card draw is the one the Habitat scene
# paints: the stage reads the exported geometry instead of drawing a grove of
# its own, so the sky that loaded the Hollow is the sky it opens on.
check('the Habitat scene reuses the splash treeline',
      'titleScreenScene.grove' in hollow_src and 'stage-grove' in hollow_src
      and 'sh-grove-tree' not in hollow_src and '.stage-grove .sh-grove' in styles)
check('send all home can be undone',
      'undoSendAllHome()' in state_src and 'canUndoSendAllHome' in hollow_src
      and 'data-undo-home' in hollow_src)
check('the fortnight counts down and names the next',
      'daysLeft' in weekly_src and 'event.daysLeft' in play_src
      and 'event.next.icon' in play_src)
check('a season shows the weather it brings',
      'season.weather.map' in hollow_src and 'skies.map((w) => w.icon)' in hollow_src)
check('a full-screen menu keeps its scroll',
      'overscroll-behavior: contain' in styles)

# A literal 4.13.31 pin (the same one the sickness contract carried) went stale
# the next time the stylesheet moved and left this guard permanently red — a
# guard nobody can green stops reporting. A floor cannot go stale.
buster = re.search(r'styles\.css\?v=(\d+)\.(\d+)\.(\d+)', index)
check('the stylesheet cache-buster is never older than the full-screen menus',
      buster is not None and tuple(int(part) for part in buster.groups()) >= (4, 13, 31),
      'styles.css?v=' + ('.'.join(buster.groups()) if buster else 'missing'))

failed = [name for name, ok, _ in checks if not ok]
for name, ok, detail in checks:
    print(('PASS ' if ok else 'FAIL ') + name + (f' — {detail}' if detail else ''))
print('OVERALL: ' + ('PASS' if not failed else 'FAIL'))
sys.exit(1 if failed else 0)
