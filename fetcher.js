// backend/fetcher.js — Main data fetching engine
// Fetches from RSS feeds and scrapes regulatory websites
// Can be run standalone (node backend/fetcher.js --once) or used by server

require('dotenv').config();
const RSSParser = require('rss-parser');
const axios = require('axios');
const cheerio = require('cheerio');
const crypto = require('crypto');
const { insertMany, logFetch } = require('./db');
const sources = require('./sources');
const { classify, matchesFilter, inferType } = require('./classifier');

const TIMEOUT = parseInt(process.env.REQUEST_TIMEOUT) || 15000;
const USER_AGENT = process.env.USER_AGENT || 'EnergyPulse/1.0 (Energy Law Policy Tracker)';

const rssParser = new RSSParser({
  timeout: TIMEOUT,
  headers: { 'User-Agent': USER_AGENT },
  customFields: {
    item: [['dc:creator', 'creator'], ['content:encoded', 'contentEncoded']],
  },
});

// Generate deterministic ID from URL or title
function makeId(url, title) {
  const input = url || title || `${Date.now()}-${Math.random()}`;
  return crypto.createHash('md5').update(input).digest('hex').slice(0, 16);
}

// Extract clean text excerpt from HTML
function extractExcerpt(html, maxLen = 300) {
  if (!html) return '';
  const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  if (text.length <= maxLen) return text;
  return text.slice(0, maxLen).replace(/\s\S*$/, '') + '…';
}

// Parse a date string into YYYY-MM-DD, returns today if unparseable
function parseDate(dateStr) {
  if (!dateStr) return new Date().toISOString().slice(0, 10);
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return new Date().toISOString().slice(0, 10);
  return d.toISOString().slice(0, 10);
}

// ============================================================
// RSS Feed Fetcher
// ============================================================
async function fetchRSS(source) {
  const articles = [];

  const urls = [source.url, ...(source.alternateUrls || [])];

  for (const url of urls) {
    try {
      const feed = await rssParser.parseURL(url);

      for (const item of feed.items || []) {
        const title = (item.title || '').trim();
        const link = item.link || item.guid || '';
        const excerpt = extractExcerpt(item.contentSnippet || item.contentEncoded || item.content || item.summary || '');
        const body = extractExcerpt(item.contentEncoded || item.content || item.summary || '', 1000);
        const date = parseDate(item.pubDate || item.isoDate);

        // Apply keyword filter if present
        if (source.filterKeywords && !matchesFilter(title, excerpt, source.filterKeywords)) {
          continue;
        }

        const category = classify(title, excerpt, source.defaultCategory);
        const type = source.articleType || inferType(title, source.name);

        articles.push({
          id: makeId(link, title),
          title,
          excerpt,
          body,
          url: link,
          source: source.name,
          source_type: source.sourceType,
          category,
          jurisdiction: source.jurisdiction,
          type,
          date,
        });
      }
    } catch (err) {
      console.error(`  [RSS ERROR] ${source.name} @ ${url}: ${err.message}`);
      // If RSS fails and there's a fallback scrape, try that
      if (source.fallbackType === 'scrape' && source.fallbackUrl) {
        try {
          const scraped = await fetchScrape({ ...source, url: source.fallbackUrl, type: 'scrape' });
          articles.push(...scraped);
        } catch (e2) {
          console.error(`  [SCRAPE FALLBACK ERROR] ${source.name}: ${e2.message}`);
        }
      }
    }
  }

  return articles;
}

