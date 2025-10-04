// src/utils/bot_notify.js
const fetch = require('node-fetch');

// Try to get a bot instance if the project exposes one globally
function _getBotInstance() {
  // common pattern: index.js exports bot or sets global.bot
  try {
    if (global.bot) return global.bot;
    // try to require app's index (may not be resolvable)
    try {
      const app = require('../../index.js');
      if (app && app.bot) return app.bot;
    } catch(e){ /* ignore */ }
  } catch(e){}
  return null;
}

async function sendTelegramDM(chatId, text, opts={}) {
  const bot = _getBotInstance();
  if (bot && typeof bot.telegram !== 'undefined' && typeof bot.telegram.sendMessage === 'function') {
    try {
      await bot.telegram.sendMessage(chatId, text, opts);
      return true;
    } catch(e){
      console.error('bot.notify sendMessage failed', e);
      // fallback to HTTP below
    }
  }
  // fallback to Bot API HTTP call
  const token = process.env.BOT_TOKEN;
  if (!token) {
    console.warn('No BOT_TOKEN set; cannot send Telegram DM');
    return false;
  }
  const url = `https://api.telegram.org/bot${token}/sendMessage`;
  try {
    await fetch(url, {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({chat_id: chatId, text, ...opts})});
    return true;
  } catch(e){ console.error('fallback TG HTTP failed', e); return false; }
}

module.exports = { sendTelegramDM };
