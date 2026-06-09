import React, { createContext, useContext, useState, useEffect } from 'react';
import type { DataPoint } from '../services/api';
import { fetchOpenDtuData, fetchEspHomeData } from '../services/api';

export interface Category {
  id: string;
  name: string;
}

export interface DashboardLayout {
  categoryId: string; // "uncategorized" or custom id
  items: string[]; // array of datapoint ids
}

export interface EnergyFlowMapping {
  solarPowerId: string;
  gridPowerId: string;
  batteryLevelId: string;
  batteryPowerId: string;
  housePowerId: string;
}

export interface HelperConfig {
  id: string;
  name: string;
  unit: string;
  varA: string;
  operator: '+' | '-' | '*' | '/';
  varB: string;
}

interface DataContextType {
  liveData: DataPoint[];
  selectedIds: string[];
  toggleSelection: (id: string) => void;
  customNames: Record<string, string>;
  setCustomName: (id: string, name: string) => void;
  categories: Category[];
  addCategory: (name: string) => void;
  removeCategory: (id: string) => void;
  renameCategory: (id: string, name: string) => void;
  dashboardLayout: DashboardLayout[];
  moveItem: (id: string, sourceCategory: string, targetCategory: string, newIndex: number) => void;
  reorderCategory: (categoryId: string, direction: 'up' | 'down') => void;
  updateDashboardLayout: (layout: DashboardLayout[]) => void;
  updateCategories: (cats: Category[]) => void;
  energyFlowMapping: EnergyFlowMapping;
  updateEnergyFlowMapping: (mapping: EnergyFlowMapping) => void;
  menuOrder: string[];
  updateMenuOrder: (order: string[]) => void;
  helpers: HelperConfig[];
  addHelper: (helper: Omit<HelperConfig, 'id'>) => void;
  removeHelper: (id: string) => void;
  isConfigLoaded: boolean;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [liveData, setLiveData] = useState<DataPoint[]>([]);
  const [isConfigLoaded, setIsConfigLoaded] = useState(false);
  
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [customNames, setCustomNames] = useState<Record<string, string>>({});
  const [categories, setCategories] = useState<Category[]>([]);
  const [dashboardLayout, setDashboardLayout] = useState<DashboardLayout[]>([{ categoryId: 'uncategorized', items: [] }]);
  const [refreshInterval, setRefreshInterval] = useState<number>(5);
  const [energyFlowMapping, setEnergyFlowMapping] = useState<EnergyFlowMapping>({
    solarPowerId: '', gridPowerId: '', batteryLevelId: '', batteryPowerId: '', housePowerId: ''
  });
  const [menuOrder, setMenuOrder] = useState<string[]>(['dashboard', 'data', 'power-limiter', 'energy-flow', 'settings']);
  const [helpers, setHelpers] = useState<HelperConfig[]>([]);

  // Lade Konfiguration vom Server (oder LocalStorage als Fallback)
  useEffect(() => {
    const loadConfig = async () => {
      try {
        const res = await fetch('/api/config');
        if (res.ok) {
          const config = await res.json();
          if (config.selectedIds) setSelectedIds(config.selectedIds);
          if (config.customNames) setCustomNames(config.customNames);
          if (config.categories) setCategories(config.categories);
          if (config.dashboardLayout) setDashboardLayout(config.dashboardLayout);
          if (config.refreshInterval) setRefreshInterval(config.refreshInterval);
          if (config.energyFlowMapping) setEnergyFlowMapping(config.energyFlowMapping);
          if (config.menuOrder) setMenuOrder(config.menuOrder);
          if (config.helpers) setHelpers(config.helpers);
          
          // Lade auch URLs in LocalStorage, damit api.ts sie findet
          if (config.openDtuUrl !== undefined) localStorage.setItem('openDtuUrl', config.openDtuUrl);
          if (config.openDtuUsername !== undefined) localStorage.setItem('openDtuUsername', config.openDtuUsername);
          if (config.openDtuPassword !== undefined) localStorage.setItem('openDtuPassword', config.openDtuPassword);
          if (config.espHomeUrl !== undefined) localStorage.setItem('espHomeUrl', config.espHomeUrl);
          if (config.refreshInterval !== undefined) localStorage.setItem('refreshInterval', config.refreshInterval);
        }
      } catch (err) {
        console.warn('Backend not available, using localStorage');
        const savedIds = localStorage.getItem('selectedDataPoints');
        if (savedIds) setSelectedIds(JSON.parse(savedIds));
        
        const savedNames = localStorage.getItem('customNames');
        if (savedNames) setCustomNames(JSON.parse(savedNames));

        const savedCats = localStorage.getItem('categories');
        if (savedCats) setCategories(JSON.parse(savedCats));

        const savedLayout = localStorage.getItem('dashboardLayout');
        if (savedLayout) setDashboardLayout(JSON.parse(savedLayout));
        
        const savedInterval = localStorage.getItem('refreshInterval');
        if (savedInterval) setRefreshInterval(parseInt(savedInterval));
        
        const savedFlow = localStorage.getItem('energyFlowMapping');
        if (savedFlow) setEnergyFlowMapping(JSON.parse(savedFlow));
        
        const savedMenu = localStorage.getItem('menuOrder');
        if (savedMenu) setMenuOrder(JSON.parse(savedMenu));

        const savedHelpers = localStorage.getItem('helpers');
        if (savedHelpers) setHelpers(JSON.parse(savedHelpers));
      }
      setIsConfigLoaded(true);
    };
    loadConfig();
  }, []);

