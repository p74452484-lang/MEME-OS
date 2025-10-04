# Meme OS Bot

A small Telegram bot for generating meme ideas and campaign plans. This repo supports local development (polling) and webhook mode for hosting platforms.

## Quick start (local)

1. Copy `.env.example` to `.env` and fill in `BOT_TOKEN`.
2. Install dependencies: `npm install` (already done).
3. Run locally:

```powershell
$env:BOT_TOKEN = '8463350813:AAHlszk6v71iVJ1FCqQRPT55R0KrzmKnyBs'
npm start
```

Or with a `.env` file:

```powershell
npm start
```

This uses long polling and keeps a small Express server alive on `PORT` (default 3000).

## Webhook mode (hosting platforms)

To use webhooks (recommended for serverless platforms), set the following in your environment:

- `USE_WEBHOOK=true`
- `WEBHOOK_URL` to the public URL of your site (e.g. `https://your-site.netlify.app`)
- `BOT_TOKEN`

When the server starts it will register a webhook at `${WEBHOOK_URL}/telegraf`.

Note: On Netlify or Vercel you'll need to run a server (Netlify Functions / Vercel Serverless) — consult their docs for running a small Node Express app. If you'd like, I can add a serverless adapter example.

## Useful additions

- Add `.env` (not checked into git).
- Add a Procfile for Heroku-style hosting.
- Add `nodemon` for development.

If you want, I can automatically add `.env` support via `dotenv` (already used), add `nodemon` dev script, and create a `Procfile` or serverless adapter. Tell me which hosting platform you'd like example deployment for (Netlify, Vercel, Heroku, Render, etc.).

## Deployment examples

### Vercel (Serverless API)

1. Ensure `api/telegraf.js` exists (this repo includes an example).
2. Add the following environment variables in the Vercel dashboard: `BOT_TOKEN`.
3. Deploy the project to Vercel. Vercel will expose the function at `https://<your-deployment>/api/telegraf`.
4. Set your bot webhook URL (either manually or from your app startup) to `https://<your-deployment>/api/telegraf`.

Notes: Vercel functions are stateless — the provided handler calls `bot.handleUpdate` directly so webhooks work without a persistent server.

### Netlify Functions

1. Ensure `netlify/functions/telegraf.js` exists (this repo includes an example).
2. Add `BOT_TOKEN` in Netlify site environment variables.
3. Deploy the site. Netlify functions will be available at `/.netlify/functions/telegraf` (use the full URL) and you should set your webhook to that path.

Notes: Netlify functions are serverless and stateless. The example function parses the POST body and forwards it to `bot.handleUpdate`.
