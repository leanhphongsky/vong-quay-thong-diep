// Dialog focus, keyboard navigation and accessibility for the static app.
// The existing open/close functions still own the visual transitions.
(function (global) {
  'use strict';

  const definitions = [
    { id: 'drawerBackdrop', title: 'Tùy chọn và hồ sơ', heading: '.drawer-title', close: 'closeDrawer', zIndex: 300 },
    { id: 'ritualModal', title: 'Thông điệp hôm nay', heading: '#letterTitle', close: 'closeRitualModal', zIndex: 400 },
    { id: 'adminInboxModal', title: 'Hòm thư tâm sự của Sunny', heading: '.admin-inbox-title', close: 'closeAdminInboxModal', zIndex: 401 },
    { id: 'confessionModal', title: 'Gửi tâm sự đến Sunny', heading: '.confession-title', close: 'closeConfessionModal', zIndex: 402 },
    { id: 'sunnyReviewPromptModal', title: 'Cảm nhận về thông điệp', heading: '.review-prompt-title', close: 'closeSunnyReviewPrompt', zIndex: 403 },
    { id: 'customShareModal', title: 'Chia sẻ thông điệp', heading: '.share-title', close: 'closeCustomShareModal', zIndex: 404 },
    { id: 'storyModal', title: 'Ảnh Story của bạn', close: 'closeStoryModal', zIndex: 405 },
    { id: 'imageLightboxModal', title: 'Xem trọn vẹn thông điệp', close: 'closeImageLightbox', zIndex: 500 }
  ];
  const focusableSelector = [
    'a[href]', 'button', 'input:not([type="hidden"])', 'textarea', 'select',
    '[contenteditable="true"]', '[tabindex]'
  ].join(',');

  let initialized = false;
  let dialogs = [];
  let activeDialog = null;
  let backgroundFocus = null;
  let baseOverflow = '';
  const inertBefore = new Map();

  function isVisible(element) {
    return element instanceof HTMLElement && element.isConnected &&
      !element.matches(':disabled') &&
      !element.closest('[hidden], [inert], [aria-hidden="true"]') &&
      getComputedStyle(element).visibility !== 'hidden' && element.getClientRects().length > 0;
  }

  function focusableElements(dialog) {
    return Array.from(dialog.element.querySelectorAll(focusableSelector)).filter(element =>
      element.tabIndex >= 0 && !element.matches(':disabled') && isVisible(element)
    );
  }

  function focusElement(element) {
    if (element && typeof element.focus === 'function') element.focus({ preventScroll: true });
  }

  function focusDialog(dialog, preferred) {
    const element = preferred && dialog.element.contains(preferred) && isVisible(preferred)
      ? preferred
      : focusableElements(dialog)[0] || dialog.element;
    focusElement(element);
  }

  function topDialog() {
    return dialogs.filter(dialog => dialog.element.classList.contains('show')).at(-1) || null;
  }

  function labelDialog(dialog) {
    const element = dialog.element;
    let heading = dialog.heading ? element.querySelector(dialog.heading) : null;
    if (!heading) {
      heading = document.createElement('span');
      heading.textContent = dialog.title;
      heading.style.cssText = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0;';
      element.prepend(heading);
    }
    if (!heading.id) heading.id = dialog.id + 'Title';
    element.setAttribute('role', 'dialog');
    element.setAttribute('aria-labelledby', heading.id);
    element.setAttribute('tabindex', '-1');
    element.style.zIndex = String(dialog.zIndex);
  }

  function syncBackground(top) {
    // Retain any pre-existing inert state when all dialogs are closed.
    for (const element of document.body.children) {
      if (/^(SCRIPT|STYLE|LINK)$/.test(element.tagName)) continue;
      const shouldDisable = !!top && element !== top.element && !element.contains(top.element);
      if (shouldDisable) {
        if (!inertBefore.has(element)) inertBefore.set(element, element.inert);
        element.inert = true;
      } else if (inertBefore.has(element)) {
        element.inert = inertBefore.get(element);
        inertBefore.delete(element);
      }
    }
    document.body.style.overflow = top ? 'hidden' : baseOverflow;
  }

  function syncDialogs() {
    const previousTop = activeDialog;
    const focusedBefore = document.activeElement;
    for (const dialog of dialogs) {
      const isOpen = dialog.element.classList.contains('show');
      if (isOpen && !dialog.isOpen) {
        dialog.returnFocus = focusedBefore;
        if (!previousTop) backgroundFocus = focusedBefore;
      }
      if (!isOpen) dialog.closing = false;
      dialog.isOpen = isOpen;
    }

    activeDialog = topDialog();
    // Move focus before hiding the old dialog from assistive technology.
    if (activeDialog) {
      activeDialog.element.removeAttribute('aria-hidden');
      activeDialog.element.setAttribute('aria-modal', 'true');
    }
    syncBackground(activeDialog);

    if (activeDialog !== previousTop) {
      if (activeDialog) {
        const returnTarget = previousTop && !previousTop.isOpen ? previousTop.returnFocus : null;
        focusDialog(activeDialog, returnTarget || activeDialog.lastFocus);
      } else {
        const returnTarget = previousTop?.returnFocus;
        let target = isVisible(returnTarget) ? returnTarget : backgroundFocus;
        if (!isVisible(target)) {
          // A completed spin can replace its trigger with today's preview.
          target = Array.from(document.querySelectorAll('main button, main a[href], header a[href]')).find(isVisible);
        }
        if (isVisible(target)) focusElement(target);
      }
    }

    for (const dialog of dialogs) {
      if (dialog !== activeDialog) {
        dialog.element.setAttribute('aria-hidden', 'true');
        dialog.element.removeAttribute('aria-modal');
      }
    }
  }

  function syncTabs() {
    for (const button of document.querySelectorAll('.dock-action-btn[id^="btnDock"]')) {
      const panelId = 'companionTab' + button.id.slice('btnDock'.length);
      const panel = document.getElementById(panelId);
      if (!panel) continue;
      const selected = button.classList.contains('active');
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-controls', panelId);
      button.setAttribute('aria-selected', String(selected));
      button.tabIndex = selected ? 0 : -1;
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', button.id);
      panel.tabIndex = 0;
      panel.hidden = !panel.classList.contains('active');
    }
    const tablist = document.querySelector('.letter-action-dock');
    if (tablist) {
      tablist.setAttribute('role', 'tablist');
      tablist.setAttribute('aria-label', 'Khám phá thông điệp');
    }
  }

  function onKeydown(event) {
    const top = topDialog();
    if (!top) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (!top.closing && typeof global[top.close] === 'function') {
        top.closing = true;
        global[top.close]();
      }
      return;
    }

    const targetTab = event.target instanceof Element ? event.target.closest('.dock-action-btn[role="tab"]') : null;
    if (targetTab && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
      const tabs = Array.from(targetTab.parentElement.querySelectorAll('[role="tab"]'));
      const current = tabs.indexOf(targetTab);
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 :
        (current + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      event.preventDefault();
      tabs[next].click();
      syncTabs();
      focusElement(tabs[next]);
      return;
    }

    if (event.key === 'Tab') {
      const elements = focusableElements(top);
      const current = document.activeElement;
      const first = elements[0];
      const last = elements.at(-1);
      if (!first) {
        event.preventDefault();
        focusElement(top.element);
      } else if (!top.element.contains(current) || (event.shiftKey && (current === first || current === top.element))) {
        event.preventDefault();
        focusElement(event.shiftKey ? last : first);
      } else if (!event.shiftKey && (current === last || current === top.element)) {
        event.preventDefault();
        focusElement(first);
      }
    }
  }

  function init() {
    if (initialized || !document.body) return;
    initialized = true;
    baseOverflow = document.body.style.overflow;
    dialogs = definitions.map(definition => ({ ...definition, element: document.getElementById(definition.id), isOpen: false }))
      .filter(dialog => dialog.element);
    dialogs.forEach(labelDialog);
    syncTabs();
    syncDialogs();

    const dialogObserver = new MutationObserver(syncDialogs);
    dialogs.forEach(dialog => dialogObserver.observe(dialog.element, { attributes: true, attributeFilter: ['class'] }));
    const tabObserver = new MutationObserver(syncTabs);
    document.querySelectorAll('.dock-action-btn, .companion-tab-content').forEach(element =>
      tabObserver.observe(element, { attributes: true, attributeFilter: ['class'] })
    );
    document.addEventListener('keydown', onKeydown, true);
    document.addEventListener('focusin', event => {
      const top = topDialog();
      if (!top) return;
      if (top.element.contains(event.target)) {
        top.lastFocus = event.target;
      } else {
        focusDialog(top, top.lastFocus);
      }
    });
  }

  global.DialogAccessibility = { init };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})(window);
