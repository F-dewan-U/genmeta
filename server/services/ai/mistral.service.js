const axios = require('axios');
const fs = require('fs');

const BASE_URL = 'https://api.mistral.ai/v1';

async function analyzeWithMistral(prompt, imagePaths = [], apiKey) {
  if (!apiKey) throw new Error('No Mistral API key provided');

  const content = [];

  for (const imgPath of imagePaths.slice(0, 4)) {
    try {
      const imgData = fs.readFileSync(imgPath);
      const base64 = imgData.toString('base64');
      content.push({
        type: 'image_url',
        image_url: `data:image/jpeg;base64,${base64}`,
      });
    } catch (e) {
      console.warn(`[Mistral] Skipping image:`, e.message);
    }
  }

  content.push({ type: 'text', text: prompt });

  const response = await axios.post(
    `${BASE_URL}/chat/completions`,
    {
      model: 'pixtral-12b-2409',
      messages: [{ role: 'user', content }],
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
  if (!text) throw new Error('Mistral returned empty response');

  try {
    return JSON.parse(text);
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (match) return JSON.parse(match[0]);
    throw new Error('Failed to parse Mistral JSON response');
  }
}

async function testMistralKey(apiKey) {
  try {
    await axios.post(`${BASE_URL}/chat/completions`, {
      model: 'mistral-tiny',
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

module.exports = { analyzeWithMistral, testMistralKey };
