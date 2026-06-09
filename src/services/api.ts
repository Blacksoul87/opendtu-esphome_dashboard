export interface DataPoint {
  id: string;
  name: string;
  value: string | number;
  unit: string;
  source: 'OpenDTU' | 'ESPHome' | 'Helper' | 'Error';
}

const ensureHttp = (url: string) => {
  if (!url) return '';
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    return 'http://' + url;
  }
  return url;
};

export const fetchOpenDtuData = async (): Promise<DataPoint[]> => {
  let url = localStorage.getItem('openDtuUrl');
  const user = localStorage.getItem('openDtuUsername');
  const pass = localStorage.getItem('openDtuPassword');

  if (!url) return [];
  url = ensureHttp(url);

  try {
    const headers: HeadersInit = {};
    // Only add auth if provided, sometimes adding auth triggers CORS OPTIONS which fails
    if (user && pass) {
      headers['Authorization'] = 'Basic ' + btoa(`${user}:${pass}`);
    }

    // Use the dev server proxy to bypass CORS
    const proxyUrl = `/api/proxy?url=${encodeURIComponent(url + '/api/livedata/status')}`;
    const response = await fetch(proxyUrl, { headers });
    if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);
    const data = await response.json();

    const points: DataPoint[] = [];

    // Helper to recursively or linearly extract metrics from OpenDTU format {v: value, u: unit}
    const extractMetrics = (obj: any, prefixId: string, prefixName: string) => {
      if (!obj || typeof obj !== 'object') return;
      for (const key in obj) {
        const item = obj[key];
        if (item && typeof item === 'object' && 'v' in item) {
          points.push({
            id: `dtu_${prefixId}_${key}`,
            name: `${prefixName} ${key}`,
            value: item.v,
            unit: item.u || '',
            source: 'OpenDTU'
          });
        }
      }
    };

    extractMetrics(data.total, 'total', 'Gesamt');
    extractMetrics(data.battery, 'bat', 'Batterie');
    extractMetrics(data.solarcharger, 'solar', 'Solar');
    extractMetrics(data.power_meter, 'meter', 'Stromzähler');
    
    // Inverter might have data
    if (Array.isArray(data.inverters)) {
      data.inverters.forEach((inv: any, idx: number) => {
         if (inv.reachable && inv.name) {
           points.push({
             id: `dtu_inv_${idx}_limit`,
             name: `Inverter ${inv.name} Limit`,
             value: inv.limit_absolute,
             unit: 'W',
             source: 'OpenDTU'
           });
         }
      });
    }

    return points;
  } catch (error: any) {
    console.error('Error fetching OpenDTU:', error);
    return [
      { id: 'dtu_error', name: 'Verbindungsfehler', value: error.message || 'CORS/Netzwerk Fehler', unit: '', source: 'OpenDTU' }
    ];
  }
};

let espEventSource: EventSource | null = null;
let currentEspUrl: string | null = null;
let espCache: Record<string, DataPoint> = {};

export const initEspHomeStream = () => {
  let url = localStorage.getItem('espHomeUrl');
  if (!url) {
    if (espEventSource) {
      espEventSource.close();
      espEventSource = null;
    }
    return;
  }
  url = ensureHttp(url);

  // If already connected to this URL, do nothing
  if (currentEspUrl === url && espEventSource && espEventSource.readyState !== EventSource.CLOSED) {
    return;
  }

  if (espEventSource) espEventSource.close();
  
  currentEspUrl = url;
  espCache = {}; // clear cache
  
  try {
    espEventSource = new EventSource(`${url}/events`);
    
    espEventSource.addEventListener('state', (e) => {
      try {
        const data = JSON.parse(e.data);
        if (data.id) {
          // Extrahiere Name ohne Unterstriche, wenn möglich
          let name = data.name || data.id.replace(/_/g, ' ');
          
          espCache[data.id] = {
            id: `esp_${data.id}`,
            name: name,
            value: data.state !== undefined ? data.state : data.value,
            unit: '', // ESPHome formatiert die Einheiten meistens direkt in den 'state' String
            source: 'ESPHome'
          };
          delete espCache['error'];
        }
      } catch (err) {
        console.error('SSE Parse Error', err);
      }
    });

    espEventSource.onerror = () => {
      // Wird aufgerufen bei Verbindungsabbruch oder CORS Block
      espCache['error'] = { 
        id: 'esp_error', 
        name: 'Live-Stream Fehler', 
        value: 'Verbindung verloren oder durch Browser blockiert', 
        unit: '', 
        source: 'ESPHome' 
      };
    };

    espEventSource.onopen = () => {
      delete espCache['error'];
    };
  } catch (err: any) {
    espCache['error'] = { id: 'esp_error', name: 'Verbindungsfehler', value: err.message, unit: '', source: 'ESPHome' };
  }
};

export const fetchEspHomeData = async (): Promise<DataPoint[]> => {
  // Stellen sicher, dass der Stream läuft
  initEspHomeStream();
  return Object.values(espCache);
};
