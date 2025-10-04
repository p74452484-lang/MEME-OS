import { generate } from '../utils/ai.js';

export function register(bot) {
  bot.command('tokenomics_generator', async (ctx) => {
    try {
      await ctx.reply('⚙️ Generating tokenomics...');
      const prompt = `Given a memecoin name and rough goals (community growth, quick listing, fair launch), propose a tokenomics model: total supply, allocations (team, liquidity, airdrop, treasury), tax/fee structure, vesting schedules, and notes on fairness.`;
      const ai = await generate({ prompt, max_tokens: 700 });
      await ctx.replyWithMarkdown(ai);
    } catch (err) {
      console.error('tokenomics_generator error', err);
      ctx.reply('❌ Failed to generate tokenomics: ' + (err.message || String(err)));
    }
  });

  bot.command('whitepaper_outline', async (ctx) => {
    try {
      await ctx.reply('📄 Generating whitepaper outline...');
      const prompt = `Produce a clean whitepaper outline for a memecoin with sections, bullets and suggested word counts. Include key sections like mission, tokenomics, roadmap, risks, and community.`;
      const ai = await generate({ prompt });
      await ctx.replyWithMarkdown(ai);
    } catch (err) {
      console.error('whitepaper_outline error', err);
      ctx.reply('❌ Failed to generate whitepaper outline: ' + (err.message || String(err)));
    }
  });

  bot.command('website_copy', async (ctx) => {
    try {
      await ctx.reply('🌐 Generating landing page copy...');
      const prompt = `Write concise website hero headline, 3 feature bullets, token summary, and CTA for a memecoin landing page.`;
      const ai = await generate({ prompt });
      await ctx.replyWithMarkdown(ai);
    } catch (err) {
      console.error('website_copy error', err);
      ctx.reply('❌ Failed to generate website copy: ' + (err.message || String(err)));
    }
  });

  bot.command('pitch_deck', async (ctx) => {
    try {
      await ctx.reply('📊 Generating pitch deck content...');
      const prompt = `Provide slide-by-slide content blocks for a 10-slide pitch deck for a memecoin launch.`;
      const ai = await generate({ prompt });
      await ctx.replyWithMarkdown(ai);
    } catch (err) {
      console.error('pitch_deck error', err);
      ctx.reply('❌ Failed to generate pitch deck: ' + (err.message || String(err)));
    }
  });

  bot.command('listing_checklist', async (ctx) => {
    try {
      await ctx.reply('📝 Generating listing checklist...');
      const prompt = `Create a checklist for listing a token on CoinGecko/CoinMarketCap including required metadata, verification steps, and common pitfalls.`;
      const ai = await generate({ prompt });
      await ctx.replyWithMarkdown(ai);
    } catch (err) {
      console.error('listing_checklist error', err);
      ctx.reply('❌ Failed to generate listing checklist: ' + (err.message || String(err)));
    }
  });
}
