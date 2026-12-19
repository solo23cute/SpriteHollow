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

if (typeof GAME_INFO !== 'undefined') Object.assign(GAME_INFO, MOBILE_CLASSIC_GAMES_INFO);

/* ---------------- 1. TEMPLE ESCAPE (Temple Run style) ---------------- */
function openTempleEscapeGame() {
  const shell = gameOverlayShell('templeescape');
  const { board } = shell;
  board.innerHTML = `<div class="temple-track" style="position:relative;height:100%;background:linear-gradient(180deg,#3a2e1e,#1a130b);border-radius:12px;overflow:hidden">
      <div class="temple-runner" style="position:absolute;left:20%;bottom:20%;font-size:36px;transition:bottom .12s">🏃</div>
      <div class="tiny muted" style="position:absolute;top:8px;left:12px">Demon monkeys are chasing you!</div>
      <div class="row" style="position:absolute;bottom:8px;right:12px;gap:6px">
        <button class="btn btn-gold btn-sm" data-act="jump">⬆️ Jump</button>
        <button class="btn btn-soft btn-sm" data-act="slide">⬇️ Slide</button>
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

  board.querySelector('[data-act="jump"]').addEventListener('click', () => {
    if (!running) return;
    runner.style.bottom = '55%';
    Sfx.tick();
    setTimeout(() => runner.style.bottom = '20%', 350);
  });

  board.querySelector('[data-act="slide"]').addEventListener('click', () => {
    if (!running) return;
    runner.style.bottom = '5%';
    Sfx.tick();
    setTimeout(() => runner.style.bottom = '20%', 350);
  });

  function spawnObstacle() {
    const isHigh = chance(0.5);
    const el = document.createElement('div');
    el.style.cssText = `position:absolute;right:-15%;${isHigh ? 'bottom:50%' : 'bottom:20%'};font-size:32px`;
    el.textContent = isHigh ? '🪵' : '🪨';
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
          Sfx.error();
          score = Math.max(0, score - 2);
        } else if (!obs.isHigh && curBottom !== 55) {
          obs.dead = true;
          Sfx.error();
          score = Math.max(0, score - 2);
        } else if (!obs.passed) {
          obs.passed = true;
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
  shell.addCleanup(() => { running = false; cancelAnimationFrame(raf); obstacles.forEach((o) => o.el.remove()); });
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

  cueBall.addEventListener('click', () => {
    cueBall.style.left = '65%';
    Sfx.pop();
    setTimeout(() => {
      targetBall.style.left = '90%';
      targetBall.style.top = '15%';
      Sfx.coin();
      score += 10;
      shell.scoreEl.textContent = score;
      burstOn(targetBall, ['🎱', '✨'], 8);

      setTimeout(() => {
        showGameResult(shell, {
          kind: 'eightballpool', score, coins: 75, xp: 40,
          blurb: 'Sunk the 8-Ball in the corner pocket!',
        });
      }, 700);
    }, 200);
  });
}

/* ---------------- 3. SLINGSHOT FLING (Angry Birds style) ---------------- */
function openSlingshotGame() {
  const shell = gameOverlayShell('slingshot');
  const { board } = shell;
  board.innerHTML = `<div class="sling-stage" style="position:relative;height:100%;background:linear-gradient(180deg,#7ec850,#3b8216);border-radius:12px;overflow:hidden">
      <div class="sling-bird" style="position:absolute;left:15%;bottom:30%;font-size:36px;cursor:pointer">🐦</div>
      <div class="sling-pig" style="position:absolute;right:15%;bottom:30%;font-size:42px" data-pig>🐷</div>
    </div>${gameMiniSprite()}`;

  const bird = board.querySelector('.sling-bird');
  const pig = board.querySelector('[data-pig]');
  let score = 0;

  bird.addEventListener('click', () => {
    bird.style.left = '80%';
    bird.style.bottom = '30%';
    Sfx.pop();
    setTimeout(() => {
      Sfx.win();
      score += 25;
      shell.scoreEl.textContent = score;
      burstOn(pig, ['💥', '🐷', '✨'], 10);
      pig.style.transform = 'scale(1.4) rotate(45deg)';
      pig.style.opacity = '0';

      setTimeout(() => {
        showGameResult(shell, {
          kind: 'slingshot', score, coins: 80, xp: 45,
          blurb: 'Direct Hit! Pig Fortress Tumbled!',
        });
      }, 700);
    }, 250);
  });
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
      if (index === 0) cell.textContent = '◆';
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
      <div style="position:absolute;left:10%;top:50%;transform:translateY(-50%);font-size:42px">🌱</div>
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
