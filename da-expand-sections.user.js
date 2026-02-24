// ==UserScript==
// @name         DataAnnotation - Auto Expand Sections
// @namespace    https://app.dataannotation.tech/
// @version      2.1.0
// @description  Automatically expands all collapsed sections in DataAnnotation project instructions, with a toolbar toggle button
// @author       log
// @match        https://app.dataannotation.tech/workers/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(function () {
  'use strict';

  const BTN_ID   = 'da-expand-toggle';
  const COLLAPSED = 'button[aria-expanded="false"].tw-w-full.tw-text-left';
  const EXPANDED  = 'button[aria-expanded="true"].tw-w-full.tw-text-left';
  // Matches existing DA toolbar button styling
  const BTN_CLASS = 'tw-h-input-sm tw-px-3 tw-text-sm tw-text-gray-700 tw-bg-white tw-border-gray-300 hover:tw-bg-gray-50 tw-cursor-pointer tw-select-none tw-whitespace-nowrap tw-font-medium tw-rounded-md tw-inline-flex tw-items-center tw-border';

  function onTaskPage() {
    return /^\/workers\/tasks\/[0-9a-f-]{36}/.test(window.location.pathname);
  }

  function onPopoutPage() {
    return /^\/workers\/projects\/[0-9a-f-]{36}\/instructions_popout/.test(window.location.pathname);
  }

  function expandAll() {
    document.querySelectorAll(COLLAPSED).forEach(btn => btn.click());
  }

  function collapseAll() {
    document.querySelectorAll(EXPANDED).forEach(btn => btn.click());
  }

  function updateLabel(btn) {
    setTimeout(() => {
      btn.textContent = document.querySelector(COLLAPSED)
        ? 'Expand Sections'
        : 'Collapse Sections';
    }, 200);
  }

  function makeButton() {
    const btn = document.createElement('button');
    btn.id = BTN_ID;
    btn.className = BTN_CLASS;
    btn.textContent = 'Collapse Sections';
    btn.addEventListener('click', () => {
      if (document.querySelector(COLLAPSED)) {
        expandAll();
      } else {
        collapseAll();
      }
      updateLabel(btn);
    });
    return btn;
  }

  function injectButton() {
    if (document.getElementById(BTN_ID)) return;

    if (onTaskPage()) {
      // Insert after the native "Expand All" button in the toolbar
      const expandAllBtn = [...document.querySelectorAll('button')]
        .find(b => b.textContent.trim() === 'Expand All');
      if (!expandAllBtn) return;
      expandAllBtn.insertAdjacentElement('afterend', makeButton());

    } else if (onPopoutPage()) {
      // Inject into the sticky header bar that holds "Collapse Instructions"
      const collapseLabel = [...document.querySelectorAll('*')]
        .find(e => e.textContent.trim() === 'Collapse Instructions' && e.children.length === 0);
      const headerBar = collapseLabel?.closest('.tw-flex.tw-items-center.tw-justify-between');
      if (!headerBar) return;
      headerBar.appendChild(makeButton());
    }
  }

  function initExpand() {
    if (!onTaskPage() && !onPopoutPage()) return;

    if (document.querySelector(COLLAPSED)) {
      expandAll();
      injectButton();
      return;
    }

    const observer = new MutationObserver((_mutations, obs) => {
      if (document.querySelector(COLLAPSED)) {
        obs.disconnect();
        setTimeout(() => {
          expandAll();
          injectButton();
        }, 150);
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });
    setTimeout(() => observer.disconnect(), 15000);
  }

  // Handle SPA navigation
  const _pushState = history.pushState.bind(history);
  history.pushState = function (...args) {
    _pushState(...args);
    setTimeout(initExpand, 300);
  };
  window.addEventListener('popstate', () => setTimeout(initExpand, 300));

  initExpand();
})();
