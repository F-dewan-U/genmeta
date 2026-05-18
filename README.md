# GenMeta CSV Pro

**Premium AI Stock Metadata Generator & CSV Exporter**

Generate marketplace-ready metadata for Adobe Stock, Shutterstock, Dreamstime, 123RF, Vecteezy, and Pond5 using AI vision analysis + FFmpeg frame extraction.

---

## Features

- **AI Vision Analysis** — Analyze images and video frames with Gemini, Grok, Mistral, or OpenRouter
- **Gemini Multi-Key Fallback** — 3 API keys with automatic failover
- **FFmpeg Video Analysis** — Extract duration, resolution, FPS, codec, and representative frames
- **Platform-Specific CSV** — Exact headers for 8 stock platforms
- **Batch Processing** — Up to 50 files at once, up to 400MB per file
- **Editable Metadata Table** — Edit titles, descriptions, keywords inline
- **Validation Engine** — Red/yellow/green status per file per platform
- **ZIP Export** — Download all platform CSVs in one ZIP
- **Glassmorphism UI** — Dark/light mode, responsive, premium SaaS design

---

## Quick Start

### 1. Install Dependencies

```bash
# Root (backend)
npm install

# Frontend
cd client && npm install
```

### 2. Install FFmpeg

**Ubuntu/Debian:**
```bash
sudo apt update && sudo apt install ffmpeg -y
```

**macOS:**
```bash
brew install ffmpeg
```

**Windows:**
Download from https://ffmpeg.org/download.html and add to PATH.

**Verify:**
```bash
ffmpeg -version
```

### 3. Configure Environment

Copy `.env` and fill in your API keys:

```env
# Gemini — up to 3 keys with automatic failover
GEMINI_API_KEY_1=AIza...
GEMINI_API_KEY_2=AIza...   # optional
GEMINI_API_KEY_3=AIza...   # optional

# Other providers (optional — used as fallback)
GROK_API_KEY=xai-...
MISTRAL_API_KEY=...
OPENROUTER_API_KEY=sk-or-...

PORT=3001
CLIENT_URL=http://localhost:5173
```

**At minimum, add one Gemini API key.** Get one free at https://aistudio.google.com/app/apikey

### 4. Run Development

```bash
# From project root — runs both backend and frontend
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:3001

---

## Getting API Keys

| Provider | Get Key | Free Tier |
|----------|---------|-----------|
| **Gemini** | https://aistudio.google.com/app/apikey | ✅ Yes (generous) |
| **Grok** | https://console.x.ai | Limited |
| **Mistral** | https://console.mistral.ai | ✅ Yes |
| **OpenRouter** | https://openrouter.ai/keys | ✅ Yes (credits) |

---

## AI Fallback Chain

```
Gemini Key 1 → Gemini Key 2 → Gemini Key 3 → Grok → Mistral → OpenRouter
```

Each provider is tried in order. If a key fails (quota, timeout, error), the system automatically moves to the next.

---

## Platform CSV Headers

| Platform | Headers |
|----------|---------|
| Adobe Stock | Filename, Title, Keywords, Category, Releases |
| Shutterstock Photo | Filename, Description, Keywords, Categories, Editorial |
| Shutterstock Video | Filename, Description, Keywords, Categories, Editorial |
| Dreamstime Photo | Filename, Title, Description, Keywords, Category, Editorial |
| Dreamstime Video | Video Name, Description, Category 1-3, keywords, W-EL, SR-EL, SR-Price, Editorial, MR doc Ids, Pr Docs |
| 123RF | oldfilename, 123rf_filename, description, keywords, country |
| Vecteezy | Filename, Title, Description, Keywords |
| Pond5 / General | Filename, Title, Description, Keywords, Category, Editorial |

---

## Workflow

```
Upload files (image/video/vector)
  ↓
AI Analysis:
  Images → Direct vision analysis
  Videos → FFmpeg frame extraction → AI vision
  ↓
Fallback AI: Gemini K1 → K2 → K3 → Grok → Mistral → OpenRouter
  ↓
JSON Metadata: title, description, keywords, category, editorial
  ↓
Validation: check completeness, duplicates, trademarks, CSV safety
  ↓
Edit in Metadata Table (optional)
  ↓
Export CSV for chosen platform(s) or ZIP with all platforms
```

---

## Project Structure

```
genmeta-csv-pro/
├── server/
│   ├── index.js                # Express server
│   ├── config/
│   │   ├── aiProviders.js      # Gemini/Grok/Mistral/OpenRouter config
│   │   └── csvTemplates.js     # Platform CSV headers & field mapping
│   ├── routes/
│   │   ├── upload.routes.js
│   │   ├── metadata.routes.js
│   │   ├── csv.routes.js
│   │   └── settings.routes.js
│   ├── services/
│   │   ├── ai/
│   │   │   ├── gemini.service.js
│   │   │   ├── grok.service.js
│   │   │   ├── mistral.service.js
│   │   │   ├── openrouter.service.js
│   │   │   └── fallbackManager.js
│   │   ├── ffmpeg.service.js
│   │   ├── vision.service.js
│   │   ├── metadata.service.js
│   │   ├── validator.service.js
│   │   ├── csv.service.js
│   │   └── zip.service.js
│   ├── utils/
│   │   ├── filename.js
│   │   ├── csvEscape.js
│   │   ├── keyword.js
│   │   └── fileType.js
│   └── db/
│       └── database.js         # SQLite with better-sqlite3
└── client/
    └── src/
        ├── pages/              # Dashboard, Upload, Generator, Table, Export, Settings, Validation, History
        └── components/         # Sidebar, Topbar, Dropzone, FileQueue, MetadataEditor, KeywordManager, CsvPreview
```

---

## Security Notes

- API keys are stored in `.env` (server-side only, never sent to browser)
- File uploads are validated by extension and MIME type
- Filenames are sanitized before saving
- CSV output is escaped to prevent injection
- Rate limiting on all API routes (200/15min general, 30/min for AI)
- Max 400MB per file, max 50 files per batch

---

## Deployment (Production)

```bash
npm run build          # builds React frontend
npm start              # runs Express serving both API + static files
```

For Replit: set environment variables in the Secrets panel, not in `.env`.

---

## License

MIT — use freely for personal and commercial projects.
