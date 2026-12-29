# JourneySpace v4: Frontend prototype

## Run
Extract and open `index.html` in a browser, or use VS Code Live Server.

Demo user: `alex@example.test` / `demo123`
Demo admin: `admin@example.test` / `admin123`

## New in v4
- Settings screen with Light, Dark and System themes, saved in browser localStorage.
- Logout moved exclusively to the Profile screen.
- More consistent cards, navigation, theme-aware colors and visible keyboard focus.
- Unread invitation count in navigation, friend suggestions with Invited/Connected states, and clear pending invitation workflows.
- Updated hero banner and stronger profile information hierarchy.

## Preserved
At least three interests at signup and editable in profile, text/photo/audio posts, local-date posting streak, journeys, public/private visibility, search, comments, likes, invitations, profile photo, badges, mobile admin moderation. Search and expanded comments persist across post interactions.

## Important
This is a frontend demo using browser localStorage, not secure authentication. Do not enter real passwords or personal information. Media is limited to 1 MB per file. The backend team must implement PHP/MySQL persistence, security controls, real uploads, and REST services.

The professor requires logging AI prompts in the team's `prompts/` folder, including Microsoft 365 Copilot (GPT-6 reasoning model).
