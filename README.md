# Grok Browser Agent

Firefox extension that lets an AI agent (Grok or any compatible client) observe and control the browser: read the page, click, type, check boxes, navigate, and take screenshots — with a confirmation gate for destructive actions.

The extension runs inside your real Firefox profile, so it can use your existing logins and cookies.

## Features

- Structured page observation with stable element references
- Click, type, check/uncheck, navigate
- Screenshot capture
- Confirmation notifications for high-risk actions (submit, delete, pay, etc.)
- WebSocket bridge so an external agent can drive the browser
- Simple popup for status, observation, and screenshots

## Quick Start

### 1. Load the extension

```bash
git clone https://github.com/mazmazmaz/grok-browser-extension.git
cd grok-browser-extension
```

In Firefox:
1. Go to `about:debugging`
2. Click **This Firefox**
3. Click **Load Temporary Add-on…**
4. Select `extension/manifest.json`

Temporary add-ons are removed when Firefox restarts.

### 2. Connect an agent

The extension connects as a WebSocket **client** to:

```
ws://127.0.0.1:8765
```

See [docs/AGENT_PROTOCOL.md](docs/AGENT_PROTOCOL.md) for the message format and a minimal Node.js server example.

## Project Structure

```
extension/
  manifest.json
  background/background.js   # WebSocket client + confirmation gate
  content/content.js         # Page observation + actions
  popup/                     # Status UI
docs/
  AGENT_PROTOCOL.md
  ARCHITECTURE.md
```

## Safety

- Destructive actions require user confirmation via a browser notification.
- The extension only acts on the active tab.
- You can stop it at any time by disabling or removing the temporary add-on.

This is intended for personal automation. Use it only on sites you trust.

## Status

Early prototype (v0.2). The core loop works; element stability, multi-tab support, and packaging are still being improved.

## License

MIT — see [LICENSE](LICENSE).
