import { useState, useEffect } from 'react';
import { Activity, Save, Loader2, Power, AlertTriangle, Settings2 } from 'lucide-react';

export default function PowerLimiter() {
  const [dtuUrl, setDtuUrl] = useState('');
  const [fullConfig, setFullConfig] = useState<Record<string, any> | null>(null);
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const url = localStorage.getItem('openDtuUrl');
    if (url) {
      setDtuUrl(url);
      fetchConfig(url);
    } else {
      setError('Keine OpenDTU URL gefunden. Bitte konfiguriere diese zuerst in den Einstellungen.');
      setLoading(false);
    }
  }, []);

  const fetchConfig = async (url: string) => {
    setLoading(true);
    setError(null);
    try {
      const normalizedUrl = url.startsWith('http') ? url : `http://${url}`;
      const user = localStorage.getItem('openDtuUsername');
      const pass = localStorage.getItem('openDtuPassword');
      
      const headers: any = {
        'X-Target-Url': `${normalizedUrl}/api/powerlimiter/config`
      };

      if (user && pass) {
        headers['Authorization'] = 'Basic ' + btoa(`${user}:${pass}`);
      }

      // Abruf der echten DPL Config über den Proxy
      const res = await fetch('/api/proxy', { headers });
      
      if (!res.ok) throw new Error(`HTTP Error: ${res.status}`);
      
      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch(e) {
        throw new Error('Ungültige Antwort von OpenDTU. Stelle sicher, dass "OpenDTU on Battery" verwendet wird.');
      }

      setFullConfig(data);
    } catch (err: any) {
      console.warn('API Error:', err);
      setError(`Konnte die Limiter-Einstellungen nicht abrufen: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleFieldChange = (key: string, value: any) => {
    if (!fullConfig) return;
    setFullConfig({ ...fullConfig, [key]: value });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dtuUrl || !fullConfig) return;

    setSaving(true);
    setSuccess(false);
    setError(null);

    try {
      const normalizedUrl = dtuUrl.startsWith('http') ? dtuUrl : `http://${dtuUrl}`;
      const user = localStorage.getItem('openDtuUsername');
      const pass = localStorage.getItem('openDtuPassword');

      const headers: any = {
        'Content-Type': 'application/json',
        'X-Target-Url': `${normalizedUrl}/api/powerlimiter/config`
      };

      if (user && pass) {
        headers['Authorization'] = 'Basic ' + btoa(`${user}:${pass}`);
      }

      const res = await fetch('/api/proxy', {
        method: 'POST',
        headers,
        body: JSON.stringify(fullConfig)
      });

      if (!res.ok) throw new Error('Speichern fehlgeschlagen (Fehler ' + res.status + ')');
      
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      console.error(err);
      setError(`Konnte die Einstellungen nicht speichern: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  // Hilfsfunktion um zu prüfen, ob ein Feld bereits im "schönen" UI Bereich ist
  const isSpecialField = (key: string) => ['enabled', 'target_grid_consumption', 'hysteresis'].includes(key);

  return (
    <div className="page-container">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
        <Activity size={28} style={{ color: 'var(--accent-color)' }} />
        <h1 style={{ margin: 0 }}>Dynamic Power Limiter</h1>
      </div>
      <p className="subtitle">Steuere die dynamische Leistungsbegrenzung (DPL) deiner OpenDTU on Battery.</p>

      {error && (
        <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', color: '#f87171', padding: '1rem', borderRadius: '8px', marginBottom: '2rem', display: 'flex', gap: '0.75rem' }}>
          <AlertTriangle size={24} style={{ flexShrink: 0 }} />
          <div>{error}</div>
        </div>
      )}

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
          <Loader2 className="animate-spin" size={32} style={{ color: 'var(--accent-color)' }} />
        </div>
      ) : fullConfig ? (
        <div className="card" style={{ maxWidth: '700px' }}>
          <form onSubmit={handleSave}>
            
            {/* Spezifisches UI für bekannte Parameter */}
            {fullConfig.enabled !== undefined && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border-color)' }}>
                <div>
                  <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Power size={20} style={{ color: fullConfig.enabled ? 'var(--success-color)' : 'var(--text-secondary)' }} />
                    DPL Status
                  </h3>
                  <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>Aktiviert oder deaktiviert den Limiter global.</p>
                </div>
                <button 
                  type="button"
                  onClick={() => handleFieldChange('enabled', !fullConfig.enabled)}
                  style={{
                    width: '60px', height: '32px', borderRadius: '16px',
                    backgroundColor: fullConfig.enabled ? 'var(--success-color)' : 'rgba(255,255,255,0.1)',
                    position: 'relative', transition: 'all var(--transition)', flexShrink: 0
                  }}
                >
                  <div style={{
                    width: '24px', height: '24px', borderRadius: '50%', backgroundColor: 'white',
                    position: 'absolute', top: '4px', left: fullConfig.enabled ? '32px' : '4px', transition: 'all var(--transition)'
                  }} />
                </button>
              </div>
            )}

            {fullConfig.target_grid_consumption !== undefined && (
              <div className="form-group" style={{ marginBottom: '2rem' }}>
                <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Ziel-Leistung (Target Grid Consumption)</span>
                  <span style={{ color: 'var(--accent-color)', fontWeight: 600 }}>{fullConfig.target_grid_consumption} W</span>
                </label>
                <input 
                  type="range" 
                  min="-200" 
                  max="200" 
                  value={fullConfig.target_grid_consumption} 
                  onChange={(e) => handleFieldChange('target_grid_consumption', parseInt(e.target.value))}
                  style={{ width: '100%', marginBottom: '0.5rem' }}
                />
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                  Ein Wert von z.B. -10 W bedeutet, dass 10 W aus dem Netz bezogen werden (Puffer), um Einspeisung zu verhindern. 0 W zielt auf Nulleinspeisung ab.
                </p>
              </div>
            )}

            {fullConfig.hysteresis !== undefined && (
              <div className="form-group" style={{ marginBottom: '2.5rem' }}>
                <label className="form-label">Hysterese (W)</label>
                <input 
                  type="number" 
                  className="form-input" 
                  value={fullConfig.hysteresis}
                  onChange={(e) => handleFieldChange('hysteresis', parseInt(e.target.value))}
                  style={{ maxWidth: '150px' }}
                />
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                  Verhindert zu häufiges Nachregeln bei kleinen Leistungsschwankungen.
                </p>
              </div>
            )}

            {/* Dynamische Felder für den Rest der Konfiguration */}
            <div style={{ marginTop: '3rem', paddingTop: '1.5rem', borderTop: '1px dashed var(--border-color)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                <Settings2 size={18} style={{ color: 'var(--text-secondary)' }} />
                <h3 style={{ margin: 0, color: 'var(--text-secondary)' }}>Erweiterte Parameter</h3>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
                {Object.entries(fullConfig).map(([key, value]) => {
                  if (isSpecialField(key)) return null;

                  const isBoolean = typeof value === 'boolean';
                  const isNumber = typeof value === 'number';

                  return (
                    <div key={key} className="form-group" style={{ marginBottom: '1rem' }}>
                      <label className="form-label">{key}</label>
                      {isBoolean ? (
                         <button 
                         type="button"
                         onClick={() => handleFieldChange(key, !value)}
                         className={`btn ${value ? 'btn-primary' : 'btn-secondary'}`}
                         style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                       >
                         {value ? 'True' : 'False'}
                       </button>
                      ) : (
                        <input 
                          type={isNumber ? "number" : "text"} 
                          className="form-input" 
                          value={value === null ? '' : value}
                          onChange={(e) => {
                            const val = e.target.value;
                            handleFieldChange(key, isNumber ? (val === '' ? 0 : Number(val)) : val);
                          }}
                          style={{ padding: '0.5rem', fontSize: '0.875rem' }}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div style={{ marginTop: '2rem' }}>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '1rem' }} disabled={saving}>
                {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                {saving ? 'Speichere...' : (success ? 'Erfolgreich gespeichert!' : 'Komplette Konfiguration an OpenDTU senden')}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
