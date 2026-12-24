window.RevealQdraw = function () {
  return {
    id: "RevealQdraw",
    init: function (deck) {
      // Create and inject HTML elements for the drawing canvas and controls
      const controlsWrapper = document.createElement('div');
      controlsWrapper.id = 'controlsWrapper';
      controlsWrapper.innerHTML = `
        <button id="toggleControls" title="Toggle Drawing Controls (drag to move)" style="font-size: 1.9em; color: red;">
          <i class="fas fa-pen-nib"></i>
        </button>
        <div id="controls">
          <label style="font-weight: bold;" class="colorSynced" id="penTool" title="Pen Tool (click again for stroke size &amp; color)"><i class="fas fa-marker"></i></label>
          <label style="font-weight: bold; color: #408000;" id="undo" title="Undo drawing"><i class="fas fa-undo"></i></label>
          <label style="font-weight: bold; color: red;" id="eraserTool" title="Eraser Tool (tip: right-click-drag, or a resting palm on touchscreens, quick-erases with any tool selected)"><i class="fas fa-eraser"></i></label>
          <label style="font-weight: bold;" class="colorSynced" id="shapeTool" title="Shape Tool"><i class="fas fa-shapes"></i></label>
          <label style="font-weight: bold; color: green;" id="bgTool" title="Canvas Background"><i class="fas fa-fill-drip"></i></label>
          <label style="font-weight: bold; color: #408000;" id="pagesTool" title="Pages"><i class="fas fa-clone"></i></label>
          <label style="font-weight: bold; color: green;" id="downloadCanvas" title="Download Drawing" class="icon-button">
            <i class="fas fa-download"></i>
          </label>
          <label style="font-weight: bold; color: #3366cc;" id="about" title="About this tool">
            <i class="fas fa-circle-info"></i>
          </label>
        </div>
        <div id="aboutPopover">
          <a href="https://www.thinkermahmud.com/qdraw" target="_blank" rel="noopener">Learn more</a>
        </div>
        <div id="eraserOptions">
          <label class="eraserOption active" data-erasemode="eraser" title="Eraser"><i class="fas fa-eraser"></i></label>
          <label class="eraserOption" data-erasemode="select" title="Select area to erase"><i class="fas fa-vector-square"></i></label>
          <label class="eraserOption" data-erasemode="clear" title="Delete all drawing"><i class="fas fa-trash"></i></label>
          <span class="optionsDivider"></span>
          <label class="sizeOption" data-size="20" title="Small"><span class="sizeDot" style="width: 6px; height: 6px;"></span></label>
          <label class="sizeOption active" data-size="60" title="Medium"><span class="sizeDot" style="width: 10px; height: 10px;"></span></label>
          <label class="sizeOption" data-size="110" title="Large"><span class="sizeDot" style="width: 14px; height: 14px;"></span></label>
          <label class="sizeOption" data-size="180" title="Extra Large"><span class="sizeDot" style="width: 18px; height: 18px;"></span></label>
          <label class="sizeOption" data-size="250" title="Huge"><span class="sizeDot" style="width: 22px; height: 22px;"></span></label>
        </div>
        <div id="penSizeOptions">
          <label class="sizeOption" data-size="2" title="Thin"><span class="sizeLine" style="height: 2px;"></span></label>
          <label class="sizeOption active" data-size="4" title="Fine"><span class="sizeLine" style="height: 4px;"></span></label>
          <label class="sizeOption" data-size="8" title="Medium"><span class="sizeLine" style="height: 8px;"></span></label>
          <label class="sizeOption" data-size="14" title="Thick"><span class="sizeLine" style="height: 14px;"></span></label>
          <label class="sizeOption" data-size="20" title="Extra Thick"><span class="sizeLine" style="height: 20px;"></span></label>
          <span class="optionsDivider"></span>
          <label id="penColorLabel" class="colorSwatch" title="Pen &amp; Shape Color">
            <i class="fas fa-palette"></i>
            <input type="color" id="penColor" value="#000000" />
          </label>
        </div>
        <div id="shapeOptions">
          <label class="shapeOption active" data-shape="line" title="Line"><i class="fas fa-minus"></i></label>
          <label class="shapeOption" data-shape="rect" title="Rectangle"><i class="fas fa-square"></i></label>
          <label class="shapeOption" data-shape="triangle" title="Triangle"><i class="fas fa-play"></i></label>
          <label class="shapeOption" data-shape="ellipse" title="Ellipse (drag corner to corner)"><i class="fas fa-circle" id="ellipseIcon"></i></label>
          <label class="shapeOption" data-shape="circle" title="Circle (drag from center)"><i class="fas fa-circle"></i></label>
          <label class="shapeFillToggle" id="shapeFillToggle" title="Toggle solid fill"><i class="fas fa-fill"></i></label>
        </div>
        <div id="bgOptions">
          <label id="bgColorLabel" class="bgOption colorSwatch" title="Choose background color">
            <i class="fas fa-fill-drip"></i>
            <input type="color" id="bgColor" />
          </label>
          <label id="resetBg" class="bgOption" title="Reset background color"><i class="fas fa-rotate-left"></i></label>
        </div>
        <div id="pageOptions">
          <label id="prevPage" title="Previous page"><i class="fas fa-chevron-left"></i></label>
          <span id="pageLabel" title="Current page">1/1</span>
          <label id="nextPage" title="Next page"><i class="fas fa-chevron-right"></i></label>
          <label id="addPage" title="Add new page"><i class="fas fa-plus"></i></label>
        </div>
      `;
      document.body.appendChild(controlsWrapper);

      // Sits on the opposite edge from the toolbar so it's reachable
      // whichever side the toolbar currently sits on (helpful on wide screens).
      const moveControls = document.createElement('button');
      moveControls.id = 'moveControls';
      moveControls.title = 'Move controls to the other side';
      moveControls.innerHTML = '<i class="fas fa-right-left"></i>';
      document.body.appendChild(moveControls);

      const eraserCursor = document.createElement('div');
      eraserCursor.id = 'eraserCursor';
      document.body.appendChild(eraserCursor);

      const canvas = document.createElement('canvas');
      canvas.id = 'drawingCanvas';
      document.body.appendChild(canvas);

      // Get the injected elements
      const ctx = canvas.getContext('2d');
      const bgTool = document.getElementById('bgTool');
      const bgOptions = document.getElementById('bgOptions');
      const bgColorPicker = document.getElementById('bgColor');
      const resetBgBtn = document.getElementById('resetBg');
      const penColorInput = document.getElementById('penColor');
      const penIcon = document.querySelector('#penColorLabel i');
      const penSizeOptions = document.getElementById('penSizeOptions');
      const penSizeOptionEls = Array.from(document.querySelectorAll('#penSizeOptions .sizeOption'));
      const eraserSizeOptionEls = Array.from(document.querySelectorAll('#eraserOptions .sizeOption'));
      const penTool = document.getElementById('penTool');
      const undo = document.getElementById('undo');
      const eraserTool = document.getElementById('eraserTool');
      const eraserOptions = document.getElementById('eraserOptions');
      const eraserOptionEls = Array.from(document.querySelectorAll('.eraserOption'));
      const shapeTool = document.getElementById('shapeTool');
      const shapeOptions = document.getElementById('shapeOptions');
      const shapeOptionEls = Array.from(document.querySelectorAll('.shapeOption'));
      const shapeFillToggle = document.getElementById('shapeFillToggle');
      const pagesTool = document.getElementById('pagesTool');
      const pageOptions = document.getElementById('pageOptions');
      const prevPageBtn = document.getElementById('prevPage');
      const nextPageBtn = document.getElementById('nextPage');
      const addPageBtn = document.getElementById('addPage');
      const pageLabel = document.getElementById('pageLabel');
      const toggleControls = document.getElementById('toggleControls');
      const controls = document.getElementById('controls');
      const downloadButton = document.getElementById('downloadCanvas');
      const about = document.getElementById('about');
      const aboutPopover = document.getElementById('aboutPopover');

      // Set initial color
      penIcon.style.color = penColorInput.value;
      penTool.style.color = penColorInput.value;
      shapeTool.style.color = penColorInput.value;

      // Variables for drawing state
      let drawing = false;
      let mode = 'pen'; // 'pen' | 'eraser' | 'shape' | 'select-erase'
      // The mode actually driving the in-progress gesture, resolved once in start()
      // from `mode` unless a quick-erase override (palm touch / right-click drag)
      // kicks in, in which case it's forced to 'eraser' without touching `mode` -
      // the selected tool stays selected once the gesture ends.
      let activeMode = 'pen';
      let shapeType = 'line'; // 'line' | 'rect' | 'triangle' | 'circle'
      let shapeFilled = false;
      let shapeBase = null;
      // Fixed sizes (thin to thick) picked from the popovers, replacing the old sliders.
      let penSizeValue = 4;
      let eraserSizeValue = 60;
      let controlsEnabled = false;
      let lastX = 0, lastY = 0;
      // Midpoint of the previous segment, used to smooth freehand strokes into
      // a chain of quadratic curves instead of a jagged polyline - see draw().
      let lastMidX = null, lastMidY = null;
      // A touch contact wider/taller than this (CSS px) is treated as a resting
      // palm rather than a fingertip - roughly double a typical thumb's contact
      // width - and quick-erases wherever it touches.
      const PALM_CONTACT_THRESHOLD = 40;
      const defaultBgColor = "";

      // Each page keeps its own saved snapshot (as a data URL, restored via drawImage
      // so it survives canvas resizes) and its own undo stack. `history` always points
      // at the current page's stack.
      let currentPage = 0;
      const pages = [null];
      const pageHistories = [[]];
      let history = pageHistories[currentPage];

      function updatePageLabel() {
        pageLabel.textContent = (currentPage + 1) + '/' + pages.length;
      }

      function loadPage(index) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const src = pages[index];
        if (src) {
          const img = new Image();
          img.onload = () => ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          img.src = src;
        }
      }

      function goToPage(index) {
        if (index < 0 || index >= pages.length || index === currentPage) return;
        pages[currentPage] = canvas.toDataURL();
        pageHistories[currentPage] = history;
        currentPage = index;
        history = pageHistories[currentPage];
        loadPage(currentPage);
        updatePageLabel();
      }

      // --- Functions ---
      function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }

      function pos(e) {
        if (e.touches) e = e.touches[0];
        // Map viewport coordinates to canvas pixel coordinates via the canvas's
        // actual rendered rect, rather than assuming clientX/Y == canvas pixels.
        // On mobile, the canvas's CSS box (100vw/100vh) and its backing store
        // (sized from window.innerWidth/innerHeight) can drift apart (e.g. when
        // the browser's address bar shows/hides), which otherwise makes strokes
        // land away from the pointer.
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        return { x: (e.clientX - rect.left) * scaleX, y: (e.clientY - rect.top) * scaleY };
      }

      function updateEraser(x, y) {
        const size = eraserSizeValue;
        eraserCursor.style.width = size + 'px';
        eraserCursor.style.height = size + 'px';
        eraserCursor.style.left = x - size / 2 + 'px';
        eraserCursor.style.top = y - size / 2 + 'px';
      }

      // A touch this wide/tall (CSS px) is a resting palm, not a fingertip.
      function isPalmTouch(e) {
        return e.pointerType === 'touch' &&
          Math.max(e.width || 0, e.height || 0) >= PALM_CONTACT_THRESHOLD;
      }

      function start(e) {
        if (!controlsEnabled) return;
        // Quick-erase override: a touchscreen palm or a right-button mouse
        // drag erases with whatever tool is currently selected, without
        // changing that selection - so drawing/shaping resumes normally
        // once the gesture ends.
        const quickErase = isPalmTouch(e) || (e.pointerType === 'mouse' && e.button === 2);
        activeMode = quickErase ? 'eraser' : mode;
        drawing = true;
        // Store a snapshot before starting to draw for undo functionality
        history.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
        const p = pos(e);
        lastX = p.x;
        lastY = p.y;
        lastMidX = null;
        lastMidY = null;
        if (quickErase) {
          eraserCursor.style.display = 'block';
        }
        if (activeMode === 'shape' || activeMode === 'select-erase') {
          // Reuse the undo snapshot as the base to redraw the live preview on
          // top of while dragging, without committing intermediate frames.
          shapeBase = history[history.length - 1];
        } else {
          draw(e);
        }
      }

      function end(e) {
        if (activeMode === 'select-erase' && drawing && shapeBase) {
          // Restore the pre-drag snapshot (removes the dashed preview), then
          // commit the erase only on a real pointerup - a cancelled gesture
          // just discards the preview.
          ctx.putImageData(shapeBase, 0, 0);
          if (e && e.type === 'pointerup') {
            const p = pos(e);
            const x0 = Math.min(lastX, p.x), y0 = Math.min(lastY, p.y);
            const w = Math.abs(p.x - lastX), h = Math.abs(p.y - lastY);
            ctx.clearRect(x0, y0, w, h);
          }
        }
        // The quick-erase override showed the cursor for this gesture only;
        // hide it again unless the eraser tool itself is actually selected.
        if (activeMode === 'eraser' && mode !== 'eraser') {
          eraserCursor.style.display = 'none';
        }
        drawing = false;
        ctx.globalCompositeOperation = 'source-over';
      }

      function drawShape(x0, y0, x1, y1) {
        ctx.lineWidth = penSizeValue;
        ctx.lineCap = 'round';
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = penColorInput.value;
        ctx.beginPath();
        if (shapeType === 'line') {
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
        } else if (shapeType === 'rect') {
          ctx.rect(x0, y0, x1 - x0, y1 - y0);
        } else if (shapeType === 'ellipse') {
          const rx = Math.abs(x1 - x0) / 2;
          const ry = Math.abs(y1 - y0) / 2;
          ctx.ellipse((x0 + x1) / 2, (y0 + y1) / 2, rx, ry, 0, 0, Math.PI * 2);
        } else if (shapeType === 'circle') {
          // Drag from center outward, unlike the other shapes' corner-to-corner
          // drag, so the radius stays equal in both directions - a true circle.
          const r = Math.hypot(x1 - x0, y1 - y0);
          ctx.arc(x0, y0, r, 0, Math.PI * 2);
        } else if (shapeType === 'triangle') {
          const midX = (x0 + x1) / 2;
          ctx.moveTo(midX, y0);
          ctx.lineTo(x0, y1);
          ctx.lineTo(x1, y1);
          ctx.closePath();
        }
        // A line has no interior to fill, only outline it.
        if (shapeFilled && shapeType !== 'line') {
          ctx.fillStyle = penColorInput.value;
          ctx.fill();
        }
        ctx.stroke();
      }

      function draw(e) {
        if (!drawing) return;
        const p = pos(e);

        if (activeMode === 'shape') {
          // Redraw from the pre-shape snapshot each move so the preview
          // doesn't smear as the pointer moves.
          ctx.putImageData(shapeBase, 0, 0);
          drawShape(lastX, lastY, p.x, p.y);
          return;
        }

        if (activeMode === 'select-erase') {
          // Preview the selection rectangle only; the erase itself is
          // committed in end() once the drag is released.
          ctx.putImageData(shapeBase, 0, 0);
          ctx.save();
          ctx.strokeStyle = '#ff0000';
          ctx.lineWidth = 2;
          ctx.setLineDash([6, 4]);
          ctx.strokeRect(Math.min(lastX, p.x), Math.min(lastY, p.y), Math.abs(p.x - lastX), Math.abs(p.y - lastY));
          ctx.restore();
          return;
        }

        const erasing = activeMode === 'eraser';
        const size = erasing ? eraserSizeValue : penSizeValue;
        ctx.lineWidth = size;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.globalCompositeOperation = erasing ? 'destination-out' : 'source-over';
        ctx.strokeStyle = penColorInput.value;
        if (erasing) updateEraser(p.x, p.y);

        // Smooth the freehand stroke by curving through the midpoint of each
        // segment rather than joining raw points with straight lines - a
        // fast pointer otherwise produces a visibly jagged/faceted polyline.
        const midX = (lastX + p.x) / 2;
        const midY = (lastY + p.y) / 2;
        ctx.beginPath();
        ctx.moveTo(lastMidX === null ? lastX : lastMidX, lastMidY === null ? lastY : lastMidY);
        ctx.quadraticCurveTo(lastX, lastY, midX, midY);
        ctx.stroke();
        lastMidX = midX;
        lastMidY = midY;
        lastX = p.x;
        lastY = p.y;
      }

      // --- Event Listeners ---
      window.addEventListener('resize', resize);
      resize(); // Initial resize

      canvas.addEventListener('pointerdown', start);
      canvas.addEventListener('pointermove', draw);
      canvas.addEventListener('pointerup', end);
      canvas.addEventListener('pointercancel', end);

      canvas.addEventListener('pointerdown', function(e) {
        this.setPointerCapture(e.pointerId);
      });
      canvas.addEventListener('pointerup', function(e) {
        this.releasePointerCapture(e.pointerId);
      });

      // Right-click drives the quick-erase override, so swallow the browser's
      // context menu on the canvas instead of letting it interrupt the drag.
      canvas.addEventListener('contextmenu', function(e) {
        if (controlsEnabled) e.preventDefault();
      });

      penColorInput.addEventListener('input', () => {
        penIcon.style.color = penColorInput.value;
        penTool.style.color = penColorInput.value;
        shapeTool.style.color = penColorInput.value;
      });

      function positionPopover(popoverEl, anchorEl) {
        // Popovers live outside #controls (so they don't widen the toolbar
        // column) and are positioned against their anchor icon's actual
        // on-screen spot, since it isn't always the last item in the list.
        const wrapperRect = controlsWrapper.getBoundingClientRect();
        const anchorRect = anchorEl.getBoundingClientRect();
        popoverEl.style.top = (anchorRect.top - wrapperRect.top) + 'px';
        if (controlsWrapper.classList.contains('right')) {
          popoverEl.style.left = 'auto';
          popoverEl.style.right = '50px';
        } else {
          popoverEl.style.left = '50px';
          popoverEl.style.right = 'auto';
        }
      }

      // Closes every popover except the one about to be toggled open.
      function closeOtherPopovers(except) {
        [shapeOptions, eraserOptions, bgOptions, pageOptions, penSizeOptions]
          .filter((el) => el !== except)
          .forEach((el) => el.classList.remove('show'));
      }

      penTool.onclick = () => {
        mode = 'pen';
        eraserCursor.style.display = 'none';
        canvas.style.pointerEvents = 'auto';
        closeOtherPopovers(penSizeOptions);
        positionPopover(penSizeOptions, penTool);
        penSizeOptions.classList.toggle('show');
      };

      penSizeOptionEls.forEach((el) => {
        el.addEventListener('click', () => {
          penSizeValue = Number(el.dataset.size);
          penSizeOptionEls.forEach((opt) => opt.classList.remove('active'));
          el.classList.add('active');
          penSizeOptions.classList.remove('show');
        });
      });

      shapeTool.onclick = () => {
        mode = 'shape';
        eraserCursor.style.display = 'none';
        canvas.style.pointerEvents = 'auto';
        closeOtherPopovers(shapeOptions);
        positionPopover(shapeOptions, shapeTool);
        shapeOptions.classList.toggle('show');
      };

      bgTool.onclick = () => {
        closeOtherPopovers(bgOptions);
        positionPopover(bgOptions, bgTool);
        bgOptions.classList.toggle('show');
      };

      // Applies an erase mode (activating the option's active state), shared
      // by clicking the eraser tool itself (defaults to the first option,
      // freehand erase) and by explicitly picking an option from the popover.
      function activateEraseMode(eraseMode) {
        if (eraseMode === 'clear') {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          history.length = 0;
          return;
        }
        mode = eraseMode === 'select' ? 'select-erase' : 'eraser';
        eraserCursor.style.display = eraseMode === 'eraser' ? 'block' : 'none';
        canvas.style.pointerEvents = 'auto';
        eraserOptionEls.forEach((opt) => opt.classList.toggle('active', opt.dataset.erasemode === eraseMode));
      }

      eraserTool.onclick = () => {
        activateEraseMode('eraser');
        closeOtherPopovers(eraserOptions);
        positionPopover(eraserOptions, eraserTool);
        eraserOptions.classList.toggle('show');
      };

      eraserOptionEls.forEach((el) => {
        el.addEventListener('click', () => {
          activateEraseMode(el.dataset.erasemode);
          eraserOptions.classList.remove('show');
        });
      });

      eraserSizeOptionEls.forEach((el) => {
        el.addEventListener('click', () => {
          eraserSizeValue = Number(el.dataset.size);
          eraserSizeOptionEls.forEach((opt) => opt.classList.remove('active'));
          el.classList.add('active');
          eraserOptions.classList.remove('show');
        });
      });

      pagesTool.onclick = () => {
        closeOtherPopovers(pageOptions);
        positionPopover(pageOptions, pagesTool);
        pageOptions.classList.toggle('show');
      };

      shapeOptionEls.forEach((el) => {
        el.addEventListener('click', () => {
          mode = 'shape';
          shapeType = el.dataset.shape;
          eraserCursor.style.display = 'none';
          canvas.style.pointerEvents = 'auto';
          shapeOptionEls.forEach((opt) => opt.classList.remove('active'));
          el.classList.add('active');
        });
      });

      shapeFillToggle.onclick = () => {
        shapeFilled = !shapeFilled;
        shapeFillToggle.classList.toggle('active', shapeFilled);
      };

      undo.onclick = () => {
        if (history.length) {
          ctx.putImageData(history.pop(), 0, 0);
        }
      };

      bgColorPicker.addEventListener('input', () => {
        canvas.style.backgroundColor = bgColorPicker.value;
      });

      resetBgBtn.addEventListener('click', () => {
        canvas.style.backgroundColor = defaultBgColor;
        bgColorPicker.value = "#ffffff";
        bgOptions.classList.remove('show');
      });

      prevPageBtn.addEventListener('click', () => {
        goToPage(currentPage - 1);
      });

      nextPageBtn.addEventListener('click', () => {
        goToPage(currentPage + 1);
      });

      addPageBtn.addEventListener('click', () => {
        pages[currentPage] = canvas.toDataURL();
        pageHistories[currentPage] = history;
        pages.push(null);
        pageHistories.push([]);
        currentPage = pages.length - 1;
        history = pageHistories[currentPage];
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        updatePageLabel();
      });

      // ----- draggable icons -----
      // `handle` drags `el`. The spot is kept as a fraction of the viewport, so it
      // survives resizing, and is remembered in the browser. Until an icon has been
      // dragged, the stylesheet positions it.
      function draggable(el, handle, key, onPlace) {
        let spot = null;
        try { spot = JSON.parse(localStorage.getItem(key)); } catch (e) { /* storage blocked */ }
        let grab = null, dragged = false;
        const clamp = (v, max) => Math.min(Math.max(v, 0), Math.max(max, 0));

        function place() {
          if (!spot) return;
          el.style.left = clamp(spot.x * window.innerWidth, window.innerWidth - el.offsetWidth) + 'px';
          el.style.top = clamp(spot.y * window.innerHeight, window.innerHeight - el.offsetHeight) + 'px';
          el.style.right = 'auto';
          if (onPlace) onPlace();
        }
        function save() {
          try { localStorage.setItem(key, JSON.stringify(spot)); } catch (e) { /* storage blocked */ }
        }

        handle.style.touchAction = 'none';
        handle.addEventListener('pointerdown', (e) => {
          dragged = false;
          if (e.button !== 0) return;
          const r = el.getBoundingClientRect();
          grab = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top };
        });
        // listen on window: a quick drag leaves the icon before we know it is a drag
        window.addEventListener('pointermove', (e) => {
          if (!grab || e.pointerId !== grab.id) return;
          // a few pixels of jitter is still a tap, not a drag
          if (!dragged && Math.hypot(e.clientX - grab.x, e.clientY - grab.y) < 8) return;
          dragged = true;
          spot = { x: (e.clientX - grab.dx) / window.innerWidth, y: (e.clientY - grab.dy) / window.innerHeight };
          place();
        });
        const drop = () => {
          if (grab && dragged) {
            const r = el.getBoundingClientRect(); // where it ended up after clamping
            spot = { x: r.left / window.innerWidth, y: r.top / window.innerHeight };
            save();
          }
          grab = null;
        };
        window.addEventListener('pointerup', drop);
        window.addEventListener('pointercancel', drop);
        // the click that ends a drag must not also press the button
        window.addEventListener('click', (e) => {
          if (dragged && handle.contains(e.target)) {
            e.stopImmediatePropagation();
            e.preventDefault();
            dragged = false;
          }
        }, true);
        window.addEventListener('resize', place);
        place();

        return {
          place,
          mirror() {
            if (!spot) return false;
            spot = { x: 1 - spot.x - el.offsetWidth / window.innerWidth, y: spot.y };
            save();
            place();
            return true;
          },
        };
      }

      // Popovers must open towards the middle, whichever half the toolbar is in.
      const toolbarSpot = draggable(controlsWrapper, toggleControls, 'qdraw-toolbar-spot', () => {
        const r = controlsWrapper.getBoundingClientRect();
        const right = r.left + r.width / 2 > window.innerWidth / 2;
        controlsWrapper.classList.toggle('right', right);
        moveControls.classList.toggle('left', right);
      });
      draggable(moveControls, moveControls, 'qdraw-switch-spot');

      toggleControls.onclick = () => {
        const isVisible = controls.style.display === 'flex';
        controls.style.display = isVisible ? 'none' : 'flex';
        controlsEnabled = !isVisible;
        canvas.style.pointerEvents = controlsEnabled ? 'auto' : 'none';
        if (mode === 'eraser' && controlsEnabled) {
          eraserCursor.style.display = 'block';
        } else {
          eraserCursor.style.display = 'none';
        }
        aboutPopover.classList.remove('show');
        closeOtherPopovers();
        toolbarSpot.place(); // keep the opened toolbar on screen
      };

      about.onclick = (e) => {
        e.stopPropagation();
        aboutPopover.classList.toggle('show');
      };

      document.addEventListener('click', (e) => {
        if (aboutPopover.classList.contains('show') && !aboutPopover.contains(e.target) && e.target !== about) {
          aboutPopover.classList.remove('show');
        }
        if (shapeOptions.classList.contains('show') && !shapeOptions.contains(e.target) && e.target !== shapeTool && !shapeTool.contains(e.target)) {
          shapeOptions.classList.remove('show');
        }
        if (eraserOptions.classList.contains('show') && !eraserOptions.contains(e.target) && e.target !== eraserTool && !eraserTool.contains(e.target)) {
          eraserOptions.classList.remove('show');
        }
        if (bgOptions.classList.contains('show') && !bgOptions.contains(e.target) && e.target !== bgTool && !bgTool.contains(e.target)) {
          bgOptions.classList.remove('show');
        }
        if (pageOptions.classList.contains('show') && !pageOptions.contains(e.target) && e.target !== pagesTool && !pagesTool.contains(e.target)) {
          pageOptions.classList.remove('show');
        }
        if (penSizeOptions.classList.contains('show') && !penSizeOptions.contains(e.target) && e.target !== penTool && !penTool.contains(e.target)) {
          penSizeOptions.classList.remove('show');
        }
      });

      moveControls.onclick = () => {
        if (!toolbarSpot.mirror()) {
          controlsWrapper.classList.toggle('right');
          moveControls.classList.toggle('left');
        }
        aboutPopover.classList.remove('show');
        closeOtherPopovers();
      };

      downloadButton.addEventListener('click', function () {
        if (!canvas) return;
        const link = document.createElement('a');
        link.href = canvas.toDataURL('image/png');
        link.download = 'drawing.png';
        link.click();
      });
    },
  };
};
