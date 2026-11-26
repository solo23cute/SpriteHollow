/* The whole rarity ladder as its own wiki view.

   The type sheet's strip and the roster legend show the boosted rungs a player
   hatches into. This page prints every rung the spec defines, in ladder order,
   with the numbers the game actually reads: the spec rank, the wild odds, the
   coin bonus and the tier egg price. It closes on the "Beyond the end" chapter,
   which holds the twenty tail rungs added past End and The Hollowborn Origin.

   Nothing here restates a rung, a price or an odds figure. A rank added to
   data-rarity-colors.js appears on the page, and in the right chapter, the next
   time it opens. The one number written down is the size of the tail chapter,
   because that boundary is editorial: the twenty rungs past End, plus Origin. */

const RARITY_LADDER_TAIL = 21;

function rarityLadderOrder() {
  return typeof RARITY_TIER_ORDER !== 'undefined' && Array.isArray(RARITY_TIER_ORDER) ? RARITY_TIER_ORDER : [];
}

function rarityLadderSpec(key) {
  return typeof RARITY_SPEC !== 'undefined' && RARITY_SPEC[key] ? RARITY_SPEC[key] : {};
}

function rarityLadderCompact(value) {
  const n = Number(value) || 0;
  try {
    return new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
  } catch (err) {
    return n >= 1000 ? `${Math.round(n / 1000)}k` : String(n);
  }
}

/* Wild odds are stored as percentages already. The tail rungs sit far below a
   hundredth of a percent, so past that point the row states "1 in ..." instead
   of a string of zeroes. */
function rarityLadderOddsLabel(weight) {
  const w = Number(weight) || 0;
  if (!(w > 0)) return 'no wild odds';
  if (w >= 0.01) return `${Number(w.toFixed(2))}% wild`;
  const oneIn = 100 / w;
  return `1 in ${oneIn >= 1000 ? rarityLadderCompact(oneIn) : Math.round(oneIn)}`;
}

function rarityLadderCoinBonus(key) {
  const spec = rarityLadderSpec(key);
  return Number((typeof RARITY_COIN_BONUS !== 'undefined' ? RARITY_COIN_BONUS[key] : 0) || spec.coinBonus || 0);
}

function rarityLadderEggPrice(key) {
  const spec = rarityLadderSpec(key);
  return Number(spec.listPrice || spec.price || 0);
}

/* One rung. The data-* hooks are what the tests read, so the page cannot show a
   rung the tables do not carry. */
function rarityLadderRowHTML(key, position) {
  const spec = rarityLadderSpec(key);
  const style = typeof TYPE_EGG_RARITIES !== 'undefined' && TYPE_EGG_RARITIES[key] ? TYPE_EGG_RARITIES[key] : {};
  const name = spec.name || style.name || key;
  const color = spec.color || style.color || 'var(--line)';
  const rank = Number(spec.rank);
  const coins = rarityLadderCoinBonus(key);
  const price = rarityLadderEggPrice(key);
  const facts = [
    Number.isFinite(rank) ? `rank ${rank}` : '',
    rarityLadderOddsLabel(spec.spawnWeight),
    coins ? `${rarityLadderCompact(coins)} coin bonus` : '',
    price ? `${rarityLadderCompact(price)} tier egg` : 'no tier egg',
  ].filter(Boolean);
  const isOrigin = key === 'hollowborn_origin';
  const isTail = position > rarityLadderOrder().length - RARITY_LADDER_TAIL;
  return `<div class="rl-rung${isTail ? ' is-tail' : ''}${isOrigin ? ' is-origin' : ''}" role="listitem" data-ladder-rung="${key}" data-rung-number="${position}" data-rung-rank="${Number.isFinite(rank) ? rank : ''}" data-rung-coins="${coins}" data-rung-egg="${price}" style="--tier:${color}">
    <span class="rl-rung-num">${position}</span>
    <span class="rl-rung-icon" aria-hidden="true">${spec.icon || '◆'}</span>
    <span class="rl-rung-copy"><b>${esc(name)}</b><small>${esc(facts.join(' · '))}</small>${isTail && spec.desc ? `<small class="rl-rung-desc">${esc(spec.desc)}</small>` : ''}</span>
  </div>`;
}

function rarityLadderChapterHTML(chapterKey, title, note, keys, offset) {
  return `<section class="rl-chapter" data-ladder-chapter="${chapterKey}" style="scroll-margin-top:14px">
    <div class="section-title"><h3>${title}</h3><span>${keys.length} rungs</span></div>
    <p>${note}</p>
    <div class="rl-rungs" role="list">${keys.map((key, i) => rarityLadderRowHTML(key, offset + i + 1)).join('')}</div>
  </section>`;
}

