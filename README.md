# Grok Browser Extension

Firefox extension that gives an AI agent (Grok or compatible) full control of the user's browser: reading the DOM/accessibility tree, capturing screenshots, clicking, typing, navigating, checking boxes, and submitting forms — with a safety confirmation gate for destructive actions.

**Status**: Architecture draft. Implementation in progress.

## Goal
Enable an agent to follow on-screen instructions, fill forms, check boxes, and click submit buttons reliably, adapting to layout changes via vision + structured page state.

## High-Level Architecture

```
┌───────────────────────────────────────────────────────────┐
│                     AI Agent (Grok / external)                     │
│  - Receives structured page state + screenshot                    │
│  - Reasons about next action (click, type, check, navigate, wait) │
│  - Requests confirmation for destructive actions                  │
│  - Sends commands via API / WebSocket                             │
└───────────────────────────────────────────────────────────┘
                                 │
                                 ▼
┌───────────────────────────────────────────────────────────┐
│              Extension Background / Service Worker               │
│  - Message bridge (browser.runtime / native messaging / WS)      │
│  - Task queue & confirmation gate                                 │
│  - Tab management, screenshot orchestration                      │
│  - Security: origin allowlist, action whitelist                   │
└───────────────────────────────────────────────────────────┘
                                 │
                                 ▼
┌───────────────────────────────────────────────────────────┐
│                     Content Script (per tab)                     │
│  - Serialize accessibility tree / simplified DOM                 │
│  - Element refs (stable IDs by role + name + path)               │
│  - Execute actions: click, type, check, select, scroll           │
│  - Highlight agent cursor / overlay                               │
└───────────────────────────────────────────────────────────┘
```

## Core Components

### 1. Content Script
- Injected on matching pages (or all, with user opt-in).
- Builds a structured observation:
  - Accessibility tree (preferred over raw HTML).
  - Visible text, interactive elements with roles, names, states (checked, disabled, etc.).
  - Bounding boxes for vision fallback.
- Assigns stable element references (e.g. `ref: "checkbox-accept-terms"`).
- Executes commands received from background.
- Shows a visual agent cursor / highlight so the user can see what the agent is doing.

### 2. Background Service Worker
- Maintains WebSocket or long-polling connection to the agent backend.
- Queues commands, enforces confirmation for high-risk actions (submit, delete, purchase, navigate away from form with data).
- Coordinates screenshots (`browser.tabs.captureVisibleTab`).
- Manages permissions and user consent per origin.

### 3. Agent Loop (external or in-extension)
Typical loop:
1. **Observe** — receive structured page state + optional screenshot.
2. **Reason** — LLM decides next action (or declares done).
3. **Act** — send command; if destructive, pause for user confirmation.
4. **Verify** — re-observe and continue.

### 4. Safety / Confirmation Gate
- Actions classified as safe (read, click non-submit, type into field) vs. destructive (submit, delete, pay, sign).
- Destructive actions pause and show a browser notification or overlay: "Agent wants to click Submit. Allow?"
- User can always stop the agent via toolbar button or keyboard shortcut.

## Communication Protocol (draft)

Commands from agent → extension:
```json
{
  "action": "click",
  "ref": "button-continue",
  "requiresConfirmation": false
}
{
  "action": "type",
  "ref": "input-email",
  "text": "user@example.com"
}
{
  "action": "check",
  "ref": "checkbox-terms"
}
{
  "action": "screenshot"
}
{
  "action": "navigate",
  "url": "https://example.com/form"
}
```

Observations from extension → agent:
```json
{
  "url": "https://...",
  "title": "...",
  "elements": [
    {
      "ref": "checkbox-terms",
      "role": "checkbox",
      "name": "I agree to the terms",
      "checked": false,
      "bbox": [x, y, w, h]
    }
  ],
  "screenshot_base64": "..." // optional
}
```

## Next Steps
1. Implement minimal Firefox extension (manifest v2 or v3) with content script + background.
2. Add element serialization and basic click/type.
3. Wire up a simple local WebSocket or HTTP endpoint for the agent.
4. Add confirmation UI for submits.
5. Test on common form flows.

## Security Notes
- Never grant `<all_urls>` without explicit user consent.
- Prefer least-privilege permissions.
- All actions are logged.
- User can revoke access at any time.
- This is for personal automation, not unattended cloud execution.

## References / Inspiration
- Browserbase Agents & Stagehand
- Steel browser
- Agent Chrome / BrowserSkill patterns
- Classic RPA + modern multimodal LLMs
