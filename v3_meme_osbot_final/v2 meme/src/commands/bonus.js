import { generate } from '../utils/ai.js';
import fetch from 'node-fetch';
import { ethers } from 'ethers';

const MINIMAL_ERC20 = [
  'function name() view returns (string)',
  'function symbol() view returns (string)',
  'function decimals() view returns (uint8)',
  'function totalSupply() view returns (uint256)',
  'function balanceOf(address) view returns (uint256)',
];

function isAddress(s) {
  try {
    return ethers.utils.isAddress(s);
  } catch (e) {
    return false;
  }
}

// basic percent helper
function pct(part, total, decimals = 2) {
  if (!total || total.isZero()) return '0%';
  const p = Number(ethers.utils.formatUnits(part.mul(10000).div(total), 2));
  return `${p.toFixed(decimals)}%`;
}

export function register(bot) {
  bot.command('scan_token', async (ctx) => {
    try {
      const parts = (ctx.message.text || '').split(/\s+/);
      const addr = parts[1] || '';

      if (!addr || !isAddress(addr)) {
        return ctx.reply('🔎 Please send the token contract address after the command, e.g.\n/scan_token 0x...');
      }

      await ctx.reply('⏳ Scanning token. This may take a few seconds...');

      // Try to fetch ABI from Etherscan if key is provided
      let contractAbi = null;
      const ETHERSCAN_API_KEY = process.env.ETHERSCAN_API_KEY;
      if (ETHERSCAN_API_KEY) {
        try {
          const url = `https://api.etherscan.io/api?module=contract&action=getabi&address=${addr}&apikey=${ETHERSCAN_API_KEY}`;
          const res = await fetch(url);
          const json = await res.json();
          if (json.status === '1' && json.result) {
            contractAbi = JSON.parse(json.result);
          }
        } catch (err) {
          console.warn('Failed to fetch ABI from Etherscan', err);
        }
      }

      // Use default provider — will use env keys if set (INFURA/ALCHEMY)
      const provider = ethers.getDefaultProvider();
      const contract = new ethers.Contract(addr, contractAbi || MINIMAL_ERC20, provider);

      // Read basic token info
      let name = 'unknown';
      let symbol = 'unknown';
      let decimals = 18;
      let totalSupply = ethers.BigNumber.from(0);
      try {
        name = await contract.name();
      } catch (e) {
        /* ignore */
      }
      try {
        symbol = await contract.symbol();
      } catch (e) {
        /* ignore */
      }
      try {
        decimals = await contract.decimals();
      } catch (e) {
        decimals = 18;
      }
      try {
        totalSupply = await contract.totalSupply();
      } catch (e) {
        /* ignore */
      }

      // Attempt to detect owner() function
      let ownerAddr = null;
      try {
        if (contract.owner) {
          ownerAddr = await contract.owner();
        } else if (contract.functions && contract.functions.owner) {
          ownerAddr = await contract.owner();
        }
      } catch (e) {
        ownerAddr = null;
      }

      // If ABI available, inspect common dangerous functions (mint, pause, blacklist)
      const findings = [];
      if (contractAbi) {
        const abiStr = JSON.stringify(contractAbi).toLowerCase();
        if (abiStr.includes('mint(')) findings.push('Contract contains a mint function — new tokens can be created by contract owners.');
        if (abiStr.includes('pause(')) findings.push('Contract contains pause functionality — transfers may be halted.');
        if (abiStr.includes('blacklist') || abiStr.includes('isblacklisted')) findings.push('Contract appears to have blacklist functionality.');
      }

      // Check owner balance share if owner found
      let ownerShare = 'n/a';
      if (ownerAddr && isAddress(ownerAddr) && totalSupply && !totalSupply.isZero()) {
        try {
          const ownerBal = await contract.balanceOf(ownerAddr);
          ownerShare = pct(ownerBal, totalSupply);
          if (Number(ownerShare.replace('%','')) > 20) {
            findings.push(`Owner holds a large portion of supply (${ownerShare}) — risk: high concentration.`);
          }
        } catch (e) {
          // ignore
        }
      }

      // Heuristics
      if (totalSupply && !totalSupply.isZero()) {
        // flag absurd supply > 1e30 (arbitrary)
        const threshold = ethers.BigNumber.from('1000000000000000000000000000000');
        if (totalSupply.gt(threshold)) {
          findings.push('Total supply is extremely large — sometimes used to confuse holders.');
        }
      }

      // Compose reply
      let reply = `🔎 Scan results for ${addr}\n\n`;
      reply += `• Name: ${name}\n`;
      reply += `• Symbol: ${symbol}\n`;
      reply += `• Decimals: ${decimals}\n`;
      reply += `• Total supply: ${totalSupply && !totalSupply.isZero() ? ethers.utils.formatUnits(totalSupply, decimals) : 'unknown'}\n`;
      reply += `• Owner: ${ownerAddr || 'not detected / renounced'}\n`;
      reply += `• Owner share (if detectable): ${ownerShare}\n\n`;

      if (findings.length === 0) {
        reply += '✅ No immediate red flags detected from this quick scan.\n';
      } else {
        reply += '⚠️ Findings:\n';
        findings.forEach((f, i) => {
          reply += `${i + 1}. ${f}\n`;
        });
      }

      reply += '\nNote: This is a quick automated scan. For a full safety audit check on-chain transactions, top holders, and router approvals. Provide `ETHERSCAN_API_KEY` and/or RPC provider env vars for deeper checks.';

      await ctx.reply(reply);
    } catch (err) {
      console.error('scan_token error', err);
      ctx.reply('❌ Token scan failed: ' + (err.message || String(err)));
    }
  });

  bot.command('trend_tracker', async (ctx) => {
    try {
      await ctx.reply('📈 Fetching top trending memecoins (AI analysis)...');
      const prompt = `List the top 10 trending memecoins and summarize one marketing strategy that helped each trend. Keep it short.`;
      const ai = await generate({ prompt });
      await ctx.replyWithMarkdown(ai);
    } catch (err) {
      console.error('trend_tracker error', err);
      ctx.reply('❌ Failed to fetch trend tracker: ' + (err.message || String(err)));
    }
  });

  bot.command('ai_name_generator', async (ctx) => {
    try {
      await ctx.reply('🤖 Generating token names & tickers...');
      const prompt = `Generate 20 creative token names with 3-4 letter tickers. Make them meme-friendly and varied.`;
      const ai = await generate({ prompt, max_tokens: 400 });
      await ctx.replyWithMarkdown(ai);
    } catch (err) {
      console.error('ai_name_generator error', err);
      ctx.reply('❌ Failed to generate names: ' + (err.message || String(err)));
    }
  });

  bot.command('post_analyzer', async (ctx) => {
    await ctx.reply('📊 Post analyzer: send a tweet or meme text and I will score viral potential (1-10) and give improvements.');
  });

  bot.command('community_poll', async (ctx) => {
    await ctx.reply('📊 Community poll generator: send the poll question and options separated by commas.');
  });
}