function rarityLadderGuideBody() {
  const order = rarityLadderOrder();
  if (!order.length) return '<p class="wiki-lede">The rarity ladder is not loaded on this screen.</p>';
  const tailCount = Math.min(RARITY_LADDER_TAIL, order.length);
  const split = order.length - tailCount;
  const body = order.slice(0, split);
  const tail = order.slice(split);
  const tailNames = tail.map((key) => rarityLadderSpec(key).name || key);
  const tailRungs = tailNames.slice(0, -1);
  const originKey = tail[tail.length - 1];
  const origin = rarityLadderSpec(originKey);
  const topKey = order[order.length - 1];
  const top = rarityLadderSpec(topKey);
  const lastRung = order.length;
  const topCoins = rarityLadderCoinBonus(topKey);
  /* A rank the boost ladder keeps out (the Vault's Ultra Secret) is named in a
     footnote rather than folded into the count, so "125 rungs" is honest. */
  const outside = typeof RARITY_SPEC !== 'undefined'
    ? Object.keys(RARITY_SPEC).filter((key) => !order.includes(key))
    : [];
  const outsideNames = outside.map((key) => rarityLadderSpec(key).name || key).filter(Boolean);

  return `<p class="wiki-lede">The rarity ladder is <b>${order.length} rungs</b> long, from <b>${esc(rarityLadderSpec(order[0]).name || order[0])}</b> at the bottom to <b>${esc(top.name || topKey)}</b> at the top. This page prints the whole ladder in order, with each rung's spec rank, wild odds, coin bonus and tier egg price straight from the rarity tables.</p>
    <p>Every rung below can be hatched. The type eggs in the Nest are sorted by this same ladder, and the strip on a type sheet lights the rung that species belongs to. The last ${tailCount} rungs live in their own chapter, <b>Beyond the end</b>, past the old End rung.</p>
    <div class="breeding-facts">
      <div><span>Rungs</span><b>${order.length}</b></div>
      <div><span>Beyond the end</span><b>${tailCount}</b></div>
      <div><span>Rank ceiling</span><b>${Number.isFinite(Number(top.rank)) ? Number(top.rank) : '—'}</b></div>
      <div><span>Top coin bonus</span><b>${topCoins ? rarityLadderCompact(topCoins) : '—'}</b></div>
    </div>
    <div class="wiki-shortcuts" aria-label="Jump to a ladder chapter">
      <button class="chip" type="button" data-ladder-jump="body">🪜 The ladder · ${body.length}</button>
      <button class="chip" type="button" data-ladder-jump="beyond">🌌 Beyond the end · ${tail.length}</button>
    </div>
    ${rarityLadderChapterHTML('body', '🪜 The ladder', `Rungs 1–${split}, in ladder order. Each rung is rarer in the wild and pays a bigger coin bonus than the one below it.`, body, 0)}
    ${rarityLadderChapterHTML('beyond', '🌌 Beyond the end', `Rungs ${split + 1}–${lastRung} sit past End: the <b>${tailRungs.length} tail rungs</b> from <b>${esc(tailRungs[0] || '')}</b> to <b>${esc(tailRungs[tailRungs.length - 1] || '')}</b>, then <b>${esc(origin.name || originKey)}</b> closes the ladder.`, tail, split)}
    <div class="rl-origin-callout" data-ladder-origin="${originKey}" style="--tier:${origin.color || 'var(--line)'}">
      <b>${origin.icon || '👑'} ${esc(origin.name || originKey)} · rung ${lastRung}</b>
      <p>${esc(origin.desc || 'The last rung of the ladder.')}</p>
      <div class="rl-origin-facts">
        <span>Rank ${Number.isFinite(Number(origin.rank)) ? Number(origin.rank) : '—'}</span>
        <span>${esc(rarityLadderOddsLabel(origin.spawnWeight))}</span>
        <span>${rarityLadderCoinBonus(originKey) ? `${rarityLadderCompact(rarityLadderCoinBonus(originKey))} coin bonus` : 'no coin bonus'}</span>
      </div>
    </div>
    ${outsideNames.length ? `<p class="tiny muted">Outside the ladder: ${esc(outsideNames.join(', '))}. It is a Vault rank rather than a rung, so it is not counted in the ${order.length}.</p>` : ''}
    <p class="tiny muted">Ranks, odds, coin bonuses and prices are read from the same tables the hatch bands, type eggs and games read. Add a rung to the spec and it appears here in its place.</p>`;
}

WIKI_GUIDES.push({
  id: 'rarityladder',
  icon: '🪜',
  title: 'The 125-rung rarity ladder',
  summary: 'Every rung from Common to The Hollowborn Origin, with rank, wild odds, coin bonus and tier egg — plus the Beyond the end chapter.',
  body: rarityLadderGuideBody,
});

/* The chapter chips jump the open sheet; the guide body itself is plain markup. */
if (typeof openWikiGuide === 'function') {
  const rarityLadderOpenGuide = openWikiGuide;
  openWikiGuide = function (id) {
    const result = rarityLadderOpenGuide(id);
    if (id !== 'rarityladder') return result;
    const overlay = document.querySelector('.overlay:last-of-type');
    overlay?.querySelectorAll('[data-ladder-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        overlay.querySelector(`[data-ladder-chapter="${btn.dataset.ladderJump}"]`)?.scrollIntoView({ block: 'start' });
      });
    });
    return result;
  };
}
