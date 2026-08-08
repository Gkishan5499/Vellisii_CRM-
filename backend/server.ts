import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

// Resolve directory name safely for both ES modules and CommonJS
const currentDir = typeof __dirname !== 'undefined'
  ? __dirname
  : path.dirname(fileURLToPath((import.meta as any).url));

// Detect if running from the bundled server in dist/server.cjs
const isBundled = currentDir.endsWith('dist') || currentDir.endsWith('dist\\');
const rootDir = isBundled ? path.join(currentDir, '..') : currentDir;

const envPath = path.join(rootDir, '.env');
dotenv.config({ path: envPath });
dotenv.config(); // Fallback if any

import http from 'http';
import app from './app';
import { connectDatabase } from './config/database';
import { seedDatabase } from './config/seed';
import { initSocketServer } from './socket';
import { createServer as createViteServer } from 'vite';
import { notFound } from './middleware/notFound';
import { errorHandler } from './middleware/errorHandler';
import express from 'express';

async function startServer() {
  // 1. Connect to Database (handles falling back gracefully if disconnected)
  await connectDatabase();
  
  // Seed the database with initial dataset if empty
  await seedDatabase();

  const server = http.createServer(app);

  // 2. Initialize Realtime Socket.io Server
  initSocketServer(server);

  // 3. Integrate Frontend Dev Server / Static Ingress
  if (process.env.NODE_ENV !== 'production') {
    const viteConfigPath = path.join(rootDir, '..', 'frontend', 'vite.config.ts');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
      configFile: viteConfigPath
    });
    // Let Vite handle frontend routing & hot module replacement
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(rootDir, '..', 'frontend', 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res, next) => {
      // Direct API requests to fallback handler if not matched
      if (req.path.startsWith('/api')) {
        return next();
      }
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // 4. Centralized fallback routes
  app.use(notFound);
  app.use(errorHandler);

  const PORT = parseInt(process.env.PORT || '3000', 10);
  const HOST = process.env.HOST || '0.0.0.0';

  server.listen(PORT, HOST, () => {
    console.log(`🚀 Vellisii Portal Backend & Frontend running smoothly on port ${PORT}`);
    console.log(`🌐 Swagger documentation live at http://localhost:${PORT}/api/docs`);
  });
}

startServer().catch((error) => {
  console.error('💥 Critical error during full-stack startup sequence:', error);
});
