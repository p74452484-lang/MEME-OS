# MemeOS Bot v3 (MemeOS Bot v3.0-stable)

This is the final package for MemeOS Bot v3 — a Telegram bot that can generate memes, manage campaigns, and post to connected Twitter accounts.

## Quick start

1. Unzip the project and `cd` into the folder.
2. Copy the example env: `cp .env.example .env` and fill values.
3. Install dependencies: `npm install`
   - Note: `better-sqlite3` is a native package and may require build tools (gcc/make) on some systems.
4. Run: `npm start`
5. Open Telegram and message your bot (`/start`). Use `/connect_twitter` to link Twitter.

## Dashboard

A lightweight dashboard is available at `/dashboard`. If you set `ADMIN_ID` in `.env`, protected actions require that admin id.

## Files of interest

- `index.js` — main entry (Express + bot wiring + startup tasks)
- `src/utils/db.js` — SQLite wrapper
- `src/utils/twitter_oauth.js` — Twitter OAuth (stores tokens in DB)
- `src/utils/bot_notify.js` — sends Telegram DMs (uses bot instance fallback)
- `src/commands/accounts.js` — account management commands
- `src/views/` — HTML views (OAuth callback, dashboard)
- `data/app.db` — SQLite DB created at runtime

## Deployment notes

Recommended hosts: Render, Replit, VPS. Ensure environment variables are set and callbacks for Twitter are registered.

## Security

- Store `ENCRYPTION_KEY` safely.
- Rotate API keys if exposed.