// ============================================================
// Web Scraper
// ============================================================
async function fetchScrape(source) {
  const articles = [];
  const urls = [source.url, ...(source.alternateUrls || [])];
  const sel = source.selectors || {};

  for (const url of urls) {
    try {
      const resp = await axios.get(url, {
        timeout: TIMEOUT,
        headers: {
          'User-Agent': USER_AGENT,
          'Accept': 'text/html,application/xhtml+xml',
        },
        maxRedirects: 5,
      });

      const $ = cheerio.load(resp.data);
      const listSelector = sel.list || 'table tr, .list-group-item, ul li';

      $(listSelector).each((i, el) => {
        try {
          const $el = $(el);

          // Find title
          let title = '';
          if (sel.title) {
            const titleEl = $el.find(sel.title).first();
            title = titleEl.text().trim() || $el.text().trim();
          } else {
            title = $el.text().trim();
          }

          // Skip empty or header rows
          if (!title || title.length < 10 || title.length > 500) return;
          if (title.toLowerCase().includes('sl no') || title.toLowerCase().includes('serial')) return;

          // Find link
          let link = '';
          const linkEl = $el.find('a').first();
          if (linkEl.length) {
            link = linkEl.attr('href') || '';
            // Make absolute URL
            if (link && !link.startsWith('http')) {
              try {
                link = new URL(link, url).href;
              } catch (e) {
                link = url;
              }
            }
          }
          if (!link) link = url;

          // Find date
          let dateStr = '';
          if (sel.date) {
            dateStr = $el.find(sel.date).first().text().trim();
          }
          const date = parseDate(dateStr);

          // Clean title (remove excess whitespace, dates embedded in title)
          title = title.replace(/\s+/g, ' ').slice(0, 300);

          const category = classify(title, '', source.defaultCategory || source.category);
          const type = source.articleType || inferType(title, source.name);

          articles.push({
            id: makeId(link, title),
            title,
            excerpt: title,
            body: '',
            url: link,
            source: source.name,
            source_type: source.sourceType,
            category,
            jurisdiction: source.jurisdiction,
            type,
            date,
          });
        } catch (itemErr) {
          // Skip individual item errors
        }
      });
    } catch (err) {
      console.error(`  [SCRAPE ERROR] ${source.name} @ ${url}: ${err.message}`);
    }
  }

  return articles;
}

// ============================================================
// Main Fetch All
// ============================================================
async function fetchAll() {
  console.log('\n========================================');
  console.log(`EnergyPulse Fetch — ${new Date().toISOString()}`);
  console.log('========================================\n');

  const allSourceGroups = [
    { name: 'India Regulatory', items: sources.india_regulatory },
    { name: 'India SERC', items: sources.india_serc },
    { name: 'India News', items: sources.india_news },
    { name: 'India Think Tanks', items: sources.india_thinktank },
    { name: 'World News', items: sources.world_news },
    { name: 'World Think Tanks', items: sources.world_thinktank },
  ];

  let totalAdded = 0;
  let totalErrors = 0;

  for (const group of allSourceGroups) {
    console.log(`\n--- ${group.name} ---`);

    for (const source of group.items) {
      try {
        console.log(`  Fetching: ${source.name}...`);

        let articles = [];
        if (source.type === 'rss') {
          articles = await fetchRSS(source);
        } else if (source.type === 'scrape') {
          articles = await fetchScrape(source);
        }

        if (articles.length > 0) {
          const added = insertMany(articles);
          totalAdded += added;
          console.log(`  ✓ ${source.name}: ${articles.length} fetched, ${added} new`);
          logFetch.run({ source_name: source.name, status: 'success', articles_added: added, error: null });
        } else {
          console.log(`  ○ ${source.name}: no articles found`);
          logFetch.run({ source_name: source.name, status: 'empty', articles_added: 0, error: null });
        }
      } catch (err) {
        totalErrors++;
        console.error(`  ✗ ${source.name}: ${err.message}`);
        logFetch.run({ source_name: source.name, status: 'error', articles_added: 0, error: err.message });
      }

      // Small delay between sources to be polite
      await new Promise(r => setTimeout(r, 500));
    }
  }

  console.log(`\n========================================`);
  console.log(`Done: ${totalAdded} new articles, ${totalErrors} errors`);
  console.log(`========================================\n`);

  return { totalAdded, totalErrors };
}

// ---- Run standalone ----
if (require.main === module) {
  fetchAll().then(({ totalAdded, totalErrors }) => {
    console.log(`Fetch complete. Added: ${totalAdded}, Errors: ${totalErrors}`);
    process.exit(totalErrors > 0 ? 1 : 0);
  }).catch(err => {
    console.error('Fatal fetch error:', err);
    process.exit(1);
  });
}

module.exports = { fetchAll };
