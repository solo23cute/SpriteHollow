/* Mobile Game Classics Mini-Games:
   1. Temple Escape (Temple Run obstacle runner)
   2. 8-Ball Billiards (Aim and sink cue balls)
   3. Slingshot Fling (Angry Birds launcher)
   4. Snake Slither (Snake.io orb collector)
   5. Plant Defense (PvZ peashooter lawn guardian) */

const MOBILE_CLASSIC_GAMES_INFO = {
  templeescape: { title: 'Temple Escape', icon: '🗿', tag: 'Temple Run', desc: 'Jump over root traps and slide under stone archways!', g1: '#c6a052', g2: '#38bdf8' },
  eightballpool: { title: '8-Ball Billiards', icon: '🎱', tag: 'Cue Sports', desc: 'Aim and sink cue balls into the corner pockets!', g1: '#1e293b', g2: '#38bdf8' },
  slingshot: { title: 'Slingshot Fling', icon: '🎯', tag: 'Bird Fling', desc: 'Pull back and launch angry birds into pig towers!', g1: '#b91c1c', g2: '#facc15' },
  snakeslither: { title: 'Snake Slither', icon: '🐍', tag: 'Slither Arena', desc: 'Eat glowing orbs to grow your slither serpent longer!', g1: '#10b981', g2: '#a855f7' },
  plantdefense: { title: 'Plant Defense', icon: '🌱', tag: 'Lawn Guard', desc: 'Tap lawn lanes to shoot peas at advancing zombies!', g1: '#22c55e', g2: '#84cc16' },
};


function shMobileGameArt(kind) {
 const shapes={
 adventurer:'<path d="m50 5 25 18-7 17H32l-7-17Z" fill="#d6a64d" stroke="#56351e" stroke-width="4"/><path d="M31 38q19-11 38 0l10 42H21Z" fill="#256d55" stroke="#163d32" stroke-width="5"/><circle cx="50" cy="39" r="15" fill="#b9784a"/><path d="M34 38q16-18 32 0" fill="#4b2e20"/><circle cx="44" cy="41" r="3"/><circle cx="57" cy="41" r="3"/><path d="m45 50 5 3 5-3" fill="none" stroke="#5b241b" stroke-width="3"/>',
 stump:'<path d="M13 76 21 37q29-17 58 0l8 39Z" fill="#9a5b2e" stroke="#4b2a18" stroke-width="5"/><ellipse cx="50" cy="37" rx="30" ry="13" fill="#d6a56d" stroke="#4b2a18" stroke-width="5"/><path d="M50 28q-10 8 0 16 10-8 0-16Z" fill="none" stroke="#8b5a2b" stroke-width="3"/>',
 orb:'<circle cx="50" cy="50" r="31" fill="#a78bfa" stroke="#4c1d95" stroke-width="5"/><circle cx="39" cy="39" r="8" fill="#fff" opacity=".8"/><path d="M29 65q21 14 42 0" fill="none" stroke="#6d28d9" stroke-width="5" stroke-linecap="round"/>',
 snake:'<path d="M16 74q-7-23 15-26t27-4q19-2 21-21" fill="none" stroke="#166534" stroke-width="22" stroke-linecap="round"/><path d="M16 74q-7-23 15-26t27-4q19-2 21-21" fill="none" stroke="#4ade80" stroke-width="14" stroke-linecap="round"/><ellipse cx="79" cy="19" rx="16" ry="14" fill="#22c55e" stroke="#14532d" stroke-width="4"/><circle cx="74" cy="15" r="3" fill="#fff"/><circle cx="84" cy="15" r="3" fill="#fff"/><circle cx="75" cy="15" r="1.6"/><circle cx="85" cy="15" r="1.6"/>',
 bird:'<path d="M15 56Q17 22 51 18q28-3 38 24l-10 34q-22 19-49 0Z" fill="#f97316" stroke="#7c2d12" stroke-width="5"/><path d="M24 56q20-20 44 0-19 22-44 0Z" fill="#fdba74"/><circle cx="58" cy="43" r="7" fill="#fff"/><circle cx="60" cy="43" r="3"/><path d="m78 54 19 7-19 8" fill="#facc15" stroke="#92400e" stroke-width="3"/>',
 pig:'<circle cx="50" cy="52" r="32" fill="#f9a8d4" stroke="#9d174d" stroke-width="5"/><path d="m28 29-8-19 25 12m27 7 8-19-25 12" fill="#f472b6" stroke="#9d174d" stroke-width="4"/><ellipse cx="50" cy="61" rx="16" ry="11" fill="#fce7f3" stroke="#be185d" stroke-width="3"/><circle cx="45" cy="61" r="3"/><circle cx="56" cy="61" r="3"/><circle cx="39" cy="43" r="4"/><circle cx="62" cy="43" r="4"/>',
 plant:'<path d="M50 85V48" stroke="#166534" stroke-width="9" stroke-linecap="round"/><path d="M48 61Q8 61 15 30q29-2 33 31Zm5-10Q57 14 88 17q5 31-35 34Z" fill="#4ade80" stroke="#166534" stroke-width="4"/><circle cx="50" cy="73" r="17" fill="#facc15" stroke="#854d0e" stroke-width="4"/><circle cx="44" cy="70" r="3"/><circle cx="57" cy="70" r="3"/>'
 };
 return '<svg viewBox="0 0 100 100" style="width:100%;height:100%;display:block" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">'+(shapes[kind]||shapes.orb)+'</svg>';
}

