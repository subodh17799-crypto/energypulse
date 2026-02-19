// backend/db.js — SQLite database layer
const path = require('path');
const Database = require('better-sqlite3');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', 'data', 'energypulse.db');

// Ensure data directory exists
const fs = require('fs');
const dir = path.dirname(DB_PATH);
if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

const db = new Database(DB_PATH);

// Enable WAL mode for better concurrent read/write
db.pragma('journal_mode = WAL');

// ---- Schema ----
db.exec(`
  CREATE TABLE IF NOT EXISTS articles (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    excerpt TEXT,
    body TEXT,
    url TEXT,
    source TEXT NOT NULL,
    source_type TEXT NOT NULL,
    category TEXT NOT NULL,
    jurisdiction TEXT NOT NULL,
    type TEXT,
    date TEXT NOT NULL,
    fetched_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(url)
  );

  CREATE INDEX IF NOT EXISTS idx_articles_date ON articles(date DESC);
  CREATE INDEX IF NOT EXISTS idx_articles_jurisdiction ON articles(jurisdiction);
  CREATE INDEX IF NOT EXISTS idx_articles_category ON articles(category);
  CREATE INDEX IF NOT EXISTS idx_articles_source ON articles(source);
  CREATE INDEX IF NOT EXISTS idx_articles_source_type ON articles(source_type);

  CREATE TABLE IF NOT EXISTS fetch_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    source_name TEXT NOT NULL,
    status TEXT NOT NULL,
    articles_added INTEGER DEFAULT 0,
    error TEXT,
    timestamp TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

// ---- Prepared Statements ----
const insertArticle = db.prepare(`
  INSERT OR IGNORE INTO articles (id, title, excerpt, body, url, source, source_type, category, jurisdiction, type, date)
  VALUES (@id, @title, @excerpt, @body, @url, @source, @source_type, @category, @jurisdiction, @type, @date)
`);

const insertMany = db.transaction((articles) => {
  let added = 0;
  for (const article of articles) {
    const result = insertArticle.run(article);
    if (result.changes > 0) added++;
  }
  return added;
});

const logFetch = db.prepare(`
  INSERT INTO fetch_log (source_name, status, articles_added, error)
  VALUES (@source_name, @status, @articles_added, @error)
`);

// ---- Query Helpers ----
function getArticles({ jurisdiction, category, sourceType, source, search, limit = 100, offset = 0 } = {}) {
  let where = [];
  let params = {};

  if (jurisdiction && jurisdiction !== 'all') {
    where.push('jurisdiction = @jurisdiction');
    params.jurisdiction = jurisdiction;
  }
  if (category && category !== 'all') {
    where.push('category = @category');
    params.category = category;
  }
  if (sourceType && sourceType !== 'all') {
    where.push('source_type = @sourceType');
    params.sourceType = sourceType;
  }
  if (source) {
    where.push('source = @source');
    params.source = source;
  }
  if (search) {
    where.push('(title LIKE @search OR excerpt LIKE @search OR source LIKE @search)');
    params.search = `%${search}%`;
  }

  const whereClause = where.length > 0 ? 'WHERE ' + where.join(' AND ') : '';
  params.limit = limit;
  params.offset = offset;

  const rows = db.prepare(`
    SELECT * FROM articles ${whereClause} ORDER BY date DESC LIMIT @limit OFFSET @offset
  `).all(params);

  const countRow = db.prepare(`
    SELECT COUNT(*) as total FROM articles ${whereClause}
  `).get(params);

  return { articles: rows, total: countRow.total };
}

function getStats(jurisdiction) {
  let where = '';
  let params = {};
  if (jurisdiction && jurisdiction !== 'all') {
    where = 'WHERE jurisdiction = @jurisdiction';
    params.jurisdiction = jurisdiction;
  }

  const total = db.prepare(`SELECT COUNT(*) as c FROM articles ${where}`).get(params).c;
  const energy = db.prepare(`SELECT COUNT(*) as c FROM articles ${where ? where + ' AND' : 'WHERE'} category = 'energy'`).get(params).c;
  const climate = db.prepare(`SELECT COUNT(*) as c FROM articles ${where ? where + ' AND' : 'WHERE'} category = 'climate'`).get(params).c;
  const regulatory = db.prepare(`SELECT COUNT(*) as c FROM articles ${where ? where + ' AND' : 'WHERE'} source_type = 'regulatory'`).get(params).c;
  const news = db.prepare(`SELECT COUNT(*) as c FROM articles ${where ? where + ' AND' : 'WHERE'} source_type = 'news'`).get(params).c;
  const thinktank = db.prepare(`SELECT COUNT(*) as c FROM articles ${where ? where + ' AND' : 'WHERE'} source_type = 'thinktank'`).get(params).c;
  const tariff = db.prepare(`SELECT COUNT(*) as c FROM articles ${where ? where + ' AND' : 'WHERE'} source_type = 'tariff'`).get(params).c;

  // Recent (last 7 days)
  const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10);
  const recent = db.prepare(`SELECT COUNT(*) as c FROM articles ${where ? where + ' AND' : 'WHERE'} date >= @weekAgo`).get({ ...params, weekAgo }).c;

  return { total, energy, climate, regulatory, news, thinktank, tariff, recentWeek: recent };
}

function getLastFetch() {
  return db.prepare('SELECT * FROM fetch_log ORDER BY timestamp DESC LIMIT 20').all();
}

module.exports = { db, insertMany, logFetch, getArticles, getStats, getLastFetch };
