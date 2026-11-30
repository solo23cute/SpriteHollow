/* Native breed index.

   The wiki owns the A–Z lookup for the native Puffle, Muffle and Ruffle rows.
   The atlas publishes the same rows under their tier and egg band instead of
   repeating the list, so a new row still has to reach both surfaces. */

async function runNativeBreedIndexTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });

  try {
    await ensureRoute('codex');
    for (let attempt = 0; attempt < 80 && typeof WIKI_GUIDES === 'undefined'; attempt += 1) await sleep(50);

    const rows = typeof spriteBreedIndexRows === 'function' ? spriteBreedIndexRows() : [];
    const expected = rows.map((row) => row.key);
    const guide = typeof WIKI_GUIDES !== 'undefined'
      ? WIKI_GUIDES.find((entry) => entry.id === 'breedindex')
      : null;
    const wiki = guide && typeof guide.body === 'function' ? guide.body() : '';
    const rowHTML = typeof wikiNativeBreedIndexRowHTML === 'function'
      ? rows.map((row) => wikiNativeBreedIndexRowHTML(row)).join('') : '';
    const wikiKeys = [...rowHTML.matchAll(/data-wiki-breed-index="([^"]+)"/g)].map((match) => match[1]);
    check('the wiki breed index renders the shared native row list',
      !!guide && expected.length > 0 && wikiKeys.join('|') === expected.join('|'),
      guide ? `${wikiKeys.length}/${expected.length} rows` : 'no breedindex guide');
    check('the breed index mounts a virtual list with a live search',
      /data-wiki-breed-index-list/.test(wiki) && /data-wiki-breed-search/.test(wiki),
      `${wiki.length} bytes of guide markup`);

    const missingArticles = rows.filter((row) => !rowHTML.includes(`data-wiki-type="${row.key}"`));
    check('every native breed has a wiki article link',
      missingArticles.length === 0,
      missingArticles.length ? missingArticles.slice(0, 5).map((row) => row.key).join(' · ') : `${rows.length} links`);

    await new Promise((resolve, reject) => {
      const tag = document.createElement('script');
      tag.src = '/src/atlas-page.js?breed-index=' + Date.now();
      tag.onload = resolve;
      tag.onerror = () => reject(new Error('could not load src/atlas-page.js'));
      document.body.appendChild(tag);
    });
    const atlas = typeof atlasPageHTML === 'function' ? atlasPageHTML() : '';
    const escaped = (value) => String(value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    const missingAtlas = rows.filter((row) => !atlas.includes(escaped(row.name)));
    check('the atlas tier and band sections carry every shared native row',
      rows.length > 0 && missingAtlas.length === 0,
      missingAtlas.length
        ? missingAtlas.slice(0, 5).map((row) => row.key).join(' · ')
        : `${rows.length} rows`);

    check('the shared native index has no duplicate rows',
      new Set(expected).size === expected.length,
      `${expected.length} rows · ${new Set(expected).size} unique`);

    /* The standalone hub is crawlable, but the game must not send a keeper to
       it. Every card in the in-game library has to name an in-app page and the
       markup must not carry an .html link. */
    const library = typeof wikiPageLibraryMarkup === 'function' ? wikiPageLibraryMarkup() : '';
    const pages = ['atlas', 'native', 'families', 'guides', 'eggs', 'puffles', 'complete'];
    const missingPages = pages.filter((page) => !library.includes(`data-wiki-page="${page}"`));
    check('the wiki library opens every wiki page in the game',
      !!library && missingPages.length === 0 && !/\.html|href=/.test(library),
      missingPages.length ? missingPages.join(' · ') : `${pages.length} in-game pages`);

    const guideIndex = typeof wikiGuideIndexMarkup === 'function' ? wikiGuideIndexMarkup() : '';
    const indexed = [...guideIndex.matchAll(/data-wiki-guide="([^"]+)"/g)].map((match) => match[1]);
    const missingGuides = typeof WIKI_GUIDES !== 'undefined'
      ? WIKI_GUIDES.filter((entry) => !indexed.includes(entry.id))
      : [];
    check('the in-game guide index lists every wiki guide',
      indexed.length > 0 && indexed.length === new Set(indexed).size && missingGuides.length === 0,
      missingGuides.length ? missingGuides.slice(0, 5).map((entry) => entry.id).join(' · ') : `${indexed.length} guides`);

    let renderedCards = 0;
    try {
      const host = document.createElement('div');
      wikiScreen(host);
      renderedCards = host.querySelectorAll('[data-wiki-page]').length;
    } catch (err) {
      renderedCards = -1;
    }
    check('the wiki screen renders the in-game page library', renderedCards === 7, `${renderedCards} cards`);

    /* The family guide is the missing bridge between the Collection strip and
       the wiki: both Muffle clans and Ruffle families have to be named there. */
    const familyGuide = typeof WIKI_GUIDES !== 'undefined'
      ? WIKI_GUIDES.find((entry) => entry.id === 'nativefamilies') : null;
    const familyBody = familyGuide && typeof familyGuide.body === 'function' ? familyGuide.body() : '';
    const muffleCount = typeof SPRITE_MUFFLE_FAMILY !== 'undefined' ? SPRITE_MUFFLE_FAMILY.length : 0;
    const ruffleCount = typeof SPRITE_RUFFLE_FAMILY !== 'undefined' ? SPRITE_RUFFLE_FAMILY.length : 0;
    check('the native families guide names both new lineages and their sheets',
      !!familyGuide && familyBody.includes('Sprite Muffles') && familyBody.includes('Sprite Ruffles')
        && familyBody.includes('data-wiki-action="muffles"') && familyBody.includes('data-wiki-action="ruffles"')
        && familyBody.includes(String(muffleCount)) && familyBody.includes(String(ruffleCount)),
      familyGuide ? `${muffleCount} Muffle breeds · ${ruffleCount} Ruffle breeds` : 'no nativefamilies guide');
    check('the native families guide carries the shared-hearth and breeding notes',
      familyBody.includes('Lanternmere kinship') && familyBody.includes('Breeding the native lineages')
        && familyBody.includes('data-wiki-action="breeder"'),
      `${familyBody.length} bytes`);
  } catch (err) {
    check('native breed index test ran', false, err && err.stack ? err.stack : String(err));
  }

  return { pass: checks.every((entry) => entry.ok), checks };
}
