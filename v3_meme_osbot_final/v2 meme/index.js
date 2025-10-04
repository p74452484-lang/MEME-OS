// index.js
import 'dotenv/config';
import express from "express";
import { createBot } from './src/bot.js';

const BOT_TOKEN = process.env.BOT_TOKEN;
if (!BOT_TOKEN) throw new Error("❌ BOT_TOKEN not found! Create a .env with BOT_TOKEN=");

const USE_WEBHOOK = (process.env.USE_WEBHOOK || 'false').toLowerCase() === 'true';
const PORT = process.env.PORT || 3000;
const WEBHOOK_URL = process.env.WEBHOOK_URL; // full url where provider will send updates

const bot = createBot(BOT_TOKEN);

// 🏁 Start command
bot.start((ctx) => {
  ctx.reply(
    `👋 Welcome to Meme OS — Your AI growth agent for memecoins!\n\nAvailable commands:\n\n` +
      `/generate_memes - Create viral meme ideas\n` +
      `/build_campaign - Plan your 7-day marketing strategy\n` +
      `/launch_campaign - Simulate auto-posting (MVP)\n\n🚀 Let's make your token go viral!`
  );
});

// 🧠 Generate memes
bot.command("generate_memes", (ctx) => {
  ctx.reply(
    `🧠 AI Meme Generator\n\nPlease send me the following details:\n- Token name\n- Ticker\n- Theme/vibe (funny, degen, ironic)\n\nExample:\nName: PepeCoin\nTicker: $PEPE\nVibe: Ironic frog memes`
  );
});

// Listen for meme details
bot.on("text", (ctx) => {
  if (ctx.message.text.includes("Name:")) {
    ctx.reply(
      `🔥 Here are 5 sample meme ideas for your token:\n\n` +
        `1. "When you missed Doge but caught $PEPE 🐸"\n` +
        `2. "HODL or get rekt. $PEPE chooses violence. 💥"\n` +
        `3. "In frog we trust. 🐸💚"\n` +
        `4. "From meme to moon 🌕 - $PEPE takeover begins."\n` +
        `5. "The only utility is vibes — and $PEPE has plenty."`
    );
  }
});

// 📅 Build Campaign
bot.command("build_campaign", (ctx) => {
  ctx.reply(
    `📅 7-Day Viral Campaign Plan (MVP):\n\n` +
      `Day 1: Launch tweet + Telegram announcement 📢\n` +
      `Day 2: Meme thread + poll 🐸\n` +
      `Day 3: Influencer DMs + giveaway setup 🎁\n` +
      `Day 4: Engagement storm — reply to mentions 💬\n` +
      `Day 5: Airdrop teaser 🚀\n` +
      `Day 6: Community AMA 🎙️\n` +
      `Day 7: Meme contest + viral push 🔥`
  );
});

// 🚀 Launch Campaign
bot.command("launch_campaign", (ctx) => {
  ctx.reply(
    `🚀 Simulating campaign launch...\n\n✅ Meme posts generated\n✅ Tweet schedule built\n✅ Influencer outreach templates ready\n\n⚡️ Next step: Connect social accounts for auto-posting (coming soon!)`
  );
});

// ✅ Express server to keep bot alive and support webhook mode
const app = express();
app.get("/", (req, res) => res.send("Meme OS Bot is running 🚀"));

if (USE_WEBHOOK) {
  if (!WEBHOOK_URL) {
    console.error('WEBHOOK_URL is required when USE_WEBHOOK=true');
    process.exit(1);
  }

  // Use express middleware for webhooks
  app.use(bot.webhookCallback('/telegraf'));

  app.listen(PORT, async () => {
    try {
      await bot.telegram.setWebhook(`${WEBHOOK_URL}/telegraf`);
      console.log(`✅ Server (webhook) listening on ${PORT}`);
    } catch (err) {
      console.error('Failed to set webhook:', err);
    }
  });
} else {
  // Polling mode for local development
  app.listen(PORT, () => {
    console.log(`✅ Server listening on ${PORT}`);
  });

  // Start bot with long polling
  bot.launch()
    .then(() => console.log('🤖 Bot started (polling)'))
    .catch((err) => console.error('Failed to launch bot:', err));
}



// --- Added twitter callback route to support OAuth and notify user via Telegram DM ---
const twitterOauth = require('./src/utils/twitter_oauth');
const fetch = require('node-fetch');
app.get('/twitter/callback', async (req, res) => {
  try {
    const { oauth_token, oauth_verifier, state } = req.query;
    if (!oauth_token || !oauth_verifier) return res.status(400).send('Missing oauth_token or oauth_verifier');
    const result = await twitterOauth.handleCallback(oauth_token, oauth_verifier);
    // notify user via Telegram
    const botToken = process.env.BOT_TOKEN;
    if (botToken && state) {
      const msg = '✅ Twitter account connected successfully! You can now post using the bot.';
      try {
        await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({chat_id: state, text: msg})});
      } catch(e){ console.error('Failed to send TG DM', e); }
    }
    res.send('<html><body>Twitter connected. You can close this window.</body></html>');
  } catch(err) {
    console.error(err);
    res.status(500).send('Oauth handling failed: '+String(err));
  }
});


// --- Auto-migration and account command registration injected by assistant ---
const path = require('path');
(async function assistantStartupTasks(){
  try{
    const dbmod = require('./src/utils/db');
    const db = dbmod.db;
    // Migrate JSON stores if present at project root into SQLite (one-time)
    const root = path.resolve(__dirname);
    const jsonFiles = ['oauth_request_secrets.json','twitter_users.json','schedules.json','users.json'];
    jsonFiles.forEach(fn=>{
      try{
        const p = path.join(root, fn);
        if (require('fs').existsSync(p)) {
          const data = JSON.parse(require('fs').readFileSync(p,'utf8'));
          if (fn === 'twitter_users.json') {
            Object.keys(data).forEach(k=>{
              const v = data[k];
              const enc = (dbmod.encrypt)?dbmod.encrypt(v.accessToken):v.accessToken;
              const encSec = (dbmod.encrypt)?dbmod.encrypt(v.accessSecret):v.accessSecret;
              db.prepare('INSERT OR REPLACE INTO twitter_users(state, access_token, access_secret, screen_name, user_id) VALUES(?,?,?,?,?)')
                .run(k, enc, encSec, v.screenName||'', v.userId||'');
            });
          }
          // After migrating, rename the JSON to .migrated to avoid repeated work
          require('fs').renameSync(p, p + '.migrated');
          console.log('Migrated', fn);
        }
      }catch(e){ console.error('migrate err', e) }
    });
    // Register account commands if bot instance is exported or available globally
    try{
      const accounts = require('./src/commands/accounts');
      if (global.bot && typeof accounts === 'function') accounts(global.bot, db);
      // if project exports bot from index, require and register
      try{
        const appIndex = require('./index.js');
        if (appIndex && appIndex.bot && typeof accounts === 'function') accounts(appIndex.bot, db);
      }catch(e){/* ignore circular require if any */}
    }catch(e){ console.error('accounts registration error', e) }
  }catch(e){ console.error('assistantStartupTasks error', e) }
})();
