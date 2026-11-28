import express from 'express';
import http from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import cors from 'cors';
import path from 'path';
import os from 'os';
import { fileURLToPath } from 'url';
import { getDb } from './db.js';
import { seedDatabase } from './seed.js';
import { router as apiRouter, setWsBroadcaster } from './routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Set up WebSocket broadcaster
const connectedClients = new Set();

wss.on('connection', (ws) => {
  connectedClients.add(ws);

  // Send welcome ping
  ws.send(JSON.stringify({ type: 'CONNECTED', message: 'ApexPlay Real-Time Sync Connected' }));

  ws.on('close', () => {
    connectedClients.delete(ws);
  });

  ws.on('error', (err) => {
    console.error('WebSocket client error:', err);
    connectedClients.delete(ws);
  });
});

export function broadcast(msg) {
  for (const client of connectedClients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(msg);
    }
  }
}
setWsBroadcaster(broadcast);

// Mount API routes
app.use('/api', apiRouter);

// Serve static frontend in production with anti-cache headers
const clientDist = path.join(__dirname, '..', 'client', 'dist');
app.use(express.static(clientDist, {
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.html')) {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
    }
  }
}));

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) {
    return next();
  }
  const indexPath = path.join(clientDist, 'index.html');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.sendFile(indexPath, (err) => {
    if (err) {
      res.status(200).send(`
        <!DOCTYPE html>
        <html>
          <head><title>ApexPlay Gaming Café Management API</title></head>
          <body style="background:#0b0f19; color:#f8fafc; font-family:sans-serif; padding:40px;">
            <h1 style="color:#06b6d4;">ApexPlay Gaming Café Management Server</h1>
            <p>API Server is running on port ${PORT}.</p>
            <p>To run the frontend, start Vite dev server: <code>cd client && npm run dev</code></p>
          </body>
        </html>
      `);
    }
  });
});

// Periodic heartbeat / timer tick broadcast (every 1 second)
setInterval(() => {
  broadcast(JSON.stringify({
    type: 'TIMER_TICK',
    serverTime: new Date().toISOString()
  }));
}, 1000);

// Initialize DB and start server
async function start() {
  try {
    await getDb();
    await seedDatabase();

    // Helper to find local IPv4 addresses for LAN/client laptops
    let lanIp = 'localhost';
    try {
      const interfaces = os.networkInterfaces();
      if (interfaces) {
        for (const name of Object.keys(interfaces)) {
          const list = interfaces[name];
          if (Array.isArray(list)) {
            for (const net of list) {
              if ((net.family === 'IPv4' || net.family === 4) && !net.internal) {
                lanIp = net.address;
                break;
              }
            }
          }
        }
      }
    } catch (e) {
      lanIp = 'localhost';
    }

    server.listen(PORT, '0.0.0.0', () => {
      console.log(`\n======================================================`);
      console.log(`🎮 ApexPlay Gaming Café Management System Server`);
      console.log(`🚀 Local Host:   http://localhost:${PORT}`);
      console.log(`💻 Client Laptop: http://${lanIp}:${PORT}`);
      console.log(`⚡ WebSocket:     ws://${lanIp}:${PORT}`);
      console.log(`======================================================\n`);
    });
  } catch (err) {
    console.error('Failed to start ApexPlay server:', err);
    process.exit(1);
  }
}

start();
