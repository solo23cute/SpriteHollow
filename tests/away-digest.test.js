/* While-you-were-away regression.

   Boots the real game on a save whose last tick is three hours old, then reads
   the digest card: one sprite that was out and lost care, one left at home that
   lost none and tucked coins away, one egg already warm enough, and a care
   streak whose last day is too old to continue. The repair button must be on
   the sprite with the most lost care, and pressing it must feed that sprite and
   close the card. A quick reload must not show anything. */

const AWAY_KEY = 'sprite-hollow.save.v2';

const awaySleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function awayDayKey(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

function awaySeed(minutes) {
  const stamp = Date.now() - minutes * 60000;
  return {
    v: 2,
    started: true,
    coins: 60,
    lastTick: stamp,
    savedAt: stamp,
    activeId: 'away-active',
    theme: { scene: 'grove', startGate: false },
    sprites: [
      {
        id: 'away-active',
        name: 'Pip',
        element: 'bloom',
        stage: 'adult',
        level: 20,
        bond: 60,
        needs: { hunger: 90, energy: 90, joy: 90, clean: 90 },
        careStreak: 6,
        careStreakDay: awayDayKey(5),
        atHome: false,
      },
      {
        id: 'away-home',
        name: 'Moss',
        element: 'tide',
        stage: 'adult',
        level: 20,
        bond: 60,
        atHome: true,
        homeCoins: 0,
        needs: { hunger: 100, energy: 100, joy: 100, clean: 100 },
      },
      { id: 'away-egg', name: 'Speckle', element: 'ember', stage: 'egg', hatch: 100 },
    ],
  };
}

function awayFrame() {
  const frame = document.createElement('iframe');
  frame.title = 'Sprite Hollow away digest regression';
  frame.setAttribute('aria-hidden', 'true');
  frame.tabIndex = -1;
  frame.style.cssText = 'position:fixed;width:420px;height:900px;left:-10000px;top:0;border:0';
  document.body.appendChild(frame);
  frame.src = 'index.html';
  return frame;
}

async function awayBoot(frame) {
  const until = Date.now() + 45000;
  while (Date.now() < until) {
    try {
      const doc = frame.contentDocument;
      const shellMounted = doc.getElementById('app')?.children.length > 0;
      const title = doc.querySelector('.boot-screen.sh-title');
      const titleMounted = !!title && title.classList.contains('is-ready');
      const bootDone = !doc.querySelector('.boot-screen') || titleMounted;
      if (doc.readyState === 'complete'
        && frame.contentWindow.eval('typeof state !== "undefined" && typeof App !== "undefined"')
        && bootDone && (shellMounted || titleMounted)) {
        return true;
      }
    } catch (err) { /* the frame is still loading */ }
    await awaySleep(80);
  }
  return false;
}

async function runAwayDigestTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const result = () => ({ pass: checks.length > 0 && checks.every((entry) => entry.ok), checks });

  try {
    localStorage.clear();
    localStorage.setItem(AWAY_KEY, JSON.stringify(awaySeed(180)));

    const frame = awayFrame();
    const booted = await awayBoot(frame);
    check('the game boots with an away save', booted);
    if (!booted) return result();
    const w = frame.contentWindow;
    const doc = frame.contentDocument;
    /* The offline tick can finish just after the shell mounts; give the card its
       watch window instead of reading the DOM at the first frame. */
    let card = doc.querySelector('.away-digest');
    for (let attempt = 0; attempt < 400 && !card; attempt += 1) {
      await awaySleep(100);
      card = doc.querySelector('.away-digest');
    }
    const text = card ? card.innerText : '';

    check('the away digest opens on load', !!card, text.slice(0, 200));
    check('it names the sprite that lost care', text.includes('Pip'), text.slice(0, 200));
    check('it reports the care that drained', text.includes('Food') && text.includes('−'), text.slice(0, 240));
    check('at-home care is not reported as lost', !!card && !text.includes('Moss'), text.slice(0, 240));
    check('the broken care streak is reported', text.toLowerCase().includes('streak'), text.slice(0, 240));
    check('hotel coins accrued are reported', text.toLowerCase().includes('hotel coins'), text.slice(0, 240));
    check('a ready egg is reported', text.toLowerCase().includes('ready to hatch'), text.slice(0, 240));

    const repair = card ? card.querySelector('[data-away-repair]') : null;
    check('the worst sprite gets the repair button',
      !!repair && repair.getAttribute('data-away-repair') === 'away-active',
      repair ? repair.getAttribute('data-away-repair') : 'no button');

    const hungerBefore = w.eval('state.sprites.find(s => s.id === "away-active").needs.hunger');
    const coinsBefore = w.eval('state.coins');
    const spentBefore = w.eval('(state.stats && state.stats.foodSpent) || 0');
    if (repair) repair.click();
    await awaySleep(200);
    const hungerAfter = w.eval('state.sprites.find(s => s.id === "away-active").needs.hunger');
    const coinsAfter = w.eval('state.coins');
    const spentAfter = w.eval('(state.stats && state.stats.foodSpent) || 0');
    check('repairing feeds the worst sprite', hungerAfter > hungerBefore,
      `${Math.round(hungerBefore)} -> ${Math.round(hungerAfter)}`);
    /* The meal is billed at the shelf price. The wallet alone cannot prove it:
       the same tick pays care rewards back (12 coins a level-up), so the repair
       is read off the food ledger, and the wallet only against the most a
       purchase can take out of it. */
    const charged = spentAfter - spentBefore;
    check('the repair is paid for from the purse', charged > 0 && coinsAfter >= coinsBefore - charged,
      `coins ${coinsBefore} -> ${coinsAfter}, charged ${charged}`);
    check('the digest closes after a repair', !doc.querySelector('.away-digest'));

    /* A quick reload is not a homecoming: two minutes of gap must stay quiet. */
    localStorage.setItem(AWAY_KEY, JSON.stringify(awaySeed(2)));
    const quick = awayFrame();
    const quickBooted = await awayBoot(quick);
    check('a quick reload boots', quickBooted);
    if (quickBooted) {
      check('a quick reload stays quiet', !quick.contentDocument.querySelector('.away-digest'),
        quick.contentDocument.querySelector('.away-digest') ? 'digest shown for a 2 minute gap' : '');
    }
  } catch (err) {
    check('away digest regression completed', false, err && err.message ? err.message : String(err));
  }

  return result();
}
