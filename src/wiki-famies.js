/* Codex guide: the Famies ladder and the Brainiac dossier. Codex-only, so the
   portrait is drawn in SVG rather than shipped as a bitmap or boot data. */

function brainiacSpriteSample(id, hero = true) {
  const spec = BRAINIAC_SPECIES;
  const ornaments = hero ? spec.ornaments : spec.ornaments.filter((key) => key !== 'psi');
  return {
    id,
    ...spec.sprite,
    name: spec.name,
    gene: spec.key,
    faceKey: spec.faceKey,
    eyes: spec.eyes,
    iris: spec.iris,
    mouth: spec.mouth,
    fur: spec.fur,
    wings: spec.wings,
    ornaments: ornaments.slice(),
    custom: { ...spec.palette },
  };
}

/* The live comparison only needs the fields the renderer reads for its face,
   palette and silhouette; the roster row's name is not used in the guide. */
function brainiacLivePuffleSample(id) {
  return {
    id, element: 'sp_sprite', breed: 'puff', stage: 'sprite',
    faceKey: 'sp_sprite', mouth: 'open', accessory: 'none',
  };
}

function famiesSpriteStage(sample, { expr = 'idle', view = 'front', still = true } = {}) {
  return `<div class="bn-sprite-stage">
    <div class="bn-stage-art">${spriteSVG(sample, { expr, view, still, vectorOnly: true })}</div>
  </div>`;
}

function brainiacSpriteStage(expr = 'idle', view = 'front', hero = false, id = `${view}-${expr}`) {
  const sample = brainiacSpriteSample(`brainiac-${id}`, hero);
  return famiesSpriteStage(sample, { expr, view, still: !hero });
}

function brainiacSpritesMarkup() {
  const looks = [
    { label: 'Idle', expr: 'idle', view: 'front' },
    { label: 'Happy', expr: 'happy', view: 'front' },
    { label: 'Determined', expr: 'angry', view: 'front' },
    { label: 'Sad', expr: 'sad', view: 'front' },
    { label: 'Sleep', expr: 'sleep', view: 'front' },
    { label: 'Love', expr: 'love', view: 'front' },
    { label: 'Side view', expr: 'idle', view: 'side' },
    { label: 'Back view', expr: 'idle', view: 'back' },
  ];
  const cards = looks.map(({ label, expr, view }, index) => `<div class="bn-stage-card">${brainiacSpriteStage(expr, view, false, `${index}-${view}-${expr}`)}<small>${esc(label)}</small></div>`).join('');
  return `<div class="bn-stage-grid">${cards}</div>`;
}

function brainiacElementCard(el) {
  return `<div class="bn-element ${el.basic ? '' : 'is-advanced'}">
    <div class="bn-element-head"><span>${el.icon}</span><b>${esc(el.name)}</b><small>${el.basic ? 'Basic' : 'Advanced'}</small></div>
    <div class="bn-element-abilities">${el.abilities.map((name) => `<span>${esc(name)}</span>`).join('')}</div>
  </div>`;
}

