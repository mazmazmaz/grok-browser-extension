# Extension Files

## Load in Firefox

1. Open `about:debugging`
2. Click "This Firefox"
3. Click "Load Temporary Add-on"
4. Select `extension/manifest.json`

## Current Capabilities (v0.2)

- Content script with improved stable element refs (prefers id, name, aria-label)
- Background connects as WebSocket **client** to `ws://127.0.0.1:8765`
- Confirmation gate via browser notification for destructive actions
- Screenshot capture (`browser.tabs.captureVisibleTab`)
- Popup shows connection status and can observe / screenshot

## Agent Protocol

See [../docs/AGENT_PROTOCOL.md](../docs/AGENT_PROTOCOL.md)

## Next Ideas

- Native messaging host for tighter integration
- Better accessibility tree serialization
- Persistent element tracking across mutations
- Multi-tab support
