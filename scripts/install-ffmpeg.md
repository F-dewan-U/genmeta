# FFmpeg Installation Guide

GenMeta CSV Pro requires FFmpeg for video analysis and frame extraction.

## Ubuntu / Debian / Replit

```bash
sudo apt update
sudo apt install ffmpeg -y
ffmpeg -version
```

## macOS

```bash
brew install ffmpeg
ffmpeg -version
```

## Windows

1. Download from https://ffmpeg.org/download.html
2. Extract to `C:\ffmpeg`
3. Add `C:\ffmpeg\bin` to your PATH environment variable
4. Open new terminal and run: `ffmpeg -version`

## Replit Specific

In your Replit shell:
```bash
sudo apt-get install -y ffmpeg
```

Or add to your `.replit` file:
```toml
[nix]
channel = "stable-22_11"

[nix.pkgs]
pkgs = ["ffmpeg"]
```

## Verify Installation

```bash
ffmpeg -version
ffprobe -version
```

Both commands should return version information.

## Troubleshooting

If FFmpeg is not found, the server will log errors when processing videos.
Images and vectors will still work without FFmpeg.

For video processing without FFmpeg:
- Videos will show an error in the file queue
- You can still manually enter metadata for video files
- Images and vectors work fully without FFmpeg
