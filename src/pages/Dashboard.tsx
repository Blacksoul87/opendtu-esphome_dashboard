import { useState } from 'react';
import { useData } from '../contexts/DataContext';
import { 
  LayoutDashboard, Zap, Battery, Thermometer, Droplets, Activity, 
  Database, Edit3, Plus, Trash2, Edit2, Check as CheckIcon, X, GripVertical
} from 'lucide-react';

const getIconForId = (id: string) => {
  const lowerId = id.toLowerCase();
  if (lowerId.includes('power') || lowerId.includes('watt')) return <Zap size={24} style={{ color: 'var(--accent-color)' }} />;
  if (lowerId.includes('bat') || lowerId.includes('soc')) return <Battery size={24} style={{ color: 'var(--success-color)' }} />;
  if (lowerId.includes('temp')) return <Thermometer size={24} style={{ color: '#ef4444' }} />;
  if (lowerId.includes('hum')) return <Droplets size={24} style={{ color: '#3b82f6' }} />;
  return <Activity size={24} style={{ color: 'var(--text-secondary)' }} />;
};

export default function Dashboard() {
  const { 
    liveData, selectedIds, toggleSelection, customNames, setCustomName,
    categories, addCategory, removeCategory,
    dashboardLayout, updateDashboardLayout
  } = useData();

  const [isEditing, setIsEditing] = useState(false);
  const [newCatName, setNewCatName] = useState('');

  // Inline Editing State
  const [editingTileId, setEditingTileId] = useState<string | null>(null);
  const [editTileValue, setEditTileValue] = useState('');

  // Drag and Drop State
  const [dragItem, setDragItem] = useState<{ type: 'tile' | 'category', id: string, parentId?: string } | null>(null);

  const handleAddCategory = () => {
    if (newCatName.trim()) {
      addCategory(newCatName.trim());
      setNewCatName('');
    }
  };

  const getCategoryName = (id: string) => {
    if (id === 'uncategorized') return 'Nicht zugeordnet';
    return categories.find(c => c.id === id)?.name || 'Unbekannt';
  };

  const handleEditTileSave = (id: string) => {
    setCustomName(id, editTileValue);
    setEditingTileId(null);
  };

  // ---- DND Handlers ----
  const handleDragStart = (e: React.DragEvent, type: 'tile' | 'category', id: string, parentId?: string) => {
    e.stopPropagation();
    setDragItem({ type, id, parentId });
    e.dataTransfer.effectAllowed = 'move';
    // Transparent drag image
    const crt = document.createElement('div');
    crt.style.display = 'none';
    document.body.appendChild(crt);
    e.dataTransfer.setDragImage(crt, 0, 0);
    setTimeout(() => document.body.removeChild(crt), 0);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDropOnCategory = (e: React.DragEvent, targetCategoryId: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (!dragItem) return;

    if (dragItem.type === 'category' && dragItem.id !== targetCategoryId && dragItem.id !== 'uncategorized' && targetCategoryId !== 'uncategorized') {
      // Reorder categories
      const newLayout = [...dashboardLayout];
      const sourceIndex = newLayout.findIndex(l => l.categoryId === dragItem.id);
      const targetIndex = newLayout.findIndex(l => l.categoryId === targetCategoryId);
      if (sourceIndex > -1 && targetIndex > -1) {
        const [moved] = newLayout.splice(sourceIndex, 1);
        newLayout.splice(targetIndex, 0, moved);
        updateDashboardLayout(newLayout);
      }
    } else if (dragItem.type === 'tile') {
      // Move tile to end of category
      if (dragItem.parentId === targetCategoryId) return; // already here, handled by tile drop
      const newLayout = [...dashboardLayout];
      const sourceGroup = newLayout.find(l => l.categoryId === dragItem.parentId);
      const targetGroup = newLayout.find(l => l.categoryId === targetCategoryId);
      if (sourceGroup && targetGroup) {
        sourceGroup.items = sourceGroup.items.filter(i => i !== dragItem.id);
        targetGroup.items.push(dragItem.id);
        updateDashboardLayout(newLayout);
      }
    }
    setDragItem(null);
  };

  const handleDropOnTile = (e: React.DragEvent, targetTileId: string, targetCategoryId: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (!dragItem || dragItem.type !== 'tile' || dragItem.id === targetTileId) {
      // If it's a category drop on a tile, fallback to category logic
      if (dragItem && dragItem.type === 'category') handleDropOnCategory(e, targetCategoryId);
      return;
    }

    const newLayout = [...dashboardLayout];
    const sourceGroup = newLayout.find(l => l.categoryId === dragItem.parentId);
    const targetGroup = newLayout.find(l => l.categoryId === targetCategoryId);
    
    if (sourceGroup && targetGroup) {
      sourceGroup.items = sourceGroup.items.filter(i => i !== dragItem.id);
      const targetIndex = targetGroup.items.indexOf(targetTileId);
      targetGroup.items.splice(targetIndex, 0, dragItem.id);
      updateDashboardLayout(newLayout);
    }
    setDragItem(null);
  };

  // If nothing is selected, show empty state
  if (selectedIds.length === 0) {
    return (
      <div className="page-container">
        <h1 style={{ marginBottom: '2rem' }}>Dashboard</h1>
        <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <Database size={48} style={{ color: 'var(--text-secondary)', marginBottom: '1rem', opacity: 0.5 }} />
          <h2 style={{ marginBottom: '0.5rem' }}>Keine Datenpunkte ausgewählt</h2>
          <p className="subtitle">Gehe zur Datenpunkte-Seite, um Werte für dein Dashboard auszuwählen.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <LayoutDashboard size={28} style={{ color: 'var(--accent-color)' }} />
          <h1 style={{ margin: 0 }}>Dashboard</h1>
        </div>

        <button 
          className={`btn ${isEditing ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => { setIsEditing(!isEditing); setEditingTileId(null); }}
        >
          <Edit3 size={18} /> {isEditing ? 'Bearbeiten beenden' : 'Dashboard bearbeiten'}
        </button>
      </div>

      {isEditing && (
        <div style={{ marginBottom: '2rem', display: 'flex', gap: '0.75rem', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '12px', border: '1px dashed var(--border-color)' }}>
          <Plus size={20} style={{ color: 'var(--text-secondary)' }} />
          <input 
            type="text" 
            placeholder="Neue Kategorie erstellen (z.B. Photovoltaik)..." 
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddCategory()}
            style={{ 
              flex: 1, padding: '0.5rem', background: 'transparent',
              border: 'none', color: 'var(--text-primary)', fontSize: '1rem', outline: 'none'
            }}
          />
          {newCatName.trim() && (
            <button className="btn btn-primary" onClick={handleAddCategory} style={{ padding: '0.5rem 1.5rem' }}>
              Erstellen
            </button>
          )}
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        {dashboardLayout.map((layoutGroup) => {
          if (layoutGroup.items.length === 0 && layoutGroup.categoryId === 'uncategorized' && !isEditing) return null;
          
          const isDragTarget = dragItem?.type === 'tile' && dragItem.parentId !== layoutGroup.categoryId;
          const isDraggedCat = dragItem?.type === 'category' && dragItem.id === layoutGroup.categoryId;

          return (
            <div 
              key={layoutGroup.categoryId} 
              draggable={isEditing && layoutGroup.categoryId !== 'uncategorized'}
              onDragStart={(e) => handleDragStart(e, 'category', layoutGroup.categoryId)}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDropOnCategory(e, layoutGroup.categoryId)}
              style={{ 
                backgroundColor: isEditing ? (isDragTarget ? 'rgba(59, 130, 246, 0.1)' : 'rgba(255,255,255,0.02)') : 'transparent',
                padding: isEditing ? '1.5rem' : '0',
                borderRadius: '12px',
                border: isEditing ? (isDragTarget ? '1px dashed var(--accent-color)' : '1px dashed var(--border-color)') : 'none',
                opacity: isDraggedCat ? 0.5 : 1,
                transition: 'all var(--transition)'
              }}
            >
              {/* Category Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', cursor: isEditing ? 'grab' : 'default' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  {isEditing && layoutGroup.categoryId !== 'uncategorized' && <GripVertical size={20} style={{ color: 'var(--text-secondary)' }} />}
                  <h2 style={{ fontSize: '1.25rem', margin: 0, color: 'var(--text-secondary)' }}>
                    {getCategoryName(layoutGroup.categoryId)}
                  </h2>
                </div>

                {isEditing && layoutGroup.categoryId !== 'uncategorized' && (
                  <button className="btn" onClick={() => removeCategory(layoutGroup.categoryId)} style={{ color: '#ef4444', padding: '0.5rem' }} title="Löschen">
                    <Trash2 size={16} />
                  </button>
                )}
              </div>

              {/* Tiles Grid */}
              <div className="dashboard-grid">
                {layoutGroup.items.length === 0 && isEditing && (
                  <div style={{ padding: '2rem', border: '1px dashed var(--border-color)', borderRadius: '12px', color: 'var(--text-secondary)', textAlign: 'center', gridColumn: '1 / -1' }}>
                    Ziehe Kacheln hierher
                  </div>
                )}

                {layoutGroup.items.map((itemId) => {
                  const point = liveData.find(p => p.id === itemId);
                  const displayName = customNames[itemId] || point?.name || itemId;
                  const isTileEditing = editingTileId === itemId;
                  const isDraggedTile = dragItem?.type === 'tile' && dragItem.id === itemId;

                  return (
                    <div 
                      key={itemId} 
                      className="card card-small" 
                      draggable={isEditing && !isTileEditing}
                      onDragStart={(e) => handleDragStart(e, 'tile', itemId, layoutGroup.categoryId)}
                      onDragOver={handleDragOver}
                      onDrop={(e) => handleDropOnTile(e, itemId, layoutGroup.categoryId)}
                      style={{ 
                        position: 'relative',
                        cursor: isEditing ? (isTileEditing ? 'default' : 'grab') : 'default',
                        opacity: isDraggedTile ? 0.5 : 1,
                        transform: isDraggedTile ? 'scale(0.95)' : 'scale(1)',
                        transition: 'transform 0.1s, opacity 0.1s'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                          {isEditing && !isTileEditing && <GripVertical size={16} style={{ color: 'var(--text-secondary)' }} />}
                          <div style={{ 
                            width: '32px', height: '32px', borderRadius: '8px', 
                            backgroundColor: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center'
                          }}>
                            {getIconForId(itemId)}
                          </div>
                        </div>
                        {point && (
                          <div style={{ fontSize: '0.75rem', padding: '2px 8px', borderRadius: '12px', backgroundColor: 'rgba(255,255,255,0.1)' }}>
                            {point.source}
                          </div>
                        )}
                      </div>
                      
                      {/* Name Editing inline */}
                      {isEditing ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', marginBottom: '0.5rem' }}>
                          {isTileEditing ? (
                            <>
                              <input 
                                type="text" value={editTileValue} onChange={(e) => setEditTileValue(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleEditTileSave(itemId)}
                                autoFocus
                                style={{ flex: 1, width: '100%', padding: '0.2rem 0.5rem', borderRadius: '4px', border: '1px solid var(--accent-color)', backgroundColor: 'rgba(0,0,0,0.5)', color: 'white', fontSize: '0.875rem' }}
                              />
                              <button onClick={() => handleEditTileSave(itemId)} style={{ color: 'var(--accent-color)' }}><CheckIcon size={16}/></button>
                              <button onClick={() => setEditingTileId(null)} style={{ color: 'var(--text-secondary)' }}><X size={16}/></button>
                            </>
                          ) : (
                            <>
                              <div style={{ flex: 1, fontSize: '0.875rem', color: 'var(--accent-color)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {displayName}
                              </div>
                              <button onClick={() => { setEditingTileId(itemId); setEditTileValue(displayName); }} style={{ color: 'var(--text-secondary)' }}>
                                <Edit2 size={14} />
                              </button>
                            </>
                          )}
                        </div>
                      ) : (
                        <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.25rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {displayName}
                        </div>
                      )}
                      
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.25rem' }}>
                        {point ? (
                          <>
                            <span style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                              {point.value}
                            </span>
                            <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                              {point.unit}
                            </span>
                          </>
                        ) : (
                          <span style={{ fontSize: '0.875rem', color: '#ef4444' }}>Offline / Fehlt</span>
                        )}
                      </div>

                      {/* Remove Button in Edit Mode */}
                      {isEditing && (
                        <div style={{ position: 'absolute', top: '0.5rem', right: '0.5rem' }}>
                          <button 
                            className="btn" style={{ padding: '0.25rem', color: '#ef4444', backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: '50%' }}
                            onClick={() => toggleSelection(itemId)} title="Vom Dashboard entfernen"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
