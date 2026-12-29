# Frontend presentation notes

1. **HTML (`index.html`)**: the page loads the CSS and JavaScript and provides the `#app` container.
2. **CSS (`css/style.css`)**: variables at the top control colors; the dark theme changes these variables. Media queries adapt the layout to phones.
3. **Data (`js/app.js`)**: `seed` contains fictional users, journeys and posts. `localStorage` saves demo data. This is not real authentication.
4. **Authentication (`auth`)**: handles login, signup, and selecting at least three interests.
5. **Navigation (`frame` and `go`)**: creates desktop/mobile menus and switches pages. Logout is on Profile only.
6. **Publications (`postHTML`, `bindPosts`)**: renders text, photos, audio, likes and comments.
7. **Journeys (`render`)**: users organize posts into public/private collections.
8. **Invitations (`inviteButton`)**: displays pending, accepted, declined, and received states.
9. **Streak (`streak`)**: counts consecutive local calendar days on which a user published.
10. **Settings (`applyTheme`)**: switches between light, dark and system themes.
11. **Backend (`js/api.js`)**: a future integration helper. PHP/MySQL must enforce real security and permissions.

All code comments are intentionally short for a beginner-friendly presentation.
