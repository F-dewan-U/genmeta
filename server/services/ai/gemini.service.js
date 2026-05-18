const axios = require('axios');
const fs = require('fs');
const path = require('path');

const { AI_PROVIDERS } = require('../../config/aiProviders');

const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta';

// ─── Gemini Vision Analysis ────────────────────────────────────────────
async function analyzeWithGemini(prompt, imagePaths = [], apiKey) {
  if (!apiKey) throw new Error('No Gemini API key provided');

  const model = AI_PROVIDERS.gemini.models.vision;
  const url = `${BASE_URL}/models/${model}:generateContent?key=${apiKey}`;

  const parts = [];

  // Add images if provided
  for (const imgPath of imagePaths.slice(0, 16)) {
    try {
      const imgData = fs.readFileSync(imgPath);
      const base64 = imgData.toString('base64');
      const ext = path.extname(imgPath).toLowerCase().slice(1);
      const mimeType = ext === 'jpg' ? 'image/jpeg' : `image/${ext}`;
      parts.push({ inlineData: { mimeType, data: base64 } });
    } catch (e) {
      console.warn(`[Gemini] Skipping image ${imgPath}:`, e.message);
    }
  }

  parts.push({ text: prompt });

  const response = await axios.post(
    url,
    {
      contents: [{ role: 'user', parts }],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 2048,
        responseMimeType: 'application/json',
      },
      safetySettings: [
        { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
        { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
        { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
        { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
      ],
    },
    {
      timeout: AI_PROVIDERS.gemini.timeout,
      headers: { 'Content-Type': 'application/json' },
    }
  );

  const candidates = response.data?.candidates;
  if (!candidates || candidates.length === 0) {
    throw new Error('Gemini returned no candidates');
  }

  const text = candidates[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Gemini returned empty response');

  return parseJsonResponse(text);
}

function parseJsonResponse(text) {
  // Strip markdown fences if present
  let clean = text.replace(/```json\n?/gi, '').replace(/```\n?/g, '').trim();
  try {
    return JSON.parse(clean);
  } catch {
    // Try extracting JSON object
    const match = clean.match(/\{[\s\S]*\}/);
    if (match) return JSON.parse(match[0]);
    throw new Error('Failed to parse Gemini JSON response');
  }
}

// ─── Test API Key ─────────────────────────────────────────────────────
async function testGeminiKey(apiKey) {
  try {
    const model = AI_PROVIDERS.gemini.models.text;
    const url = `${BASE_URL}/models/${model}:generateContent?key=${apiKey}`;
    const response = await axios.post(url, {
      contents: [{ role: 'user', parts: [{ text: 'Reply with just: OK' }] }],
      generationConfig: { maxOutputTokens: 10 },
    }, { timeout: 10000 });

    return { ok: true, model };
  } catch (err) {
    return { ok: false, error: err.response?.data?.error?.message || err.message };
  }
}

module.exports = { analyzeWithGemini, testGeminiKey };
