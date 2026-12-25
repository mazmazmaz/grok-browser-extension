# Extension Files

## Load in Firefox

1. Open `about:debugging`
2. Click "This Firefox"
3. Click "Load Temporary Add-on"
4. Select `extension/manifest.json`

## Current Capabilities

- Content script observes interactive elements with generated refs
- Popup can request an observation of the active tab
- Background routes messages
- Basic action handlers (click, type, check, navigate) are implemented in content script

## Next

- Wire real agent communication (WebSocket or native messaging)
- Confirmation UI for destructive actions
- Better element ref stability
- Screenshot capture
