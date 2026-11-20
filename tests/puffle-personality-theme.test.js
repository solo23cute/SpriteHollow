/* Runs inside the real game frame after boot with a disposable save. */

async function runPufflePersonalityThemeTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const families = Object.keys(window.PUFFLE_FAMILY_LORE || {});
  const personalityKeys = window.PUFFLE_PERSONALITY_KEYS || [];
  const themes = window.PUFFLE_THEMES || {};
  const traitPools = window.PUFFLE_FAMILY_TRAIT_POOLS || {};
  const skillPools = window.PUFFLE_FAMILY_SKILL_POOLS || {};
  const themePools = window.PUFFLE_FAMILY_THEME_POOLS || {};
  const skillNames = (typeof TRAIT_SKILLS !== 'undefined' ? TRAIT_SKILLS : []).map((skill) => skill.name);

  const originalFamily = window.puffleFamilyOf;
  const originalLine = window.puffleEvolutionLine;
  const forceFamily = (family) => {
    window.puffleFamilyOf = () => family;
    window.puffleEvolutionLine = () => null;
  };
  const restoreFamily = () => {
    window.puffleFamilyOf = originalFamily;
    window.puffleEvolutionLine = originalLine;
  };

  try {
    check('every family has a four-trait personality pool',
      families.length >= 20 && families.every((family) =>
        Array.isArray(traitPools[family])
        && traitPools[family].length >= 4
        && traitPools[family].every((key) => personalityKeys.includes(key))),
      `${families.length} families · ${families.filter((family) => !traitPools[family]).join(', ') || 'all pools present'}`);

    check('every family has a valid skill pool',
      families.every((family) =>
        Array.isArray(skillPools[family])
        && skillPools[family].length >= 3
        && skillPools[family].every((name) => skillNames.includes(name))),
      families.filter((family) => !skillPools[family] || skillPools[family].some((name) => !skillNames.includes(name))).join(', ') || 'all skills resolve');

    check('every skill has a gameplay effect',
      skillNames.every((name) => window.PUFFLE_SKILL_EFFECTS && window.PUFFLE_SKILL_EFFECTS[name]),
      `${skillNames.length} skills`);

    check('every family has a valid coat-theme pool',
      families.every((family) =>
        Array.isArray(themePools[family])
        && themePools[family].length >= 3
        && themePools[family].every((key) => !!themes[key])),
      families.filter((family) => !themePools[family] || themePools[family].some((key) => !themes[key])).join(', ') || 'all themes resolve');

    const rollProblems = [];
    const variety = {};
    for (const family of families) {
      forceFamily(family);
      const personalities = new Set();
      const skills = new Set();
      const themesSeen = new Set();
      for (let i = 0; i < 48; i += 1) {
        const sprite = { id: `roll-${family}-${i}`, element: 'normal', breed: 'puff', stage: 'baby' };
        const rolled = window.pufflePersonalityFor(sprite);
        const pool = traitPools[family];
        if (!pool.includes(rolled.primary.key) || !pool.includes(rolled.secondary.key)) {
          rollProblems.push(`${family} rolled ${rolled.primary.key}/${rolled.secondary.key}`);
        }
        if (rolled.primary.key === rolled.secondary.key) rollProblems.push(`${family} duplicated ${rolled.primary.key}`);
        const skill = spriteTraits(sprite).ability;
        if (!skillPools[family].includes(skill.name)) rollProblems.push(`${family} skill ${skill.name}`);
        const theme = window.puffleThemeFor(sprite);
        if (!themePools[family].includes(theme.key)) rollProblems.push(`${family} theme ${theme.key}`);
        personalities.add(`${rolled.primary.key}/${rolled.secondary.key}`);
        skills.add(skill.name);
        themesSeen.add(theme.key);
      }
      variety[family] = { personalities: personalities.size, skills: skills.size, themes: themesSeen.size };
    }
    restoreFamily();

    check('every roll stays inside its family pools', !rollProblems.length, rollProblems.slice(0, 4).join(' · '));
    check('every family produces varied individuals',
      families.every((family) => {
        const entry = variety[family];
        return entry.personalities > 1 && entry.skills > 1 && entry.themes > 1;
      }),
      Object.entries(variety).filter(([, entry]) => entry.personalities <= 1 || entry.skills <= 1 || entry.themes <= 1)
        .map(([family, entry]) => `${family}:${entry.personalities}/${entry.skills}/${entry.themes}`).join(', ')
        || '48 rolls per family varied in personality, skill and theme');

    /* A single sprite keeps the same character on every read: no flicker on
       re-render and no silent reroll after a reload. */
    const stableSprite = { id: 'stable-sprite', element: 'puffle_ember', breed: 'puff', stage: 'baby' };
    const firstPersonality = window.pufflePersonalityFor(stableSprite);
    const firstSkill = spriteTraits(stableSprite).ability.name;
    const firstTheme = window.puffleThemeFor(stableSprite).key;
    const secondPersonality = window.pufflePersonalityFor({ ...stableSprite });
    const secondSkill = spriteTraits({ ...stableSprite }).ability.name;
    const secondTheme = window.puffleThemeFor({ ...stableSprite }).key;
    check('personality, skill and theme are stable for one sprite',
      firstPersonality.primary.key === secondPersonality.primary.key
      && firstPersonality.secondary.key === secondPersonality.secondary.key
      && firstSkill === secondSkill
      && firstTheme === secondTheme,
      `${firstPersonality.primary.name}/${firstPersonality.secondary.name} · ${firstSkill} · ${firstTheme}`);

    const creatorPools = window.PUFFLE_CREATOR_TRAIT_POOLS || {};
    const creatorProblems = [];
    for (const stage of ['baby', 'youngadult', 'elder', 'apex']) {
      forceFamily('creator');
      const rolled = window.pufflePersonalityFor({ id: `creator-${stage}`, element: 'normal', stage });
      const pool = creatorPools.prime.concat(
        creatorPools.king, creatorPools.queen, creatorPools.universal,
      );
      if (!pool.includes(rolled.primary.key) || !pool.includes(rolled.secondary.key)) {
        creatorProblems.push(`${stage}:${rolled.primary.key}/${rolled.secondary.key}`);
      }
    }
    restoreFamily();
    check('creator forms roll from a creator ruler pool', !creatorProblems.length, creatorProblems.join(', '));

    /* The family sheet must show what this individual rolled, not only the
       four static family notes copied from the design bible. */
    const panelSprite = (state.sprites || []).find((sprite) => {
      try { return !!spritePuffleFamilyFor(sprite); } catch (err) { return false; }
    });
    let panelHtml = '';
    if (panelSprite) {
      panelHtml = spritePuffleFamilyPanelHTML(panelSprite);
    }
    check('the family sheet shows rolled personality, skill and theme',
      !!panelSprite
      && panelHtml.includes('data-family-personality')
      && panelHtml.includes('data-family-skill')
      && panelHtml.includes('data-family-theme'),
      panelSprite ? `sprite ${panelSprite.id}` : 'no seeded sprite has a family sheet');

    const mods = window.spriteTraitMods(stableSprite);
    check('the rolled traits feed the gameplay modifier set',
      !!mods && typeof mods === 'object'
      && ['xp', 'atk', 'mag', 'def', 'spd'].every((key) => typeof mods[key] === 'number'),
      `atk ${mods && mods.atk} · def ${mods && mods.def} · xp ${mods && mods.xp}`);
  } catch (err) {
    restoreFamily();
    const detail = err && err.stack ? err.stack.split('\n').slice(0, 3).join(' | ') : (err && err.message ? err.message : String(err));
    check('puffle personality and theme regression completed', false, detail);
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
