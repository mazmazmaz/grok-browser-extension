// Content script: observe page and execute actions

(function() {
  'use strict';

  const AGENT_CURSOR_CLASS = 'grok-agent-cursor';

  function generateRef(el, index) {
    const role = el.getAttribute('role') || el.tagName.toLowerCase();
    const name = (el.getAttribute('aria-label') || el.textContent || el.value || '').trim().slice(0, 40);
    return `${role}-${name.replace(/\s+/g, '-').toLowerCase() || 'el'}-${index}`;
  }

  function getInteractiveElements() {
    const selectors = 'a, button, input, select, textarea, [role="button"], [role="checkbox"], [role="link"], [onclick]';
    const elements = Array.from(document.querySelectorAll(selectors))
      .filter(el => {
        const style = window.getComputedStyle(el);
        return style.display !== 'none' && style.visibility !== 'hidden' && el.offsetWidth > 0;
      });

    return elements.map((el, i) => {
      const rect = el.getBoundingClientRect();
      return {
        ref: generateRef(el, i),
        role: el.getAttribute('role') || el.tagName.toLowerCase(),
        name: (el.getAttribute('aria-label') || el.textContent || el.placeholder || el.value || '').trim().slice(0, 100),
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
        width: 20px;
        height: 20px;
        background: rgba(0, 120, 255, 0.7);
        border-radius: 50%;
        pointer-events: none;
        z-index: 2147483647;
        transform: translate(-50%, -50%);
        transition: left 0.1s, top 0.1s;
      `;
      document.body.appendChild(cursor);
    }
    cursor.style.left = x + 'px';
    cursor.style.top = y + 'px';
  }

  function findElementByRef(ref) {
    const elements = document.querySelectorAll('a, button, input, select, textarea, [role="button"], [role="checkbox"]');
    for (let i = 0; i < elements.length; i++) {
      if (generateRef(elements[i], i) === ref) return elements[i];
    }
    return null;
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
          el.checked = true;
          el.dispatchEvent(new Event('change', { bubbles: true }));
          return { success: true, message: 'Checked ' + ref };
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

  // Listen for messages from background
  browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.command === 'execute') {
      const result = executeAction(message.action);
      sendResponse(result);
    } else if (message.command === 'observe') {
      sendResponse({ success: true, observation: observe() });
    }
    return true; // keep channel open for async
  });

  console.log('[Grok Agent] Content script loaded');
})();
