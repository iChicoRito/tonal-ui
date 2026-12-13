# Database schema

Not used in this project. There is no database and no backend.

- Database: Not used in this project. The only stored data is user settings in the browser's `localStorage`, key `tonal-ui-settings` (see `web/src/App.tsx`, type `Prefs`).
- Migrations: Not used in this project.

## Tables

Not used in this project.

## Rules

- Values read from `localStorage` are untrusted: `load()` in `web/src/App.tsx` keeps only known keys with the right type. Keep that check when adding a setting.
