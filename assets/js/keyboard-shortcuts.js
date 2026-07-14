(function () {
  'use strict';

  var pollTimer = setInterval(function () {
    if (!window.Builderius || !window.Builderius.API || !window.Builderius.API.hooks) return;
    if (!document.querySelector('.uniMainPanel')) return;
    clearInterval(pollTimer);
    initShortcuts();
  }, 100);

  function initShortcuts() {
    var hooks = window.Builderius.API.hooks;

    initCanvasContextMenu();

    document.addEventListener('keydown', function (e) {
      // Spacebar → toggle sidebars (fullscreen canvas)
      if (e.code === 'Space' && !e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey) {
        if (isEditable(e.target)) return;
        e.preventDefault();
        toggleFullscreen();
        return;
      }

      // Shift-only shortcuts (no Cmd/Ctrl/Alt)
      if (e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey) {
        if (isEditable(e.target)) return;
        switch (e.code) {
          case 'KeyS':
            e.preventDefault();
            openStylesTab();
            return;
          case 'KeyC':
            e.preventDefault();
            openContentTab();
            return;
          case 'KeyR':
            e.preventDefault();
            renameElement();
            return;
          case 'Equal':      // + key (Shift+=)
          case 'NumpadAdd':  // Numpad +
            e.preventDefault();
            focusClassInput();
            return;
        }
      }

      var meta = e.metaKey || e.ctrlKey;
      if (!meta) return;

      switch (e.code) {
        case 'KeyS':
          e.preventDefault();
          save();
          break;

        case 'KeyD':
          if (isEditable(e.target)) return;
          e.preventDefault();
          duplicate();
          break;

        case 'KeyC':
          if (isEditable(e.target)) return;
          e.preventDefault();
          copy();
          break;

        case 'KeyV':
          if (isEditable(e.target)) return;
          e.preventDefault();
          paste();
          break;

        case 'Backspace':
          if (isEditable(e.target)) return;
          e.preventDefault();
          deleteModule();
          break;

        case 'KeyI':
          if (isEditable(e.target)) return;
          e.preventDefault();
          openInserter();
          break;

        case 'KeyK':
          if (isEditable(e.target)) return;
          e.preventDefault();
          createComponent();
          break;

        case 'KeyO':
          e.preventDefault();
          openPreview();
          break;
      }
    }, true); // capture phase — fires before browser defaults

    /* --------------------------------------------------
       Target helpers
    -------------------------------------------------- */
    function isEditable(el) {
      if (!el) return false;
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') return true;
      if (el.isContentEditable) return true;
      if (el.closest && el.closest('.monaco-editor')) return true;
      return false;
    }

    /* --------------------------------------------------
       Actions
    -------------------------------------------------- */
    function save() {
      var btn = document.querySelector('.saveBtn');
      if (btn) btn.click();
    }

    function copy() {
      hooks.doAction('builderius.builder.hotkey', { e: fakeKeyEvent('KeyC') });
    }

    function paste() {
      hooks.doAction('builderius.builder.hotkey', { e: fakeKeyEvent('KeyV') });
    }

    function duplicate() {
      // Use context menu "Duplicate" for proper sibling placement
      var activeItem = document.querySelector(
        '.uniModTree__itemDrag.isActivated .uniModTree__item'
      );
      if (!activeItem) return;

      var rect = activeItem.getBoundingClientRect();
      activeItem.dispatchEvent(new MouseEvent('contextmenu', {
        bubbles: true,
        cancelable: true,
        clientX: rect.left + 10,
        clientY: rect.top + 13
      }));

      setTimeout(function () {
        var items = document.querySelectorAll('.uniContextMenu__item');
        var clicked = false;
        for (var i = 0; i < items.length; i++) {
          if (items[i].textContent.trim() === 'Duplicate') {
            items[i].click();
            clicked = true;
            break;
          }
        }
        if (!clicked) hooks.doAction('builderius.contextMenu.hide');
      }, 80);
    }

    function toggleFullscreen() {
      var btn = document.querySelector('.uniTopPanel__rightCol button.uniPanelButton');
      if (btn) btn.click();
    }

    function openPreview() {
      var buttons = document.querySelectorAll('.uniTopPanel__rightCol button.uniPanelButton');
      var previewBtn = buttons.length >= 2 ? buttons[1] : null;
      if (previewBtn) previewBtn.click();
    }

    function openStylesTab() {
      var tabs = document.querySelectorAll('.uniPanelTabs--2 .uniPanelTabs__tab');
      var stylesTab = tabs.length >= 2 ? tabs[1] : null;
      if (stylesTab && !stylesTab.classList.contains('active')) {
        stylesTab.click();
      }
    }

    function openContentTab() {
      var tabs = document.querySelectorAll('.uniPanelTabs--2 .uniPanelTabs__tab');
      var contentTab = tabs.length >= 1 ? tabs[0] : null;
      if (contentTab && !contentTab.classList.contains('active')) {
        contentTab.click();
      }
    }

    function focusClassInput() {
      // Ensure Styles tab is active first
      openStylesTab();

      setTimeout(function () {
        // Find and click the class selector inner area
        var classSelector = document.querySelector('.uniModuleCssClassesSelect .uniSystemSelectClasses__selectedValueInner');
        if (classSelector) {
          classSelector.click();
        }
      }, 100);
    }

    function renameElement() {
      var labelText = document.querySelector('.uniPanelHeader__title .text[contenteditable="true"]');
      if (!labelText) return;

      labelText.focus();

      // Select all text
      var range = document.createRange();
      range.selectNodeContents(labelText);
      var sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
    }

    function openInserter() {
      var buttons = document.querySelectorAll('.uniTopPanel__leftCol button.uniPanelButton');
      var elementsBtn = buttons.length >= 2 ? buttons[1] : null;
      if (!elementsBtn) return;
      elementsBtn.click();
      setTimeout(function () {
        var input = document.querySelector('.uniPanelHeader__searchInputWrapper input');
        if (input) input.focus();
      }, 120);
    }

    function createComponent() {
      // Use context menu "Create Component" option
      var activeItem = document.querySelector(
        '.uniModTree__itemDrag.isActivated .uniModTree__item'
      );
      if (!activeItem) return;

      var rect = activeItem.getBoundingClientRect();
      activeItem.dispatchEvent(new MouseEvent('contextmenu', {
        bubbles: true,
        cancelable: true,
        clientX: rect.left + 10,
        clientY: rect.top + 13
      }));

      setTimeout(function () {
        var items = document.querySelectorAll('.uniContextMenu__item');
        var clicked = false;
        for (var i = 0; i < items.length; i++) {
          var text = items[i].textContent.trim();
          if (text === 'Create Component' || text === 'Create component') {
            items[i].click();
            clicked = true;
            break;
          }
        }
        if (!clicked) {
          hooks.doAction('builderius.contextMenu.hide');
          return;
        }
        // Focus the component name input in the dialog
        setTimeout(function () {
          var input = document.querySelector('.uniMiniModal input[placeholder="Component name"]');
          if (input) input.focus();
        }, 120);
      }, 80);
    }

    function deleteModule() {
      // The internal ur("deleteModule") dispatch is not exposed,
      // so we open the tree item's context menu and click "Remove".
      var activeItem = document.querySelector(
        '.uniModTree__itemDrag.isActivated .uniModTree__item'
      );
      if (!activeItem) return;

      var rect = activeItem.getBoundingClientRect();
      activeItem.dispatchEvent(new MouseEvent('contextmenu', {
        bubbles:    true,
        cancelable: true,
        clientX:    rect.left + 10,
        clientY:    rect.top + 13
      }));

      // Wait for the context menu to render, then click "Remove".
      setTimeout(function () {
        var items = document.querySelectorAll('.uniContextMenu__item');
        var clicked = false;
        for (var i = 0; i < items.length; i++) {
          if (items[i].textContent.trim() === 'Remove') {
            items[i].click();
            clicked = true;
            break;
          }
        }
        if (!clicked) hooks.doAction('builderius.contextMenu.hide');
      }, 80);
    }

    /* --------------------------------------------------
       Synthetic event for the builder hotkey hook
    -------------------------------------------------- */
    function fakeKeyEvent(code) {
      // The copy handler checks that the event target has the
      // .uniModTree__item class.  Any tree‑item element satisfies
      // the check; the handler reads the *active* module from the
      // store independently.
      var treeItem = document.querySelector('.uniModTree__item');
      var target   = treeItem || makeFakeTarget();

      return {
        ctrlKey:         true,
        metaKey:         true,
        altKey:          false,
        shiftKey:        false,
        code:            code,
        target:          target,
        originalTarget:  target,
        preventDefault:  noop,
        stopPropagation: noop
      };
    }

    function makeFakeTarget() {
      var el = document.createElement('div');
      el.classList.add('uniModTree__item');
      return el;
    }

    function noop() {}

    /* --------------------------------------------------
       Canvas right-click → structure context menu
    -------------------------------------------------- */
    function initCanvasContextMenu() {
      // Poll for iframe since it may load after builder init
      var poll = setInterval(function () {
        var iframe = document.querySelector('.uniIframePanel iframe');
        if (!iframe) return;

        var iframeDoc;
        try {
          iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
        } catch (e) {
          return; // cross-origin or not ready
        }
        if (!iframeDoc || !iframeDoc.body) return;

        clearInterval(poll);
        attachContextMenu(iframeDoc);
      }, 300);

      function attachContextMenu(iframeDoc) {
        // Keyboard shortcuts in canvas
        iframeDoc.addEventListener('keydown', function (e) {
          // Spacebar → toggle sidebars
          if (e.code === 'Space' && !e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey) {
            e.preventDefault();
            toggleFullscreen();
            return;
          }

          // Shift-only shortcuts
          if (e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey) {
            switch (e.code) {
              case 'KeyS':
                e.preventDefault();
                openStylesTab();
                return;
              case 'KeyC':
                e.preventDefault();
                openContentTab();
                return;
              case 'KeyR':
                e.preventDefault();
                renameElement();
                return;
              case 'Equal':
              case 'NumpadAdd':
                e.preventDefault();
                focusClassInput();
                return;
            }
          }

          var meta = e.metaKey || e.ctrlKey;
          if (!meta) return;

          switch (e.code) {
            case 'KeyS':
              e.preventDefault();
              save();
              break;
            case 'KeyC':
              e.preventDefault();
              copy();
              break;
            case 'KeyV':
              e.preventDefault();
              paste();
              break;
            case 'KeyD':
              e.preventDefault();
              duplicate();
              break;
            case 'Backspace':
              e.preventDefault();
              deleteModule();
              break;
            case 'KeyI':
              e.preventDefault();
              openInserter();
              break;
            case 'KeyK':
              e.preventDefault();
              createComponent();
              break;
            case 'KeyO':
              e.preventDefault();
              openPreview();
              break;
          }
        }, true);

        iframeDoc.addEventListener('contextmenu', function (e) {
          e.preventDefault();
          e.stopPropagation();

          // Translate iframe coordinates to main document coordinates
          var iframe = document.querySelector('.uniIframePanel iframe');
          var iframeRect = iframe.getBoundingClientRect();
          var menuX = iframeRect.left + e.clientX;
          var menuY = iframeRect.top + e.clientY;

          // Simulate left-click to select the element
          var clickEvent = new MouseEvent('click', {
            bubbles: true,
            cancelable: true,
            clientX: e.clientX,
            clientY: e.clientY,
            view: iframeDoc.defaultView
          });
          e.target.dispatchEvent(clickEvent);

          // Wait for selection to register, then show tree context menu
          setTimeout(function () {
            var activeItem = document.querySelector(
              '.uniModTree__itemDrag.isActivated .uniModTree__item'
            );
            if (!activeItem) return;

            activeItem.dispatchEvent(new MouseEvent('contextmenu', {
              bubbles: true,
              cancelable: true,
              clientX: menuX,
              clientY: menuY
            }));
          }, 150);
        }, true); // capture phase
      }
    }
  }
})();
