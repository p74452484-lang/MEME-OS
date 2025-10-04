import { generate } from '../utils/ai.js';

export function register(bot) {
  bot.command('build_campaign', async (ctx) => {
    try {
      await ctx.reply('⏳ Building 7-day viral campaign...');
      const prompt = `Create a detailed 7-day viral marketing campaign for a memecoin. Include daily tasks, content types (tweet, meme, thread), timing, influencer outreach steps, airdrop/giveaway mechanics, and engagement KPIs. Keep it actionable, numbered, and Telegram-ready with CTAs.`;
      const ai = await generate({ prompt, max_tokens: 900 });
      await ctx.replyWithMarkdown(ai);
    } catch (err) {
      console.error('build_campaign error', err);
      ctx.reply('❌ Failed to build campaign: ' + (err.message || String(err)));
    }
  });

  bot.command('airdrop_plan', async (ctx) => {
    try {
      await ctx.reply('⏳ Generating airdrop plan...');
      const prompt = `Provide a step-by-step airdrop plan for a memecoin, including eligibility, distribution mechanics, anti-abuse measures, timeline, and social requirements. Keep the plan concise and numbered.`;
      const ai = await generate({ prompt });
      await ctx.replyWithMarkdown(ai);
    } catch (err) {
      console.error('airdrop_plan error', err);
      ctx.reply('❌ Failed to generate airdrop plan: ' + (err.message || String(err)));
    }
  });

  bot.command('giveaway_ideas', async (ctx) => {
    try {
      await ctx.reply('🎁 Generating giveaway ideas...');
      const prompt = `List 12 creative giveaway ideas to grow a memecoin community. For each idea include steps to run it and an expected engagement level.`;
      const ai = await generate({ prompt });
      await ctx.replyWithMarkdown(ai);
    } catch (err) {
      console.error('giveaway_ideas error', err);
      ctx.reply('❌ Failed to generate giveaway ideas: ' + (err.message || String(err)));
    }
  });

  bot.command('dm_templates', async (ctx) => {
    try {
      await ctx.reply('✉️ Generating influencer DM templates...');
      const prompt = `Create 6 concise influencer DM templates for outreach: 2 casual, 2 professional, 2 paid pitch templates. Keep them short, persuasive, and include suggested payment ranges.`;
      const ai = await generate({ prompt });
      await ctx.replyWithMarkdown(ai);
    } catch (err) {
      console.error('dm_templates error', err);
      ctx.reply('❌ Failed to generate DM templates: ' + (err.message || String(err)));
    }
  });
}
