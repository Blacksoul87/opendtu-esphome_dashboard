import { useState } from 'react';
import { Database, Check, Server, RadioReceiver, Search, Edit2, Check as CheckIcon, X, BookmarkCheck, Plus, Trash2, Settings2, Wand2 } from 'lucide-react';
import { useData } from '../contexts/DataContext';

type FilterType = 'all' | 'selected' | 'OpenDTU' | 'ESPHome' | 'Helper';

export default function DataExplorer() {
  const { 
    liveData, selectedIds, toggleSelection, customNames, setCustomName,
    categories, addCategory, removeCategory, renameCategory, dashboardLayout, moveItem
  } = useData();
  
  const [filter, setFilter] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  const [newCatName, setNewCatName] = useState('');
  const [showCatManager, setShowCatManager] = useState(false);
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editCatValue, setEditCatValue] = useState('');

  const getCategoryForId = (id: string) => {
    const layout = dashboardLayout.find(l => l.items.includes(id));
    return layout ? layout.categoryId : 'uncategorized';
  };

  const filteredData = liveData.filter(point => {
    if (filter === 'selected' && !selectedIds.includes(point.id)) return false;
    if (filter !== 'all' && filter !== 'selected' && point.source !== filter) return false;
    
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const name = customNames[point.id] || point.name;
      if (!name.toLowerCase().includes(q) && !point.id.toLowerCase().includes(q)) {
        return false;
      }
    }
    
    return true;
  });

  const handleEditStart = (e: React.MouseEvent, id: string, currentName: string) => {
    e.stopPropagation();
    setEditingId(id);
    setEditValue(currentName);
  };

  const handleEditSave = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setCustomName(id, editValue);
    setEditingId(null);
  };

  const handleAddCategory = () => {
    if (newCatName.trim()) {
      addCategory(newCatName.trim());
      setNewCatName('');
    }
  };

  const handleCatEditStart = (id: string, currentName: string) => {
    setEditingCatId(id);
    setEditCatValue(currentName);
  };

  const handleCatEditSave = (id: string) => {
    if (editCatValue.trim()) {
      renameCategory(id, editCatValue.trim());
    }
    setEditingCatId(null);
  };

  return (
    <div className="page-container">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Database size={28} style={{ color: 'var(--accent-color)' }} />
          <h1 style={{ margin: 0 }}>Datenpunkte</h1>
        </div>
        <button 
          className={`btn ${showCatManager ? 'btn-primary' : ''}`}
          onClick={() => setShowCatManager(!showCatManager)}
        >
          <Settings2 size={18} /> Kategorien verwalten
        </button>
      </div>
      <p className="subtitle">Verwalte, durchsuche und benenne alle Werte deiner Geräte um.</p>

      {/* Category Manager */}
      {showCatManager && (
        <div className="card" style={{ marginBottom: '2rem', backgroundColor: 'rgba(59, 130, 246, 0.05)', borderColor: 'var(--accent-color)' }}>
          <h3 style={{ marginTop: 0, marginBottom: '1rem', color: 'var(--text-primary)' }}>Kategorien verwalten</h3>
          
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', maxWidth: '400px' }}>
            <input 
              type="text" 
              placeholder="Neue Kategorie (z.B. Photovoltaik)" 
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddCategory()}
              style={{ flex: 1, padding: '0.5rem 1rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'rgba(0,0,0,0.2)', color: 'white' }}
            />
            <button className="btn btn-primary" onClick={handleAddCategory} style={{ padding: '0.5rem 1rem' }}>
              <Plus size={16} /> Hinzufügen
            </button>
          </div>

          {categories.length > 0 ? (
            <div style={{ display: 'grid', gap: '0.5rem' }}>
              {categories.map(cat => (
                <div key={cat.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1rem', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                  {editingCatId === cat.id ? (
                    <div style={{ display: 'flex', gap: '0.5rem', flex: 1, maxWidth: '300px' }}>
                      <input 
                        type="text" 
                        value={editCatValue}
                        onChange={(e) => setEditCatValue(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleCatEditSave(cat.id)}
                        autoFocus
                        style={{ flex: 1, padding: '0.25rem 0.5rem', borderRadius: '4px', border: '1px solid var(--accent-color)', backgroundColor: 'rgba(0,0,0,0.5)', color: 'white' }}
                      />
                      <button onClick={() => handleCatEditSave(cat.id)} className="btn btn-primary" style={{ padding: '0.25rem 0.5rem' }}>
                        <CheckIcon size={16} />
                      </button>
                    </div>
                  ) : (
                    <span style={{ fontWeight: 500 }}>{cat.name}</span>
                  )}

                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {!editingCatId && (
                      <button className="btn" onClick={() => handleCatEditStart(cat.id, cat.name)} style={{ padding: '0.25rem 0.5rem' }} title="Umbenennen">
                        <Edit2 size={16} />
                      </button>
                    )}
                    <button className="btn" onClick={() => removeCategory(cat.id)} style={{ padding: '0.25rem 0.5rem', color: '#ef4444' }} title="Löschen">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--text-secondary)', margin: 0 }}>Noch keine Kategorien angelegt.</p>
          )}
        </div>
      )}

      {/* Toolbar: Search & Filter */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '0.5rem', flex: '1 1 auto', overflowX: 'auto', paddingBottom: '0.5rem' }}>
          <button 
            className={`btn ${filter === 'all' ? 'btn-primary' : ''}`}
            onClick={() => setFilter('all')}
            style={{ backgroundColor: filter === 'all' ? 'var(--accent-color)' : 'rgba(0,0,0,0.2)', color: 'var(--text-primary)', whiteSpace: 'nowrap' }}
          >
            Alle
          </button>
          <button 
            className={`btn ${filter === 'selected' ? 'btn-primary' : ''}`}
            onClick={() => setFilter('selected')}
            style={{ backgroundColor: filter === 'selected' ? 'var(--accent-color)' : 'rgba(0,0,0,0.2)', color: 'var(--text-primary)', whiteSpace: 'nowrap' }}
          >
            <BookmarkCheck size={18} /> Ausgewählt
          </button>
          <button 
            className={`btn ${filter === 'OpenDTU' ? 'btn-primary' : ''}`}
            onClick={() => setFilter('OpenDTU')}
            style={{ backgroundColor: filter === 'OpenDTU' ? 'var(--accent-color)' : 'rgba(0,0,0,0.2)', color: 'var(--text-primary)', whiteSpace: 'nowrap' }}
          >
            <RadioReceiver size={18} /> OpenDTU
          </button>
          <button 
            className={`btn ${filter === 'ESPHome' ? 'btn-primary' : ''}`}
            onClick={() => setFilter('ESPHome')}
            style={{ backgroundColor: filter === 'ESPHome' ? 'var(--accent-color)' : 'rgba(0,0,0,0.2)', color: 'var(--text-primary)', whiteSpace: 'nowrap' }}
          >
            <Server size={18} /> ESPHome
          </button>
          <button 
            className={`btn ${filter === 'Helper' ? 'btn-primary' : ''}`}
            onClick={() => setFilter('Helper')}
            style={{ backgroundColor: filter === 'Helper' ? 'var(--accent-color)' : 'rgba(0,0,0,0.2)', color: 'var(--text-primary)', whiteSpace: 'nowrap' }}
          >
            <Wand2 size={18} /> Helfer
          </button>
        </div>

        <div style={{ position: 'relative', flex: '1 1 250px' }}>
          <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
          <input 
            type="text" 
            placeholder="Datenpunkte durchsuchen..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ 
              width: '100%', 
              padding: '0.75rem 1rem 0.75rem 2.5rem', 
              borderRadius: '8px', 
              border: '1px solid var(--border-color)', 
              backgroundColor: 'rgba(0,0,0,0.2)',
              color: 'var(--text-primary)',
              outline: 'none'
            }}
          />
        </div>
      </div>

      {/* Data List */}
      <div className="card" style={{ padding: '0' }}>
        {filteredData.length === 0 ? (
          <div style={{ padding: '3rem 1rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
            Keine Daten für diesen Filter gefunden.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {filteredData.map((point, index) => {
              const displayName = customNames[point.id] || point.name;
              const isEditing = editingId === point.id;
              const isSelected = selectedIds.includes(point.id);
              const currentCategory = getCategoryForId(point.id);

              return (
                <div 
                  key={point.id} 
                  onClick={() => !isEditing && toggleSelection(point.id)}
                  style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between',
                    padding: '1rem 1.5rem',
                    borderBottom: index < filteredData.length - 1 ? '1px solid var(--border-color)' : 'none',
                    backgroundColor: isSelected ? 'rgba(59, 130, 246, 0.05)' : 'transparent',
                    cursor: isEditing ? 'default' : 'pointer',
                    transition: 'background-color var(--transition)'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = isEditing ? 'transparent' : 'rgba(255,255,255,0.05)'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = isSelected ? 'rgba(59, 130, 246, 0.05)' : 'transparent'}
                >
                  <div style={{ flex: 1, marginRight: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
                        {point.source} • {point.id}
                      </div>
                      {isSelected && (
                        <select 
                          value={currentCategory}
                          onChange={(e) => {
                            e.stopPropagation();
                            moveItem(point.id, currentCategory, e.target.value, 0);
                          }}
                          onClick={(e) => e.stopPropagation()}
                          style={{
                            fontSize: '0.75rem',
                            padding: '2px 4px',
                            borderRadius: '4px',
                            backgroundColor: 'rgba(0,0,0,0.5)',
                            color: 'var(--text-secondary)',
                            border: '1px solid var(--border-color)'
                          }}
                        >
                          <option value="uncategorized">Nicht zugeordnet</option>
                          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                      )}
                    </div>
                    
                    {isEditing ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <input 
                          type="text" 
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                          onKeyDown={(e) => e.key === 'Enter' && handleEditSave(e as any, point.id)}
                          autoFocus
                          style={{
                            padding: '0.25rem 0.5rem',
                            borderRadius: '4px',
                            border: '1px solid var(--accent-color)',
                            backgroundColor: 'rgba(0,0,0,0.5)',
                            color: 'white',
                            fontSize: '1rem',
                            width: '100%',
                            maxWidth: '300px'
                          }}
                        />
                        <button onClick={(e) => handleEditSave(e, point.id)} className="btn btn-primary" style={{ padding: '0.25rem 0.5rem' }}>
                          <CheckIcon size={16} />
                        </button>
                        <button onClick={(e) => { e.stopPropagation(); setEditingId(null); }} className="btn" style={{ padding: '0.25rem 0.5rem' }}>
                          <X size={16} />
                        </button>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ fontSize: '1rem', fontWeight: 500, color: customNames[point.id] ? 'var(--accent-color)' : 'var(--text-primary)' }}>
                          {displayName}
                        </div>
                        <button 
                          onClick={(e) => handleEditStart(e, point.id, displayName)}
                          style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '0.25rem' }}
                          title="Namen ändern"
                        >
                          <Edit2 size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                        {point.value}
                      </span>
                      <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginLeft: '0.25rem' }}>
                        {point.unit}
                      </span>
                    </div>
                    
                    <div style={{
                      width: '1.5rem',
                      height: '1.5rem',
                      borderRadius: '4px',
                      border: `2px solid ${isSelected ? 'var(--accent-color)' : 'var(--text-secondary)'}`,
                      backgroundColor: isSelected ? 'var(--accent-color)' : 'transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: isSelected ? 'white' : 'transparent',
                      transition: 'all var(--transition)'
                    }}>
                      <Check size={16} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