if (typeof GAME_INFO !== 'undefined') Object.assign(GAME_INFO, MOBILE_CLASSIC_GAMES_INFO);

/* ---------------- 1. TEMPLE ESCAPE (Temple Run style) ---------------- */
function openTempleEscapeGame() {
  const shell = gameOverlayShell('templeescape');
  const { board } = shell;
  board.innerHTML = `<div class="temple-track" style="position:relative;height:100%;min-height:300px;background:linear-gradient(180deg,#171b36 0%,#47351f 58%,#25170f 100%);border:2px solid #9a7441;border-radius:14px;overflow:hidden;isolation:isolate">
      <div aria-hidden="true" style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% 15%,rgba(255,190,92,.25),transparent 48%),linear-gradient(90deg,rgba(0,0,0,.42),transparent 18%,transparent 82%,rgba(0,0,0,.42));pointer-events:none"></div>
      <div aria-hidden="true" style="position:absolute;left:4%;top:12%;width:13%;height:64%;border:7px ridge #8a6944;border-bottom:0;border-radius:28px 28px 0 0;background:linear-gradient(90deg,#493321,#b18a54 45%,#60452c);box-shadow:8px 0 18px #09090988"></div>
      <div aria-hidden="true" style="position:absolute;right:4%;top:12%;width:13%;height:64%;border:7px ridge #8a6944;border-bottom:0;border-radius:28px 28px 0 0;background:linear-gradient(90deg,#493321,#b18a54 45%,#60452c);box-shadow:-8px 0 18px #09090988"></div>
      <div aria-hidden="true" style="position:absolute;left:18%;right:18%;top:10%;height:8px;background:linear-gradient(90deg,#76502b,#d5a85e,#76502b);box-shadow:0 6px 16px #0009"></div>
      <div aria-hidden="true" style="position:absolute;left:0;right:0;bottom:0;height:18%;background:repeating-linear-gradient(90deg,#5a3925 0 46px,#8a6139 47px 50px),linear-gradient(#4c3324,#1b120d);border-top:5px solid #bd9253;box-shadow:0 -8px 24px #0009"></div>
      <div aria-hidden="true" style="position:absolute;left:15%;top:27%;width:18px;height:42px;border-radius:50% 50% 35% 35%;background:radial-gradient(ellipse,#fff4b0 0 12%,#ff9e35 35%,#b83b16 68%,transparent 72%);filter:drop-shadow(0 0 12px #ff9b36)"></div>
      <div aria-hidden="true" style="position:absolute;right:15%;top:27%;width:18px;height:42px;border-radius:50% 50% 35% 35%;background:radial-gradient(ellipse,#fff4b0 0 12%,#ff9e35 35%,#b83b16 68%,transparent 72%);filter:drop-shadow(0 0 12px #ff9b36)"></div>
      <div class="temple-runner" style="position:absolute;left:20%;bottom:20%;width:clamp(58px,12vw,76px);height:clamp(58px,12vw,76px);transition:bottom .12s;filter:drop-shadow(0 7px 5px #000b);z-index:2">${shMobileGameArt("adventurer")}</div>
      <div class="tiny muted" style="position:absolute;top:8px;left:12px;z-index:3;color:#ffe5b2;text-shadow:0 2px 4px #000">Demon monkeys are chasing you!</div>
      <div class="row" style="position:absolute;bottom:8px;right:12px;gap:6px;z-index:4">
        <button class="btn btn-gold btn-sm" data-act="jump" aria-label="Jump over a ground obstacle">⬆️ Jump</button>
        <button class="btn btn-soft btn-sm" data-act="slide" aria-label="Slide under a high obstacle">⬇️ Slide</button>
      </div>
    </div>${gameMiniSprite()}`;

  const runner = board.querySelector('.temple-runner');
  const track = board.querySelector('.temple-track');
  let score = 0;
  let running = true;
  let obstacles = [];
  let lastSpawn = 0;
  let startedAt = performance.now();
  const DURATION = 22000;

  let actionResetTimer = 0;
  function setRunnerPose(bottom) {
    if (!running) return;
    clearTimeout(actionResetTimer);
    runner.style.bottom = bottom;
    Sfx.tick();
    actionResetTimer = setTimeout(() => { if (running) runner.style.bottom = '20%'; }, 420);
  }
  board.querySelector('[data-act="jump"]').addEventListener('click', () => setRunnerPose('55%'));
  board.querySelector('[data-act="slide"]').addEventListener('click', () => setRunnerPose('5%'));
  const onTempleKey = (event) => {
    if (event.key === 'ArrowUp' || event.key === ' ') {
      event.preventDefault();
      setRunnerPose('55%');
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      setRunnerPose('5%');
    }
  };
  window.addEventListener('keydown', onTempleKey);

  function spawnObstacle() {
    const isHigh = chance(0.5);
    const el = document.createElement('div');
    el.style.cssText = `position:absolute;right:-15%;${isHigh ? 'bottom:50%' : 'bottom:20%'};width:54px;height:54px`;
    el.innerHTML = shMobileGameArt(isHigh ? 'stump' : 'orb');
    track.appendChild(el);
    obstacles.push({ el, x: 115, isHigh, dead: false });
  }

  let raf = 0;
  let last = performance.now();
  function loop(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    if (now - lastSpawn > 1300) {
      spawnObstacle();
      lastSpawn = now;
    }

    obstacles.forEach((obs) => {
      if (obs.dead) return;
      obs.x -= 40 * dt;
      obs.el.style.right = `${100 - obs.x}%`;

      if (obs.x <= 25 && obs.x >= 15) {
        const curBottom = parseInt(runner.style.bottom || '20', 10);
        if (obs.isHigh && curBottom !== 5) {
          obs.dead = true;
          obs.el.remove();
          Sfx.error();
          score = Math.max(0, score - 2);
        } else if (!obs.isHigh && curBottom !== 55) {
          obs.dead = true;
          obs.el.remove();
          Sfx.error();
          score = Math.max(0, score - 2);
        } else if (!obs.passed) {
          obs.passed = true;
          obs.dead = true;
          obs.el.remove();
          score += 3;
          Sfx.coin();
        }
      }

      if (obs.x < -15) {
        obs.dead = true;
        obs.el.remove();
      }
    });
    obstacles = obstacles.filter((o) => !o.dead);

    shell.scoreEl.textContent = score;

    const left = Math.max(0, DURATION - (now - startedAt));
    shell.timerEl.textContent = `${(left / 1000).toFixed(1)}s`;
    shell.timerBar.style.width = `${(left / DURATION) * 100}%`;

    if (left <= 0) {
      running = false;
      showGameResult(shell, {
        kind: 'templeescape', score, coins: Math.min(85, 12 + score * 4), xp: 20 + score * 2,
        blurb: score >= 15 ? 'Escaped the Temple!' : 'Golden Idol Run!',
      });
      return;
    }
    raf = requestAnimationFrame(loop);
  }
  raf = requestAnimationFrame((t) => { startedAt = t; last = t; loop(t); });
  shell.addCleanup(() => {
    running = false;
    clearTimeout(actionResetTimer);
    window.removeEventListener('keydown', onTempleKey);
    cancelAnimationFrame(raf);
    obstacles.forEach((o) => o.el.remove());
    obstacles = [];
  });
}

