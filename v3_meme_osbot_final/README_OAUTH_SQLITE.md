# OAuth + SQLite updates

What's changed:
- Twitter OAuth storage now uses SQLite (better-sqlite3). Database file: ./data/app.db
- After a user completes Twitter OAuth, the server will attempt to send them a Telegram DM confirming the connection. This uses BOT_TOKEN env var and expects the `state` parameter to be the Telegram user id.
- A refresh-token scaffold is included (sqlite table oauth_refresh) for future OAuth2 providers like YouTube/Instagram.

Important:
- Install dependencies: `npm install` (this will install better-sqlite3 — note: better-sqlite3 is a native module and may require build tools on some platforms)
- Ensure env vars are set:
  - BOT_TOKEN (Telegram bot token)
  - TWITTER_API_KEY
  - TWITTER_API_SECRET
  - TWITTER_CALLBACK (callback URL registered with Twitter app)

If you want, I can further:
- Replace direct HTTP calls with your bot's internal instance (to avoid sending via Bot API HTTP).
- Migrate other JSON storage files into SQLite.
