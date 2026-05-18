// ─── AI Provider Configuration ────────────────────────────────────────
// All AI API calls happen server-side only. Keys are never exposed to frontend.

const AI_PROVIDERS = {
  gemini: {
    name: 'Google Gemini',
    enabled: true,
    priority: 1,
    keys: [
      process.env.GEMINI_API_KEY_1,
      process.env.GEMINI_API_KEY_2,
      process.env.GEMINI_API_KEY_3,
    ].filter(Boolean),
    models: {
      vision: 'gemini-1.5-flash',
      text: 'gemini-1.5-flash',
    },
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    timeout: 30000,
    retryCount: 2,
  },

  grok: {
    name: 'Grok (xAI)',
    enabled: !!process.env.GROK_API_KEY,
    priority: 2,
    keys: [process.env.GROK_API_KEY].filter(Boolean),
    models: {
      vision: 'grok-vision-beta',
      text: 'grok-beta',
    },
    baseUrl: 'https://api.x.ai/v1',
    timeout: 30000,
    retryCount: 1,
  },

  mistral: {
    name: 'Mistral AI',
    enabled: !!process.env.MISTRAL_API_KEY,
    priority: 3,
    keys: [process.env.MISTRAL_API_KEY].filter(Boolean),
    models: {
      vision: 'pixtral-12b-2409',
      text: 'mistral-large-latest',
    },
    baseUrl: 'https://api.mistral.ai/v1',
    timeout: 30000,
    retryCount: 1,
  },

  openrouter: {
    name: 'OpenRouter',
    enabled: !!process.env.OPENROUTER_API_KEY,
    priority: 4,
    keys: [process.env.OPENROUTER_API_KEY].filter(Boolean),
    models: {
      vision: 'google/gemini-flash-1.5',
      text: 'google/gemini-flash-1.5',
    },
    baseUrl: 'https://openrouter.ai/api/v1',
    timeout: 30000,
    retryCount: 1,
  },
};

// Get sorted providers by priority (enabled first)
function getProviderOrder() {
  return Object.entries(AI_PROVIDERS)
    .filter(([, cfg]) => cfg.enabled && cfg.keys.length > 0)
    .sort(([, a], [, b]) => a.priority - b.priority)
    .map(([id, cfg]) => ({ id, ...cfg }));
}

module.exports = { AI_PROVIDERS, getProviderOrder };
