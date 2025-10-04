export function register(bot) {
  bot.command('help', (ctx) => {
    ctx.reply(`🆘 Meme OS Help

Core commands:
/start - welcome + commands
/help - this help
/status - bot status

Content:
/generate_memes
/generate_tweets
/hashtag_suggestions (coming)
/slogan_generator (coming)
/content_calendar (coming)

Campaigns & influencers:
/build_campaign
/airdrop_plan
/giveaway_ideas
/dm_templates
/influencer_list
/collab_pitch
/community_tasks

Token tools:
/tokenomics_generator
/whitepaper_outline
/website_copy
/pitch_deck
/listing_checklist

Bonus:
/scan_token
/trend_tracker
/ai_name_generator
/post_analyzer
/community_poll

Type a command to get started!`);
  });
}
