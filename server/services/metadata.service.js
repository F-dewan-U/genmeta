const path = require('path');
const { getVideoInfo, extractFrames, cleanupFrames } = require('./ffmpeg.service');
const { analyzeImage, analyzeVideoFrames } = require('./vision.service');
const { isVideo, isImage } = require('../utils/fileType');
const { prioritizeKeywords, removeDuplicateKeywords } = require('../utils/keyword');
const { suggestSeoFilename } = require('../utils/filename');
const { upsertMetadata, updateFileStatus } = require('../db/database');
const { v4: uuidv4 } = require('uuid');

// ─── Main Metadata Generation ─────────────────────────────────────────
async function generateMetadata(file) {
  const { id: fileId, filePath, mimeType, originalName, cleanFilename } = file;
  const ext = path.extname(originalName).toLowerCase();

  try {
    await updateFileStatus(fileId, 'processing');
    let metadata;

    if (isVideo(mimeType, originalName)) {
      metadata = await processVideo(filePath, originalName);
    } else {
      metadata = await processImage(filePath, originalName);
    }

    // Finalize keywords
    metadata.keywords = prioritizeKeywords(metadata.keywords, 49);

    // Suggest SEO filename
    metadata.seoFilename = suggestSeoFilename(metadata.title, ext);

    // Save to DB
    const metaId = uuidv4();
    await upsertMetadata({
      id: metaId,
      fileId,
      title: metadata.title,
      description: metadata.description,
      keywords: metadata.keywords,
      category: metadata.category,
      editorial: metadata.editorial,
      commercial: metadata.commercial,
      warnings: metadata.warnings,
      platformNotes: metadata.platformNotes || {},
      aiProvider: metadata._provider,
    });

    await updateFileStatus(fileId, 'done');
    return { fileId, metadata };

  } catch (err) {
    await updateFileStatus(fileId, 'error', err.message);
    throw err;
  }
}

// ─── Process Image ─────────────────────────────────────────────────────
async function processImage(filePath, originalName) {
  return await analyzeImage(filePath, { filename: originalName });
}

// ─── Process Video ─────────────────────────────────────────────────────
async function processVideo(filePath, originalName) {
  let sessionDir = null;

  try {
    const videoInfo = await getVideoInfo(filePath);
    const { framePaths, sessionDir: sd } = await extractFrames(filePath, { frameCount: 8 });
    sessionDir = sd;

    if (framePaths.length === 0) {
      throw new Error('Could not extract frames from video');
    }

    const metadata = await analyzeVideoFrames(framePaths, videoInfo);

    // Add video technical data
    metadata.platformNotes = {
      video: {
        duration: videoInfo.duration,
        durationFormatted: videoInfo.durationFormatted,
        resolution: videoInfo.resolution,
        fps: videoInfo.fps,
        codec: videoInfo.codec,
        bitrate: videoInfo.bitrateFormatted,
        aspectRatio: videoInfo.aspectRatio,
        hasAudio: videoInfo.hasAudio,
        frameCount: videoInfo.frameCount,
      },
    };

    return metadata;
  } finally {
    if (sessionDir) cleanupFrames(sessionDir);
  }
}

// ─── Batch Process ─────────────────────────────────────────────────────
async function processBatch(files, onProgress) {
  const results = [];
  let completed = 0;

  for (const file of files) {
    try {
      const result = await generateMetadata(file);
      results.push({ success: true, fileId: file.id, ...result });
    } catch (err) {
      results.push({ success: false, fileId: file.id, error: err.message });
    }
    completed++;
    if (onProgress) onProgress(completed, files.length);
  }

  return results;
}

module.exports = { generateMetadata, processBatch };
