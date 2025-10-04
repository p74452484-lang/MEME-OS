import { generate } from '../utils/ai.js';

export function register(bot) {
  bot.command('generate_tweets', async (ctx) => {
    try {
      await ctx.reply('🐦 Generating 10 viral tweets...');
      const prompt = `Write 10 viral tweet texts for a memecoin launch. Keep them punchy, 1-2 lines, and include 2 hashtags each.`;
      const ai = await generate({ prompt, max_tokens: 600 });
      await ctx.replyWithMarkdown(ai);
    } catch (err) {
      console.error('generate_tweets error', err);
      ctx.reply('❌ Failed to generate tweets: ' + (err.message || String(err)));
    }
  });
}
