import { generate } from '../utils/ai.js';

export function register(bot) {
  bot.command('influencer_list', async (ctx) => {
    try {
      await ctx.reply('🔎 Finding influencers...');
      const prompt = `Suggest 25 influencer accounts (crypto, meme, and micro-influencers) to reach out to for a memecoin campaign. Group them by category and include a one-line reason to contact each.`;
      const ai = await generate({ prompt });
      await ctx.replyWithMarkdown(ai);
    } catch (err) {
      console.error('influencer_list error', err);
      ctx.reply('❌ Failed to generate influencer list: ' + (err.message || String(err)));
    }
  });

  bot.command('collab_pitch', async (ctx) => {
    try {
      await ctx.reply('✍️ Drafting collaboration pitch...');
      const prompt = `Draft a professional collaboration pitch for an influencer about a memecoin launch. Include headline, 3 key selling points, sample compensation options, and a clear CTA.`;
      const ai = await generate({ prompt });
      await ctx.replyWithMarkdown(ai);
    } catch (err) {
      console.error('collab_pitch error', err);
      ctx.reply('❌ Failed to draft collab pitch: ' + (err.message || String(err)));
    }
  });

  bot.command('community_tasks', async (ctx) => {
    try {
      await ctx.reply('🧩 Generating daily community tasks...');
      const prompt = `Create 7 community tasks for Telegram to increase retention and engagement. Each task should be short and easy to complete.`;
      const ai = await generate({ prompt });
      await ctx.replyWithMarkdown(ai);
    } catch (err) {
      console.error('community_tasks error', err);
      ctx.reply('❌ Failed to generate community tasks: ' + (err.message || String(err)));
    }
  });
}
