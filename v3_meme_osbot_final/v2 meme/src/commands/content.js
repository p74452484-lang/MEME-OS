import { generate } from '../utils/ai.js';

export function register(bot) {
  bot.command('hashtag_suggestions', async (ctx) => {
    try {
      await ctx.reply('🔎 Generating hashtag suggestions...');
      const prompt = `Given a memecoin name and vibe, suggest 20 trending and relevant hashtags divided into: primary (3), secondary (7), niche (10). Provide brief notes on when to use each group. Example input: Name: PepeCoin, Vibe: Ironic frog memes.`;
      const ai = await generate({ prompt, max_tokens: 400 });
      await ctx.replyWithMarkdown(ai);
    } catch (err) {
      console.error('hashtag_suggestions error', err);
      ctx.reply('❌ Failed to generate hashtags: ' + (err.message || String(err)));
    }
  });

  bot.command('slogan_generator', async (ctx) => {
    try {
      await ctx.reply('🪧 Generating slogans...');
      const prompt = `Create 15 catchy taglines for a memecoin. Keep them short (3-7 words), grouped by tone: funny, hype, ironic, and community-focused.`;
      const ai = await generate({ prompt, max_tokens: 300, temperature: 0.9 });
      await ctx.replyWithMarkdown(ai);
    } catch (err) {
      console.error('slogan_generator error', err);
      ctx.reply('❌ Failed to generate slogans: ' + (err.message || String(err)));
    }
  });

  bot.command('content_calendar', async (ctx) => {
    try {
      await ctx.reply('📅 Building a 7-day content calendar...');
      const prompt = `Build a 7-day content calendar for a memecoin launch. For each day include: post type (tweet, meme, thread, poll), sample caption, time of day suggestion, and CTA. Keep it actionable and ready to paste.`;
      const ai = await generate({ prompt, max_tokens: 700 });
      await ctx.replyWithMarkdown(ai);
    } catch (err) {
      console.error('content_calendar error', err);
      ctx.reply('❌ Failed to build content calendar: ' + (err.message || String(err)));
    }
  });
}
