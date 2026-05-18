const { analyzeWithFallback } = require('./ai/fallbackManager');

// ─── Build Metadata Generation Prompt ─────────────────────────────────
function buildMetadataPrompt(fileInfo = {}) {
  return `You are a professional stock media metadata specialist.

Analyze the provided image(s) carefully and generate high-quality, marketplace-ready metadata.

STRICT RULES:
- Only describe what is ACTUALLY VISIBLE in the image(s)
- Never hallucinate or add objects/people/scenes not present
- No trademark or brand names (unless clearly editorial)
- No celebrity names (unless clearly editorial)
- No keyword stuffing
- No repeated keywords
- Natural English title (not a keyword list)
- Natural paragraph description
- First 5-10 keywords = most important, buyer-focused
- All keywords lowercase
- Remove any duplicate keywords

${fileInfo.isVideo ? `VIDEO CONTEXT:
Duration: ${fileInfo.duration || 'unknown'}
Resolution: ${fileInfo.resolution || 'unknown'}
FPS: ${fileInfo.fps || 'unknown'}
Codec: ${fileInfo.codec || 'unknown'}
Audio: ${fileInfo.hasAudio ? 'Yes' : 'No'}
` : ''}

Return ONLY a valid JSON object with this exact structure:
{
  "title": "Natural descriptive title under 200 characters",
  "description": "Natural paragraph description 1-3 sentences. Describe subject, action, environment, mood. Grammar must be perfect.",
  "keywords": ["keyword1", "keyword2", "...up to 49 keywords"],
  "category": "Best matching category from: Animals, Architecture, Business, Nature, People, Technology, Travel, Food, Sports, Abstract, Fashion, Industry, Science, Transport, Lifestyle, Art, Education, Health, Environment, Objects",
  "editorial": false,
  "commercial": true,
  "editorialReason": null,
  "detectedElements": {
    "subject": "main subject",
    "action": "what is happening",
    "environment": "location/setting",
    "mood": "emotional tone",
    "colors": ["primary colors"],
    "style": "photographic style",
    "cameraAngle": "angle if relevant",
    "hasText": false,
    "hasPeople": false,
    "hasLogo": false,
    "hasBrand": false,
    "hasLicensePlate": false,
    "hasArtwork": false
  },
  "warnings": []
}

KEYWORD REQUIREMENTS:
- Include: main subject, actions, environment, mood, concept, colors, style, commercial use cases, visual details
- Avoid: brand names, celebrity names, spam words like "beautiful" or "amazing", irrelevant terms
- 20-49 keywords minimum for good coverage
- All lowercase, singular preferred unless plural makes more sense

EDITORIAL DETECTION: Set editorial=true if you detect any of:
- Visible brand logos or trademarks
- Copyrighted artwork or design
- Recognizable celebrity or public figure
- News or protest scene
- License plates
- Private documents
Set editorialReason to explain why.

WARNINGS array: Add strings for any issues like "People detected - model release may be needed", "Brand visible - consider editorial flag", etc.`;
}

// ─── Analyze Image File ────────────────────────────────────────────────
async function analyzeImage(filePath, fileInfo = {}) {
  const prompt = buildMetadataPrompt({ ...fileInfo, isVideo: false });

  try {
    const { result, provider } = await analyzeWithFallback(prompt, [filePath]);
    return { ...validateMetadataJson(result), _provider: provider };
  } catch (err) {
    throw new Error(`AI image analysis failed: ${err.message}`);
  }
}

// ─── Analyze Video Frames ─────────────────────────────────────────────
async function analyzeVideoFrames(framePaths, videoInfo = {}) {
  const prompt = buildMetadataPrompt({ ...videoInfo, isVideo: true });
  const imageFiles = framePaths.map(f => (typeof f === 'string' ? f : f.path));

  try {
    const { result, provider } = await analyzeWithFallback(prompt, imageFiles);
    return { ...validateMetadataJson(result), _provider: provider };
  } catch (err) {
    throw new Error(`AI video analysis failed: ${err.message}`);
  }
}

// ─── Validate and Sanitize AI JSON Output ─────────────────────────────
function validateMetadataJson(raw) {
  if (!raw || typeof raw !== 'object') {
    throw new Error('AI returned invalid JSON structure');
  }

  const title = String(raw.title || '').trim().substring(0, 200);
  const description = String(raw.description || '').trim();

  let keywords = raw.keywords || [];
  if (!Array.isArray(keywords)) {
    keywords = String(keywords).split(',').map(k => k.trim());
  }
  keywords = keywords
    .map(k => String(k).trim().toLowerCase())
    .filter(k => k.length >= 2 && k.length <= 60);

  // Remove duplicates
  keywords = [...new Set(keywords)].slice(0, 49);

  const category = String(raw.category || '').trim();
  const editorial = !!raw.editorial;
  const commercial = raw.commercial !== false;
  const warnings = Array.isArray(raw.warnings) ? raw.warnings : [];
  const detectedElements = raw.detectedElements || {};

  if (!title) throw new Error('AI returned empty title');
  if (!description) throw new Error('AI returned empty description');
  if (keywords.length < 3) throw new Error('AI returned too few keywords');

  // Auto-add warnings
  if (detectedElements.hasLogo || detectedElements.hasBrand) {
    if (!warnings.includes('Brand/logo detected — consider Editorial flag')) {
      warnings.push('Brand/logo detected — consider Editorial flag');
    }
  }
  if (detectedElements.hasPeople) {
    if (!warnings.some(w => w.includes('model release'))) {
      warnings.push('People detected — model release may be required for commercial use');
    }
  }

  return {
    title,
    description,
    keywords,
    category,
    editorial,
    commercial,
    editorialReason: raw.editorialReason || null,
    detectedElements,
    warnings,
  };
}

module.exports = { analyzeImage, analyzeVideoFrames, buildMetadataPrompt, validateMetadataJson };