/* ---------------- 2. 8-BALL BILLIARDS ---------------- */
function openEightBallGame() {
  const shell = gameOverlayShell('eightballpool');
  const { board } = shell;
  board.innerHTML = `<div class="pool-table" style="position:relative;height:100%;box-sizing:border-box;background:#0d5c2e;border:10px solid #5c3a1e;border-radius:16px;overflow:hidden">
      <div style="position:absolute;top:6px;left:6px;font-size:24px">🕳️</div>
      <div style="position:absolute;top:6px;right:6px;font-size:24px">🕳️</div>
      <div style="position:absolute;bottom:6px;left:6px;font-size:24px">🕳️</div>
      <div style="position:absolute;bottom:6px;right:6px;font-size:24px">🕳️</div>
      <div class="pool-cueball" style="position:absolute;left:30%;top:50%;transform:translate(-50%,-50%);font-size:32px;cursor:pointer">⚪</div>
      <div class="pool-eightball" style="position:absolute;left:70%;top:50%;transform:translate(-50%,-50%);font-size:32px" data-target-ball>🎱</div>
    </div>${gameMiniSprite()}`;

  const cueBall = board.querySelector('.pool-cueball');
  const targetBall = board.querySelector('[data-target-ball]');
  let score = 0;
  let completed = false;
  const timers = [];
  cueBall.addEventListener('click', () => {
    if (completed) return;
    completed = true;
    cueBall.style.pointerEvents = 'none';
    cueBall.style.left = '65%';
    Sfx.pop();
    timers.push(setTimeout(() => {
      targetBall.style.left = '90%';
      targetBall.style.top = '15%';
      Sfx.coin();
      score += 10;
      shell.scoreEl.textContent = score;
      burstOn(targetBall, ['🎱', '✨'], 8);

      timers.push(setTimeout(() => {
        showGameResult(shell, {
          kind: 'eightballpool', score, coins: 75, xp: 40,
          blurb: 'Sunk the 8-Ball in the corner pocket!',
        });
      }, 700));
    }, 200));
  });
  shell.addCleanup(() => timers.forEach(clearTimeout));
}

