(function () {
  'use strict';

  var SIZE = 16;
  var CELL_SIZE = 32;

  var canvas = document.getElementById('pixel-canvas');
  if (!canvas) return;

  var ctx = canvas.getContext('2d');
  var palette = document.getElementById('pixel-palette');
  var customColorInput = document.getElementById('custom-color');
  var currentColorPreview = document.getElementById('current-color-preview');
  var eraserBtn = document.getElementById('eraser-btn');
  var clearBtn = document.getElementById('clear-btn');
  var saveBtn = document.getElementById('save-btn');
  var themeToggleBtn = document.getElementById('theme-toggle');

  // Logical 16x16 grid - the source of truth. Each cell is a color string
  // or null (transparent/erased).
  var colors = [];

  var currentColor = '#000000';
  var colorBeforeEraser = currentColor;
  var isDrawing = false;
  var lastCell = null; // { row, col } of last painted cell, to avoid re-painting the same cell repeatedly
  var gridLineColor = '#2c1f45';

  function createEmptyGrid() {
    var g = [];
    for (var r = 0; r < SIZE; r++) {
      g.push(new Array(SIZE).fill(null));
    }
    return g;
  }

  function readGridLineColor() {
    var value = getComputedStyle(document.documentElement).getPropertyValue('--color-border');
    if (value) gridLineColor = value.trim();
  }

  function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (var r = 0; r < SIZE; r++) {
      for (var c = 0; c < SIZE; c++) {
        var color = colors[r][c];
        var x = c * CELL_SIZE;
        var y = r * CELL_SIZE;
        if (color) {
          ctx.fillStyle = color;
          ctx.fillRect(x, y, CELL_SIZE, CELL_SIZE);
        } else {
          ctx.clearRect(x, y, CELL_SIZE, CELL_SIZE);
        }
      }
    }

    // Grid lines drawn on top, for the display canvas only.
    ctx.strokeStyle = gridLineColor;
    ctx.lineWidth = 1;
    for (var i = 0; i <= SIZE; i++) {
      var pos = i * CELL_SIZE + 0.5;
      ctx.beginPath();
      ctx.moveTo(pos, 0);
      ctx.lineTo(pos, canvas.height);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, pos);
      ctx.lineTo(canvas.width, pos);
      ctx.stroke();
    }
  }

  // Shared coordinate -> cell conversion for both mouse and touch input.
  function getCellFromPoint(clientX, clientY) {
    var rect = canvas.getBoundingClientRect();
    var col = Math.floor((clientX - rect.left) / rect.width * SIZE);
    var row = Math.floor((clientY - rect.top) / rect.height * SIZE);
    col = Math.max(0, Math.min(SIZE - 1, col));
    row = Math.max(0, Math.min(SIZE - 1, row));
    return { row: row, col: col };
  }

  function paintCell(row, col) {
    colors[row][col] = currentColor;
    render();
  }

  function paintFromPoint(clientX, clientY, force) {
    var cell = getCellFromPoint(clientX, clientY);
    if (!force && lastCell && lastCell.row === cell.row && lastCell.col === cell.col) {
      return;
    }
    lastCell = cell;
    paintCell(cell.row, cell.col);
  }

  // Mouse events
  function onMouseDown(e) {
    isDrawing = true;
    lastCell = null;
    paintFromPoint(e.clientX, e.clientY, true);
  }

  function onMouseMove(e) {
    if (!isDrawing) return;
    paintFromPoint(e.clientX, e.clientY, false);
  }

  function onMouseUp() {
    isDrawing = false;
    lastCell = null;
  }

  // Touch events
  function onTouchStart(e) {
    e.preventDefault();
    isDrawing = true;
    lastCell = null;
    var touch = e.touches[0];
    if (touch) paintFromPoint(touch.clientX, touch.clientY, true);
  }

  function onTouchMove(e) {
    e.preventDefault();
    if (!isDrawing) return;
    var touch = e.touches[0];
    if (touch) paintFromPoint(touch.clientX, touch.clientY, false);
  }

  function onTouchEnd(e) {
    isDrawing = false;
    lastCell = null;
  }

  // Palette / color selection
  function clearPaletteSelection() {
    var swatches = palette.querySelectorAll('.palette-swatch');
    for (var i = 0; i < swatches.length; i++) {
      swatches[i].classList.remove('is-selected');
    }
  }

  function setEraserActive(active) {
    if (active) {
      eraserBtn.classList.add('is-selected');
    } else {
      eraserBtn.classList.remove('is-selected');
    }
  }

  function updateColorPreview() {
    if (currentColor) {
      currentColorPreview.style.background = currentColor;
    } else {
      currentColorPreview.style.background = 'transparent';
    }
  }

  function onPaletteClick(e) {
    var target = e.target.closest('.palette-swatch');
    if (!target) return;
    currentColor = target.getAttribute('data-color');
    clearPaletteSelection();
    target.classList.add('is-selected');
    setEraserActive(false);
    updateColorPreview();
  }

  function onCustomColorInput(e) {
    currentColor = e.target.value;
    clearPaletteSelection();
    setEraserActive(false);
    updateColorPreview();
  }

  function onEraserClick() {
    var nowActive = !eraserBtn.classList.contains('is-selected');
    if (nowActive) {
      colorBeforeEraser = currentColor;
      currentColor = null;
      clearPaletteSelection();
      setEraserActive(true);
    } else {
      setEraserActive(false);
      currentColor = colorBeforeEraser;
      var swatch = palette.querySelector('.palette-swatch[data-color="' + currentColor + '"]');
      if (swatch) swatch.classList.add('is-selected');
    }
    updateColorPreview();
  }

  function onClearClick() {
    var confirmed = confirm('전체를 지우시겠습니까?');
    if (!confirmed) return;
    colors = createEmptyGrid();
    render();
  }

  // PNG export: redraw the logical grid (no grid lines) onto an
  // off-screen canvas, then encode that as a PNG blob for download.
  function onSaveClick() {
    var tempCanvas = document.createElement('canvas');
    tempCanvas.width = SIZE * CELL_SIZE;
    tempCanvas.height = SIZE * CELL_SIZE;
    var tempCtx = tempCanvas.getContext('2d');

    for (var r = 0; r < SIZE; r++) {
      for (var c = 0; c < SIZE; c++) {
        var color = colors[r][c];
        if (color) {
          tempCtx.fillStyle = color;
          tempCtx.fillRect(c * CELL_SIZE, r * CELL_SIZE, CELL_SIZE, CELL_SIZE);
        }
      }
    }

    tempCanvas.toBlob(function (blob) {
      if (!blob) return;
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'pixel-art.png';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 'image/png');
  }

  function onThemeToggleClick() {
    // js/theme.js flips data-theme synchronously in its own click handler;
    // re-read the CSS variable and redraw on the next tick so the new
    // theme's border color has already been applied.
    setTimeout(function () {
      readGridLineColor();
      render();
    }, 0);
  }

  function init() {
    colors = createEmptyGrid();
    readGridLineColor();

    canvas.addEventListener('mousedown', onMouseDown);
    canvas.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);

    canvas.addEventListener('touchstart', onTouchStart, { passive: false });
    canvas.addEventListener('touchmove', onTouchMove, { passive: false });
    canvas.addEventListener('touchend', onTouchEnd, { passive: false });

    palette.addEventListener('click', onPaletteClick);
    customColorInput.addEventListener('input', onCustomColorInput);
    eraserBtn.addEventListener('click', onEraserClick);
    clearBtn.addEventListener('click', onClearClick);
    saveBtn.addEventListener('click', onSaveClick);

    if (themeToggleBtn) {
      themeToggleBtn.addEventListener('click', onThemeToggleClick);
    }

    updateColorPreview();
    render();
  }

  init();
})();
