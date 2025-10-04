import fetch from 'node-fetch';
import 'dotenv/config';

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
if (!OPENAI_API_KEY) {
  // Don't throw at import time in case some environments only need bot commands without AI
  console.warn('⚠️ OPENAI_API_KEY not set — AI features will fail until it is provided');
}

const OPENAI_BASE = 'https://api.openai.com/v1';

export async function callOpenAI({ model = 'gpt-4o-mini', messages = [], max_tokens = 800, temperature = 0.8 } = {}) {
  if (!OPENAI_API_KEY) throw new Error('OPENAI_API_KEY is not set');

  const res = await fetch(`${OPENAI_BASE}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify({ model, messages, max_tokens, temperature }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`OpenAI API error: ${res.status} ${errText}`);
  }

  const payload = await res.json();
  const content = payload.choices && payload.choices[0] && payload.choices[0].message && payload.choices[0].message.content;
  return content || JSON.stringify(payload);
}

export function buildSystemPrompt(purpose = 'You are a helpful assistant that writes creative marketing copy for memecoins. Keep output Telegram-ready using Markdown, emojis, short lines, CTAs.') {
  return { role: 'system', content: purpose };
}

export function buildUserMessage(text) {
  return { role: 'user', content: text };
}

// Convenience helper for generating content with a single prompt
export async function generate({ prompt, model, temperature, max_tokens }) {
  const messages = [buildSystemPrompt(), buildUserMessage(prompt)];
  return await callOpenAI({ model, messages, temperature, max_tokens });
}
