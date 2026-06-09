import { useState } from 'react';
import { useData } from '../contexts/DataContext';
import { Wand2, Plus, Trash2 } from 'lucide-react';

export default function Helpers() {
  const { helpers, addHelper, removeHelper, liveData } = useData();

  const [name, setName] = useState('');
  const [unit, setUnit] = useState('');
  const [varA, setVarA] = useState('');
  const [operator, setOperator] = useState<'+' | '-' | '*' | '/'>('+');
  const [varB, setVarB] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !varA || !varB) return;
    
    addHelper({ name, unit, varA, operator, varB });
    setName('');
    setUnit('');
    setVarA('');
    setVarB('');
  };

  const renderSelect = (value: string, onChange: (val: string) => void, label: string) => (
    <div style={{ flex: 1, minWidth: '200px' }}>
      <label className="form-label">{label}</label>
      <select className="form-input" value={value} onChange={e => onChange(e.target.value)} required>
        <option value="">-- Auswahl --</option>
        {liveData.map(dp => (
          <option key={dp.id} value={dp.id}>
            {dp.source ? `${dp.source} - ` : ''}{dp.name} ({dp.value} {dp.unit})
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <div className="page-container">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
        <Wand2 size={32} style={{ color: 'var(--accent-color)' }} />
        <h1 style={{ margin: 0 }}>Virtuelle Sensoren (Helfer)</h1>
      </div>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <h3>Neuen Helfer erstellen</h3>
        <p className="subtitle">Verrechne zwei Datenpunkte miteinander, um einen neuen virtuellen Sensor zu erschaffen.</p>
        
        <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <div style={{ flex: 2, minWidth: '200px' }}>
              <label className="form-label">Name des neuen Sensors</label>
              <input type="text" className="form-input" value={name} onChange={e => setName(e.target.value)} placeholder="z.B. Gesamtverbrauch" required />
            </div>
            <div style={{ flex: 1, minWidth: '100px' }}>
              <label className="form-label">Einheit</label>
              <input type="text" className="form-input" value={unit} onChange={e => setUnit(e.target.value)} placeholder="z.B. W" />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-end', background: 'rgba(0,0,0,0.1)', padding: '1rem', borderRadius: '8px' }}>
            {renderSelect(varA, setVarA, 'Wert A')}
            
            <div style={{ paddingBottom: '0.5rem' }}>
              <select className="form-input" style={{ width: '60px', textAlign: 'center', fontWeight: 'bold' }} value={operator} onChange={e => setOperator(e.target.value as any)}>
                <option value="+">+</option>
                <option value="-">-</option>
                <option value="*">*</option>
                <option value="/">/</option>
              </select>
            </div>

            {renderSelect(varB, setVarB, 'Wert B')}
          </div>

          <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>
            <Plus size={18} /> Erstellen
          </button>
        </form>
      </div>

      <h3>Aktive Helfer</h3>
      {helpers.length === 0 ? (
        <p style={{ color: 'var(--text-secondary)' }}>Keine Helfer definiert.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {helpers.map(h => {
            const dpA = liveData.find(d => d.id === h.varA)?.name || 'Unbekannt';
            const dpB = liveData.find(d => d.id === h.varB)?.name || 'Unbekannt';
            const liveHelperData = liveData.find(d => d.id === h.id);
            const liveValue = liveHelperData ? liveHelperData.value : '--';
            
            return (
              <div key={h.id} className="card card-small" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 'bold', fontSize: '1.1rem', color: 'var(--accent-color)' }}>
                    {h.name} {h.unit ? `[${h.unit}]` : ''} 
                    <span style={{ marginLeft: '1rem', color: 'var(--text-primary)', background: 'rgba(255,255,255,0.1)', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>
                      Aktuell: {liveValue} {h.unit}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                    Formel: {dpA} <strong>{h.operator}</strong> {dpB}
                  </div>
                </div>
                <button className="btn btn-secondary" onClick={() => removeHelper(h.id)} style={{ color: '#ef4444' }}>
                  <Trash2 size={18} />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
