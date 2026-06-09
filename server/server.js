import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
const CONFIG_FILE = path.join(DATA_DIR, 'config.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Ensure config file exists
if (!fs.existsSync(CONFIG_FILE)) {
  fs.writeFileSync(CONFIG_FILE, JSON.stringify({}));
}

// API: Get Config
app.get('/api/config', (req, res) => {
  try {
    const data = fs.readFileSync(CONFIG_FILE, 'utf8');
    res.json(JSON.parse(data));
  } catch (error) {
    res.status(500).json({ error: 'Failed to read config' });
  }
});

// API: Save Config
app.post('/api/config', (req, res) => {
  try {
    const currentData = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
    const newData = { ...currentData, ...req.body };
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(newData, null, 2));
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to save config' });
  }
});

// API: Proxy for CORS bypass
app.use('/api/proxy', async (req, res) => {
  try {
    const targetUrl = req.headers['x-target-url'] || req.query.url;
    
    if (!targetUrl) {
      return res.status(400).json({ error: 'No URL provided' });
    }

    const fetchOptions = {
      method: req.method,
      headers: {}
    };
    
    if (req.headers.authorization) fetchOptions.headers['Authorization'] = req.headers.authorization;
    
    if (req.method === 'POST' || req.method === 'PUT') {
      fetchOptions.headers['Content-Type'] = 'application/json';
      if (req.body && Object.keys(req.body).length > 0) {
        fetchOptions.body = JSON.stringify(req.body);
      }
    }

    const fetchRes = await fetch(targetUrl, fetchOptions);
    const text = await fetchRes.text();
    
    res.setHeader('Content-Type', 'application/json');
    res.send(text);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Serve static React files in production
const DIST_DIR_DEV = path.join(__dirname, '..', 'dist');
const DIST_DIR_PROD = path.join(__dirname, 'dist');
const DIST_DIR = fs.existsSync(DIST_DIR_PROD) ? DIST_DIR_PROD : DIST_DIR_DEV;

if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.use((req, res) => {
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

const PORT = process.env.PORT || 3001;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT} (0.0.0.0)`);
});
