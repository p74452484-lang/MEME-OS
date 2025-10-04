import 'dotenv/config';
import { createBot } from '../../src/bot.js';

const BOT_TOKEN = process.env.BOT_TOKEN;
if (!BOT_TOKEN) throw new Error('BOT_TOKEN is required');

const bot = createBot(BOT_TOKEN);

export const handler = async (event, context) => {
  try {
    // POST: Telegram will send updates here
    if (event.httpMethod === 'POST') {
      const body = JSON.parse(event.body || '{}');
      await bot.handleUpdate(body);
      return { statusCode: 200, body: 'OK' };
    }

    // GET: convenient endpoint to set webhook and debug
    if (event.httpMethod === 'GET') {
      // Prefer an explicit env var WEBHOOK_URL (full url to function), else derive from request
      const envUrl = process.env.WEBHOOK_URL;
      const host = event.headers && (event.headers['x-forwarded-host'] || event.headers.host);
      const proto = event.headers && (event.headers['x-forwarded-proto'] || 'https');
      const functionPath = '/.netlify/functions/telegraf';
      const derivedUrl = host ? `${proto}://${host}${functionPath}` : null;
      const webhookUrl = envUrl || derivedUrl;

      if (!webhookUrl) {
        return { statusCode: 400, body: 'WEBHOOK_URL not set and could not be derived from request' };
      }

      // Register webhook with Telegram
      await bot.telegram.setWebhook(webhookUrl);
      return { statusCode: 200, body: `Webhook set to ${webhookUrl}` };
    }

    return { statusCode: 200, body: 'Meme OS /telegraf (send POST updates here)' };
  } catch (err) {
    console.error('Netlify function error:', err);
    return { statusCode: 500, body: `Error: ${err.message || String(err)}` };
  }
};
