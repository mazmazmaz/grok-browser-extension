# Architecture Details

See [README.md](../README.md) for the high-level overview.

## Element Reference Strategy
Prefer accessibility tree over CSS selectors.

Example serialization algorithm:
1. Walk the accessibility tree (or ARIA + visible text).
2. For each interactive element, generate a short unique ref from role + accessible name + position.
3. Fall back to XPath or data-testid only when necessary.
4. Include bounding box for vision models.

## Confirmation Gate Rules
| Action type          | Default behavior          |
|----------------------|---------------------------|
| click (non-submit)   | Auto-execute              |
| type / fill          | Auto-execute              |
| check / uncheck      | Auto-execute              |
| navigate             | Auto-execute (or confirm) |
| submit / delete / pay| Require user confirmation |
| download             | Require confirmation      |

User can override the classification per site.

## Future Extensions
- Chrome support (same protocol).
- Native messaging host for tighter local agent integration.
- Session recording for debugging.
- Multi-tab coordination.
