// Content script: observe page and execute actions

(function() {
  'use strict';

  const AGENT_CURSOR_CLASS = 'grok-agent-cursor';
  let elementMap = new Map(); // ref -> element

  function generateRef(el, index) {
    // Prefer stable identifiers
    if (el.id) return `id-${el.id}`;
    const name = el.getAttribute('name');
    if (name) return `name-${name}`;
    const aria = el.getAttribute('aria-label');
    if (aria) return `aria-${aria.slice(0, 30).replace(/\s+/g, '-').toLowerCase()}`;
    const role = el.getAttribute('role') || el.tagName.toLowerCase();
    const text = (el.textContent || el.value || el.placeholder || '').trim().slice(0, 30);
    return `${role}-${text.replace(/\s+/g, '-').toLowerCase() || 'el'}-${index}`;
  }

  function getInteractiveElements() {
    const selectors = 'a, button, input, select, textarea, [role="button"], [role="checkbox"], [role="link"], [role="radio"], [onclick]';
    const elements = Array.from(document.querySelectorAll(selectors))
      .filter(el => {
        const style = window.getComputedStyle(el);
        return style.display !== 'none' && style.visibility !== 'hidden' && el.offsetParent !== null;
      });

    elementMap.clear();
    return elements.map((el, i) => {
      const ref = generateRef(el, i);
      elementMap.set(ref, el);
      const rect = el.getBoundingClientRect();
      return {
        ref,
        role: el.getAttribute('role') || el.tagName.toLowerCase(),
        name: (el.getAttribute('aria-label') || el.textContent || el.placeholder || el.value || el.name || '').trim().slice(0, 100),
        type: el.type || null,
        checked: el.checked || null,
        disabled: el.disabled || false,
        bbox: [Math.round(rect.x), Math.round(rect.y), Math.round(rect.width), Math.round(rect.height)],
        tag: el.tagName.toLowerCase()
      };
    });
  }

  function observe() {
    return {
      url: location.href,
      title: document.title,
      elements: getInteractiveElements(),
      timestamp: Date.now()
    };
  }

  function showAgentCursor(x, y) {
    let cursor = document.querySelector('.' + AGENT_CURSOR_CLASS);
    if (!cursor) {
      cursor = document.createElement('div');
      cursor.className = AGENT_CURSOR_CLASS;
      cursor.style.cssText = `
        position: fixed;
        width: 16px;
        height: 16px;
        background: rgba(0, 120, 255, 0.8);
        border: 2px solid white;
        border-radius: 50%;
        pointer-events: none;
        z-index: 2147483647;
        transform: translate(-50%, -50%);
        box-shadow: 0 0 4px rgba(0,0,0,0.5);
      `;
      document.body.appendChild(cursor);
    }
    cursor.style.left = x + 'px';
    cursor.style.top = y + 'px';
    setTimeout(() => cursor.remove(), 1500);
  }

  function findElementByRef(ref) {
    return elementMap.get(ref) || null;
  }

  function executeAction(action) {
    const { type, ref, text, url } = action;
    const el = ref ? findElementByRef(ref) : null;

    switch (type) {
      case 'click':
        if (el) {
          const rect = el.getBoundingClientRect();
          showAgentCursor(rect.left + rect.width / 2, rect.top + rect.height / 2);
          el.click();
          return { success: true, message: 'Clicked ' + ref };
        }
        return { success: false, error: 'Element not found: ' + ref };

      case 'type':
        if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')) {
          el.focus();
          el.value = text || '';
          el.dispatchEvent(new Event('input', { bubbles: true }));
          el.dispatchEvent(new Event('change', { bubbles: true }));
          return { success: true, message: 'Typed into ' + ref };
        }
        return { success: false, error: 'Cannot type into ' + ref };

      case 'check':
        if (el && (el.type === 'checkbox' || el.getAttribute('role') === 'checkbox')) {
          el.checked = !el.checked; // toggle or force true? use action.checked if present
          if (action.checked !== undefined) el.checked = action.checked;
          el.dispatchEvent(new Event('change', { bubbles: true }));
          return { success: true, message: 'Set checked on ' + ref };
        }
        return { success: false, error: 'Cannot check ' + ref };

      case 'navigate':
        if (url) {
          location.href = url;
          return { success: true, message: 'Navigating to ' + url };
        }
        return { success: false, error: 'No URL provided' };

      case 'observe':
        return { success: true, observation: observe() };

      default:
        return { success: false, error: 'Unknown action: ' + type };
    }
  }

  browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.command === 'execute') {
      const result = executeAction(message.action);
      sendResponse(result);
    } else if (message.command === 'observe') {
      sendResponse({ success: true, observation: observe() });
    }
    return true;
  });

  console.log('[Grok Agent] Content script loaded');
})();