/* ---------------- 3. SLINGSHOT FLING (Angry Birds style) ---------------- */
function openSlingshotGame() {
  const shell = gameOverlayShell('slingshot');
  const { board } = shell;
  board.innerHTML = `<div class="sling-stage" style="position:relative;height:100%;background:linear-gradient(180deg,#7ec850,#3b8216);border-radius:12px;overflow:hidden">
      <div class="sling-bird" style="position:absolute;left:15%;bottom:30%;width:60px;height:60px;cursor:pointer">${shMobileGameArt('bird')}</div>
      <div class="sling-pig" style="position:absolute;right:15%;bottom:30%;width:64px;height:64px" data-pig>${shMobileGameArt('pig')}</div>
    </div>${gameMiniSprite()}`;

  const bird = board.querySelector('.sling-bird');
  const pig = board.querySelector('[data-pig]');
  let score = 0;
  let completed = false;
  const timers = [];
  bird.addEventListener('click', () => {
    if (completed) return;
    completed = true;
    bird.style.pointerEvents = 'none';
    bird.style.left = '80%';
    bird.style.bottom = '30%';
    Sfx.pop();
    timers.push(setTimeout(() => {
      Sfx.win();
      score += 25;
      shell.scoreEl.textContent = score;
      burstOn(pig, ['💥', '🐷', '✨'], 10);
      pig.style.transform = 'scale(1.4) rotate(45deg)';
      pig.style.opacity = '0';

      timers.push(setTimeout(() => {
        showGameResult(shell, {
          kind: 'slingshot', score, coins: 80, xp: 45,
          blurb: 'Direct Hit! Pig Fortress Tumbled!',
        });
      }, 700));
    }, 250));
  });
  shell.addCleanup(() => timers.forEach(clearTimeout));
}

