/* Android system reminders. The WebView keeps no state while the app is
   closed, so the summary is written on the way out and posted by a native
   alarm a couple of hours later. Falls back silently in a plain browser. */

const Notifier = {
  native() {
    return typeof window !== 'undefined'
      && window.Notifier
      && typeof window.Notifier.schedule === 'function'
      ? window.Notifier
      : null;
  },

  enabled() {
    return typeof state === 'undefined' || !state.theme || state.theme.reminders !== false;
  },

  /* Everything the Today card lists, in one notification line. */
  summary() {
    const rows = [];
    if (typeof currentCheckinSlot === 'function') {
      const win = currentCheckinSlot();
      if (win && !win.claimed) rows.push(`Check in during the ${String(win.label).toLowerCase()} window`);
    }
    const words = { hunger: 'hungry', energy: 'sleepy', joy: 'bored', clean: 'grubby' };
    const needy = (typeof grownSprites === 'function' ? grownSprites() : [])
      .filter((s) => s && !s.asleep && s.needs)
      .map((s) => {
        const low = typeof Voice !== 'undefined' && Voice.lowestNeed ? Voice.lowestNeed(s) : null;
        return low && low.value < 30
          ? { name: displayName(s), word: words[low.key] || 'needs care', value: low.value }
          : null;
      })
      .filter(Boolean)
      .sort((a, b) => a.value - b.value);
    needy.slice(0, 3).forEach((n) => rows.push(`${n.name} is ${n.word}`));
    if (needy.length > 3) rows.push(`and ${needy.length - 3} more need care`);
    if (!rows.length) return null;
    return {
      title: 'Sprite Hollow',
      body: `${rows.join(' · ')}. Tap to look after them.`,
    };
  },

  arm() {
    if (!this.enabled()) return false;
    const n = this.native();
    if (!n) return false;
    const s = this.summary();
    if (!s) {
      try { n.cancel(); } catch { /* no alarm to clear */ }
      return false;
    }
    const minutes = Number(state.theme.reminderMinutes) || 120;
    try { n.schedule(s.title, s.body, minutes); return true; } catch { return false; }
  },

  clear() {
    const n = this.native();
    if (!n || typeof n.cancel !== 'function') return;
    try { n.cancel(); } catch { /* nothing pending */ }
  },

  ask() {
    const n = this.native();
    if (!n || typeof n.ask !== 'function') return;
    try { n.ask(); } catch { /* permission dialog unavailable */ }
  },
};
