# Extension Files

## Load in Firefox (Temporary)

1. Clone the repo.
2. Open Firefox → type `about:debugging` in the address bar.
3. Click **This Firefox** on the left.
4. Click **Load Temporary Add-on…**
5. **Important**: In the file picker, navigate into the `extension` folder and select the file **`manifest.json`** (do not select the folder).

The extension should now appear. Temporary add-ons are removed when Firefox restarts.

If you still see "corrupt":
- Make sure you selected `manifest.json` itself.
- Check the Browser Console (`Ctrl+Shift+J`) for errors after trying to load.
- Try a fresh clone.

## Current Capabilities (v0.2.1)

- Content script with stable element refs
- Background connects as WebSocket client to `ws://127.0.0.1:8765`
- Confirmation gate via notification for destructive actions
- Screenshot capture
- Popup for status / observe / screenshot

See `../docs/AGENT_PROTOCOL.md` for the agent protocol.
