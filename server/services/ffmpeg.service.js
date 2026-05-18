const ffmpeg = require('fluent-ffmpeg');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

const FRAMES_DIR = path.join(__dirname, '../../uploads/frames');

// ─── Extract Video Metadata ────────────────────────────────────────────
function getVideoInfo(filePath) {
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(filePath, (err, metadata) => {
      if (err) return reject(err);

      const videoStream = metadata.streams.find(s => s.codec_type === 'video');
      const audioStream = metadata.streams.find(s => s.codec_type === 'audio');
      const format = metadata.format;

      const fpsRaw = videoStream?.r_frame_rate || '0/1';
      const [fpsNum, fpsDen] = fpsRaw.split('/').map(Number);
      const fps = fpsDen > 0 ? Math.round((fpsNum / fpsDen) * 100) / 100 : 0;

      const duration = parseFloat(format.duration || 0);
      const frameCount = Math.round(duration * fps);

      resolve({
        duration: Math.round(duration * 100) / 100,
        durationFormatted: formatDuration(duration),
        width: videoStream?.width || 0,
        height: videoStream?.height || 0,
        resolution: videoStream ? `${videoStream.width}x${videoStream.height}` : 'Unknown',
        fps,
        codec: videoStream?.codec_name || 'unknown',
        bitrate: Math.round((format.bit_rate || 0) / 1000),
        bitrateFormatted: `${Math.round((format.bit_rate || 0) / 1000)} kbps`,
        aspectRatio: computeAspectRatio(videoStream?.width, videoStream?.height),
        frameCount,
        hasAudio: !!audioStream,
        audioCodec: audioStream?.codec_name || null,
        colorSpace: videoStream?.color_space || null,
        pixelFormat: videoStream?.pix_fmt || null,
        fileSize: format.size,
        format: format.format_name,
      });
    });
  });
}

// ─── Extract Representative Frames ────────────────────────────────────
async function extractFrames(filePath, options = {}) {
  const { frameCount = 8, outputDir = FRAMES_DIR } = options;

  const sessionId = uuidv4();
  const sessionDir = path.join(outputDir, sessionId);
  fs.mkdirSync(sessionDir, { recursive: true });

  // Get video duration first
  const info = await getVideoInfo(filePath);
  const duration = info.duration;

  // Calculate frame timestamps (spread across video, skip first/last 5%)
  const start = duration * 0.05;
  const end = duration * 0.95;
  const range = end - start;
  const interval = range / (frameCount - 1);

  const timestamps = Array.from({ length: frameCount }, (_, i) =>
    Math.round((start + i * interval) * 100) / 100
  );

  const framePaths = [];

  for (let i = 0; i < timestamps.length; i++) {
    const ts = timestamps[i];
    const outputPath = path.join(sessionDir, `frame_${String(i + 1).padStart(3, '0')}.jpg`);

    await extractSingleFrame(filePath, ts, outputPath);
    if (fs.existsSync(outputPath)) {
      framePaths.push({ path: outputPath, timestamp: ts, index: i + 1 });
    }
  }

  return { framePaths, sessionDir, videoInfo: info };
}

function extractSingleFrame(filePath, timestamp, outputPath) {
  return new Promise((resolve, reject) => {
    ffmpeg(filePath)
      .seekInput(timestamp)
      .frames(1)
      .output(outputPath)
      .outputOptions(['-vf', 'scale=768:432:force_original_aspect_ratio=decrease'])
      .on('end', resolve)
      .on('error', reject)
      .run();
  });
}

// ─── Cleanup Session Frames ───────────────────────────────────────────
function cleanupFrames(sessionDir) {
  try {
    if (fs.existsSync(sessionDir)) {
      fs.rmSync(sessionDir, { recursive: true });
    }
  } catch (err) {
    console.warn('[FFmpeg] Cleanup error:', err.message);
  }
}

// ─── Helpers ──────────────────────────────────────────────────────────
function formatDuration(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function computeAspectRatio(w, h) {
  if (!w || !h) return 'Unknown';
  const gcd = (a, b) => b === 0 ? a : gcd(b, a % b);
  const d = gcd(w, h);
  return `${w / d}:${h / d}`;
}

module.exports = { getVideoInfo, extractFrames, cleanupFrames };