/* ---------------- 4. SNAKE SLITHER (Snake.io style) ---------------- */
function openSnakeSlitherGame() {
  const shell = gameOverlayShell('snakeslither');
  const { board } = shell;
  const COLS = 20;
  const ROWS = 14;
  const STEP_MS = 145;
  const DURATION = 30000;
  board.innerHTML = `<div class="snake-game" style="width:100%;height:100%;min-height:0;display:flex;flex-direction:column;align-items:stretch;justify-content:space-between;gap:10px;padding:clamp(8px,2vw,16px);box-sizing:border-box">
      <div style="width:100%;display:flex;justify-content:space-between;font-size:clamp(13px,2.2vw,17px);font-weight:800;color:#c4b5fd"><span data-snake-length>Length 3</span><span data-snake-status>Collect the orbs!</span></div>
      <div class="snake-arena" data-snake-arena style="width:100%;max-width:none;flex:1;min-height:220px;aspect-ratio:auto;display:grid;grid-template-columns:repeat(20,minmax(0,1fr));grid-template-rows:repeat(14,minmax(0,1fr));gap:clamp(2px,.5vw,4px);padding:clamp(5px,1vw,9px);border-radius:14px;background:linear-gradient(145deg,#111827,#0b1220);border:1px solid rgba(167,139,250,.35);box-shadow:inset 0 0 28px rgba(0,0,0,.45);touch-action:none"></div>
      <div class="snake-pad" style="display:grid;grid-template-columns:repeat(3,48px);grid-template-rows:repeat(2,38px);gap:5px">
        <span></span><button class="btn btn-soft btn-sm" data-snake-dir="up" aria-label="Up">⬆️</button><span></span>
        <button class="btn btn-soft btn-sm" data-snake-dir="left" aria-label="Left">⬅️</button><button class="btn btn-soft btn-sm" data-snake-dir="down" aria-label="Down">⬇️</button><button class="btn btn-soft btn-sm" data-snake-dir="right" aria-label="Right">➡️</button>
      </div>
      <p class="tiny muted" style="text-align:center;margin:0">Steer with the arrows or swipe. Eat glowing orbs, grow longer, and don't hit the walls or your tail.</p>
    </div>`;
  const arena = board.querySelector('[data-snake-arena]');
  const lengthEl = board.querySelector('[data-snake-length]');
  const statusEl = board.querySelector('[data-snake-status]');
  const cells = Array.from({ length: COLS * ROWS }, () => {
    const cell = document.createElement('div');
    cell.style.cssText = 'min-width:0;min-height:0;border-radius:clamp(3px,.8vw,7px);background:rgba(148,163,184,.055);font-size:clamp(12px,2.4vw,20px);display:grid;place-items:center;';
    arena.appendChild(cell);
    return cell;
  });
  let snake = [{ x: 9, y: 7 }, { x: 8, y: 7 }, { x: 7, y: 7 }];
  let direction = { x: 1, y: 0 };
  let queuedDirection = { x: 1, y: 0 };
  let food = { x: 14, y: 7 };
  let score = 0;
  let running = true;
  let elapsed = 0;
  let lastTick = performance.now();
  let tickTimer = null;
  let clockTimer = null;
  let touchStart = null;

  function placeFood() {
    const free = [];
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      if (!snake.some((part) => part.x === x && part.y === y)) free.push({ x, y });
    }
    if (!free.length) return null;
    return free[randInt(0, free.length - 1)];
  }

  function paint() {
    cells.forEach((cell) => {
      cell.style.background = 'rgba(148,163,184,.055)';
      cell.style.boxShadow = 'none';
      cell.textContent = '';
    });
    cells[food.y * COLS + food.x].style.background = '#fbbf24';
    cells[food.y * COLS + food.x].style.boxShadow = '0 0 12px rgba(251,191,36,.85)';
    snake.forEach((part, index) => {
      const cell = cells[part.y * COLS + part.x];
      cell.style.background = index === 0 ? '#a78bfa' : '#6d5bd0';
      cell.style.boxShadow = index === 0 ? '0 0 12px rgba(167,139,250,.8)' : 'none';
      if (index === 0) { cell.innerHTML = shMobileGameArt('snake'); cell.style.padding = '0'; }
    });
    lengthEl.textContent = `Length ${snake.length}`;
    shell.scoreEl.textContent = score;
  }

  function setDirection(x, y) {
    if (!running || (x === -direction.x && y === -direction.y)) return;
    queuedDirection = { x, y };
  }
  board.querySelectorAll('[data-snake-dir]').forEach((button) => {
    button.addEventListener('click', () => {
      const dirs = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
      const [x, y] = dirs[button.dataset.snakeDir];
      setDirection(x, y);
    });
  });
  const onKey = (event) => {
    const dirs = { ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0] };
    const dir = dirs[event.key];
    if (dir) { event.preventDefault(); setDirection(dir[0], dir[1]); }
  };
  window.addEventListener('keydown', onKey);
  arena.addEventListener('pointerdown', (event) => { touchStart = { x: event.clientX, y: event.clientY }; });
  arena.addEventListener('pointerup', (event) => {
    if (!touchStart) return;
    const dx = event.clientX - touchStart.x;
    const dy = event.clientY - touchStart.y;
    touchStart = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 14) return;
    if (Math.abs(dx) > Math.abs(dy)) setDirection(dx > 0 ? 1 : -1, 0);
    else setDirection(0, dy > 0 ? 1 : -1);
  });

  function finish(blurb) {
    if (!running) return;
    running = false;
    clearInterval(tickTimer);
    clearInterval(clockTimer);
    statusEl.textContent = 'Run complete';
    showGameResult(shell, {
      kind: 'snakeslither', score,
      coins: Math.min(100, 12 + score * 3),
      xp: 20 + score * 2,
      blurb,
    });
  }

  function tick() {
    if (!running) return;
    direction = queuedDirection;
    const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };
    const ate = head.x === food.x && head.y === food.y;
    const bodyToCheck = ate ? snake : snake.slice(0, -1);
    if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS
      || bodyToCheck.some((part) => part.x === head.x && part.y === head.y)) {
      Sfx.error();
      finish('The serpent bumped into its own trail. Try a longer run!');
      return;
    }
    snake.unshift(head);
    if (ate) {
      score += 10;
      Sfx.coin();
      burstOn(cells[head.y * COLS + head.x], ['✨', '🔮'], 5);
      food = placeFood();
      if (!food) { finish('The whole arena is yours!'); return; }
    } else {
      snake.pop();
    }
    paint();
  }

  function updateClock() {
    if (!running) return;
    elapsed = Math.min(DURATION, elapsed + 1000);
    const left = Math.max(0, DURATION - elapsed);
    shell.timerEl.textContent = `${Math.ceil(left / 1000)}s`;
    shell.timerBar.style.width = `${(left / DURATION) * 100}%`;
    if (left <= 0) finish('The Hollow serpent completed its run!');
  }

  paint();
  shell.timerEl.textContent = `${DURATION / 1000}s`;
  tickTimer = setInterval(tick, STEP_MS);
  clockTimer = setInterval(updateClock, 1000);
  shell.addCleanup(() => {
    running = false;
    clearInterval(tickTimer);
    clearInterval(clockTimer);
    window.removeEventListener('keydown', onKey);
  });
}

