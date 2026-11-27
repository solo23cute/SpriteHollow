/* A shifted clock for the suites whose behaviour depends on the calendar.
 *
 * Date.now() starts at the injected instant and then runs at the real rate, so
 * a run can pin "today" without stopping timers. A frozen clock would stall the
 * loading screen, which measures progress as Date.now() - start.
 *
 * The runner injects this file before any game script with the instant in
 * window.__SH_TEST_CLOCK__ (tests/run_page_test.py, clock=...). A page may also
 * load it directly and set that global, and then call TestClock.advance().
 *
 * Only Date is replaced. performance.now() stays real: animation budgets are
 * measured against it and never against the wall calendar.
 */
(() => {
  if (window.TestClock) return;
  const RealDate = Date;
  const pinned = Number(window.__SH_TEST_CLOCK__);
  /* The shift is fixed by an instant the runner recorded, not by this document's
   * own load time: the harness page and the game iframe must report the same
   * "now", or a save written by one lands in the other's future. */
  const shift = pinned - (Number(window.__SH_TEST_CLOCK_REAL__) || RealDate.now());
  let offset = 0;

  const current = () => (pinned ? RealDate.now() + shift : RealDate.now()) + offset;

  function ClockDate(...args) {
    if (!new.target) return new RealDate(current()).toString();
    return args.length ? new RealDate(...args) : new RealDate(current());
  }
  ClockDate.prototype = RealDate.prototype;
  ClockDate.now = () => current();
  ClockDate.parse = RealDate.parse;
  ClockDate.UTC = RealDate.UTC;
  Object.setPrototypeOf(ClockDate, RealDate);

  window.TestClock = {
    pinned: Boolean(pinned),
    now: current,
    /* Move the calendar forward without waiting: minutes of cooldown, a new
     * day, a new week. Only meaningful when the runner pinned an instant. */
    advance(ms) { offset += Number(ms) || 0; },
    reset() { offset = 0; },
  };

  if (pinned) window.Date = ClockDate;
})();
