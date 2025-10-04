Render deployment guide

Option A — Deploy using Render's Docker support (recommended to avoid local native build issues):

1. Build and push image to Docker Hub (local machine with Docker):

   docker build -t youruser/memeos-bot:latest .
   docker push youruser/memeos-bot:latest

2. On Render, create a new Web Service -> 'Private Service' and choose 'Docker' or 'Container' option.
   - Image: youruser/memeos-bot:latest
   - Set env vars (BOT_TOKEN, TWITTER_API_KEY, TWITTER_API_SECRET, TWITTER_CALLBACK, etc.)
   - Health check: / (root)

Option B — Deploy by connecting your Git repo to Render (uses Build + Start commands):

1. In Render, create a Web Service and connect your repo.
2. Set the Root Directory to `v2 meme`.
3. Build Command: `npm ci` or `npm install`
4. Start Command: `npm start` or `node index.js`
5. Add environment variables as listed in `.env.example`.
6. Make sure Render uses Node 18 (set via `package.json` engines or service settings).

Notes:
- The application stores data in `data/app.db`. Render provides persistent disk for Web Services, so the SQLite file will persist between restarts.
- If you choose un containerized build and the build fails due to `better-sqlite3`, either switch Render Node to 18 or use the Docker option above.

Netlify note:
- Netlify functions are serverless and stateless. To run this app on Netlify you'd need to:
  - Move DB to an external host (Supabase/Postgres recommended)
  - Convert the webhook endpoint to a Netlify function (the repo contains a starter function in `v2 meme/netlify/functions`)
  - Rework OAuth storage to use external DB

*** End of guide
