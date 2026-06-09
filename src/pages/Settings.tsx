import { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Save, Check, Eye, EyeOff, XCircle, Loader2 } from 'lucide-react';

type ConnectionStatus = 'idle' | 'testing' | 'success' | 'error';

export default function Settings() {
  const [openDtuUrl, setOpenDtuUrl] = useState('');
  const [openDtuUsername, setOpenDtuUsername] = useState('');
  const [openDtuPassword, setOpenDtuPassword] = useState('');
  const [espHomeUrl, setEspHomeUrl] = useState('');
  const [refreshInterval, setRefreshInterval] = useState(5);
  const [saved, setSaved] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [dtuStatus, setDtuStatus] = useState<ConnectionStatus>('idle');
  const [espStatus, setEspStatus] = useState<ConnectionStatus>('idle');

  useEffect(() => {
    // Load saved settings
    const savedOpenDtu = localStorage.getItem('openDtuUrl');
    const savedOpenDtuUser = localStorage.getItem('openDtuUsername');
    const savedOpenDtuPass = localStorage.getItem('openDtuPassword');
    const savedEspHome = localStorage.getItem('espHomeUrl');
    const savedInterval = localStorage.getItem('refreshInterval');
    
    if (savedInterval) setRefreshInterval(parseInt(savedInterval));

    if (savedOpenDtu) {
      setOpenDtuUrl(savedOpenDtu);
      testConnection(savedOpenDtu, 'dtu');
    }
    if (savedOpenDtuUser) setOpenDtuUsername(savedOpenDtuUser);
    if (savedOpenDtuPass) setOpenDtuPassword(savedOpenDtuPass);
    
    if (savedEspHome) {
      setEspHomeUrl(savedEspHome);
      testConnection(savedEspHome, 'esp');
    }
  }, []);

  const testConnection = async (url: string, type: 'dtu' | 'esp') => {
    if (!url) return;
    
    const setStatus = type === 'dtu' ? setDtuStatus : setEspStatus;
    setStatus('testing');
    
    try {
      // Basic fetch test - depending on CORS and API this might need adjustment later
      // Using no-cors mode just to see if the server responds at all, though it restricts reading the response
      await fetch(url, { mode: 'no-cors' });
      // If we get here without throwing, the network request succeeded
      setStatus('success');
    } catch (error) {
      console.error(`Connection to ${type} failed:`, error);
      setStatus('error');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('openDtuUrl', openDtuUrl);
    localStorage.setItem('openDtuUsername', openDtuUsername);
    localStorage.setItem('openDtuPassword', openDtuPassword);
    localStorage.setItem('espHomeUrl', espHomeUrl);
    localStorage.setItem('refreshInterval', refreshInterval.toString());
    
    setSaved(true);
    
    // Sync to backend
    try {
      await fetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          openDtuUrl, openDtuUsername, openDtuPassword, espHomeUrl, refreshInterval 
        })
      });
    } catch(err) {
      console.warn('Failed to save to backend', err);
    }
    
    setTimeout(() => setSaved(false), 2000);

    testConnection(openDtuUrl, 'dtu');
    testConnection(espHomeUrl, 'esp');
  };

  const StatusBadge = ({ status }: { status: ConnectionStatus }) => {
    if (status === 'idle') return null;
    if (status === 'testing') return <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', color: 'var(--text-secondary)' }}><Loader2 size={14} className="animate-spin" /> Prüfe...</span>;
    if (status === 'success') return <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', color: 'var(--success-color)' }}><Check size={14} /> Verbunden</span>;
    return <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', color: '#ef4444' }}><XCircle size={14} /> Fehler</span>;
  };

  return (
    <div className="page-container">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
        <SettingsIcon size={28} style={{ color: 'var(--accent-color)' }} />
        <h1 style={{ margin: 0 }}>Einstellungen</h1>
      </div>
      <p className="subtitle">Konfiguriere die Verbindungen zu deinen Geräten.</p>
      
      <div className="card" style={{ maxWidth: '600px' }}>
        <form onSubmit={handleSave}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
            <h3 style={{ margin: 0 }}>OpenDTU on Battery</h3>
            <StatusBadge status={dtuStatus} />
          </div>
          
          <div className="form-group">
            <label className="form-label" htmlFor="openDtuUrl">URL / IP</label>
            <input 
              type="text" 
              id="openDtuUrl"
              className="form-input" 
              placeholder="z.B. http://192.168.178.50"
              value={openDtuUrl}
              onChange={(e) => setOpenDtuUrl(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="openDtuUsername">Benutzername</label>
            <input 
              type="text" 
              id="openDtuUsername"
              className="form-input" 
              placeholder="z.B. admin"
              value={openDtuUsername}
              onChange={(e) => setOpenDtuUsername(e.target.value)}
            />
          </div>

          <div className="form-group" style={{ position: 'relative' }}>
            <label className="form-label" htmlFor="openDtuPassword">Passwort</label>
            <div style={{ position: 'relative' }}>
              <input 
                type={showPassword ? "text" : "password"}
                id="openDtuPassword"
                className="form-input" 
                placeholder="Passwort"
                value={openDtuPassword}
                onChange={(e) => setOpenDtuPassword(e.target.value)}
                style={{ paddingRight: '2.5rem' }}
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{ 
                  position: 'absolute', 
                  right: '0.75rem', 
                  top: '50%', 
                  transform: 'translateY(-50%)',
                  color: 'var(--text-secondary)'
                }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '2rem', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
            <h3 style={{ margin: 0 }}>ESPHome ESP32</h3>
            <StatusBadge status={espStatus} />
          </div>
          <div className="form-group" style={{ marginBottom: '2rem' }}>
            <label className="form-label" htmlFor="espHomeUrl">URL / IP</label>
            <input 
              type="text" 
              id="espHomeUrl"
              className="form-input" 
              placeholder="z.B. http://192.168.178.51"
              value={espHomeUrl}
              onChange={(e) => setEspHomeUrl(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '2rem', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
            <h3 style={{ margin: 0 }}>System Einstellungen</h3>
          </div>
          
          <div className="form-group" style={{ marginBottom: '2.5rem' }}>
            <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Aktualisierungsrate (Live-Daten)</span>
              <span style={{ color: 'var(--accent-color)', fontWeight: 600 }}>{refreshInterval}s</span>
            </label>
            <input 
              type="range" 
              min="1" 
              max="60" 
              value={refreshInterval}
              onChange={(e) => setRefreshInterval(parseInt(e.target.value))}
              style={{ width: '100%', marginBottom: '0.5rem' }}
            />
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
              Wie oft das Dashboard neue Daten von den Schnittstellen abfragt.
            </p>
          </div>

          <button type="submit" className="btn btn-primary">
            {saved ? <Check size={18} /> : <Save size={18} />}
            {saved ? 'Gespeichert!' : 'Einstellungen speichern'}
          </button>
        </form>
      </div>
    </div>
  );
}
