import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { pool } from './src/config/db.js';
import authRoutes from './src/routes/auth.js';
import donorRoutes from './src/routes/donors.js';
import requestRoutes from './src/routes/requests.js';
import inventoryRoutes from './src/routes/inventory.js';
import campRoutes from './src/routes/camps.js';
import bankRoutes from './src/routes/banks.js';

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN?.split(',') || 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 250 }));
app.get('/api/health', async (_req, res) => {
  try { await pool.query('SELECT 1'); res.json({ status: 'ok', database: 'connected' }); }
  catch { res.status(503).json({ status: 'error', database: 'unavailable' }); }
});
app.use('/api/auth', authRoutes);
app.use('/api/donors', donorRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/camps', campRoutes);
app.use('/api/banks', bankRoutes);
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Unexpected server error' });
});
const port = Number(process.env.PORT || 5000);
app.listen(port, () => console.log(`Blood platform API running at http://localhost:${port}`));
