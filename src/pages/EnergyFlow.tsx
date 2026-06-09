import { useState } from 'react';
import { useData } from '../contexts/DataContext';
import { Settings2, Zap, Sun, Battery as BatteryIcon, Home, Activity } from 'lucide-react';

export default function EnergyFlow() {
  const { liveData, energyFlowMapping, updateEnergyFlowMapping } = useData();
  const [showSettings, setShowSettings] = useState(false);

  // Helper to get value
  const getValue = (id: string) => {
    const point = liveData.find(p => p.id === id);
    if (!point) return 0;
    const val = parseFloat(String(point.value));
    return isNaN(val) ? 0 : val;
  };

  const solarPower = getValue(energyFlowMapping.solarPowerId);
  const gridPower = getValue(energyFlowMapping.gridPowerId); // >0 Import, <0 Export
  const batteryPower = getValue(energyFlowMapping.batteryPowerId); // >0 Charge, <0 Discharge
  const batteryLevel = getValue(energyFlowMapping.batteryLevelId);
  const housePower = getValue(energyFlowMapping.housePowerId);

  // Node Positions (Center coordinates)
  const pos = {
    solar: { x: 100, y: 120 },
    grid: { x: 300, y: 120 },
    battery: { x: 500, y: 120 },
    house: { x: 300, y: 400 }
  };

  const renderSelect = (label: string, field: keyof typeof energyFlowMapping) => (
    <div className="form-group" style={{ marginBottom: '1rem' }}>
      <label className="form-label">{label}</label>
      <select 
        className="form-input" 
        value={energyFlowMapping[field]}
        onChange={(e) => updateEnergyFlowMapping({ ...energyFlowMapping, [field]: e.target.value })}
      >
        <option value="">-- Bitte auswählen --</option>
        {liveData.map(dp => (
          <option key={dp.id} value={dp.id}>
            {dp.source} - {dp.name} ({dp.value} {dp.unit})
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <div className="page-container">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Zap size={28} style={{ color: 'var(--accent-color)' }} />
          <h1 style={{ margin: 0 }}>Energiefluss</h1>
        </div>
        <button 
          className={`btn ${showSettings ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setShowSettings(!showSettings)}
        >
          <Settings2 size={18} /> Zuweisung
        </button>
      </div>
      
      {showSettings && (
        <div className="card" style={{ marginBottom: '2rem' }}>
          <h3 style={{ marginTop: 0 }}>Datenpunkte zuweisen</h3>
          <p className="subtitle">Wähle aus, welche Sensoren für die Knotenpunkte verwendet werden sollen.</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
            {renderSelect('Solar Leistung (W)', 'solarPowerId')}
            {renderSelect('Netz Leistung (W, Import>0, Export<0)', 'gridPowerId')}
            {renderSelect('Haus Verbrauch (W)', 'housePowerId')}
            {renderSelect('Batterie Leistung (W, Laden>0, Entladen<0)', 'batteryPowerId')}
            {renderSelect('Batterie Füllstand (%)', 'batteryLevelId')}
          </div>
        </div>
      )}

      <div className="card" style={{ padding: '2rem 0', display: 'flex', justifyContent: 'center', overflow: 'hidden' }}>
        <div className="energy-flow-container">
          {/* SVG für die Linien mit viewBox für Skalierung */}
          <svg viewBox="0 0 600 500" width="100%" height="100%" style={{ position: 'absolute', top: 0, left: 0 }}>
            {/* Base static lines (semi-transparent) */}
            <path d={`M ${pos.solar.x} ${pos.solar.y} Q 300 40 ${pos.battery.x} ${pos.battery.y}`} className="energy-line energy-line-solar" />
            <path d={`M ${pos.solar.x} ${pos.solar.y} Q 150 300 ${pos.house.x} ${pos.house.y}`} className="energy-line energy-line-solar" />
            <path d={`M ${pos.grid.x} ${pos.grid.y} L ${pos.house.x} ${pos.house.y}`} className="energy-line energy-line-grid" />
            <path d={`M ${pos.battery.x} ${pos.battery.y} Q 450 300 ${pos.house.x} ${pos.house.y}`} className="energy-line energy-line-battery" />

            {/* Animated Flow Lines */}
            {solarPower > 0 && (
              <>
                <path d={`M ${pos.solar.x} ${pos.solar.y} Q 300 40 ${pos.battery.x} ${pos.battery.y}`} className="energy-flow-path solar" />
                <path d={`M ${pos.solar.x} ${pos.solar.y} Q 150 300 ${pos.house.x} ${pos.house.y}`} className="energy-flow-path solar" />
              </>
            )}

            {Math.abs(gridPower) > 5 && (
              <path 
                d={`M ${pos.grid.x} ${pos.grid.y} L ${pos.house.x} ${pos.house.y}`} 
                className={`energy-flow-path grid ${gridPower < 0 ? 'reverse' : ''}`} 
              />
            )}

            {Math.abs(batteryPower) > 5 && (
              <path 
                d={`M ${pos.battery.x} ${pos.battery.y} Q 450 300 ${pos.house.x} ${pos.house.y}`} 
                className={`energy-flow-path battery ${batteryPower > 0 ? 'reverse' : ''}`} 
              />
            )}
          </svg>

          {/* HTML Nodes (absolut positioniert via Prozente basierend auf 600x500 Grid) */}
          {/* Solar Node */}
          <div className="energy-node energy-node-solar" style={{ left: `${(pos.solar.x / 600) * 100}%`, top: `${(pos.solar.y / 500) * 100}%` }}>
            <Sun size={28} />
            <div className="value">{Math.round(solarPower)} W</div>
            <div className="label">Solar</div>
          </div>

          {/* Grid Node */}
          <div className="energy-node energy-node-grid" style={{ left: `${(pos.grid.x / 600) * 100}%`, top: `${(pos.grid.y / 500) * 100}%` }}>
            <Activity size={28} />
            <div className="value">{Math.abs(Math.round(gridPower))} W</div>
            <div className="label">{gridPower < 0 ? 'Einspeisung' : 'Bezug'}</div>
          </div>

          {/* Battery Node */}
          <div className="energy-node energy-node-battery" style={{ left: `${(pos.battery.x / 600) * 100}%`, top: `${(pos.battery.y / 500) * 100}%` }}>
            <BatteryIcon size={28} />
            <div className="value">{Math.abs(Math.round(batteryPower))} W</div>
            <div className="sub-value">{batteryLevel.toFixed(1)} %</div>
          </div>

          {/* House Node */}
          <div className="energy-node energy-node-house" style={{ left: `${(pos.house.x / 600) * 100}%`, top: `${(pos.house.y / 500) * 100}%` }}>
            <Home size={28} />
            <div className="value">{Math.round(housePower)} W</div>
            <div className="label">Verbrauch</div>
          </div>
        </div>
      </div>
    </div>
  );
}
