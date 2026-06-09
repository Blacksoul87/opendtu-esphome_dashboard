import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Settings as SettingsIcon, Database, X, Activity, Zap, GripVertical, Wand2 } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import './Sidebar.css';

interface SidebarProps {
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
}

export default function Sidebar({ mobileMenuOpen, setMobileMenuOpen }: SidebarProps) {
  const { menuOrder, updateMenuOrder } = useData();
  const [draggedItem, setDraggedItem] = useState<string | null>(null);

  const MENU_ITEMS: Record<string, { to: string, icon: any, label: string }> = {
    'dashboard': { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
    'data': { to: '/data', icon: Database, label: 'Datenpunkte' },
    'helpers': { to: '/helpers', icon: Wand2, label: 'Helfer (Sensoren)' },
    'power-limiter': { to: '/power-limiter', icon: Activity, label: 'Power Limiter' },
    'energy-flow': { to: '/energy-flow', icon: Zap, label: 'Energiefluss' },
    'settings': { to: '/settings', icon: SettingsIcon, label: 'Einstellungen' }
  };

  const handleDragStart = (e: React.DragEvent, id: string) => {
    setDraggedItem(id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (!draggedItem || draggedItem === targetId) return;

    const newOrder = [...menuOrder];
    const sourceIdx = newOrder.indexOf(draggedItem);
    const targetIdx = newOrder.indexOf(targetId);

    newOrder.splice(sourceIdx, 1);
    newOrder.splice(targetIdx, 0, draggedItem);
    updateMenuOrder(newOrder);
    setDraggedItem(null);
  };

  // Stelle sicher, dass auch neue Items angezeigt werden, falls die Config unvollständig ist
  const allIds = Object.keys(MENU_ITEMS);
  const displayOrder = [...menuOrder];
  allIds.forEach(id => {
    if (!displayOrder.includes(id)) displayOrder.push(id);
  });

  return (
    <>
      <div 
        className={`sidebar-overlay ${mobileMenuOpen ? 'open' : ''}`}
        onClick={() => setMobileMenuOpen(false)}
      />
      <aside className={`sidebar ${mobileMenuOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <h2>Smart Home</h2>
          <button 
            className="close-menu" 
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close menu"
          >
            <X size={24} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {displayOrder.map(id => {
            const item = MENU_ITEMS[id];
            if (!item) return null;
            const Icon = item.icon;
            
            return (
              <div 
                key={id}
                draggable
                onDragStart={(e) => handleDragStart(e, id)}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, id)}
                className="nav-item-wrapper"
                style={{ 
                  position: 'relative',
                  opacity: draggedItem === id ? 0.5 : 1,
                  display: 'flex', alignItems: 'center'
                }}
              >
                <div style={{ cursor: 'grab', padding: '0.5rem', opacity: 0.3 }} title="Verschieben">
                  <GripVertical size={16} />
                </div>
                <NavLink 
                  to={item.to}
                  className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                  onClick={() => setMobileMenuOpen(false)}
                  style={{ flex: 1, margin: 0, marginLeft: '-0.5rem' }}
                >
                  <Icon size={20} />
                  <span>{item.label}</span>
                </NavLink>
              </div>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
