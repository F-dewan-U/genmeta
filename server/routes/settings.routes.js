const express = require('express');
const router = express.Router();
const { testProvider } = require('../services/ai/fallbackManager');
const { getAiSetting, setAiSetting } = require('../db/database');
const { AI_PROVIDERS } = require('../config/aiProviders');

// ─── GET /api/settings/providers ─────────────────────────────────────
router.get('/providers', (req, res) => {
  const providers = Object.entries(AI_PROVIDERS).map(([id, cfg]) => ({
    id,
    name: cfg.name,
    enabled: cfg.enabled,
    priority: cfg.priority,
    hasKeys: cfg.keys.length > 0,
    keyCount: cfg.keys.length,
    timeout: cfg.timeout,
    retryCount: cfg.retryCount,
    models: cfg.models,
  }));
  res.json({ providers });
});

// ─── POST /api/settings/test ──────────────────────────────────────────
router.post('/test', async (req, res) => {
  const { provider, apiKey } = req.body;
  if (!provider || !apiKey) {
    return res.status(400).json({ error: 'provider and apiKey required' });
  }

  try {
    const result = await testProvider(provider, apiKey);
    res.json(result);
  } catch (err) {
    res.json({ ok: false, error: err.message });
  }
});

// ─── GET /api/settings ────────────────────────────────────────────────
router.get('/', (req, res) => {
  const settings = getAiSetting('ui_settings') || {};
  res.json({ settings });
});

// ─── POST /api/settings ───────────────────────────────────────────────
router.post('/', (req, res) => {
  try {
    const { settings } = req.body;
    setAiSetting('ui_settings', settings);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
