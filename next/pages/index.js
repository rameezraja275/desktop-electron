import { useState } from 'react';
import CameraList from '../components/CameraList';
import StreamPane from '../components/StreamPane';

export default function Home(){
  const [cameras, setCameras] = useState([]);
  const [streams, setStreams] = useState([]);
  const [cameraIp, setCameraIp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [hasFetchedCameras, setHasFetchedCameras] = useState(false);

  const load = async()=>{
    // try { const cams = await window.electronAPI.getCameras(); setCameras(cams || []); } catch(e){}
    try { const s = await window.electronAPI.listStreams(); setStreams(s || []); } catch(e){}
  };

  const normalizeResponse = (data) => {
    if (Array.isArray(data)) {
      return data.filter(Boolean);
    }
    return data ? [data] : [];
  };

  const getCameras = async (ip) => {
    setIsLoading(true);
    setStatus('Fetching camera by IP...');
    try { 
      const cams = await window.electronAPI.getCameraByIP(ip);
      const normalized = normalizeResponse(cams);
      setCameras(normalized); 
      setStatus(normalized.length ? 'Camera added.' : 'No camera found.');
      return normalized;
    } catch(e){
      console.error(e);
      setStatus('Failed to fetch camera.');
      return [];
    } finally {
      setIsLoading(false);
      setHasFetchedCameras(true);
    }
  }

  const discoverCamera = async () => {
    setIsLoading(true);
    setStatus('Discovering cameras...');
    try { 
      const cams = await window.electronAPI.startDiscovery();
      const normalized = normalizeResponse(cams);
      setCameras(normalized); 
      setStatus(normalized.length ? 'Camera discovered.' : 'No camera found.');
    } catch(e){
      console.error(e);
      setStatus('Failed to discover cameras.');
    } finally {
      setIsLoading(false);
      setHasFetchedCameras(true);
    }
  }

  const isValidIp = (value) => {
    const trimmed = value.trim();
    const ipv4Pattern = /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/;
    return ipv4Pattern.test(trimmed);
  };

  const handleAddCamera = async () => {
    const trimmedIp = cameraIp.trim();
    if (!isValidIp(trimmedIp)) {
      alert('Please enter a valid IPv4 address.');
      return;
    }
    const result = await getCameras(trimmedIp);
    if (result.length) {
      setCameraIp('');
    }
  };

  // useEffect(()=>{ load(); const t=setInterval(load, 3000); return ()=>clearInterval(t); }, []);

  return (
    <div style={{display:'flex', gap:16, padding:16, minHeight:'100vh', background:'#f7f7fb', color:'#111827'}}>
      <div style={{display:'flex', flexDirection:'column', gap:16, width:360}}>
        <div style={{display:'flex', gap:8}}>
          <button
            onClick={discoverCamera}
            disabled={isLoading}
            style={{
              padding:'10px 14px',
              background: isLoading ? '#9ca3af' : '#2563eb',
              color:'#fff',
              border:'none',
              borderRadius:8,
              cursor: isLoading ? 'not-allowed' : 'pointer',
              boxShadow:'0 1px 2px rgba(0,0,0,0.04)'
            }}
          >
            {isLoading ? 'Discovering…' : 'Start Discovery'}
          </button>
        </div>
        <div style={{display:'flex', gap:8, alignItems:'center', background:'#fff', padding:10, borderRadius:10, boxShadow:'0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)'}}>
          <input
            type="text"
            value={cameraIp}
            placeholder="Enter camera IP"
            onChange={(event) => setCameraIp(event.target.value)}
            style={{
              flex:1,
              padding:'10px 12px',
              border:'1px solid #e5e7eb',
              borderRadius:8,
              outline:'none'
            }}
          />
          <button
            onClick={handleAddCamera}
            disabled={isLoading || !cameraIp}
            style={{
              padding:'10px 14px',
              background: isLoading || !cameraIp ? '#9ca3af' : '#10b981',
              color:'#fff',
              border:'none',
              borderRadius:8,
              cursor: isLoading || !cameraIp ? 'not-allowed' : 'pointer',
              boxShadow:'0 1px 2px rgba(0,0,0,0.04)'
            }}
          >
            {isLoading ? 'Adding…' : 'Add Camera by IP'}
          </button>
        </div>
        <div style={{background:'#fff', borderRadius:10, padding:12, boxShadow:'0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)'}}>
          <h2 style={{marginTop:0, marginBottom:8}}>Cameras</h2>
          {hasFetchedCameras && cameras.length === 0 ? (
            <div style={{padding:'8px 0', color:'#6b7280'}}>No camera found.</div>
          ) : (
            <CameraList cameras={cameras} onStreamStart={() => load()} />
          )}
        </div>
        {status && (
          <div style={{background:'#fff', borderRadius:10, padding:10, boxShadow:'0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)', color:isLoading ? '#111827' : '#374151'}}>
            {isLoading ? `Loading: ${status}` : status}
          </div>
        )}
      </div>
      <div style={{flex:1, display:'flex', flexDirection:'column', gap:16}}>
        <div style={{background:'#fff', borderRadius:10, padding:12, boxShadow:'0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)'}}>
          <h2 style={{marginTop:0, marginBottom:8}}>Streams</h2>
          <StreamPane streams={streams} refresh={load} />
        </div>
      </div>
    </div>
  );
}