  // Sync back to backend helper
  const syncToBackend = (updates: any) => {
    fetch('/api/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    }).catch(err => console.warn('Failed to sync to backend', err));
  };

  // Persist state when changed (nur wenn geladen)
  useEffect(() => {
    if (!isConfigLoaded) return;
    localStorage.setItem('selectedDataPoints', JSON.stringify(selectedIds));
    syncToBackend({ selectedIds });
  }, [selectedIds, isConfigLoaded]);

  useEffect(() => {
    if (!isConfigLoaded) return;
    localStorage.setItem('customNames', JSON.stringify(customNames));
    syncToBackend({ customNames });
  }, [customNames, isConfigLoaded]);

  useEffect(() => {
    if (!isConfigLoaded) return;
    localStorage.setItem('categories', JSON.stringify(categories));
    syncToBackend({ categories });
  }, [categories, isConfigLoaded]);

  useEffect(() => {
    if (!isConfigLoaded) return;
    localStorage.setItem('dashboardLayout', JSON.stringify(dashboardLayout));
    syncToBackend({ dashboardLayout });
  }, [dashboardLayout, isConfigLoaded]);

  useEffect(() => {
    if (!isConfigLoaded) return;
    localStorage.setItem('energyFlowMapping', JSON.stringify(energyFlowMapping));
    syncToBackend({ energyFlowMapping });
  }, [energyFlowMapping, isConfigLoaded]);

  useEffect(() => {
    if (!isConfigLoaded) return;
    localStorage.setItem('menuOrder', JSON.stringify(menuOrder));
    syncToBackend({ menuOrder });
  }, [menuOrder, isConfigLoaded]);

  useEffect(() => {
    if (!isConfigLoaded) return;
    localStorage.setItem('helpers', JSON.stringify(helpers));
    syncToBackend({ helpers });
  }, [helpers, isConfigLoaded]);

  // Sync selectedIds with dashboardLayout uncategorized
  useEffect(() => {
    if (!isConfigLoaded) return;
    setDashboardLayout(prevLayout => {
      let layout = [...prevLayout];
      if (!layout.find(l => l.categoryId === 'uncategorized')) {
        layout.push({ categoryId: 'uncategorized', items: [] });
      }

      const allItemsInLayout = layout.flatMap(l => l.items);
      const newItems = selectedIds.filter(id => !allItemsInLayout.includes(id));
      
      if (newItems.length > 0) {
        layout = layout.map(l => 
          l.categoryId === 'uncategorized' 
            ? { ...l, items: [...l.items, ...newItems] }
            : l
        );
      }

      layout = layout.map(l => ({
        ...l,
        items: l.items.filter(id => selectedIds.includes(id))
      }));

      return layout;
    });
  }, [selectedIds, isConfigLoaded]);

  const toggleSelection = (id: string) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const setCustomName = (id: string, name: string) => {
    setCustomNames(prev => ({ ...prev, [id]: name }));
  };

  const addCategory = (name: string) => {
    const id = 'cat_' + Date.now();
    setCategories(prev => [...prev, { id, name }]);
    setDashboardLayout(prev => [...prev, { categoryId: id, items: [] }]);
  };

  const removeCategory = (id: string) => {
    setCategories(prev => prev.filter(c => c.id !== id));
    setDashboardLayout(prev => {
      const catToRemove = prev.find(l => l.categoryId === id);
      if (!catToRemove) return prev;
      
      const withoutCat = prev.filter(l => l.categoryId !== id);
      return withoutCat.map(l => 
        l.categoryId === 'uncategorized' 
          ? { ...l, items: [...l.items, ...catToRemove.items] } 
          : l
      );
    });
  };

  const renameCategory = (id: string, name: string) => {
    setCategories(prev => prev.map(c => c.id === id ? { ...c, name } : c));
  };

  const moveItem = (id: string, sourceCategory: string, targetCategory: string, newIndex: number) => {
    setDashboardLayout(prev => {
      const layout = JSON.parse(JSON.stringify(prev)) as DashboardLayout[];
      const source = layout.find(l => l.categoryId === sourceCategory);
      const target = layout.find(l => l.categoryId === targetCategory);
      
      if (source && target) {
        source.items = source.items.filter(i => i !== id);
        target.items.splice(newIndex, 0, id);
      }
      return layout;
    });
  };

  const reorderCategory = (categoryId: string, direction: 'up' | 'down') => {
    setDashboardLayout(prev => {
      const layout = [...prev];
      const index = layout.findIndex(l => l.categoryId === categoryId);
      if (index < 0) return prev;
      if (direction === 'up' && index > 0) {
        [layout[index - 1], layout[index]] = [layout[index], layout[index - 1]];
      } else if (direction === 'down' && index < layout.length - 1) {
        [layout[index + 1], layout[index]] = [layout[index], layout[index + 1]];
      }
      return layout;
    });
  };

  const addHelper = (helper: Omit<HelperConfig, 'id'>) => {
    setHelpers(prev => [...prev, { ...helper, id: 'helper_' + Date.now() }]);
  };

  const removeHelper = (id: string) => {
    setHelpers(prev => prev.filter(h => h.id !== id));
    // Remove from selectedIds and layout if present
    setSelectedIds(prev => prev.filter(selectedId => selectedId !== id));
    setDashboardLayout(prev => prev.map(l => ({ ...l, items: l.items.filter(item => item !== id) })));
  };

  useEffect(() => {
    if (!isConfigLoaded) return;
    
    const fetchData = async () => {
      try {
        const [dtuData, espData] = await Promise.all([
          fetchOpenDtuData(),
          fetchEspHomeData()
        ]);
        
        let combined = [...dtuData, ...espData];

        // Compute Helpers sequentially so they can depend on each other
        const computedHelpers: DataPoint[] = [];
        helpers.forEach(h => {
          const pointA = combined.find(p => p.id === h.varA);
          const pointB = combined.find(p => p.id === h.varB);
          
          let valA = pointA ? parseFloat(String(pointA.value)) : 0;
          let valB = pointB ? parseFloat(String(pointB.value)) : 0;
          if (isNaN(valA)) valA = 0;
          if (isNaN(valB)) valB = 0;

          let result = 0;
          if (h.operator === '+') result = valA + valB;
          else if (h.operator === '-') result = valA - valB;
          else if (h.operator === '*') result = valA * valB;
          else if (h.operator === '/') result = valB !== 0 ? valA / valB : 0;

          const newHelper: DataPoint = {
            id: h.id,
            name: h.name,
            value: Math.round(result * 100) / 100, // round to 2 decimals
            unit: h.unit,
            source: 'Helper'
          };
          
          computedHelpers.push(newHelper);
          // Add to combined so next helper can use it!
          combined.push(newHelper);
        });

        setLiveData(combined);
      } catch (error) {
        console.error('Error fetching live data:', error);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, refreshInterval * 1000);
    return () => clearInterval(interval);
  }, [isConfigLoaded, refreshInterval]);

  return (
    <DataContext.Provider value={{ 
      liveData, selectedIds, toggleSelection,
      customNames, setCustomName,
      categories, addCategory, removeCategory, renameCategory, updateCategories: setCategories,
      dashboardLayout, moveItem, reorderCategory, updateDashboardLayout: setDashboardLayout,
      energyFlowMapping, updateEnergyFlowMapping: setEnergyFlowMapping,
      menuOrder, updateMenuOrder: setMenuOrder,
      helpers, addHelper, removeHelper,
      isConfigLoaded
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
