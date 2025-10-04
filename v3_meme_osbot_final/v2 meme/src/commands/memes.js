import { generate, buildSystemPrompt, buildUserMessage } from '../utils/ai.js';

// Exports a register(bot) function
export function register(bot) {
  // Start an interactive flow for /generate_memes
  bot.command('generate_memes', (ctx) => {
    ctx.reply(`🧠 AI Meme Generator

Send details in one message (example below):
Name: PepeCoin
Ticker: $PEPE
Vibe: Ironic frog memes

Or just send the token name and I'll ask follow-ups.`);
  });

  // Listen for messages that look like meme requests
  bot.hears(/Name:\s*(.+)/i, async (ctx) => {
    try {
      const text = ctx.message.text;
      // parse fields
      const nameMatch = text.match(/Name:\s*(.+)/i);
      const tickerMatch = text.match(/Ticker:\s*([^\n]+)/i);
      const vibeMatch = text.match(/Vibe:\s*([^\n]+)/i);

      const name = nameMatch ? nameMatch[1].trim() : '';
      const ticker = tickerMatch ? tickerMatch[1].trim() : '';
      const vibe = vibeMatch ? vibeMatch[1].trim() : '';

      if (!name) return ctx.reply('Please provide a token name after `Name:`');

      // Build prompt
      const prompt = `Generate 7 viral meme text ideas (short captions, 1-2 lines each) for a token with the following details:\nName: ${name}\nTicker: ${ticker}\nVibe: ${vibe}\n\nFormat: numbered list, each item 1-2 short lines. Add 3 hashtags at the end.`;

      await ctx.reply('⏳ Generating memes...');
      const ai = await generate({ prompt, max_tokens: 600, temperature: 0.9 });
      // Telegram-ready response
      await ctx.replyWithMarkdown(ai);
    } catch (err) {
      console.error('memes command error', err);
      ctx.reply('❌ Failed to generate memes: ' + (err.message || String(err)));
    }
  });

  // Fallback helpful message
  bot.command('help_memes', (ctx) => {
    ctx.reply(`Example input format:\nName: PepeCoin\nTicker: $PEPE\nVibe: Ironic frog memes`);
  });
}
