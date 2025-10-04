// src/commands/accounts.js
module.exports = function registerAccountCommands(bot, db) {
  // /my_accounts - list linked platforms for the user
  bot.command('my_accounts', async (ctx) => {
    const userId = String(ctx.from.id);
    const row = db.prepare('SELECT screen_name, user_id FROM twitter_users WHERE state = ?').get(userId);
    if (!row) return ctx.reply('No linked accounts found. Use /connect_twitter to link Twitter.');
    await ctx.replyWithMarkdown(`*Linked accounts:*\nTwitter: @${row.screen_name} (id: ${row.user_id})`);
  });

  // /unlink_twitter - unlink twitter for this user
  bot.command('unlink_twitter', async (ctx) => {
    const userId = String(ctx.from.id);
    db.prepare('DELETE FROM twitter_users WHERE state = ?').run(userId);
    await ctx.reply('✅ Your Twitter account has been unlinked.');
  });

  // /reconnect_twitter - start oauth again
  bot.command('reconnect_twitter', async (ctx) => {
    const userId = String(ctx.from.id);
    const twitterOauth = require('../utils/twitter_oauth');
    const { url } = await twitterOauth.generateAuthLink(userId);
    await ctx.reply('Click to reconnect: ' + url);
  });
};
