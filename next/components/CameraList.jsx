import React, { useState } from 'react';
import ModalStream from './ModalStream';

export default function CameraList({ cameras, onStreamStart }){
  const [sel, setSel] = useState(null);
  if (!cameras || cameras.length === 0) return <div style={{padding:'8px 0', color:'#6b7280'}}>No cameras discovered</div>;
  return (<>
    <div style={{display:'flex', flexDirection:'column', gap:10, maxHeight:420, overflowY:'auto', paddingRight:4}}>
      {cameras.map(c => {
        const cameraName = c.name || c.FriendlyName || c.Manufacturer || c.model || c.hostname || 'Unknown camera';
        const cameraIp = c.ip || c.IP || c.address || c.rtspURL || c.hostname || '';
        return (
          <div
            key={c.id || `${cameraName}-${cameraIp}`}
            style={{
              display:'flex',
              alignItems:'center',
              gap:12,
              padding:12,
              borderRadius:10,
              background:'#f9fafb',
              border:'1px solid #e5e7eb',
              boxShadow:'0 1px 2px rgba(0,0,0,0.04)'
            }}
          >
            <div style={{flex:1}}>
              <div style={{fontWeight:600, color:'#111827'}}>{cameraName}</div>
              {cameraIp && (
                <div style={{fontSize:12, color:'#6b7280', marginTop:4}}>
                  {cameraIp}
                </div>
              )}
              {c.Manufacturer && (
                <div style={{fontSize:12, color:'#9ca3af', marginTop:2}}>
                  {c.Manufacturer}
                </div>
              )}
            </div>
            <button
              onClick={()=>setSel(c)}
              style={{
                padding:'8px 14px',
                background:'#2563eb',
                color:'#fff',
                border:'none',
                borderRadius:8,
                cursor:'pointer',
                fontWeight:600,
                boxShadow:'0 1px 2px rgba(0,0,0,0.04)'
              }}
            >
              Stream
            </button>
          </div>
        );
      })}
    </div>
    {sel && <ModalStream camera={sel} onClose={()=>{ setSel(null); onStreamStart(); }} />}
  </>);
}
