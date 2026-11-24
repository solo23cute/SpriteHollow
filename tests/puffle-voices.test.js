/* Puffle voices and spoken guidance.

   Two puffles of the same species must not sound the same, a young puffle must
   sound younger than its grown self, and both chat and the Hollow must name the
   favourite snack, favourite toy and the need that actually wants fixing. Runs
   inside the real game frame against the seeded save. */

async function runPuffleVoicesTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  try {
    const grown = state.sprites.filter((s) => s.stage !== 'egg');
    const a = grown[0];
    const b = grown[1];
    const needy = grown.find((s) => s.id === 'voice-needy') || grown[2];

    /* Same species, same personality, different sprite: still two voices. */
    const toneA = Voice.spriteTone(a);
    const toneB = Voice.spriteTone(b);
    add('two puffles of the same species still have different voices',
      a.element === b.element && a.personality === b.personality
        && (Math.abs(toneA.pitch - toneB.pitch) > 0.01 || Math.abs(toneA.rate - toneB.rate) > 0.01),
      `${a.id} ${toneA.pitch.toFixed(2)}/${toneA.rate.toFixed(2)} · ${b.id} ${toneB.pitch.toFixed(2)}/${toneB.rate.toFixed(2)}`);

    /* A baby is pitched above the same puffle as an elder. */
    const young = Voice.spriteTone({ ...a, stage: 'baby' });
    const old = Voice.spriteTone({ ...a, stage: 'elder' });
    add('a young puffle sounds higher than its grown self',
      young.pitch > old.pitch + 0.15,
      `baby ${young.pitch.toFixed(2)} · elder ${old.pitch.toFixed(2)}`);

    /* The same puffle keeps its voice between calls. */
    const again = Voice.spriteTone(a);
    add('a puffle keeps the same voice every time it speaks',
      again.pitch === toneA.pitch && again.rate === toneA.rate && again.label === toneA.label,
      `${again.label} ${again.pitch.toFixed(2)}`);

    /* The guide names the real snack and toy, and the lowest need with a number. */
    const comforts = puffleComfortsFor(needy);
    const guide = puffleGuideText(needy);
    const low = Voice.lowestNeed(needy);
    add('the guide names the favourite snack, toy and need',
      !!comforts && guide.toLowerCase().includes(comforts.food.name.toLowerCase())
        && guide.toLowerCase().includes(comforts.toy.name.toLowerCase())
        && guide.includes(`${low.key} is ${Math.round(low.value)} out of 100`),
      guide);

    /* Asking in chat gets the same answer, in words. */
    const reply = chatReply(needy, 'What do you need?');
    add('chat answers what the puffle needs with its favourites',
      reply.includes(comforts.food.name.toLowerCase())
        && reply.includes(comforts.toy.name.toLowerCase())
        && new RegExp(`${low.key} is \\d+ out of 100`).test(reply),
      reply);

    /* The chat greeting names the snack too, rather than a vague "starving". */
    const greeting = chatGreeting({ ...needy, needs: { ...needy.needs, hunger: 10 } });
    add('the chat greeting names the snack when the puffle is hungry',
      greeting.toLowerCase().includes(comforts.food.name.toLowerCase()),
      greeting);

    /* The Hollow bubble names the snack when hunger is the problem. */
    const hungryLine = idleLine({ ...needy, needs: { ...needy.needs, hunger: 12 } });
    add('the Hollow line names the snack when hunger is low',
      hungryLine.includes(comforts.food.name.toLowerCase()),
      hungryLine);

    /* The bundle publishes Voice on window, so init() must not mistake itself
       for the phone bridge: doing that made every browser line silent. */
    add('the browser voice never adopts itself as the phone bridge',
      Voice.native !== Voice,
      Voice.native ? 'native set' : 'no bridge');

    /* Speaking routes the line through the puffle's own tone. */
    const heard = [];
    const nativeBefore = Voice.native;
    Voice.native = { speak: (text) => heard.push(text), stop: () => {}, setType: () => {} };
    const spoke = Voice.spriteSpeak(a, 'My favourite snack is a berry.');
    Voice.native = nativeBefore;
    add('the puffle speaks its line in its own voice',
      spoke === true && heard.length === 1 && heard[0] === 'My favourite snack is a berry.',
      `spoken ${heard.length}`);

    /* When the device offers several voices, puffles pick different ones. */
    const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
    const voicesBefore = synth && synth.getVoices;
    const fakeVoices = ['Voice One', 'Voice Two', 'Voice Three', 'Voice Four'].map((name, index) => ({
      name, lang: 'en-US', default: index === 0, localService: true,
    }));
    if (synth) synth.getVoices = () => fakeVoices;
    const roster = Array.from({ length: 8 }, (_, index) => ({ ...a, id: `voice-roster-${index}` }));
    const picked = roster.map((s) => Voice.voiceFor(s)).filter(Boolean).map((v) => v.name);
    if (synth) synth.getVoices = voicesBefore;
    add('puffles take different installed voices when the device has them',
      picked.length >= 2 && new Set(picked).size >= 2,
      picked.join(' · '));

    add('puffle voices ran to completion', true);
  } catch (err) {
    add('puffle voices ran to completion', false, err && err.message ? err.message : String(err));
  }
  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
