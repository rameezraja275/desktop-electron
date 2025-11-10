import React, { useEffect, useState } from 'react';

export default function ModalStream({ camera, onClose }){
  const [username,setUsername]=useState('admin');
  const [password,setPassword]=useState('Asdf2025.');
  const [muxUrl,setMuxUrl]=useState('rtmp://global-live.mux.com:5222/app');
  const [streamKey,setStreamKey]=useState('751a91bb-fffc-a85c-6059-44d0965c53d2');
  const [playbackId,setPlaybackId]=useState('');

  useEffect(()=>{ (async ()=>{
    const last = await window.electronAPI.getStore('lastCredentials') || {};
    if (last[camera.hostname]) { setUsername(last[camera.hostname].username||''); setPassword(last[camera.hostname].password||''); }
  })(); }, [camera]);

  const start = async ()=>{
    if (!streamKey) return alert('stream key required');
    const last = await window.electronAPI.getStore('lastCredentials') || {};
    last[camera.hostname] = { username, password, muxUrl, streamKey, playbackId };
    await window.electronAPI.setStore('lastCredentials', last);
    await window.electronAPI.startStream({
      id: `${camera.hostname}-${Date.now()}`,
      hostname: camera.hostname,
      username, password, muxUrl, streamKey, playbackId
    });
    onClose();
  };

  const cameraName = camera?.name || camera?.FriendlyName || camera?.Manufacturer || camera?.hostname || 'Selected camera';

  const fieldStyle = {
    width: '100%',
    padding: '10px 12px',
    borderRadius: 8,
    border: '1px solid #e5e7eb',
    background: '#f9fafb',
    fontSize: 14,
    outline: 'none'
  };

  const labelStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
    color: '#374151',
    fontSize: 13,
    fontWeight: 600
  };

  return (
    <div style={{position:'fixed', inset:0, zIndex:50, display:'flex', alignItems:'center', justifyContent:'center'}}>
      <div
        onClick={onClose}
        style={{position:'absolute', inset:0, background:'rgba(17,24,39,0.45)'}}
      />
      <div style={{position:'relative', zIndex:60, background:'#fff', padding:24, borderRadius:16, width:'min(560px, 90vw)', boxShadow:'0 10px 40px rgba(15,23,42,0.25)', display:'flex', flexDirection:'column', gap:16}}>
        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', borderBottom:'1px solid #e5e7eb', paddingBottom:12}}>
          <div>
            <h3 style={{margin:0, fontSize:20, color:'#111827'}}>Start stream</h3>
            <div style={{marginTop:4, color:'#6b7280', fontSize:14}}>{cameraName}</div>
          </div>
          <button
            onClick={onClose}
            style={{
              border:'none',
              background:'transparent',
              color:'#9ca3af',
              fontSize:14,
              cursor:'pointer',
              padding:4,
              fontWeight:600,
              letterSpacing:'0.05em'
            }}
            aria-label="Close"
          >
            CLOSE
          </button>
        </div>

        <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(180px, 1fr))', gap:12}}>
          <label style={labelStyle}>
            Username
            <input placeholder="username" value={username} onChange={e=>setUsername(e.target.value)} style={fieldStyle} />
          </label>
          <label style={labelStyle}>
            Password
            <input placeholder="password" type="password" value={password} onChange={e=>setPassword(e.target.value)} style={fieldStyle} />
          </label>
        </div>

        <label style={labelStyle}>
          Mux Ingest URL
          <input value={muxUrl} onChange={e=>setMuxUrl(e.target.value)} style={fieldStyle} />
        </label>

        <label style={labelStyle}>
          Stream Key
          <input placeholder="Stream Key" value={streamKey} onChange={e=>setStreamKey(e.target.value)} style={fieldStyle} />
        </label>

        <label style={labelStyle}>
          Playback ID (optional)
          <input placeholder="Playback ID (optional)" value={playbackId} onChange={e=>setPlaybackId(e.target.value)} style={fieldStyle} />
        </label>

        <div style={{display:'flex', justifyContent:'flex-end', gap:8, paddingTop:8}}>
          <button
            onClick={onClose}
            style={{
              padding:'10px 16px',
              borderRadius:8,
              border:'1px solid #e5e7eb',
              background:'#fff',
              color:'#374151',
              cursor:'pointer',
              fontWeight:600
            }}
          >
            Cancel
          </button>
          <button
            onClick={start}
            style={{
              padding:'10px 18px',
              borderRadius:8,
              border:'none',
              background:'#2563eb',
              color:'#fff',
              cursor:'pointer',
              fontWeight:600,
              boxShadow:'0 1px 2px rgba(0,0,0,0.04)'
            }}
          >
            Start Stream
          </button>
        </div>
      </div>
    </div>
  );
}
