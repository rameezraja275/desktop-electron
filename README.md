CameraMux - Electron + Next.js (ZIP)
This archive contains a converted Electron + Next.js project implementing the split UI layout and FFmpeg bundling support.

Folders:
- electron/ : Electron main, streamer, onvif discovery
- next/ : Next.js renderer app (pages/components)

Quick dev run (two terminals):
1) Run Next dev:
   cd next
   npm install
   npm run dev

2) Run Electron:
   cd electron
   npm install
   npx electron .

Build production:
1) cd next && npm install && npm run build && npm run export
2) Place FFmpeg binaries at electron/resources/ffmpeg/mac-x64/ffmpeg and mac-arm64/ffmpeg
3) cd electron && npm install && npx electron-builder --mac --x64 --arm64

Notes:
- Packaging must be run on macOS to create DMG/.app.
- You must add FFmpeg binaries into the resources path before packaging to avoid requiring Homebrew on the target machine.
