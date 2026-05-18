const axios = require('axios');
const fs = require('fs');

const BASE_URL = 'https://openrouter.ai/api/v1';

async function analyzeWithOpenRouter(prompt, imagePaths = [], apiKey, model = 'google/gemini-flash-1.5') {
  if (!apiKey) throw new Error('No OpenRouter API key provided');

  const content = [];

  for (const imgPath of imagePaths.slice(0, 4)) {
    try {
      const imgData = fs.readFileSync(imgPath);
      const base64 = imgData.toString('base64');
      content.push({
        type: 'image_url',
        image_url: { url: `data:image/jpeg;base64,${base64}` },
      });
    } catch (e) {
      console.warn(`[OpenRouter] Skipping image:`, e.message);
    }
  }

  content.push({ type: 'text', text: prompt });

  const response = await axios.post(
    `${BASE_URL}/chat/completions`,
    {
      model,
      messages: [{ role: 'user', content }],
      temperature: 0.2,
      max_tokens: 2048,
      response_format: { type: 'json_object' },
    },
    {
      timeout: 30000,
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'HTTP-Referer': 'https://genmeta-csv-pro.app',
        'X-Title': 'GenMeta CSV Pro',
        'Content-Type': 'application/json',
      },
    }
  );

  const text = response.data?.choices?.[0]?.message?.content;
  if (!text) throw new Error('OpenRouter returned empty response');

  try {
    return JSON.parse(text);
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (match) return JSON.parse(match[0]);
    throw new Error('Failed to parse OpenRouter JSON response');
  }
}

async function testOpenRouterKey(apiKey) {
  try {
    const res = await axios.get(`${BASE_URL}/models`, {
      timeout: 10000,
      headers: { 'Authorization': `Bearer ${apiKey}` },
    });
    return { ok: true, modelCount: res.data?.data?.length };
  } catch (err) {
    return { ok: false, error: err.response?.data?.error?.message || err.message };
  }
}

module.exports = { analyzeWithOpenRouter, testOpenRouterKey };
