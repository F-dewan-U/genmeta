const axios = require('axios');
const fs = require('fs');

const BASE_URL = 'https://api.x.ai/v1';

async function analyzeWithGrok(prompt, imagePaths = [], apiKey) {
  if (!apiKey) throw new Error('No Grok API key provided');

  const messages = [];
  const content = [];

  // Add images
  for (const imgPath of imagePaths.slice(0, 4)) {
    try {
      const imgData = fs.readFileSync(imgPath);
      const base64 = imgData.toString('base64');
      content.push({
        type: 'image_url',
        image_url: { url: `data:image/jpeg;base64,${base64}` },
      });
    } catch (e) {
      console.warn(`[Grok] Skipping image ${imgPath}:`, e.message);
    }
  }

  content.push({ type: 'text', text: prompt });
  messages.push({ role: 'user', content });

  const response = await axios.post(
    `${BASE_URL}/chat/completions`,
    {
      model: 'grok-vision-beta',
      messages,
      temperature: 0.2,
      max_tokens: 2048,
      response_format: { type: 'json_object' },
    },
    {
      timeout: 30000,
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
    }
  );

  const text = response.data?.choices?.[0]?.message?.content;
  if (!text) throw new Error('Grok returned empty response');

  try {
    return JSON.parse(text);
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (match) return JSON.parse(match[0]);
    throw new Error('Failed to parse Grok JSON response');
  }
}

async function testGrokKey(apiKey) {
  try {
    await axios.post(`${BASE_URL}/chat/completions`, {
      model: 'grok-beta',
      messages: [{ role: 'user', content: 'Say OK' }],
      max_tokens: 5,
    }, {
      timeout: 10000,
      headers: { 'Authorization': `Bearer ${apiKey}` },
    });
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err.response?.data?.error?.message || err.message };
  }
}

module.exports = { analyzeWithGrok, testGrokKey };
