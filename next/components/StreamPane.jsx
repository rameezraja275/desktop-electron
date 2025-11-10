import React from 'react';

export default function StreamPane({ streams, refresh }){
  if (!streams || streams.length === 0) return <div>No active streams</div>;
  return <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(320px, 1fr))', gap:12}}>
    {streams.map(s => (
      <div key={s.id} style={{background:'#fff', padding:10, borderRadius:8}}>
        <div style={{display:'flex', justifyContent:'space-between'}}>
          <div><strong>{s.info.hostname}</strong><div style={{fontSize:12, color:'#666'}}>{s.info.rtspUrl}</div></div>
          <div><button onClick={()=>{ window.electronAPI.stopStream(s.id); setTimeout(refresh, 800); }}>Stop</button></div>
        </div>
        <div style={{marginTop:8}}>
          <video style={{width:'100%', objectFit: "cover", background: "black" }} controls src={`https://stream.mux.com/fVDCqXfRzlIhMZc00RGEkaAIGjpUNxUXgHQN2I3IBCQ00.m3u8`} /> :
          {/* <iframe
  src="https://player.mux.com/fVDCqXfRzlIhMZc00RGEkaAIGjpUNxUXgHQN2I3IBCQ00"
  style="width: 100%; height: 100px; border: none;"
  allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;"
  allowfullscreen
></iframe> */}
        
        </div>
        <div style={{marginTop:8, display:'flex', gap:12}}>
          <div style={{fontSize:12}}>Status: {s.status}</div>
          <div style={{fontSize:12}}>FPS: {s.stats?.fps||0}</div>
          <div style={{fontSize:12}}>Bitrate: {s.stats?.bitrate||0}</div>
          <div style={{fontSize:12}}>Uptime: {s.stats?.uptimeSec||0}s</div>
        </div>
      </div>
    ))}
  </div>;
}
