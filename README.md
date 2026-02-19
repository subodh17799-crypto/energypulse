# ⚡ EnergyPulse — Auto-Updating Energy Law & Policy Tracker

A full-stack web application that automatically tracks and aggregates energy law, policy, and climate updates from India and around the world.

## What It Tracks

### 🇮🇳 India
| Category | Sources |
|----------|---------|
| **CERC** | Orders, draft regulations, tariff norms |
| **Ministry of Power** | Notices, draft regulations, policy documents |
| **MNRE** | Notifications, scheme guidelines, draft rules |
| **MoEFCC** | Environmental notifications, carbon market rules |
| **News** | Mercom India, Saur Energy, PowerLine, Down to Earth, Solar PV Magazine, ET Energyworld, LiveMint |
| **Think Tanks** | CEEW, TERI, CSE, ORF, Shakti Foundation, Prayas Energy, IEEFA India |
| **SERC Tariffs** | MERC, RERC, TNERC, KERC, GERC, UPERC, DERC, APERC |

### 🌍 World
| Category | Sources |
|----------|---------|
| **News** | Reuters Energy, Bloomberg NEF, Carbon Brief, The Guardian, PV Magazine, Energy Monitor, Utility Dive, Canary Media, CleanTechnica, Electrek |
| **Think Tanks** | IEA, IRENA, RMI, Ember, WRI, IISD, Energy Transition Commission |

### Classification
Every article is automatically classified as either **Energy & Electricity** or **Climate & Environment** using keyword-based analysis.

---

## Architecture

```
energypulse/
├── server/
│   ├── index.js          # Express API server
│   ├── fetcher.js        # RSS parser + HTML scraper engine
│   └── scheduler.js      # Cron-based auto-fetch scheduler
├── public/
│   └── index.html        # Frontend (single-file, self-contained)
├── scripts/
│   ├── setup-db.js       # Database initialization + source seeding
│   └── fetch-now.js      # Manual fetch trigger
├── data/                  # SQLite database (auto-created)
├── package.json
├── .env.example
└── README.md
```

**Stack:** Node.js + Express + SQLite (better-sqlite3) + RSS Parser + Cheerio + node-cron

---

## Setup & Run Locally

### Prerequisites
- **Node.js 18+** installed ([download](https://nodejs.org/))

### Steps

```bash
# 1. Clone or download this folder
cd energypulse

# 2. Install dependencies
npm install

# 3. Create environment file
cp .env.example .env

# 4. Initialize database (creates SQLite DB + seeds 40+ sources)
npm run setup

# 5. Start the server
npm start
```

The app will be running at **http://localhost:3000**

On startup, the server will:
1. Serve the frontend
2. Start the scheduler (fetches from all sources every 3 hours)
3. Run an initial fetch after 5 seconds

### Manual fetch
```bash
# Trigger a one-time fetch without starting the server
npm run fetch
```

---

## Deploy to Production

### Option A: Render.com (Recommended — Free Tier)

1. Push the code to a GitHub repository
2. Go to [render.com](https://render.com) → New → **Web Service**
3. Connect your GitHub repo
4. Settings:
   - **Build Command:** `npm install && npm run setup`
   - **Start Command:** `npm start`
   - **Environment:** Node
5. Add environment variable: `PORT=3000`
6. Deploy!

> ⚠️ Render's free tier spins down after inactivity. Use their **Starter plan ($7/mo)** for always-on.

### Option B: Railway.app

1. Push to GitHub
2. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
3. Railway auto-detects Node.js. Add:
   - **Build:** `npm install && npm run setup`
   - **Start:** `npm start`
4. It assigns a public URL automatically

### Option C: VPS (DigitalOcean, AWS, etc.)

```bash
# On your server:
git clone <your-repo-url>
cd energypulse
npm install
npm run setup
cp .env.example .env

# Run with PM2 for production
npm install -g pm2
pm2 start server/index.js --name energypulse
pm2 save
pm2 startup
```

### Custom Domain

After deploying, point your domain (e.g., `energypulse.in`) to your hosting provider:
- **Render/Railway:** Add custom domain in their dashboard, then set a CNAME record
- **VPS:** Use nginx as a reverse proxy + Let's Encrypt for SSL

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/articles` | Query articles with filters |
| GET | `/api/stats` | Dashboard statistics |
| GET | `/api/sources` | List all configured sources |
| GET | `/api/sources/:slug/status` | Source health + fetch logs |
| POST | `/api/fetch` | Trigger manual fetch |
| GET | `/api/fetch-log` | Recent fetch history |

### Query Parameters for `/api/articles`
| Param | Values | Description |
|-------|--------|-------------|
| `jurisdiction` | `india`, `world`, `all` | Filter by jurisdiction |
| `category` | `energy`, `climate`, `all` | Filter by topic |
| `source_type` | `regulatory`, `news`, `thinktank`, `tariff` | Filter by type |
| `source` | Source name (e.g., `CERC`) | Filter by specific source |
| `search` | Any text | Full-text search |
| `page` | Number | Pagination (default: 1) |
| `limit` | Number | Items per page (default: 50) |

---

## Adding New Sources

Edit `scripts/setup-db.js` and add to the `sources` array:

```js
['Source Name', 'source-slug', 'https://example.com/feed', null, 'rss', 'news', 'india', 'energy'],
//  name          slug           feed_url                    scrape_url  type   sourceType  jurisdiction  category
```

Then re-run: `npm run setup`

For HTML scraping sources, you may need to add a selector config in `server/fetcher.js` under `SCRAPE_CONFIGS`.

---

## Configuration

Edit `.env` to customize:

```bash
PORT=3000                    # Server port
FETCH_CRON="0 */3 * * *"    # Fetch schedule (every 3 hours)
REQUEST_TIMEOUT=15000        # HTTP timeout in ms
```

### Cron schedule examples
| Schedule | Cron |
|----------|------|
| Every hour | `0 * * * *` |
| Every 3 hours | `0 */3 * * *` |
| Every 6 hours | `0 */6 * * *` |
| Twice daily | `0 8,20 * * *` |
| Daily at 6 AM | `0 6 * * *` |

---

## License

MIT — use freely for personal or commercial purposes.
