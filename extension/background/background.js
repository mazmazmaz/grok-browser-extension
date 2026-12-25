// Background: message router, WebSocket client, confirmation gate, screenshots

console.log('[Grok Agent] Background started');

let ws = null;
let reconnectTimer = null;
const WS_URL = 'ws://127.0.0.1:8765';

const DESTRUCTIVE_ACTIONS = ['submit', 'delete', 'pay', 'purchase', 'confirm', 'navigate'];

function isDestructive(action) {
  if (!action || !action.type) return false;
  if (DESTRUCTIVE_ACTIONS.includes(action.type)) return true;
  if (action.type === 'click' && action.ref && /submit|delete|remove|confirm|pay|checkout/i.test(action.ref)) return true;
  return false;
}

function connectWebSocket() {
  if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) return;

  try {
    ws = new WebSocket(WS_URL);

    ws.onopen = () => {
      console.log('[Grok Agent] Connected to agent WebSocket');
      browser.browserAction.setBadgeText({ text: 'ON' });
      browser.browserAction.setBadgeBackgroundColor({ color: '#22c55e' });
      if (reconnectTimer) clearTimeout(reconnectTimer);
    };

    ws.onmessage = async (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.action) {
          await handleAgentAction(msg.action);
        }
      } catch (e) {
        console.error('WS message error', e);
      }
    };

    ws.onclose = () => {
      console.log('[Grok Agent] WebSocket closed, reconnecting...');
      browser.browserAction.setBadgeText({ text: 'OFF' });
      browser.browserAction.setBadgeBackgroundColor({ color: '#ef4444' });
      reconnectTimer = setTimeout(connectWebSocket, 3000);
    };

    ws.onerror = (err) => console.error('[Grok Agent] WS error', err);
  } catch (e) {
    console.error('Failed to create WebSocket', e);
    reconnectTimer = setTimeout(connectWebSocket, 5000);
  }
}

async function handleAgentAction(action) {
  if (isDestructive(action)) {
    const confirmed = await requestConfirmation(action);
    if (!confirmed) {
      sendToAgent({ type: 'action_result', success: false, error: 'User denied confirmation' });
      return;
    }
  }

  const tabs = await browser.tabs.query({ active: true, currentWindow: true });
  if (!tabs[0]) return;

  if (action.type === 'screenshot') {
    const dataUrl = await browser.tabs.captureVisibleTab(null, { format: 'png' });
    sendToAgent({ type: 'screenshot', data: dataUrl });
    return;
  }

  if (action.type === 'observe') {
    const response = await browser.tabs.sendMessage(tabs[0].id, { command: 'observe' });
    sendToAgent({ type: 'observation', data: response.observation });
    return;
  }

  const response = await browser.tabs.sendMessage(tabs[0].id, { command: 'execute', action });
  sendToAgent({ type: 'action_result', ...response });
}

function sendToAgent(data) {
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(data));
  }
}

function requestConfirmation(action) {
  return new Promise((resolve) => {
    const id = 'confirm-' + Date.now();
    browser.notifications.create(id, {
      type: 'basic',
      title: 'Grok Agent Confirmation',
      message: `Agent wants to perform: ${action.type}${action.ref ? ' on ' + action.ref : ''}. Click the notification to allow.`,
      priority: 2
    });

    const listener = (nid) => {
      if (nid === id) {
        browser.notifications.clear(id);
        browser.notifications.onClicked.removeListener(listener);
        resolve(true);
      }
    };
    browser.notifications.onClicked.addListener(listener);

    // Auto-deny after 30s
    setTimeout(() => {
      browser.notifications.onClicked.removeListener(listener);
      browser.notifications.clear(id);
      resolve(false);
    }, 30000);
  });
}

// Internal messages from popup
browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.from === 'popup' && message.command === 'testObserve') {
    browser.tabs.query({ active: true, currentWindow: true }).then(async tabs => {
      if (tabs[0]) {
        try {
          const response = await browser.tabs.sendMessage(tabs[0].id, { command: 'observe' });
          sendResponse(response);
        } catch (err) {
          sendResponse({ success: false, error: err.message });
        }
      } else {
        sendResponse({ success: false, error: 'No active tab' });
      }
    });
    return true;
  }

  if (message.command === 'status') {
    sendResponse({
      connected: ws && ws.readyState === WebSocket.OPEN,
      url: WS_URL
    });
    return true;
  }
});

// Start connection
connectWebSocket();

browser.browserAction.setBadgeText({ text: '...' });
