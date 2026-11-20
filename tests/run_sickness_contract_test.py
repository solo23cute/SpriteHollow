#!/usr/bin/env python
"""Sickness contract guard.

The Hollow can catch colds from neglect, food or weather now, which means
four things must stay true no matter how the care screen is restyled:

- every illness has a temperature band a thermometer can report, and a fever
  always starts inside its own band;
- the three care actions exist, charge their listed prices, and a dose is the
  only thing that lowers a temperature;
- the tick is what lets a sprite fall ill and what lets rest cure it, and it
  only runs for living, awake sprites;
- the save keeps `illness`, so closing the app in the middle of a fever does not
  quietly cure it.

    python tests/run_sickness_contract_test.py
"""

import json
import pathlib
import re
import sys

DATA = 'src/sickness-data.js'
LOGIC = 'src/sickness.js'
UI = 'src/screens/sickbay.js'
STATE = 'src/state.js'
HOLLOW = 'src/screens/hollow.js'
LOADING = 'src/screens/loading.js'
UI_CORE = 'src/ui.js'
SPRITES = 'src/sprites.js'
STYLES = 'styles.css'
INDEX = 'index.html'
MANIFEST = 'tools/boot-bundle.json'


def main():
    root = pathlib.Path(__file__).resolve().parent.parent
    data = (root / DATA).read_text(encoding='utf-8')
    breed_data = (root / 'src/data.js').read_text(encoding='utf-8')
    logic = (root / LOGIC).read_text(encoding='utf-8')
    ui = (root / UI).read_text(encoding='utf-8')
    state = (root / STATE).read_text(encoding='utf-8')
    hollow = (root / HOLLOW).read_text(encoding='utf-8')
    ui_core = (root / UI_CORE).read_text(encoding='utf-8')
    sprites = (root / SPRITES).read_text(encoding='utf-8')
    styles = (root / STYLES).read_text(encoding='utf-8')
    index = (root / INDEX).read_text(encoding='utf-8')
    manifest = json.loads((root / MANIFEST).read_text(encoding='utf-8'))
    checks = []

    def check(name, ok, detail=''):
        checks.append((name, bool(ok), detail))

    bands = {
        key: (float(lo), float(hi))
        for key, lo, hi in re.findall(
            r"key: '([a-z]+)',[\s\S]{0,240}?tempMin: ([0-9.]+), tempMax: ([0-9.]+)", data)
    }
    check('five everyday illnesses are defined',
          sorted(bands) == ['chills', 'fever', 'heatstroke', 'sniffles', 'tummy'], ', '.join(sorted(bands)))
    check('every illness starts with a fever worth reporting',
          bool(bands) and all(lo >= 37.4 and hi > lo and hi <= 40 for lo, hi in bands.values()),
          ' '.join(f'{k} {lo}-{hi}' for k, (lo, hi) in sorted(bands.items())))
    check('a dose always lowers the temperature',
          bool(re.search(r'DOSE_CURE|doseDrop', data))
          and all(float(v) > 0 for v in re.findall(r'doseDrop: ([0-9.]+)', data)),
          ', '.join(re.findall(r'doseDrop: ([0-9.]+)', data)))
    check('curing takes three doses of medicine',
          'CURE_DOSES: 3' in data)
    check('medicine is the cheap route and the clinic the sure one',
          int(re.search(r'MEDICINE_COST: (\d+)', data).group(1))
          < int(re.search(r'DOCTOR_COST: (\d+)', data).group(1)),
          'medicine ' + re.search(r'MEDICINE_COST: (\d+)', data).group(1)
          + ', clinic ' + re.search(r'DOCTOR_COST: (\d+)', data).group(1))
    check('the illness sanitiser drops unknown keys and clamps the reading',
          'function normalizeIllness' in data
          and 'ILLNESSES[raw.key]' in data
          and 'clamp(temp, 35, 42)' in data,
          'bad save data cannot invent a sickness')
    check('the reading has four tones',
          all(tone in data for tone in ("'High fever'", "'Fever'", "'A little warm'", "'Normal'")))
    check('an illness keeps only what something reads',
          all(field in logic for field in ('key: chosen,', 'temp: Math.round(temp * 10) / 10,', 'doses: 0,')))

    check('the thermometer, medicine and clinic are care actions',
          all(fn in logic for fn in ('checkTemperature(id)', 'medicine(id, quality = 1)', 'doctorVisit(id, quality = 1)')))
    check('a healthy sprite rejects medicine and a clinic visit',
          logic.count("reason: 'well'") >= 2)
    check('medicine charges its listed price',
          'addCoinsRaw(-SICKNESS_RULES.MEDICINE_COST)' in logic)
    check('the clinic charges its listed price once',
          logic.count('addCoinsRaw(-SICKNESS_RULES.DOCTOR_COST)') == 1)
    check('a dose spends a dose and lowers the fever',
          's.illness.doses = Math.min(9' in logic
          and 'info.doseDrop * pour' in logic)
    check('the clinic cures and restores the needs',
          'Sickness.cure(s);' in logic and '60 + 25 * care' in logic)
    check('the thermometer has a cooldown',
          'TEMP_COOLDOWN_MS' in data and 'cooled: true' in logic)
    check('eggs and retired sprites cannot be infected',
          "sprite.stage === 'egg' || sprite.retired" in logic)

    check('the tick is what lets a sprite fall ill',
          "Sickness.tick(s, min)" in state and 'ONSET_MINUTES' in data)
    check('food can carry its own illness risk',
          'FOOD_SICKNESS_PATTERNS' in data
          and 'foodRisk(' in logic and 'foodCheck(' in logic,
          'hot, cold, questionable and rich foods are classified')
    check('every feed path checks the meal',
          state.count('const illness = catchFoodSickness(s,') == 3,
          'feed, feedStock and feedSnack share one roll')
    check('weather is an exposure as well as an onset modifier',
          'weatherRisk(' in logic and 'weatherCheck(' in logic
          and 'WEATHER_EXPOSURE_MINUTES' in data,
          'outside, worn-down sprites build exposure in harsh air')
    check('the heat illness is season-aware',
          'heatstroke' in data and 'heatstroke: 3' in data)
    check('time at home is what lets a fever break',
          "Sickness.tick(s, min, { home: true })" in state)
    check('a cured sprite is announced', 'is feeling better' in state)
    check('a sick sprite is drawn under the weather',
          "if (sprite.illness) return 'grump';" in sprites)
    check('the mood pill names the sickness',
          'mood-pill sick' in ui_core and 'Sickness.isSick' in ui_core)

    check('the save keeps a sprite illness',
          'illness: normalizeIllness(s.illness)' in state and 'illness: null' in state)
    check('new care stats are declared on a fresh save',
          all(key in state for key in ('temps: 0, medicines: 0, doctorVisits: 0, colds: 0, cured: 0')))

    check('the Hollow has an always-visible health chip',
          'data-health' in hollow and 'data-health-label' in hollow
          and 'healthChipText' in ui)
    check('the chip reads the temperature in Fahrenheit and the illness',
          "tempText(Sickness.temperature(sprite))" in ui and '${temp} · Sick' in ui
          and 'function fahrenheit' in data and 'function tempText' in data
          and 'tempText(result.temp)' in ui)
    check('the chip opens the sick bay',
          'openSicknessSheet(s.id' in hollow)
    check('the chip updates when the sprite recovers',
          'healthChipText(s)' in hollow and "classList.toggle('is-sick'" in hollow)
    check('the sheet reads, doses and sends to the clinic',
          'Actions.checkTemperature(s.id)' in ui and 'openMedicineGame(s.id' in ui
          and 'openDoctorGame(s.id' in ui)
    check('the clinic has a breed-weighted scale and a weighing game',
          'const PuffleWeight' in logic and 'PuffleWeight.forSprite' in ui
          and 'BREED_WEIGHTS' in breed_data
          and 'openWeighGame(s.id' in ui and 'window.HealthCare = { openSicknessSheet, openMedicineGame, openDoctorGame, openWeighGame }' in ui
          and 'data-weigh-place' in ui and 'data-weigh-reveal' in ui,
          'breed base × stage × size, with a counterweight-to-balance game')
    check('the medicine game pours the rule\'s three spoonfuls',
          'const total = SICKNESS_RULES.CURE_DOSES;' in ui
          and 'Actions.medicine(s.id, pour)' in ui)
    check('the clinic run walks over before treating',
          'data-clinic-walk' in ui and 'const steps = 5;' in ui
          and 'Actions.doctorVisit(s.id, quality)' in ui)
    check('the clinic offers the illness its own remedies',
          'info.remedies[round % info.remedies.length]' in ui)
    # The games score their own runs. The flow test drives both through the DOM,
    # so these pin the rules it leans on: a pour is worth what its timing says,
    # the band only sits where the marker can reach it, and the clinic scores the
    # treatments it counted as right.
    check('a pour is scored by where the marker stopped',
          'const inside = centre >= bandRect.top && centre <= bandRect.bottom;' in ui
          and 'near ? 0.6 : 0.25' in ui
          and 'Actions.medicine(s.id, pour)' in ui,
          'inside 1, near 0.6, missed 0.25')
    check('the green band is only placed inside the marker sweep',
          'gauge.clientHeight' in ui
          and '--med-sweep-start' in ui and '--med-sweep-end' in ui
          and '--med-sweep-start' in styles and '--med-sweep-end' in styles
          and 'var(--med-sweep-start' in styles,
          'one sweep, drawn by the keyframes and read by retarget()')
    check('the clinic counts right treatments and scores the visit',
          'const quality = right / rounds;' in ui
          and 'Actions.doctorVisit(s.id, quality)' in ui
          and 'if (good) {' in ui and 'right += 1' in ui)
    check('three rounds offer one remedy and two decoys',
          'const rounds = 3;' in ui and 'shuffled(info.decoys).slice(0, 2)' in ui,
          'a round is never all cures or all decoys')
    # The care loop beyond one sprite: the weather, the season and the rest of
    # the Hollow all feed the onset dice, a pour pays for its timing, and the
    # dock makes a spreading cold visible.
    check('the tick reads the weather before it blames a chill',
          'const weather = typeof currentWeather' in logic
          and 'const chill = weather' in logic,
          'the onset branch cannot throw a ReferenceError')
    check('a sick Hollow is a catching Hollow',
          'CONTAGION_RISK' in data and 'contagionRisk(' in logic
          and 'Sickness.sickCount(sprite.id)' in logic)
    check('the seasons pick which cold is going around',
          'ILLNESS_SEASON_WEIGHT' in data and 'function pickIllness' in data
          and 'pickIllness(Sickness.seasonKey()' in logic,
          'winter leans to sniffles and chills, summer to tummy')
    check('a pour pays for its timing',
          'Math.round(3 + 3 * pour)' in logic
          and 'Math.round((1 + 1.5 * pour) * 10) / 10' in logic,
          'xp and bond scale with the pour, not the tap count')
    check('the dock counts a spreading cold',
          'data-sick-count' in hollow and 'sicknessSickBadge' in ui)
    check('the sick bay carries no dead hooks',
          'animationiteration' not in ui and 'opts.onChange' not in ui
          and 'sicknessNow' not in logic and 'DOSE_COOLDOWN_MS' not in data
          and 'lastDoseAt' not in data and 'since:' not in data,
          'no no-op listeners, unused hooks or a cooldown that never fires')
    check('the clinic names its cooldown',
          "visit.reason === 'cooled'" in ui and 'try again in' in ui,
          'a cooling clinic no longer reads as a healthy sprite')
    check('both games are exposed for the page tests',
          'window.HealthCare' in ui and 'window.Sickness' in logic)

    # A season of treating colds has to leave a mark the player can see: the
    # tick has been counting colds, cures, readings, doses and visits into the
    # save since the sick bay shipped, and nothing ever read them back.
    check('the sick bay shows the record it has been keeping',
          'stats.colds' in ui and 'data-sick-record' in ui
          and 'sicknessRecordLine' in ui,
          'colds, cures, readings, doses and visits')
    check('the sick bay names the season it is in',
          'data-sick-season' in ui and 'sicknessSeasonNote' in ui
          and 'Sickness.seasonRisk' in ui)
    # Winter is the season the sick bay fills. The factor is read through
    # seasonOf(), so a manual season counts, and onsetChance is a pure function
    # so the difference can be tested without waiting on Math.random.
    risk = dict(re.findall(r'(winter|autumn|spring|summer): ([0-9.]+)', data))
    check('the season changes how catching a cold goes',
          risk and float(risk['winter']) > float(risk['summer'])
          and float(risk['spring']) == 1,
          ' '.join(f'{key} {value}' for key, value in risk.items()))
    check('the onset dice take the season in',
          'onsetChance(minutes, season, chill, contagion = 0)' in logic
          and 'Sickness.onsetChance(span, Sickness.seasonKey(), chill' in logic
          and 'Sickness.seasonRisk(season)' in logic,
          'one chance, used by the tick')
    # The card is the first thing a keeper sees after a reload; a fever should
    # not be waiting behind four meadow chores.
    card = (root / LOADING).read_text(encoding='utf-8')
    check('the loading card names a sick sprite',
          'cardLine(sprite)' in logic and 'Sickness.cardLine(s)' in card
          and 'sickLine || HOLLOW_LOAD_LINES[0]' in card
          and 'lineEl && !sickLine' in card,
          'the illness takes the status line')

    check('the sick bay is styled',
          all(selector in styles for selector in ('.sick-stage', '.thermo-fill', '.med-marker', '.clinic-track', '.chip.health-chip', '.weigh-scene', '.weigh-beam', '.weigh-slider')))
    check('Calm only slows the medicine pour',
          'html.reduce-motion .med-marker { animation-duration: 2.8s; }' in styles)
    # This was a literal 4.13.31 pin and silently went stale the next time the
    # stylesheet moved, which left the guard red for a reason that had nothing to
    # do with the sick bay. A floor cannot go stale: the link must still be
    # cache-busted, and never older than the release that shipped the sick bay.
    buster = re.search(r'styles\.css\?v=(\d+)\.(\d+)\.(\d+)', index)
    check('the stylesheet cache-buster is never older than the sick bay',
          buster is not None
          and tuple(int(part) for part in buster.groups()) >= (4, 13, 31),
          'styles.css?v=' + ('.'.join(buster.groups()) if buster else 'missing'))
    scripts = [entry.get('src', '').split('?')[0] for entry in manifest.get('scripts', [])]
    check('the new scripts load in the right order',
          DATA in scripts and LOGIC in scripts and UI in scripts
          and scripts.index(DATA) < scripts.index(STATE) < scripts.index(LOGIC)
          and scripts.index(HOLLOW) < scripts.index(UI),
          f'{scripts.index(DATA)} < {scripts.index(STATE)} < {scripts.index(LOGIC)}')

    failed = [name for name, ok, _ in checks if not ok]
    for name, ok, detail in checks:
        print(('PASS ' if ok else 'FAIL ') + name + (f' — {detail}' if detail else ''))
    print('OVERALL: ' + ('PASS' if not failed else 'FAIL'))
    return 0 if not failed else 1


if __name__ == '__main__':
    sys.exit(main())
