# Agent WebSocket Protocol

The extension connects as a **client** to `ws://127.0.0.1:8765`.

## Agent → Extension

Send JSON:

```json
{
  "action": {
    "type": "click",
    "ref": "button-continue"
  }
}
```

Supported types: `click`, `type` (with `text`), `check` (with optional `checked`), `navigate` (with `url`), `observe`, `screenshot`.

Destructive actions (submit, delete, pay, or clicks on matching refs) trigger a browser notification. User must click the notification to approve.

## Extension → Agent

Responses:

```json
{ "type": "action_result", "success": true, "message": "..." }
{ "type": "observation", "data": { "url": "...", "elements": [...] } }
{ "type": "screenshot", "data": "data:image/png;base64,..." }
```

## Running a local agent server

Example Node.js:

```js
const WebSocket = require('ws');
const wss = new WebSocket.Server({ port: 8765 });
wss.on('connection', ws => {
  console.log('Extension connected');
  ws.on('message', msg => console.log('From extension:', msg));
  // Send an action
  // ws.send(JSON.stringify({ action: { type: 'observe' } }));
});
```

Then load the extension and it will auto-connect.
