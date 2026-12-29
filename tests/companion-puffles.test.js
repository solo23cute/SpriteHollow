/* Companion Puffles: the sprite-inspired bonded line in SpriteHollow.
   Pure rules with a seeded rng (catalogue, finishes, Extraction, the
   Glitch Nest), the companion store end to end, and the Puffle Book's
   Companion chapter driven through its real entry point. */

const cpSleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const cpWaitFor = async (probe, label, timeout = 12000) => {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try {
      const value = probe();
      if (value) return value;
    } catch (err) { /* keep waiting */ }
    await cpSleep(40);
  }
  throw new Error(`timed out waiting for ${label}`);
};

const cpErrors = [];
window.addEventListener('error', (event) => cpErrors.push(String(event.message || event.error || 'error')));
window.addEventListener('unhandledrejection', (event) => cpErrors.push(String(event.reason || 'rejection')));

async function runCompanionPufflesTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });

  try {
    const C = window.CompanionPuffles;
    add('the companion rules are exported', !!C);
    if (!C) return { pass: false, checks };

    /* ---- catalogue ---- */
    add('there are exactly 20 companion types and 8 finishes', C.TYPES.length === 20 && C.FINISHES.length === 8,
      `${C.TYPES.length} types, ${C.FINISHES.length} finishes`);
    add('the full grid is 160 distinct companion keys', C.KEYS.length === 160 && new Set(C.KEYS).size === 160,
      `${C.KEYS.length} keys`);
    add('every type has a favourite treat, a temperament and a hiding spot',
      C.TYPES.every((type) => type.treat && ['bold', 'steady', 'skittish'].includes(type.temperament)
        && type.spots.length >= 1 && type.spots.every((spot) => C.spotById(spot))));
    add('every hiding spot shelters at least four types',
      C.HIDING_SPOTS.every((spot) => C.TYPES.filter((type) => type.spots.includes(spot.id)).length >= 4),
      C.HIDING_SPOTS.map((spot) => `${spot.id}:${C.TYPES.filter((type) => type.spots.includes(spot.id)).length}`).join(' '));
    add('classic pages use the bare type name, other finishes are labelled',
      C.displayName('dripple_classic') === 'Dripple' && C.displayName('dripple_frozen') === 'Dripple · Frozen',
      `${C.displayName('dripple_classic')} / ${C.displayName('dripple_frozen')}`);
    add('finishes tint the fur only: classic wears the type colour, golden and frozen wear their tints',
      C.furColor(C.typeById('emburr'), C.finishById('classic')) === C.typeById('emburr').color
        && C.furColor(C.typeById('emburr'), C.finishById('golden')) === '#F5B81A'
        && C.furColor(C.typeById('emburr'), C.finishById('frozen')) === '#BFEFFF');

    /* ---- approved models ---- */
    add('the twelve approved preview models are registered, plus Mastered Dripple',
      Object.keys(C.APPROVED_MODELS).length === 12
        && C.modelFor('dripple_classic', false) === 'assets/companions/dripple_classic.glb.b64'
        && C.modelFor('dripple_classic', true) === C.MASTERED_DRIPPLE_MODEL
        && C.modelFor('fizzit_infinite', false) === null);
    const modelPaths = [...Object.values(C.APPROVED_MODELS), C.MASTERED_DRIPPLE_MODEL];
    const fetched = await Promise.all(modelPaths.map(async (path) => {
      try {
        const res = await fetch(path);
        if (!res.ok) return false;
        const head = atob((await res.text()).slice(0, 8));
        return head.slice(0, 4) === 'glTF';
      } catch (err) { return false; }
    }));
    add('all thirteen approved models are served and decode to real GLB bytes', fetched.every(Boolean),
      `${fetched.filter(Boolean).length}/13 served and decoded`);

    /* ---- extraction rules ---- */
    const calm = () => 0.999;
    const enc = C.makeEncounter(() => 0, 'reeds');
    add('a seeded encounter at the reed beds finds the first sheltering type in Classic',
      enc.typeId === 'dripple' && enc.finishId === 'classic' && enc.spot === 'reeds',
      `${enc.key} at ${enc.spot}`);
    let events = C.stepEncounter(enc, 'calm', calm);
    events = events.concat(C.stepEncounter(enc, 'calm', calm));
    add('two slow approaches calm the puffle without bolting', enc.calm === 2 && !enc.bolted && events.includes('calmed'));
    events = C.stepEncounter(enc, 'treat-favourite', calm);
    add('the favourite treat finishes the coaxing and offers extraction', enc.calm >= C.CALM_NEEDED && events.includes('ready'));
    events = C.stepEncounter(enc, 'extract', calm);
    add('a calm puffle is extracted safely', events.includes('extracted') && enc.extracted && enc.over);

    const shy = C.makeEncounter(() => 0, 'burrow');
    const rushEvents = C.stepEncounter(shy, 'rush', () => 0);
    add('rushing at a wary puffle makes it bolt', rushEvents.includes('bolted') && shy.bolted && shy.over);
    add('rarer finishes and skittish types are warier than bold classics',
      C.boltChance({ key: 'fizzit_infinite', calm: 0 }, 'calm') > C.boltChance({ key: 'valor_classic', calm: 0 }, 'calm'),
      `${C.boltChance({ key: 'fizzit_infinite', calm: 0 }, 'calm').toFixed(2)} vs ${C.boltChance({ key: 'valor_classic', calm: 0 }, 'calm').toFixed(2)}`);
    add('the Nest hint speaks in the design words when nothing is ready',
      C.hintFor({}).includes('is humming… a young') && C.hintFor({}).includes('can duet here'), C.hintFor({}));

    /* ---- the store: extract, raise, duet ---- */
    localStorage.removeItem('sprite-hollow.companion-puffles.v1');
    CompanionPuffleStore.data = null;
    CompanionPuffleStore.recordExtraction('dripple_classic', 'reeds');
    let record = CompanionPuffleStore.record('dripple_classic');
    add('an extraction records a young companion in the book', !!record && record.young === 1 && !record.hasRaised);
    add('a lone young one cannot duet yet', !CompanionPuffleStore.canDuet('dripple_classic'));
    CompanionPuffleStore.addBond('dripple_classic', 100);
    record = CompanionPuffleStore.record('dripple_classic');
    add('raising takes the young one to full bond as the raised companion',
      !!record && record.hasRaised && record.bond === 100 && record.young === 0);
    add('a raised companion alone still cannot duet', !CompanionPuffleStore.canDuet('dripple_classic'));
    CompanionPuffleStore.recordExtraction('dripple_classic', 'reeds');
    add('a second young extraction makes the duet ready',
      CompanionPuffleStore.canDuet('dripple_classic')
        && C.duetReadyKeys(CompanionPuffleStore.load().owned).includes('dripple_classic'));
    const duetted = CompanionPuffleStore.performDuet('dripple_classic');
    const store = CompanionPuffleStore.load();
    add('the Static Duet Masters the pair and pays the Mastered Sparkle',
      !!duetted && duetted.mastered && store.duets === 1 && store.sparkleTreats === 6,
      `duets ${store.duets}, treats ${store.sparkleTreats}`);
    add('a companion can only be Mastered once', CompanionPuffleStore.performDuet('dripple_classic') === null);
    const counts = CompanionPuffleStore.counts();
    add('the counts read one bonded, one Mastered, of 160', counts.owned === 1 && counts.mastered === 1 && counts.total === 160,
      `${counts.owned} owned, ${counts.mastered} mastered`);

    /* ---- the book chapter, through the real entry point ---- */
    openPuffleBook('companions');
    await cpWaitFor(() => document.querySelector('[data-pb-mode="companions"].is-on'), 'the companions tab lit');
    add('the Puffle Book opens on the Companion chapter', !!document.querySelector('[data-pb-mode="companions"].is-on'));
    add('the chapter offers Extraction and the Glitch Nest',
      document.body.textContent.includes('Search the hollow') && document.body.textContent.includes('The Glitch Nest'));
    add('all 160 companion pages render', document.querySelectorAll('.cp-card').length === 160,
      `${document.querySelectorAll('.cp-card').length} cards`);
    add('the Mastered Dripple page wears its stamp', !!document.querySelector('.cp-card.is-mastered'));
    document.querySelector('[data-cp-finish="frozen"]').click();
    await cpWaitFor(() => document.querySelectorAll('.cp-card').length === 20, 'the frozen filter');
    add('the finish filter narrows the pages to one finish', document.querySelectorAll('.cp-card').length === 20,
      `${document.querySelectorAll('.cp-card').length} cards`);
    document.querySelector('[data-cp-finish="all"]').click();
    await cpWaitFor(() => document.querySelectorAll('.cp-card').length === 160, 'the full grid back');
    document.querySelector('[data-cp-action="search"][data-spot="burrow"]').click();
    await cpWaitFor(() => document.querySelector('.cp-encounter'), 'the encounter card');
    add('searching a hiding spot surfaces a wild encounter', !!document.querySelector('.cp-encounter'));
    const extractButton = document.querySelector('[data-cp-action="step"][data-step="extract"]');
    add('extraction stays locked until the puffle is calm', !!extractButton && extractButton.disabled);
    document.querySelector('[data-cp-action="leave"]').click();
    await cpWaitFor(() => !document.querySelector('.cp-encounter'), 'the encounter stepped back');
    add('stepping back lets the wild puffle be', !document.querySelector('.cp-encounter'));
    document.querySelector('[data-pb-mode="book"]').click();
    await cpWaitFor(() => document.querySelector('[data-pb-mode="book"].is-on'), 'back to the book');
    add('the book still opens on its own catalogue afterwards', !!document.querySelector('[data-pb-mode="book"].is-on'));
    add('the chapter ran without page errors', cpErrors.length === 0, cpErrors.slice(0, 3).join(' | '));
  } catch (err) {
    add('the companion puffs test ran to completion', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.length > 0 && checks.every((check) => check.ok), checks };
}
