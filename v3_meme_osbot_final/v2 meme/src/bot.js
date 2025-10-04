import { Telegraf } from 'telegraf';
import { register as registerMemes } from './commands/memes.js';
import { register as registerCampaign } from './commands/campaign.js';
import { register as registerInfluencer } from './commands/influencer.js';
import { register as registerTokenomics } from './commands/tokenomics.js';
import { register as registerBonus } from './commands/bonus.js';
import { register as registerTweets } from './commands/tweets.js';
import { register as registerHelp } from './commands/help.js';
import { register as registerContent } from './commands/content.js';

export function createBot(token) {
  const bot = new Telegraf(token);

  // Start command
  bot.start((ctx) => {
    ctx.reply(
      `👋 Welcome to Meme OS — Your AI growth agent for memecoins!\n\nAvailable commands:\n\n` +
        `/generate_memes - Create viral meme ideas\n` +
        `/build_campaign - Plan your 7-day marketing strategy\n` +
        `/launch_campaign - Simulate auto-posting (MVP)\n\n🚀 Let's make your token go viral!`
    );
  });

  // Legacy quick command kept: launch simulation
  bot.command('launch_campaign', (ctx) => {
    ctx.reply(
      `🚀 Simulating campaign launch...\n\n✅ Meme posts generated\n✅ Tweet schedule built\n✅ Influencer outreach templates ready\n\n⚡️ Next step: Connect social accounts for auto-posting (coming soon!)`
    );
  });

  // Status command
  bot.command('status', (ctx) => {
    const uptime = process.uptime();
    const version = process.env.npm_package_version || 'unknown';
    ctx.reply(`📡 Bot status\n• Uptime: ${Math.floor(uptime)}s\n• Version: ${version}\n• Webhook: ${process.env.USE_WEBHOOK || 'false'}`);
  });

  // Register modular commands
  registerMemes(bot);
  registerCampaign(bot);
  registerInfluencer(bot);
  registerTokenomics(bot);
  registerBonus(bot);
  registerTweets(bot);
  registerContent(bot);
  registerHelp(bot);

  return bot;
}
