import 'dotenv/config';
import { createBot } from '../src/bot.js';

// Vercel Serverless Function (api/telegraf.js)
// Exports a default handler for incoming requests from Telegram

const BOT_TOKEN = process.env.BOT_TOKEN;
if (!BOT_TOKEN) throw new Error('BOT_TOKEN is required');

const bot = createBot(BOT_TOKEN);

export default function handler(req, res) {
  if (req.method === 'POST') {
    return bot.handleUpdate(req.body, res)
      .then(() => res.status(200).send('OK'))
      .catch((err) => {
        console.error('Error handling update:', err);
        res.status(500).send('Error');
      });
  }

  res.status(200).send('Meme OS /telegraf');
}
