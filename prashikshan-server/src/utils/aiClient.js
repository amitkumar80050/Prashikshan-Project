const axios = require('axios');
const logger = require('../config/logger');

const PROVIDER = process.env.AI_PROVIDER || 'openai';

/**
 * Unified "generate text" interface over OpenAI / Gemini so every AI
 * feature in ai.service.js calls one function and never branches on
 * provider. Falls back to null (caller supplies a heuristic) when no
 * API key is configured — keeps local dev usable without live keys.
 */
async function callOpenAI(prompt, { temperature = 0.5, maxTokens = 600 } = {}) {
  const { data } = await axios.post(
    'https://api.openai.com/v1/chat/completions',
    {
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature,
      max_tokens: maxTokens,
    },
    { headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' } }
  );
  return data.choices?.[0]?.message?.content?.trim() || '';
}

async function callGemini(prompt, { temperature = 0.5, maxTokens = 600 } = {}) {
  const model = process.env.GEMINI_MODEL || 'gemini-1.5-flash';
  const { data } = await axios.post(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`,
    {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature, maxOutputTokens: maxTokens },
    }
  );
  return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
}

/**
 * Returns null (not a thrown error) when unconfigured or when the call
 * fails, so every ai.service.js function can do:
 *   const aiText = await generateText(prompt);
 *   if (!aiText) { ...use heuristic fallback... }
 */
async function generateText(prompt, options = {}) {
  const hasOpenAI = PROVIDER === 'openai' && !!process.env.OPENAI_API_KEY;
  const hasGemini = PROVIDER === 'gemini' && !!process.env.GEMINI_API_KEY;

  if (!hasOpenAI && !hasGemini) {
    logger.warn('AI provider not configured — falling back to heuristic response.');
    return null;
  }

  try {
    return hasOpenAI ? await callOpenAI(prompt, options) : await callGemini(prompt, options);
  } catch (err) {
    logger.error(`AI provider call failed: ${err.message}`);
    return null;
  }
}

/** Convenience wrapper that asks the model to return strict JSON and parses it,
 *  falling back to null on any parse failure so callers can heuristic-fallback. */
async function generateJson(prompt, options = {}) {
  const raw = await generateText(`${prompt}\n\nRespond with ONLY valid JSON, no markdown fences, no commentary.`, options);
  if (!raw) return null;
  try {
    const cleaned = raw.replace(/^```json\s*/i, '').replace(/```$/, '').trim();
    return JSON.parse(cleaned);
  } catch (err) {
    logger.error(`AI JSON response failed to parse: ${err.message}`);
    return null;
  }
}

module.exports = { generateText, generateJson };