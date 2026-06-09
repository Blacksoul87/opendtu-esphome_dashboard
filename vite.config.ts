import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

import fs from 'fs';
import path from 'path';
import express from 'express';

// Custom Plugin to bypass CORS and simulate backend during development
const backendPlugin = () => ({
  name: 'backend-plugin',
  configureServer(server: any) {
    server.middlewares.use('/api/config', express.json());
    server.middlewares.use('/api/config', async (req: any, res: any) => {
      const dataDir = path.resolve('data');
      const configFile = path.join(dataDir, 'config.json');
      
      if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
      if (!fs.existsSync(configFile)) fs.writeFileSync(configFile, '{}');

      if (req.method === 'GET') {
        const data = fs.readFileSync(configFile, 'utf8');
        res.setHeader('Content-Type', 'application/json');
        res.end(data);
      } else if (req.method === 'POST') {
        try {
          const currentData = JSON.parse(fs.readFileSync(configFile, 'utf8'));
          const newData = { ...currentData, ...req.body };
          fs.writeFileSync(configFile, JSON.stringify(newData, null, 2));
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ success: true }));
        } catch(e) {
          res.statusCode = 500;
          res.end(JSON.stringify({ error: 'Failed to save config' }));
        }
      }
    });

    server.middlewares.use('/api/proxy', express.json());
    server.middlewares.use('/api/proxy', async (req: any, res: any) => {
      try {
        const targetUrl = req.headers['x-target-url'] || new URL(req.url, `http://${req.headers.host}`).searchParams.get('url');
        
        if (!targetUrl) {
          res.statusCode = 400;
          res.end(JSON.stringify({ error: 'No URL provided' }));
          return;
        }

        const fetchOptions: any = {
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
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.end(text);
      } catch (error: any) {
        res.statusCode = 500;
        res.end(JSON.stringify({ error: error.message }));
      }
    });
  }
});

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), backendPlugin()],
})
