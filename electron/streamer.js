const { Cam } = require('onvif');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const streams = new Map();

function init(){ console.log('Streamer ready'); }

function ffmpegBinaryPath(){
  const base = path.join(__dirname, 'resources', 'ffmpeg');
  const arch = process.arch === 'arm64' ? 'mac-arm64' : 'mac-x64';
  const candidate = path.join(base, arch, 'ffmpeg');
  if (fs.existsSync(candidate)) return candidate;
  try { const ff = require('ffmpeg-static'); if (ff) return ff; } catch(e){}
  return 'ffmpeg';
}

function listStreams(){
  return Array.from(streams.entries()).map(([id, s]) => ({ id, status: s.status, info: s.info, stats: s.stats }));
}

function stopAll(){ for(const [id] of streams) stopStreaming(id); }

function stopStreaming(id){
  if (!streams.has(id)) return { ok: false };
  const s = streams.get(id);
  try { s.proc.kill('SIGINT'); s.status = 'stopped'; streams.delete(id); return { ok: true }; } catch(e){ return { ok: false, err: String(e) }; }
}

function startStreaming({ id, hostname, username, password, muxUrl, streamKey, playbackId }) {
  if (!hostname) throw new Error('hostname required');
  const streamId = id || `${hostname}-${Date.now()}`;
  if (streams.has(streamId)) throw new Error('already streaming');

  return new Promise((resolve, reject) => {
    // ✅ Build RTSP URL manually for Hikvision
    const rtspUrl = `rtsp://${encodeURIComponent(username)}:${encodeURIComponent(password)}@${hostname}:554/Streaming/Channels/102?transportmode=unicast&profile=Profile_1`;
    const rtmpUrl = `${muxUrl.replace(/\/$/, '')}/${streamKey}`;
    const ffpath = ffmpegBinaryPath();

    console.log("RTSP → Mux:", { rtspUrl, rtmpUrl });

    // ✅ Try copying H.264 first (lowest CPU)
    const args = [
      "-rtsp_transport", "tcp",
      "-i", rtspUrl,
    
      // 🔊 Enable audio if available
      "-c:a", "aac", "-ar", "48000", "-b:a", "128k",
    
      // 🎥 Enforce 9:16 portrait (rotate & scale)
      "-vf", "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920",
    
      // ⚡ Low latency flags
      "-tune", "zerolatency",
      "-preset", "veryfast",
      "-fflags", "nobuffer",
      "-rtsp_transport", "tcp",
      "-max_delay", "0",
      "-bufsize", "500k",
    
      // 🔥 Force CBR near ~4 Mbps for Mux
      "-b:v", "4M",
      "-maxrate", "4M",
      "-g", "40",  // 2s GOP @20fps
    
      "-f", "flv",
      rtmpUrl,
    ];
    

    const proc = spawn(ffpath, args);

    const info = { hostname, rtspUrl, rtmpUrl, playbackId, startedAt: Date.now() };
    const stats = { fps: 0, bitrate: 0, uptimeSec: 0, lastLine: '' };
    streams.set(streamId, { proc, status: "starting", info, stats });

    proc.stderr.on("data", (d) => {
      const txt = String(d);
      console.log("FFmpeg:", txt);
      stats.lastLine = txt;

      const s = streams.get(streamId);
      if (s && txt.includes("frame=")) s.status = "streaming";

      // ✅ Detect H.265 and restart with transcoding
      if (txt.includes("hevc") || txt.includes("H.265") || txt.includes("hevc_cuvid")) {
        console.log("⚠️ Camera uses H.265 → switching to transcoding...");
        try { proc.kill('SIGKILL'); } catch(e) {}
        return restartAsTranscode(streamId, rtspUrl, rtmpUrl, playbackId);
      }

      // ✅ Detect auth error
      if (txt.includes("401 Unauthorized")) {
        console.log("❌ Wrong camera credentials!");
        try { proc.kill('SIGKILL'); } catch(e) {}
        streams.delete(streamId);
        return reject("Camera authentication failed (401)");
      }
    });

    proc.on("exit", (code) => {
      const s = streams.get(streamId);
      if (!s) return;
    
      if (code !== 0) {
        // console.warn("⚠️ Reconnecting stream...");
        // setTimeout(() => {
        //   startStreaming({ id: streamId, hostname, username, password, muxUrl, streamKey, playbackId });
        // }, 2000);
      } else {
        console.log("🔴 Stream stopped normally");
      }
    
      s.status = "stopped";
    });

    proc.on("error", (err) => {
      console.log("FFmpeg error:", err);
      const s = streams.get(streamId);
      if (s) s.status = "error";
    });

    // ✅ Update stats
    const interval = setInterval(() => {
      const s = streams.get(streamId);
      if (!s) return clearInterval(interval);
      s.stats.uptimeSec = Math.floor((Date.now() - s.info.startedAt) / 1000);
    }, 1000);

    resolve({ id: streamId, info });
  });
}


/***************
 ✅ Restart with transcoding when H.265 detected
****************/
function restartAsTranscode(streamId, rtspUrl, rtmpUrl, playbackId) {
  const ffpath = ffmpegBinaryPath();
  const args = [
    // --- RTSP Source Settings ---
    "-rtsp_transport", "tcp", // Force RTSP over TCP (more stable than UDP)
    "-i", rtspUrl,            // Input RTSP stream URL (from camera)
  
    // --- Video Processing ---
    // "-vf", "scale=1080:1920", // Force 9:16 vertical resolution (can adjust)
    "-c:v", "libx264",        // Encode video using H.264 (standard for streaming)
    "-preset", "veryfast",    // Encoding speed vs quality trade-off (veryfast = low latency)
    "-b:v", "3500k",          // Video bitrate (higher = better quality, more bandwidth)
    
    // --- Audio Processing ---
    "-c:a", "aac",            // Encode audio to AAC (Mux requires AAC for audio playback)
    "-ar", "44100",           // Audio sample rate (standard for streaming)
    "-b:a", "128k",           // Audio bitrate (128 kbps = good quality speech)
    "-ac", "1",               // Convert to mono (optional: lower bandwidth)
  
    // --- Output Format ---
    "-f", "flv",              // Output format must be FLV for RTMP
  
    // --- Destination ---
    rtmpUrl                   // RTMP ingest URL from Mux
  ];

  const proc = spawn(ffpath, args);
  streams.set(streamId, {
    proc,
    status: "starting",
    info: { rtspUrl, rtmpUrl, playbackId, startedAt: Date.now() },
    stats: {}
  });

  proc.stderr.on("data", d => console.log("[H.265 → H.264]", String(d)));
}



// ✅ If camera uses H.265 → fallback to H.264 encode
function startTranscoding(streamId, rtspUrl, rtmpUrl, playbackId) {
  const ffpath = ffmpegBinaryPath();
  const args = [
    "-rtsp_transport", "tcp",
    "-i", rtspUrl,
    "-c:v", "libx264", "-preset", "veryfast", "-b:v", "2500k",
    "-c:a", "aac", "-ar", "44100", "-b:a", "128k",
    "-f", "flv",
    rtmpUrl
  ];

  const proc = spawn(ffpath, args);

  streams.set(streamId, {
    proc,
    status: "transcoding",
    info: { rtspUrl, rtmpUrl, playbackId, startedAt: Date.now() },
    stats: {}
  });

  proc.stderr.on("data", d => console.log("H265→H264:", d.toString()));
  proc.on("exit", () => console.log("🔴 Transcode exited"));
}


module.exports = { init, startStreaming, stopStreaming, listStreams, stopAll };
