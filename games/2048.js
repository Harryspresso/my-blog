(function () {
  'use strict';

  var SIZE = 4;
  var BEST_SCORE_KEY = '2048-best-score';
  var SWIPE_THRESHOLD = 25;

  var boardEl = document.getElementById('game-board');
  var gridBgEl = document.getElementById('grid-bg');
  var tileLayerEl = document.getElementById('tile-layer');
  var scoreEl = document.getElementById('score');
  var bestScoreEl = document.getElementById('best-score');
  var restartBtn = document.getElementById('restart-btn');
  var messageEl = document.getElementById('game-message');
  var messageTextEl = document.getElementById('game-message-text');
  var messageRestartBtn = document.getElementById('message-restart-btn');
  var messageContinueBtn = document.getElementById('message-continue-btn');

  if (!boardEl) return;

  var grid; // 4x4 array of numbers (0 = empty)
  var score = 0;
  var bestScore = 0;
  var hasWon = false;
  var inputLocked = false;

  function init() {
    // Render the static 16-cell background once.
    for (var i = 0; i < SIZE * SIZE; i++) {
      var cellBg = document.createElement('div');
      cellBg.className = 'game-cell-bg';
      gridBgEl.appendChild(cellBg);
    }

    bestScore = Number(localStorage.getItem(BEST_SCORE_KEY)) || 0;
    bestScoreEl.textContent = String(bestScore);

    startNewGame();

    document.addEventListener('keydown', onKeyDown);
    restartBtn.addEventListener('click', startNewGame);
    messageRestartBtn.addEventListener('click', startNewGame);
    messageContinueBtn.addEventListener('click', hideMessage);

    boardEl.addEventListener('touchstart', onTouchStart, { passive: true });
    boardEl.addEventListener('touchend', onTouchEnd, { passive: false });
  }

  function startNewGame() {
    grid = createEmptyGrid();
    score = 0;
    hasWon = false;
    inputLocked = false;
    hideMessage();
    updateScore();
    addRandomTile();
    addRandomTile();
    render();
  }

  function createEmptyGrid() {
    var g = [];
    for (var r = 0; r < SIZE; r++) {
      g.push([0, 0, 0, 0]);
    }
    return g;
  }

  function addRandomTile() {
    var emptyCells = [];
    for (var r = 0; r < SIZE; r++) {
      for (var c = 0; c < SIZE; c++) {
        if (grid[r][c] === 0) emptyCells.push([r, c]);
      }
    }
    if (emptyCells.length === 0) return;
    var pick = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    grid[pick[0]][pick[1]] = Math.random() < 0.9 ? 2 : 4;
  }

  // Slides a single row (array of length SIZE, left-aligned semantics)
  // toward index 0: compress non-zero values, merge equal neighbors once
  // each, then compress again. Returns { row, gained } where gained is
  // the score earned from merges in this row.
  function slideRow(row) {
    var values = row.filter(function (v) { return v !== 0; });
    var gained = 0;
    for (var i = 0; i < values.length - 1; i++) {
      if (values[i] !== 0 && values[i] === values[i + 1]) {
        values[i] = values[i] * 2;
        gained += values[i];
        values[i + 1] = 0;
      }
    }
    values = values.filter(function (v) { return v !== 0; });
    while (values.length < SIZE) values.push(0);
    return { row: values, gained: gained };
  }

  // Rotates the grid so that "move left" logic can be reused for all four
  // directions. direction: 'left' | 'right' | 'up' | 'down'.
  function getRows(g, direction) {
    var rows = [];
    var r, c;
    if (direction === 'left') {
      for (r = 0; r < SIZE; r++) rows.push(g[r].slice());
    } else if (direction === 'right') {
      for (r = 0; r < SIZE; r++) rows.push(g[r].slice().reverse());
    } else if (direction === 'up') {
      for (c = 0; c < SIZE; c++) {
        var col = [];
        for (r = 0; r < SIZE; r++) col.push(g[r][c]);
        rows.push(col);
      }
    } else if (direction === 'down') {
      for (c = 0; c < SIZE; c++) {
        var col2 = [];
        for (r = SIZE - 1; r >= 0; r--) col2.push(g[r][c]);
        rows.push(col2);
      }
    }
    return rows;
  }

  function setRows(rows, direction) {
    var newGrid = createEmptyGrid();
    var r, c;
    if (direction === 'left') {
      for (r = 0; r < SIZE; r++) {
        for (c = 0; c < SIZE; c++) newGrid[r][c] = rows[r][c];
      }
    } else if (direction === 'right') {
      for (r = 0; r < SIZE; r++) {
        var reversed = rows[r].slice().reverse();
        for (c = 0; c < SIZE; c++) newGrid[r][c] = reversed[c];
      }
    } else if (direction === 'up') {
      for (c = 0; c < SIZE; c++) {
        for (r = 0; r < SIZE; r++) newGrid[r][c] = rows[c][r];
      }
    } else if (direction === 'down') {
      for (c = 0; c < SIZE; c++) {
        var col = rows[c].slice().reverse();
        for (r = 0; r < SIZE; r++) newGrid[r][c] = col[r];
      }
    }
    return newGrid;
  }

  function move(direction) {
    if (inputLocked) return;

    var rows = getRows(grid, direction);
    var gained = 0;
    var newRows = rows.map(function (row) {
      var result = slideRow(row);
      gained += result.gained;
      return result.row;
    });
    var newGrid = setRows(newRows, direction);

    var changed = !gridsEqual(grid, newGrid);
    if (!changed) return;

    grid = newGrid;
    score += gained;
    updateScore();
    addRandomTile();
    render();
    checkWin();
    checkGameOver();
  }

  function gridsEqual(a, b) {
    for (var r = 0; r < SIZE; r++) {
      for (var c = 0; c < SIZE; c++) {
        if (a[r][c] !== b[r][c]) return false;
      }
    }
    return true;
  }

  function checkWin() {
    if (hasWon) return;
    for (var r = 0; r < SIZE; r++) {
      for (var c = 0; c < SIZE; c++) {
        if (grid[r][c] === 2048) {
          hasWon = true;
          showMessage('승리했습니다! 계속 플레이할 수 있습니다.', false);
          return;
        }
      }
    }
  }

  function canMove() {
    for (var r = 0; r < SIZE; r++) {
      for (var c = 0; c < SIZE; c++) {
        if (grid[r][c] === 0) return true;
        if (c < SIZE - 1 && grid[r][c] === grid[r][c + 1]) return true;
        if (r < SIZE - 1 && grid[r][c] === grid[r + 1][c]) return true;
      }
    }
    return false;
  }

  function checkGameOver() {
    if (!canMove()) {
      inputLocked = true;
      showMessage('게임 오버', true);
    }
  }

  function showMessage(text, isGameOver) {
    messageTextEl.textContent = text;
    messageEl.hidden = false;
    messageContinueBtn.hidden = isGameOver;
    if (isGameOver) {
      messageEl.classList.add('is-game-over');
    }
  }

  function hideMessage() {
    messageEl.hidden = true;
    messageEl.classList.remove('is-game-over');
  }

  function updateScore() {
    scoreEl.textContent = String(score);
    if (score > bestScore) {
      bestScore = score;
      bestScoreEl.textContent = String(bestScore);
      localStorage.setItem(BEST_SCORE_KEY, String(bestScore));
    }
  }

  function render() {
    tileLayerEl.innerHTML = '';
    for (var r = 0; r < SIZE; r++) {
      for (var c = 0; c < SIZE; c++) {
        var value = grid[r][c];
        if (value === 0) continue;
        var tile = document.createElement('div');
        tile.className = 'game-tile';
        tile.setAttribute('data-value', String(value));
        tile.style.gridRowStart = String(r + 1);
        tile.style.gridColumnStart = String(c + 1);
        tile.textContent = String(value);
        tileLayerEl.appendChild(tile);
      }
    }
  }

  var KEY_DIRECTIONS = {
    ArrowUp: 'up',
    ArrowDown: 'down',
    ArrowLeft: 'left',
    ArrowRight: 'right'
  };

  function onKeyDown(e) {
    var direction = KEY_DIRECTIONS[e.key];
    if (!direction) return;
    e.preventDefault();
    move(direction);
  }

  var touchStartX = 0;
  var touchStartY = 0;

  function onTouchStart(e) {
    if (e.touches.length !== 1) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }

  function onTouchEnd(e) {
    if (e.changedTouches.length !== 1) return;
    var dx = e.changedTouches[0].clientX - touchStartX;
    var dy = e.changedTouches[0].clientY - touchStartY;
    var absDx = Math.abs(dx);
    var absDy = Math.abs(dy);

    if (Math.max(absDx, absDy) < SWIPE_THRESHOLD) return;

    e.preventDefault();
    if (absDx > absDy) {
      move(dx > 0 ? 'right' : 'left');
    } else {
      move(dy > 0 ? 'down' : 'up');
    }
  }

  init();
})();
