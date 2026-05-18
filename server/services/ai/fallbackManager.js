const { AI_PROVIDERS, getProviderOrder } = require('../../config/aiProviders');
const { analyzeWithGemini } = require('./gemini.service');
const { analyzeWithGrok } = require('./grok.service');
const { analyzeWithMistral } = require('./mistral.service');
const { analyzeWithOpenRouter } = require('./openrouter.service');

// Runtime state: track which Gemini key to use next
const geminiKeyState = { currentIndex: 0 };

function resetGeminiKeyState() {
  geminiKeyState.currentIndex = 0;
}

// ─── Call a provider with its handler ────────────────────────────────
async function callProvider(providerId, prompt, imagePaths, overrideKey = null) {
  const cfg = AI_PROVIDERS[providerId];
  if (!cfg || !cfg.enabled) throw new Error(`Provider ${providerId} is disabled`);

  switch (providerId) {
    case 'gemini': {
      const keys = cfg.keys;
      if (!keys.length) throw new Error('No Gemini keys configured');

      // Try each Gemini key in sequence
      let lastError;
      for (let i = geminiKeyState.currentIndex; i < keys.length; i++) {
        try {
          const result = await analyzeWithGemini(prompt, imagePaths, overrideKey || keys[i]);
          geminiKeyState.currentIndex = i; // remember which key worked
          return { result, provider: 'gemini', keyIndex: i + 1 };
        } catch (err) {
          console.warn(`[Fallback] Gemini key ${i + 1} failed:`, err.message);
          lastError = err;
          geminiKeyState.currentIndex = i + 1;
        }
      }
      throw lastError || new Error('All Gemini keys exhausted');
    }

    case 'grok': {
      const key = overrideKey || cfg.keys[0];
      const result = await analyzeWithGrok(prompt, imagePaths, key);
      return { result, provider: 'grok', keyIndex: 1 };
    }

    case 'mistral': {
      const key = overrideKey || cfg.keys[0];
      const result = await analyzeWithMistral(prompt, imagePaths, key);
      return { result, provider: 'mistral', keyIndex: 1 };
    }

    case 'openrouter': {
      const key = overrideKey || cfg.keys[0];
      const result = await analyzeWithOpenRouter(prompt, imagePaths, key);
      return { result, provider: 'openrouter', keyIndex: 1 };
    }

    default:
      throw new Error(`Unknown provider: ${providerId}`);
  }
}

// ─── Main Fallback Chain ──────────────────────────────────────────────
async function analyzeWithFallback(prompt, imagePaths = [], options = {}) {
  const providers = getProviderOrder();

  if (providers.length === 0) {
    throw new Error('No AI providers configured. Please add at least one API key in Settings.');
  }

  let lastError;

  for (const provider of providers) {
    try {
      console.log(`[Fallback] Trying provider: ${provider.name}`);
      const response = await callProvider(provider.id, prompt, imagePaths);
      console.log(`[Fallback] Success with: ${provider.name}`);
      return response;
    } catch (err) {
      console.warn(`[Fallback] Provider ${provider.name} failed:`, err.message);
      lastError = err;
    }
  }

  throw new Error(
    `All AI providers failed. Last error: ${lastError?.message || 'Unknown error'}. Please check your API keys in Settings.`
  );
}

// ─── Test a specific provider/key ─────────────────────────────────────
async function testProvider(providerId, apiKey) {
  const { testGeminiKey } = require('./gemini.service');
  const { testGrokKey } = require('./grok.service');
  const { testMistralKey } = require('./mistral.service');
  const { testOpenRouterKey } = require('./openrouter.service');

  switch (providerId) {
    case 'gemini': return await testGeminiKey(apiKey);
    case 'grok': return await testGrokKey(apiKey);
    case 'mistral': return await testMistralKey(apiKey);
    case 'openrouter': return await testOpenRouterKey(apiKey);
    default: return { ok: false, error: 'Unknown provider' };
  }
}

module.exports = { analyzeWithFallback, testProvider, resetGeminiKeyState };
