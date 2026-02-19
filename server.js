// backend/server.js — Express API + Cron scheduler + Static frontend
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cron = require('node-cron');
const path = require('path');
const { getArticles, getStats, getLastFetch } = require('./db');
const { fetchAll } = require('./fetcher');

const app = express();
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const FETCH_CRON = process.env.FETCH_CRON || '0 */2 * * *'; // every 2 hours

app.use(cors());
app.use(express.json());

// ---- Serve Frontend ----
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// ---- API Routes ----

// GET /api/articles — main listing endpoint
app.get('/api/articles', (req, res) => {
  try {
    const { jurisdiction, category, sourceType, source, search, limit, offset } = req.query;
    const result = getArticles({
      jurisdiction,
      category,
      sourceType,
      source,
      search,
      limit: parseInt(limit) || 100,
      offset: parseInt(offset) || 0,
    });
    res.json(result);
  } catch (err) {
    console.error('API error /api/articles:', err.message);
    res.status(500).json({ error: 'Failed to fetch articles' });
  }
});

// GET /api/stats — dashboard stats
app.get('/api/stats', (req, res) => {
  try {
    const { jurisdiction } = req.query;
    const stats = getStats(jurisdiction);
    res.json(stats);
  } catch (err) {
    console.error('API error /api/stats:', err.message);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// GET /api/sources — list available sources
app.get('/api/sources', (req, res) => {
  const sources = require('./sources');
  const allSources = [];
  for (const [group, items] of Object.entries(sources)) {
    for (const s of items) {
      allSources.push({
        name: s.name,
        group,
        type: s.type,
        sourceType: s.sourceType,
        jurisdiction: s.jurisdiction,
        url: s.url,
      });
    }
  }
  res.json(allSources);
});

// GET /api/fetch-log — recent fetch history
app.get('/api/fetch-log', (req, res) => {
  try {
    const log = getLastFetch();
    res.json(log);
  } catch (err) {
    res.status(500).json({ error: 'Failed to get fetch log' });
  }
});

// POST /api/fetch — manually trigger a fetch
app.post('/api/fetch', async (req, res) => {
  try {
    console.log('Manual fetch triggered via API');
    const result = await fetchAll();
    res.json({ success: true, ...result });
  } catch (err) {
    console.error('Manual fetch error:', err.message);
    res.status(500).json({ error: 'Fetch failed', message: err.message });
  }
});

// GET /api/health — health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ---- Catch-all: serve frontend ----
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
});

// ---- Cron Job ----
if (cron.validate(FETCH_CRON)) {
  cron.schedule(FETCH_CRON, async () => {
    console.log(`[CRON] Scheduled fetch starting at ${new Date().toISOString()}`);
    try {
      await fetchAll();
    } catch (err) {
      console.error('[CRON] Fetch failed:', err.message);
    }
  });
  console.log(`Fetch scheduled: ${FETCH_CRON}`);
} else {
  console.warn(`Invalid cron expression: ${FETCH_CRON}, skipping scheduler`);
}

// ---- Start Server ----
app.listen(PORT, HOST, async () => {
  console.log(`
  ╔═══════════════════════════════════════════╗
  ║  ⚡ EnergyPulse Server Running            ║
  ║  http://${HOST}:${PORT}                     ║
  ║  API: http://${HOST}:${PORT}/api/articles   ║
  ║  Cron: ${FETCH_CRON}                       ║
  ╚═══════════════════════════════════════════╝
  `);

  // Run initial fetch on startup
  console.log('Running initial fetch...');
  try {
    await fetchAll();
    console.log('Initial fetch complete.');
  } catch (err) {
    console.error('Initial fetch failed:', err.message);
    console.log('Server is running — will retry on next cron cycle.');
  }
});
