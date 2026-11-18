/* Bond chapters: pure chapter/tone math plus one live shared-house shelf. */

async function runBondChaptersTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const waitFor = async (probe, label, timeout = 12000) => {
    const start = Date.now();
    let lastError = null;
    while (Date.now() - start < timeout) {
      try {
        const value = probe();
        if (value) return value;
      } catch (err) {
        lastError = err;
      }
      await sleep(50);
    }
    throw new Error(`timed out waiting for ${label}${lastError ? ` (${lastError.message})` : ''}`);
  };
  const textOf = (node) => (node && node.textContent ? node.textContent.trim() : '');

  try {
    const H = globalThis.BondChapters;
    add('the pure bond chapter builder is exported', !!H);
    if (!H) return { pass: false, checks };

    const chapters = H.CHAPTERS;
    add('there are exactly three household chapters', chapters.length === 3, chapters.map((chapter) => chapter.id).join(' · '));
    add('the chapters unlock at 150, 300 and 450 bond',
      chapters.map((chapter) => chapter.threshold).join(',') === '150,300,450',
      chapters.map((chapter) => chapter.threshold).join(' · '));
    add('every chapter has a keepsake and a reusable tone',
      chapters.every((chapter) => chapter.keepsake && chapter.keepsake.id && H.TONES[chapter.tone]));
    add('the chapter definitions are frozen', Object.isFrozen(chapters) && Object.isFrozen(chapters[0].keepsake));

    const at149 = H.unlockedAt(149);
    const at150 = H.unlockedAt(150);
    const at299 = H.unlockedAt(299);
    const at300 = H.unlockedAt(300);
    const at449 = H.unlockedAt(449);
    const at450 = H.unlockedAt(450);
    add('no chapter unlocks before 150 bond', at149.length === 0);
    add('the First Hearth unlocks exactly at 150', at150.length === 1 && at150[0].id === 'first-hearth');
    add('the Long Table waits until 300', at299.length === 1 && at300.length === 2 && at300[1].id === 'long-table');
    add('the Open Door waits until 450', at449.length === 2 && at450.length === 3 && at450[2].id === 'open-door');
    add('the next chapter advances deterministically',
      H.nextAt(0).id === 'first-hearth' && H.nextAt(150).id === 'long-table'
        && H.nextChapter(300).id === 'open-door' && H.nextAt(450) === null);

    const house = {
      houseId: 'shelf-house',
      houseName: 'Moss & Pip',
      members: ['Moss', 'Pip', 'Nib'],
      bond: 450,
    };
    const entry = H.makeEntry(house, chapters[0], 123456);
    add('a shelf entry snapshots the house, members, keepsake and tone',
      entry.key === 'shelf-house:first-hearth' && entry.houseName === 'Moss & Pip'
        && entry.members.join(' & ') === 'Moss & Pip & Nib'
        && entry.keepsake.id === 'hearthstone' && entry.tone.id === 'hearthside',
      entry.key);

    const story = H.renderEntry(entry);
    add('the reusable tone template renders all chapter context',
      story.includes('Moss & Pip') && story.includes('Warm Hearthstone')
        && !/[{}]/.test(story), story.slice(0, 120));
    const reused = H.renderTone('hearthside', {
      houseName: 'The Little House',
      members: ['Juniper', 'Fern'],
      keepsakeName: 'Blue Ribbon',
    });
    add('the same tone template can be reused for another house',
      reused.includes('Juniper & Fern') && reused.includes('The Little House')
        && reused.includes('Blue Ribbon') && !/[{}]/.test(reused));
    add('the three templates are distinct',
      new Set(chapters.map((chapter) => H.TONES[chapter.tone].template)).size === 3);

    const merged = H.mergeEntries([], house, 222222);
    const mergedAgain = H.mergeEntries(merged, house, 333333);
    add('a 450-bond house backfills all three chapters', merged.length === 3, `${merged.length} entries`);
    add('merging the shelf is idempotent', JSON.stringify(mergedAgain) === JSON.stringify(merged));
    add('merging does not mutate the original shelf', mergedAgain !== merged);

    const noisy = H.normalizeShelf([
      { houseId: 'unknown-house', chapterId: 'not-a-chapter' },
      { houseId: 'shelf-house', chapterId: 'first-hearth', members: ['Moss', 'Pip'], at: 1 },
      { houseId: 'shelf-house', chapterId: 'first-hearth', members: ['Duplicate'], at: 2 },
    ]);
    add('malformed and duplicate shelf entries are dropped',
      noisy.length === 1 && noisy[0].chapterId === 'first-hearth' && noisy[0].members.length === 2,
      `${noisy.length} entries`);

    const preserved = H.mergeEntries([{ ...entry, chapterId: 'first-hearth', at: 123456 }], {
      ...house,
      bond: 150,
    }, 444444);
    add('an existing shelf entry survives an additive merge', preserved.length === 1 && preserved[0].at === 123456);
    add('keepsakes are exposed from the shelf',
      H.keepsakes(merged).map((keepsake) => keepsake.id).join(',') === 'hearthstone,chipped-teacup,brass-door-key');

    /* ---- live shared house and Story shelf ---- */
    add('the live shared house is loaded with its two chapters',
      state.storyShelf.length === 2 && state.houses['house-story'].bond >= 300
        && state.houses['house-story'].bond < 301,
      `${state.storyShelf.length} shelf entries · bond ${state.houses['house-story'].bond}`);
    closeAllOverlays();
    App.go('senthome');
    await waitFor(() => document.querySelector('[data-story-shelf]'), 'Story shelf');
    const shelf = document.querySelector('[data-story-shelf]');
    const cards = [...document.querySelectorAll('[data-story-entry]')];
    add('the Sent Home screen renders the Story shelf', !!shelf && cards.length === 2,
      `${cards.length} story cards`);
    add('the house card shows two of three chapters',
      textOf(document.querySelector('[data-house-chapters]')).includes('2/3'),
      textOf(document.querySelector('[data-house-chapters]')));
    add('the shelf shows both keepsakes and their tone labels',
      !!document.querySelector('[data-story-keepsake="hearthstone"]')
        && !!document.querySelector('[data-story-keepsake="chipped-teacup"]')
        && !!document.querySelector('[data-story-tone="hearthside"]')
        && !!document.querySelector('[data-story-tone="supper"]'));
    add('the shelf cards name the household members',
      cards.every((card) => card.dataset.storyMembers === 'Moss & Pip'),
      cards.map((card) => card.dataset.storyMembers).join(' · '));
    add('the shelf renders the reusable story text',
      cards.every((card) => textOf(card.querySelector('p')).length > 40)
        && cards.every((card) => !/[{}]/.test(textOf(card.querySelector('p')))));
    add('the third chapter is not present before 450 bond',
      !document.querySelector('[data-story-keepsake="brass-door-key"]'));

    state.houses['house-story'].bond = 449;
    const result = Actions.bondHouse('house-story');
    const third = result && Array.isArray(result.storyChapters) ? result.storyChapters[0] : null;
    add('a live bond action unlocks the third chapter at 450',
      result && result.ok && third && third.chapterId === 'open-door',
      third ? third.chapterId : 'missing');
    add('the live action appends the third keepsake to the shelf',
      state.storyShelf.length === 3 && state.storyShelf[2].keepsake.id === 'brass-door-key');
    App.go('senthome');
    await waitFor(() => document.querySelectorAll('[data-story-entry]').length === 3, 'third story card');
    add('the live Story shelf repaints with all three chapters',
      document.querySelectorAll('[data-story-entry]').length === 3
        && !!document.querySelector('[data-story-keepsake="brass-door-key"]'));
  } catch (err) {
    add('the bond chapters test ran to completion', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.every((check) => check.ok), checks };
}
