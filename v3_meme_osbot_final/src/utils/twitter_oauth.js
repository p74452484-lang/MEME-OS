// Improved twitter_oauth that uses db.js and bot_notify for Telegram notifications
const path = require('path');
const fs = require('fs');
const { TwitterApi } = require('twitter-api-v2');
const dbmod = require('./db');
const botNotify = require('./bot_notify');

const db = dbmod.db;

// Config
const TWITTER_API_KEY = process.env.TWITTER_API_KEY;
const TWITTER_API_SECRET = process.env.TWITTER_API_SECRET;
const CALLBACK = process.env.TWITTER_CALLBACK || 'oob';
const client = new TwitterApi({ appKey: TWITTER_API_KEY, appSecret: TWITTER_API_SECRET });

async function generateAuthLink(state) {
  const { url, oauth_token, oauth_token_secret } = await client.generateAuthLink(CALLBACK);
  db.prepare('INSERT OR REPLACE INTO oauth_requests(oauth_token, oauth_token_secret, state) VALUES(?,?,?)')
    .run(oauth_token, oauth_token_secret, state);
  return { url, oauth_token, oauth_token_secret };
}

async function handleCallback(oauth_token, oauth_verifier) {
  const row = db.prepare('SELECT oauth_token_secret, state FROM oauth_requests WHERE oauth_token = ?').get(oauth_token);
  if (!row) throw new Error('Request token not found');
  const oauth_token_secret = row.oauth_token_secret;
  const state = row.state;

  const tempClient = new TwitterApi({
    appKey: TWITTER_API_KEY,
    appSecret: TWITTER_API_SECRET,
    accessToken: oauth_token,
    accessSecret: oauth_token_secret
  });

  const { client: loggedClient, accessToken, accessSecret, screenName, userId } =
    await tempClient.login(oauth_verifier);

  // store encrypted tokens using db.js encrypt helper if present
  const enc = (dbmod.encrypt && typeof dbmod.encrypt === 'function') ? dbmod.encrypt(accessToken) : accessToken;
  const encSec = (dbmod.encrypt && typeof dbmod.encrypt === 'function') ? dbmod.encrypt(accessSecret) : accessSecret;

  db.prepare('INSERT OR REPLACE INTO twitter_users(state, access_token, access_secret, screen_name, user_id) VALUES(?,?,?,?,?)')
    .run(state, enc, encSec, screenName || '', userId || '');

  // cleanup
  db.prepare('DELETE FROM oauth_requests WHERE oauth_token = ?').run(oauth_token);

  // notify via Telegram using bot_notify
  try {
    if (state) {
      await botNotify.sendTelegramDM(state, '✅ Twitter account connected successfully! Use /my_accounts to view linked accounts.');
    }
  } catch(e){ console.error('notify failed', e); }

  return { state, accessToken, accessSecret, screenName, userId };
}

function getUserTokens(state) {
  const row = db.prepare('SELECT access_token, access_secret, screen_name, user_id FROM twitter_users WHERE state = ?').get(state);
  if (!row) return null;
  const accessToken = (row.access_token && dbmod.decrypt) ? dbmod.decrypt(row.access_token) : row.access_token;
  const accessSecret = (row.access_secret && dbmod.decrypt) ? dbmod.decrypt(row.access_secret) : row.access_secret;
  return { accessToken, accessSecret, screenName: row.screen_name, userId: row.user_id };
}

module.exports = { generateAuthLink, handleCallback, getUserTokens };
