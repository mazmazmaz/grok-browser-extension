// Background script: message router and future agent bridge

console.log('[Grok Agent] Background started');

// Store for pending confirmations (future)
const pendingConfirmations = new Map();

browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.from === 'popup' && message.command === 'testObserve') {
    // Forward to active tab
    browser.tabs.query({ active: true, currentWindow: true }).then(tabs => {
      if (tabs[0]) {
        browser.tabs.sendMessage(tabs[0].id, { command: 'observe' })
          .then(response => sendResponse(response))
          .catch(err => sendResponse({ success: false, error: err.message }));
      } else {
        sendResponse({ success: false, error: 'No active tab' });
      }
    });
    return true;
  }

  if (message.command === 'executeAction') {
    browser.tabs.query({ active: true, currentWindow: true }).then(tabs => {
      if (tabs[0]) {
        browser.tabs.sendMessage(tabs[0].id, { command: 'execute', action: message.action })
          .then(response => sendResponse(response))
          .catch(err => sendResponse({ success: false, error: err.message }));
      }
    });
    return true;
  }
});

// Future: WebSocket or HTTP endpoint for external agent
// Example placeholder:
// const ws = new WebSocket('ws://localhost:8765');
// ws.onmessage = (event) => { ... forward to content script ... };
