# LifeOS — first prototype

A responsive installable web-app prototype for study, prayer and fitness reminders.

## Run locally
Open `index.html` in a browser. For install/PWA features, serve this folder over HTTPS or localhost (for example with VS Code Live Server).

## Included
- Editable reminders with daily / weekdays / weekends schedules
- Completion tracking stored in browser local storage
- Aesthetic dashboard and next-reminder panel
- Browser notification permission request
- Spoken reminders using the browser's Speech Synthesis API while the page is open
- PWA manifest and service-worker shell

## Important limitations
This is a front-end prototype, not a hosted cloud service. The reminder checker runs while the page is open. The service worker alone does not create scheduled background notifications. For reliable reminders while the app is closed, add a hosted backend with Web Push (VAPID) and a scheduler. iOS web push requires an installed Home Screen web app and user permission. Web apps cannot reliably play spoken audio while fully closed; use native app capabilities for that.

Prayer times in the starter data are examples and disabled by default. Enter verified daily Larkana prayer times manually before enabling them. Do not treat the sample values as authoritative.

Data is local to each browser/device and does not sync between devices in this prototype. Cross-device sync requires a backend/database and authentication.