function famiesGuideBody() {
  const b = BRAINIAC_SPECIES;
  const tierCards = FAMIES_TIERS.map((tier) => `<div class="bn-tier ${tier.key === 'ultimate' ? 'is-ultimate' : ''}" style="--tier-glow:${tier.glowColor}">
    <div class="bn-tier-head"><span class="bn-glow-dot"></span><b>${esc(tier.name)}</b><span class="bn-level">Lv ${tier.maxLevel}</span></div>
    <p>${esc(tier.blurb)}</p>
    <div class="bn-members">${tier.members.map((member) => `<span class="bn-member ${member.name === b.name ? 'is-brainiac' : ''}">${member.icon} ${esc(member.name)}</span>`).join('')}</div>
    <div class="bn-glow-label">${esc(tier.glow)} glow</div>
  </div>`).join('');

  return `<div class="wiki-article brainiac-dossier">
    <div class="bn-hero">
      <div class="bn-art">${brainiacSpriteStage('idle', 'front', true)}</div>
      <div class="bn-hero-copy">
        <span class="bn-rarity">${esc(b.rankLabel)} Famies · ${esc(b.title)}</span>
        <h3 class="bn-name">${b.icon} ${esc(b.name)}</h3>
        <div class="bn-ranks">${b.ranks.map((rank) => `<span>${esc(rank)}</span>`).join('')}<span class="is-celestial">Celestial rank · ${esc(b.celestialRank)}</span></div>
        <p class="wiki-lede">${esc(b.lore.split('. ')[0])}.</p>
        <div class="bn-tags">
          <span class="chip">${esc(b.element)}</span>
          <span class="chip">${esc(b.role)}</span>
          <span class="chip">${esc(b.origin)}</span>
        </div>
      </div>
    </div>

    <div class="breeding-facts bn-facts">
      <div><span>Rarity</span><b>${esc(b.rankLabel)}</b></div>
      <div><span>Family</span><b>${esc(b.family)}</b></div>
      <div><span>Subclass</span><b>${esc(b.subclass)}</b></div>
      <div><span>Element</span><b>${esc(b.element)}</b></div>
      <div><span>Alignment</span><b>${esc(b.alignment)}</b></div>
      <div><span>Threat</span><b>${esc(b.threat)}</b></div>
      <div><span>Max level</span><b>${b.maxLevel}</b></div>
      <div><span>Power</span><b>${esc(b.power)}</b></div>
      <div><span>Celestial rank</span><b>${esc(b.celestialRank)}</b></div>
      <div><span>Final form</span><b>${esc(b.title)}</b></div>
    </div>

    <h3>Brainiac in the Hollow's own style</h3>
    <p>Brainiac keeps the live Sprite Puffle's round body, tuft ears, sparkle eyes, open mouth and soft ground shadow. Its cosmic palette, plush coat, crown, halo, psi mark and floating shards are the deliberate differences. It intentionally drops the live Sprite Puffle's round wings: Brainiac stays wingless so the crown, halo and shards carry the silhouette.</p>
    <h3>Compared with a live Sprite Puffle</h3>
    <p>Both sprites below use the same <code>spriteSVG</code> renderer on the same frame. The left is the live <code>sp_sprite</code> row; the right is Brainiac's hero sample.</p>
    <div class="bn-compare">
      <div class="bn-compare-card">${famiesSpriteStage(brainiacLivePuffleSample('compare-live-puffle'))}<b>Live Sprite Puffle</b><small>sp_sprite · round wings · default coat</small></div>
      <div class="bn-compare-card">${brainiacSpriteStage('idle', 'front', true, 'compare-brainiac')}<b>Brainiac</b><small>same body and shadow · plush coat · intentionally wingless</small></div>
    </div>
    ${brainiacSpritesMarkup()}

    <h3>Omnicolor cycle</h3>
    <p>Brainiac never holds one colour. Its fur, crown and orbiting shards drift through the whole spectrum, and its aura pulses with whatever element is next in the rotation.</p>
    <div class="bn-spectrum" aria-hidden="true"></div>
    <div class="bn-cycle">${BRAINIAC_CYCLE.map((step) => `<span style="--sw:${step.color}">${esc(step.name)}</span>`).join('')}</div>
    <details class="bn-palette"><summary>The full omnicolor palette · ${BRAINIAC_OMNICOLOR.length} colours</summary>
      <div class="bn-palette-grid">${BRAINIAC_OMNICOLOR.map((color) => `<span><i style="background:${color.color}"></i>${esc(color.name)}</span>`).join('')}</div>
    </details>

    <h3>Aura rotation</h3>
    <p>Its idle loop never repeats the same sky twice: twelve aura frames cycle in order, and every one of them runs alongside the others' leftover particles.</p>
    <div class="bn-sheet"><b>${BRAINIAC_AURAS.length} idle aura frames</b><div class="bn-sheet-chips">${BRAINIAC_AURAS.map((aura) => `<span>${aura.icon} ${esc(aura.name)}</span>`).join('')}</div></div>
    <div class="bn-sheet"><b>${BRAINIAC_EFFECTS.length} simultaneous effects</b><div class="bn-sheet-chips">${BRAINIAC_EFFECTS.map((fx) => `<span>${esc(fx)}</span>`).join('')}</div></div>

    <h3>The Famies ladder</h3>
    <p>Famies are a family of families: six tiers, each with its own glow and ceiling. Every rung is a full bestiary of creatures, and the Ultimate rung is where a species stops being an animal and becomes a place. Brainiac sits alone at the top of the sixth.</p>
    <div class="bn-tiers">${tierCards}</div>

    <h3>Every family, at once</h3>
    <p>Other Famies belong to one family. Brainiac is the meeting point of all ${BRAINIAC_FAMILIES.length}: ${BRAINIAC_FAMILIES.map((family) => family.name.toLowerCase()).join(', ')}.</p>
    <div class="bn-families">${BRAINIAC_FAMILIES.map((family) => `<div class="bn-family" data-family="${esc(family.name)}"><span class="bn-family-icon">${family.icon}</span><div><b>${esc(family.name)}</b><p>${esc(family.desc)}</p></div></div>`).join('')}</div>

    <h3>Evolution path</h3>
    <div class="bn-stages">${BRAINIAC_STAGES.map((stage, index) => `<div class="bn-stage">
      <span class="bn-stage-num">${index + 1}</span>
      <div class="bn-stage-copy"><b>${stage.icon} ${esc(stage.name)}</b><p>${esc(stage.blurb)}</p><span class="bn-stage-ability">Ability · ${esc(stage.ability)}</span></div>
      ${index < BRAINIAC_STAGES.length - 1 ? '<span class="bn-stage-arrow">→</span>' : ''}
    </div>`).join('')}</div>

    <h3>All-element toolkit</h3>
    <p>Brainiac is the only known Famies that holds every basic element and every advanced element at once. Its damage type on a full cast is listed simply as <b>ALL ELEMENTS</b>.</p>
    <div class="bn-element-group"><b>Basic elements</b><div class="bn-elements">${BRAINIAC_ELEMENTS.filter((el) => el.basic).map(brainiacElementCard).join('')}</div></div>
    <div class="bn-element-group"><b>Advanced elements</b><div class="bn-elements">${BRAINIAC_ELEMENTS.filter((el) => !el.basic).map(brainiacElementCard).join('')}</div></div>

    <h3>Signature abilities</h3>
    <div class="bn-passives">${BRAINIAC_PASSIVES.map((passive) => `<div class="bn-passive"><span>${passive.icon}</span><div><b>${esc(passive.name)}</b><p>${esc(passive.desc)}</p></div></div>`).join('')}</div>
    <div class="bn-ultimates">${BRAINIAC_ULTIMATES.map((move) => `<div class="bn-ultimate ${move.signature ? 'is-signature' : ''}"><span>${move.icon}</span><div><b>${esc(move.name)}</b><p>${esc(move.desc)}</p></div></div>`).join('')}</div>

    <h3>Sprite-sheet brief</h3>
    <p>The art brief asks for a full animation set and a separated effect kit. Both lists are recorded here so the sheet can be built without re-reading the design document.</p>
    <div class="bn-sheet"><b>${BRAINIAC_POSES.length} poses</b><div class="bn-sheet-chips">${BRAINIAC_POSES.map((pose) => `<span>${esc(pose)}</span>`).join('')}</div></div>
    <div class="bn-sheet"><b>${BRAINIAC_ASSETS.length} effect pieces</b><div class="bn-sheet-chips">${BRAINIAC_ASSETS.map((asset) => `<span>${esc(asset)}</span>`).join('')}</div></div>

    <h3>Lore</h3>
    <p>${esc(b.lore)}</p>
    <h3>Role in play</h3>
    <p><b>Class:</b> ${esc(b.role)}. <b>Strengths:</b> ${b.strengths.map(esc).join(' · ')}. <b>Weaknesses:</b> ${b.weaknesses.map(esc).join(' · ')}.</p>
    <p><b>Design:</b> ${esc(b.design)}</p>

    <div class="bn-status">
      <b>Archive status</b>
      <p>Brainiac and the Famies ladder are recorded here as Codex lore, including the Omnicolor Ascendant final form. Brainiac is not in an egg band, habitat pool, breeding table or hatch roll yet, and the other Famies members are roster names without species files. Nothing on this page can be hatched or duelled with yet.</p>
    </div>
  </div>`;
}

WIKI_GUIDES.push({
  id: 'famies',
  icon: '🧠',
  title: 'Famies & Brainiac',
  summary: 'The six-tier Famies ladder and the full Brainiac dossier: Omnicolor Ascendant, all 27 elements, sixteen families, five evolution stages, aura rotation, passives, ultimates, lore and design.',
  body: famiesGuideBody,
});
