(function () {
  'use strict';

  var STORAGE_KEY = 'builderiusResizableSidebars';
  var MIN_PANEL = 238;
  var root = document.documentElement;

  /* --------------------------------------------------
     Persistence
  -------------------------------------------------- */
  function loadSizes() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function saveSizes(obj) {
    try {
      var current = loadSizes();
      Object.keys(obj).forEach(function (k) { current[k] = obj[k]; });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
    } catch (_) { /* quota exceeded – ignore */ }
  }

  /* --------------------------------------------------
     Wait for builder DOM
  -------------------------------------------------- */
  var pollTimer = setInterval(function () {
    if (!document.querySelector('.uniMainPanel')) return;
    clearInterval(pollTimer);
    init();
  }, 100);

  /* --------------------------------------------------
     Main initialisation
  -------------------------------------------------- */
  function init() {
    var iframePanel = document.querySelector('.uniIframePanel');
    if (!iframePanel) return;

    // --- Locate elements ---
    var resizeBar      = document.querySelector('.ResizeBarHorizontal');
    // .ResizeBarHorizontal is INSIDE ContainerHorizontal.uniLeftPanelOuter,
    // so parentElement gives us the actual container with React's inline
    // min-width/max-width constraints that we need to override.
    var leftContainer  = resizeBar ? resizeBar.parentElement : null;
    var mainContainer  = leftContainer ? leftContainer.nextElementSibling : null;
    var rightContainer = findRightContainer(iframePanel);

    var isApplying = false;
    var stored     = loadSizes();

    /* ================================================
       LEFT PANEL resize
    ================================================ */
    if (leftContainer) {
      // One-time setup: position + overflow so the handle is visible
      leftContainer.style.setProperty('position', 'relative');
      leftContainer.style.setProperty('overflow', 'visible', 'important');

      var leftHandle = document.createElement('div');
      leftHandle.className = 'resize-handle-left';
      leftContainer.appendChild(leftHandle);

      if (stored.left) {
        applyLeftWidth(stored.left);
      }

      leftHandle.addEventListener('mousedown', function (e) {
        if (e.button !== 0) return;
        e.stopPropagation();
        e.preventDefault();

        var startX     = e.clientX;
        var startWidth = leftContainer.getBoundingClientRect().width;

        leftHandle.classList.add('active');

        startDrag(
          function onMove(moveE) {
            var delta = moveE.clientX - startX;
            var w = Math.max(MIN_PANEL, Math.round(startWidth + delta));
            applyLeftWidth(w);
          },
          function onEnd() {
            leftHandle.classList.remove('active');
            if (stored.left) saveSizes({ left: stored.left });
          }
        );
      });
    }

    /* ================================================
       RIGHT PANEL resize
    ================================================ */
    if (rightContainer) {
      rightContainer.style.setProperty('overflow', 'visible', 'important');

      var rightHandle = document.createElement('div');
      rightHandle.className = 'resize-handle-right';
      rightContainer.appendChild(rightHandle);

      if (stored.right && !isCollapsed(rightContainer)) {
        applyRightWidth(stored.right);
      }

      rightHandle.addEventListener('mousedown', function (e) {
        if (e.button !== 0) return;
        e.stopPropagation();
        e.preventDefault();

        var startX     = e.clientX;
        var startWidth = rightContainer.getBoundingClientRect().width;

        rightHandle.classList.add('active');

        startDrag(
          function onMove(moveE) {
            var delta = startX - moveE.clientX;
            var w = Math.max(MIN_PANEL, Math.round(startWidth + delta));
            applyRightWidth(w);
          },
          function onEnd() {
            rightHandle.classList.remove('active');
            if (stored.right) saveSizes({ right: stored.right });
          }
        );
      });
    }

    /* ================================================
       MutationObserver – detect React state changes
    ================================================ */
    var observeTargets = [leftContainer, rightContainer, iframePanel].filter(Boolean);

    var observer = new MutationObserver(function (mutations) {
      if (isApplying) return;

      mutations.forEach(function (m) {
        if (m.attributeName !== 'style') return;
        var el = m.target;

        /* --- Left panel --- */
        if (el === leftContainer) {
          // Detect React collapsing: width or min-width set to 0
          var inlineW    = el.style.width;
          var inlineMinW = el.style.minWidth;
          if (inlineW === '0px' || inlineW === '0' ||
              inlineMinW === '0px' || inlineMinW === '0') {
            removeLeftOverride();
          } else if (!el.hasAttribute('data-resize-left') && stored.left) {
            // React un-collapsed → re-apply stored size
            applyLeftWidth(stored.left);
          }
        }

        /* --- Right panel --- */
        if (el === rightContainer) {
          var rw = parseFloat(el.style.width);
          if (rw === 0 || rw >= 580) {
            removeRightOverride();
          } else if (!el.hasAttribute('data-resize-right') && stored.right) {
            applyRightWidth(stored.right);
          }
        }

        /* --- Canvas (iframe panel) --- */
        if (el === iframePanel) {
          var mr = parseFloat(el.style.marginRight);
          if (mr === 0 || mr >= 580) {
            removeCanvasOverride();
          } else if (!el.hasAttribute('data-resize-canvas') && stored.right) {
            applyCanvasWidth(stored.right);
          }
        }
      });
    });

    observeTargets.forEach(function (el) {
      observer.observe(el, { attributes: true, attributeFilter: ['style'] });
    });

    /* ================================================
       Helpers
    ================================================ */

    /**
     * CSS custom properties are set on :root (documentElement) so that
     * stylesheet !important rules can reference them on any element.
     * Stylesheet !important beats React's inline non-important styles,
     * which means React can re-render freely without clobbering our sizes.
     */
    function applyLeftWidth(w) {
      isApplying = true;
      // Set CSS variable on :root – drives [data-resize-left] CSS rules
      root.style.setProperty('--resize-left-w', w + 'px');
      leftContainer.setAttribute('data-resize-left', w);
      // Force the sibling (main area) to fill remaining space
      if (mainContainer) {
        mainContainer.style.setProperty('flex', '1 1 0px', 'important');
        mainContainer.style.setProperty('width', 'auto', 'important');
        mainContainer.style.setProperty('max-width', 'none', 'important');
      }
      stored.left = w;
      setTimeout(function () { isApplying = false; }, 0);
    }

    function removeLeftOverride() {
      isApplying = true;
      leftContainer.removeAttribute('data-resize-left');
      root.style.removeProperty('--resize-left-w');
      if (mainContainer) {
        mainContainer.style.removeProperty('flex');
        mainContainer.style.removeProperty('width');
        mainContainer.style.removeProperty('max-width');
      }
      setTimeout(function () { isApplying = false; }, 0);
    }

    function applyRightWidth(w) {
      isApplying = true;
      // Set CSS variable on :root – drives [data-resize-right] and
      // .uniIframePanel[data-resize-canvas] CSS rules
      root.style.setProperty('--resize-right-w', w + 'px');
      rightContainer.setAttribute('data-resize-right', w);
      stored.right = w;
      applyCanvasWidth(w);
      setTimeout(function () { isApplying = false; }, 0);
    }

    function applyCanvasWidth(w) {
      if (!iframePanel) return;
      // Just set the attribute – CSS rule uses var(--resize-right-w)
      // which is already on :root from applyRightWidth
      iframePanel.setAttribute('data-resize-canvas', w);
    }

    function removeRightOverride() {
      isApplying = true;
      rightContainer.removeAttribute('data-resize-right');
      root.style.removeProperty('--resize-right-w');
      removeCanvasOverride();
      setTimeout(function () { isApplying = false; }, 0);
    }

    function removeCanvasOverride() {
      if (!iframePanel) return;
      iframePanel.removeAttribute('data-resize-canvas');
    }

    function isCollapsed(el) {
      return el.getBoundingClientRect().width < 5;
    }

    function startDrag(onMove, onEnd) {
      document.body.classList.add('sidebar-resizing');

      var iframe = iframePanel ? iframePanel.querySelector('iframe') : null;
      if (iframe) iframe.classList.add('noPointerEvents');

      function move(ev) { onMove(ev); }

      function up() {
        document.removeEventListener('mousemove', move);
        document.removeEventListener('mouseup', up);
        document.body.classList.remove('sidebar-resizing');
        if (iframe) iframe.classList.remove('noPointerEvents');
        if (onEnd) onEnd();
      }

      document.addEventListener('mousemove', move);
      document.addEventListener('mouseup', up);
    }

    function findRightContainer(iframePanelEl) {
      // Search siblings of .uniIframePanel inside .uniMainPanel
      var parent = iframePanelEl.parentElement;
      if (parent) {
        var children = parent.children;
        for (var i = 0; i < children.length; i++) {
          var child = children[i];
          if (child === iframePanelEl) continue;
          if (child.querySelector('.uniRightPanel') ||
              child.classList.contains('uniRightPanel')) {
            return child;
          }
        }
      }

      // Fallback: .uniRightPanel's direct parent
      var rp = document.querySelector('.uniRightPanel');
      if (rp && rp.parentElement) {
        return rp.parentElement;
      }

      return null;
    }
  }
})();
