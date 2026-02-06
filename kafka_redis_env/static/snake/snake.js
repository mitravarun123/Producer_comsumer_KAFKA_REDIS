(() => {
  const GRID_SIZE = 20;
  const CELL_COUNT = GRID_SIZE * GRID_SIZE;
  const TICK_MS = 120;

  const DIRS = {
    ArrowUp: { x: 0, y: -1 },
    ArrowDown: { x: 0, y: 1 },
    ArrowLeft: { x: -1, y: 0 },
    ArrowRight: { x: 1, y: 0 },
    w: { x: 0, y: -1 },
    s: { x: 0, y: 1 },
    a: { x: -1, y: 0 },
    d: { x: 1, y: 0 },
  };

  function createInitialState(rng = Math.random) {
    const head = { x: 10, y: 10 };
    const snake = [
      head,
      { x: head.x - 1, y: head.y },
      { x: head.x - 2, y: head.y },
    ];
    const direction = { x: 1, y: 0 };
    const food = placeFood(snake, rng);
    return {
      snake,
      direction,
      pendingDirection: null,
      food,
      score: 0,
      gameOver: false,
      won: false,
    };
  }

  function keyFor(cell) {
    return `${cell.x},${cell.y}`;
  }

  function placeFood(snake, rng) {
    const occupied = new Set(snake.map(keyFor));
    if (occupied.size >= CELL_COUNT) {
      return null;
    }

    let tries = 0;
    while (tries < CELL_COUNT) {
      const x = Math.floor(rng() * GRID_SIZE);
      const y = Math.floor(rng() * GRID_SIZE);
      const candidate = { x, y };
      if (!occupied.has(keyFor(candidate))) {
        return candidate;
      }
      tries += 1;
    }

    for (let y = 0; y < GRID_SIZE; y += 1) {
      for (let x = 0; x < GRID_SIZE; x += 1) {
        const candidate = { x, y };
        if (!occupied.has(keyFor(candidate))) {
          return candidate;
        }
      }
    }

    return null;
  }

  function isOpposite(a, b) {
    return a && b && a.x + b.x === 0 && a.y + b.y === 0;
  }

  function step(state, rng = Math.random) {
    if (state.gameOver) {
      return state;
    }

    const nextDir = state.pendingDirection || state.direction;
    const head = state.snake[0];
    const nextHead = { x: head.x + nextDir.x, y: head.y + nextDir.y };

    if (
      nextHead.x < 0 ||
      nextHead.y < 0 ||
      nextHead.x >= GRID_SIZE ||
      nextHead.y >= GRID_SIZE
    ) {
      return { ...state, gameOver: true };
    }

    const bodySet = new Set(state.snake.map(keyFor));
    if (bodySet.has(keyFor(nextHead))) {
      return { ...state, gameOver: true };
    }

    const nextSnake = [nextHead, ...state.snake];
    let score = state.score;
    let food = state.food;
    let won = state.won;

    if (food && nextHead.x === food.x && nextHead.y === food.y) {
      score += 1;
      food = placeFood(nextSnake, rng);
      if (!food) {
        won = true;
        return {
          ...state,
          snake: nextSnake,
          direction: nextDir,
          pendingDirection: null,
          score,
          food: null,
          gameOver: true,
          won,
        };
      }
    } else {
      nextSnake.pop();
    }

    return {
      ...state,
      snake: nextSnake,
      direction: nextDir,
      pendingDirection: null,
      score,
      food,
      won,
    };
  }

  function setDirection(state, dir) {
    if (isOpposite(dir, state.direction) && state.snake.length > 1) {
      return state;
    }
    return { ...state, pendingDirection: dir };
  }

  const canvas = document.getElementById("board");
  const ctx = canvas.getContext("2d");
  const scoreEl = document.getElementById("score");
  const statusEl = document.getElementById("status");
  const startBtn = document.getElementById("start");
  const pauseBtn = document.getElementById("pause");

  const cellSize = canvas.width / GRID_SIZE;

  let state = createInitialState();
  let timer = null;
  let paused = true;

  function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#fdf8ee";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (state.food) {
      ctx.fillStyle = "#d1495b";
      ctx.fillRect(
        state.food.x * cellSize,
        state.food.y * cellSize,
        cellSize,
        cellSize
      );
    }

    state.snake.forEach((segment, index) => {
      ctx.fillStyle = index === 0 ? "#222" : "#555";
      ctx.fillRect(
        segment.x * cellSize,
        segment.y * cellSize,
        cellSize,
        cellSize
      );
    });

    scoreEl.textContent = String(state.score);

    if (state.gameOver) {
      statusEl.textContent = state.won
        ? "You win! Press Start to play again."
        : "Game over. Press Start to try again.";
    } else if (paused && state.score === 0) {
      statusEl.textContent = "Press Start to play";
    } else if (paused) {
      statusEl.textContent = "Paused";
    } else {
      statusEl.textContent = "Use arrow keys or WASD to move";
    }
  }

  function tick() {
    if (paused || state.gameOver) {
      return;
    }
    state = step(state);
    render();
  }

  function startGame() {
    state = createInitialState();
    paused = false;
    render();
    if (!timer) {
      timer = setInterval(tick, TICK_MS);
    }
  }

  function togglePause() {
    if (state.gameOver) {
      return;
    }
    paused = !paused;
    render();
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === " " || event.key === "p") {
      event.preventDefault();
      togglePause();
      return;
    }

    const dir = DIRS[event.key];
    if (dir) {
      event.preventDefault();
      state = setDirection(state, dir);
    }
  });

  document.querySelectorAll("[data-dir]").forEach((button) => {
    button.addEventListener("click", () => {
      const dirName = button.getAttribute("data-dir");
      const dirMap = {
        up: DIRS.ArrowUp,
        down: DIRS.ArrowDown,
        left: DIRS.ArrowLeft,
        right: DIRS.ArrowRight,
      };
      const dir = dirMap[dirName];
      if (dir) {
        state = setDirection(state, dir);
      }
    });
  });

  startBtn.addEventListener("click", startGame);
  pauseBtn.addEventListener("click", togglePause);

  render();
})();
