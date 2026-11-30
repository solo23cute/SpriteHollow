/* Install and update nudges.

   The hosted build shows two nudges: "keep it on your home screen" and "a new
   version is ready". Both used to be fixed to the bottom edge and could appear
   together, which on a phone puts them over the care dock and the tab bar. This
   suite pins the fix: at most one is ever in the document, it sits clear of the
   tab bar and of the care dock, the screen reserves its height, and dismissing
   one releases the next. */

async function runInstallChipsTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const rect = (el) => {
    if (!el) return null;
    const box = el.getBoundingClientRect();
    return { top: Math.round(box.top), bottom: Math.round(box.bottom), left: Math.round(box.left), right: Math.round(box.right), height: Math.round(box.height) };
  };
  const nudge = () => window.dispatchEvent(Object.assign(new Event('beforeinstallprompt'), { prompt: () => Promise.resolve() }));

  try {
    /* The harness resolves while the boot screen is still leaving. */
    for (let i = 0; i < 90 && !document.querySelector('.tabbar'); i += 1) await sleep(100);
    await sleep(250);
    const bar = document.querySelector('.tabbar');

    add('the game is mounted before the nudges are measured', !!bar, bar ? 'tab bar present' : 'no tab bar');

    nudge(); nudge();
    await sleep(250);
    let chips = [...document.querySelectorAll('.sh-chip')];
    add('two nudges show one chip at a time', chips.length === 1,
      `${chips.length} chip${chips.length === 1 ? '' : 's'} in the document`);

    chips = [...document.querySelectorAll('.sh-chip')];
    const first = chips[0];
    const chipBox = rect(first);
    const barBox = rect(bar);
    add('the chip sits clear of the tab bar',
      !!chipBox && !!barBox && chipBox.bottom <= barBox.top,
      chipBox && barBox ? `chip ${chipBox.top}–${chipBox.bottom} · bar ${barBox.top}–${barBox.bottom}` : 'missing rects');

    const dockBox = rect(document.querySelector('.care-dock, .hollow-quick-care'));
    add('the chip sits clear of the care dock when one is shown',
      !dockBox || (chipBox && chipBox.bottom <= dockBox.top),
      dockBox && chipBox ? `chip ${chipBox.bottom} · dock ${dockBox.top}` : 'no care dock on this screen');

    const screen = document.querySelector('.screen');
    const pad = screen ? parseInt(getComputedStyle(screen).paddingBottom, 10) || 0 : 0;
    add('the screen reserves room under the chip',
      document.body.classList.contains('sh-chips-open') && pad >= 150,
      `padding-bottom ${pad}px · body marked ${document.body.classList.contains('sh-chips-open')}`);

    /* Dismissing the visible one must release the queued one, not reveal both. */
    first?.querySelector('.sh-x')?.click();
    await sleep(250);
    const second = [...document.querySelectorAll('.sh-chip')];
    add('dismissing one releases the next', second.length === 1 && second[0] !== first,
      `${second.length} chip${second.length === 1 ? '' : 's'} after dismiss`);

    second[0]?.querySelector('.sh-x')?.click();
    await sleep(250);
    const shelf = document.getElementById('sh-chips');
    add('the shelf leaves the screen once the queue is empty',
      document.querySelectorAll('.sh-chip').length === 0
        && !document.body.classList.contains('sh-chips-open')
        && (!shelf || getComputedStyle(shelf).display === 'none'),
      shelf ? `display ${getComputedStyle(shelf).display}` : 'shelf never created');

    /* Hit-test the controls the chip is supposed to leave alone. */
    nudge();
    await sleep(250);
    const controls = [...document.querySelectorAll('.care-dock button, .hollow-quick-care button, .tabbar button')].filter((el) => {
      const box = el.getBoundingClientRect();
      return box.width > 0 && box.height > 0 && box.top >= 0 && box.bottom <= innerHeight;
    });
    const covered = controls.filter((el) => {
      const box = el.getBoundingClientRect();
      const hit = document.elementFromPoint(Math.round(box.left + box.width / 2), Math.round(box.top + box.height / 2));
      return !!hit && !!hit.closest && !!hit.closest('#sh-chips');
    });
    add('no care or navigation control is under the chip',
      covered.length === 0,
      covered.length ? covered.map((el) => el.getAttribute('aria-label') || el.textContent.trim()).slice(0, 4).join(' · ') : `${controls.length} controls hit-tested`);
  } catch (error) {
    add('suite ran without throwing', false, error && error.message ? error.message : String(error));
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}

if (typeof window !== 'undefined') window.runInstallChipsTest = runInstallChipsTest;