function openPlantDefenseGame() {
  const shell = gameOverlayShell('plantdefense');
  const { board } = shell;
  board.innerHTML = `<div class="pvz-lawn" style="position:relative;height:100%;background:linear-gradient(180deg,#15803d,#166534);border-radius:12px;overflow:hidden">
      <div style="position:absolute;left:10%;top:50%;transform:translateY(-50%);width:64px;height:64px">${shMobileGameArt("plant")}</div>
    </div>${gameMiniSprite()}`;

  const lawn = board.querySelector('.pvz-lawn');
  const zombies = ['🧟', '🧟‍♂️', '🧟‍♀️'];
  let score = 0;
  let running = true;
  let items = [];
  let lastSpawn = 0;
  let startedAt = performance.now();
  const DURATION = 22000;

  function spawnZombie() {
    const el = document.createElement('button');
    el.type = 'button';
    el.textContent = pick(zombies);
    el.style.cssText = `position:absolute;right:-10%;top:${rand(20, 80)}%;font-size:36px;background:none;border:none;cursor:pointer`;
    const item = { el, x: 110, dead: false };

    el.addEventListener('pointerdown', (ev) => {
      ev.stopPropagation();
      if (!running || item.dead) return;
      item.dead = true;
      score += 1;
      Sfx.pop();
      burstOn(el, ['🫛', '💥', '✨'], 5);
      el.remove();
      shell.scoreEl.textContent = score;
    });
    lawn.appendChild(el);
    items.push(item);
  }

  let raf = 0;
  let last = performance.now();
  function loop(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    if (now - lastSpawn > 550) {
      spawnZombie();
      lastSpawn = now;
    }

    items.forEach((item) => {
      if (item.dead) return;
      item.x -= 30 * dt;
      item.el.style.right = `${100 - item.x}%`;
      if (item.x < 15) {
        item.dead = true;
        item.el.remove();
        Sfx.error();
      }
    });
    items = items.filter((i) => !i.dead);

    const left = Math.max(0, DURATION - (now - startedAt));
    shell.timerEl.textContent = `${(left / 1000).toFixed(1)}s`;
    shell.timerBar.style.width = `${(left / DURATION) * 100}%`;

    if (left <= 0) {
      running = false;
      showGameResult(shell, {
        kind: 'plantdefense', score, coins: Math.min(85, 12 + score * 3), xp: 20 + score * 2,
        blurb: score >= 15 ? 'Lawn Defended!' : 'The zombies were held off!',
      });
      return;
    }
    raf = requestAnimationFrame(loop);
  }
  raf = requestAnimationFrame((t) => { startedAt = t; last = t; loop(t); });
  shell.addCleanup(() => { running = false; cancelAnimationFrame(raf); items.forEach((i) => i.el.remove()); });
}

if (typeof openGame !== 'undefined') {
  const prevOpenGame3 = window.openGame;
  window.openGame = function (kind) {
    if (kind === 'templeescape') openTempleEscapeGame();
    else if (kind === 'eightballpool') openEightBallGame();
    else if (kind === 'slingshot') openSlingshotGame();
    else if (kind === 'snakeslither') openSnakeSlitherGame();
    else if (kind === 'plantdefense') openPlantDefenseGame();
    else if (typeof prevOpenGame3 === 'function') prevOpenGame3(kind);
  };
}
