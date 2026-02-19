// backend/sources.js — All feed and scrape source definitions
// Each source has: name, type (rss|scrape), url, and classification metadata

module.exports = {

  // =========================================================
  // INDIA — Regulatory Sources
  // =========================================================
  india_regulatory: [
    {
      name: 'CERC',
      type: 'scrape',
      url: 'https://cercind.gov.in/orders.html',
      alternateUrls: [
        'https://cercind.gov.in/regulations.html',
        'https://cercind.gov.in/draft_regulations.html'
      ],
      sourceType: 'regulatory',
      category: 'energy',
      jurisdiction: 'india',
      articleType: 'Order',
      selectors: {
        list: 'table tr, .list-group-item, ul li a',
        title: 'a',
        link: 'a',
        date: 'td:last-child, .date, span'
      }
    },
    {
      name: 'Ministry of Power',
      type: 'scrape',
      url: 'https://powermin.gov.in/en/content/acts-and-regulations',
      alternateUrls: [
        'https://powermin.gov.in/en/content/whats-new',
        'https://powermin.gov.in/en/content/circulars-and-notifications'
      ],
      sourceType: 'regulatory',
      category: 'energy',
      jurisdiction: 'india',
      articleType: 'Notice',
      selectors: {
        list: '.view-content .views-row, table tr',
        title: 'a, .views-field-title',
        link: 'a',
        date: '.views-field-created, .date-display-single, td:last-child'
      }
    },
    {
      name: 'MNRE',
      type: 'scrape',
      url: 'https://mnre.gov.in/notifications',
      alternateUrls: [
        'https://mnre.gov.in/circulars',
        'https://mnre.gov.in/order'
      ],
      sourceType: 'regulatory',
      category: 'energy',
      jurisdiction: 'india',
      articleType: 'Notice',
      selectors: {
        list: 'table tbody tr, .view-content .views-row',
        title: 'a, td:first-child',
        link: 'a',
        date: 'td:nth-child(2), .date'
      }
    },
    {
      name: 'MoEFCC',
      type: 'scrape',
      url: 'https://moef.gov.in/en/rules-and-regulations/',
      alternateUrls: [
        'https://moef.gov.in/en/notifications/',
        'https://parivesh.nic.in/'
      ],
      sourceType: 'regulatory',
      category: 'climate',
      jurisdiction: 'india',
      articleType: 'Notification',
      selectors: {
        list: '.entry-content li, table tr, .views-row',
        title: 'a',
        link: 'a',
        date: '.date, td:last-child'
      }
    },
  ],

  // =========================================================
  // INDIA — SERC Tariff Orders
  // =========================================================
  india_serc: [
    {
      name: 'MERC',
      type: 'scrape',
      url: 'https://merc.gov.in/orders-and-regulations/',
      sourceType: 'tariff',
      category: 'energy',
      jurisdiction: 'india',
      articleType: 'Tariff Order',
      selectors: { list: 'table tr, .order-list li', title: 'a', link: 'a', date: 'td:last-child' }
    },
    {
      name: 'RERC',
      type: 'scrape',
      url: 'https://rerc.rajasthan.gov.in/orders',
      sourceType: 'tariff',
      category: 'energy',
      jurisdiction: 'india',
      articleType: 'Tariff Order',
      selectors: { list: 'table tr, .list-group-item', title: 'a', link: 'a', date: 'td:last-child' }
    },
    {
      name: 'TNERC',
      type: 'scrape',
      url: 'http://www.tnerc.gov.in/Orders.html',
      sourceType: 'tariff',
      category: 'energy',
      jurisdiction: 'india',
      articleType: 'Tariff Order',
      selectors: { list: 'table tr', title: 'a, td:first-child', link: 'a', date: 'td:last-child' }
    },
    {
      name: 'KERC',
      type: 'scrape',
      url: 'https://kerc.karnataka.gov.in/english',
      sourceType: 'tariff',
      category: 'energy',
      jurisdiction: 'india',
      articleType: 'Tariff Order',
      selectors: { list: 'table tr, .list-group-item', title: 'a', link: 'a', date: 'td:last-child' }
    },
    {
      name: 'GERC',
      type: 'scrape',
      url: 'https://www.gercin.org/orders/',
      sourceType: 'tariff',
      category: 'energy',
      jurisdiction: 'india',
      articleType: 'Tariff Order',
      selectors: { list: 'table tr', title: 'a', link: 'a', date: 'td:last-child' }
    },
    {
      name: 'APERC',
      type: 'scrape',
      url: 'https://aperc.gov.in/orders.aspx',
      sourceType: 'tariff',
      category: 'energy',
      jurisdiction: 'india',
      articleType: 'Tariff Order',
      selectors: { list: 'table tr', title: 'a', link: 'a', date: 'td:last-child' }
    },
    {
      name: 'UPERC',
      type: 'scrape',
      url: 'https://www.uperc.org/orders',
      sourceType: 'tariff',
      category: 'energy',
      jurisdiction: 'india',
      articleType: 'Tariff Order',
      selectors: { list: 'table tr', title: 'a', link: 'a', date: 'td:last-child' }
    },
    {
      name: 'MPERC',
      type: 'scrape',
      url: 'https://mperc.in/content/orders.aspx',
      sourceType: 'tariff',
      category: 'energy',
      jurisdiction: 'india',
      articleType: 'Tariff Order',
      selectors: { list: 'table tr', title: 'a', link: 'a', date: 'td:last-child' }
    },
  ],

  // =========================================================
  // INDIA — News (RSS Feeds)
  // =========================================================
  india_news: [
    {
      name: 'Mercom India',
      type: 'rss',
      url: 'https://mercomindia.com/feed/',
      sourceType: 'news',
      defaultCategory: 'energy',
      jurisdiction: 'india',
      articleType: 'News'
    },
    {
      name: 'Saur Energy',
      type: 'rss',
      url: 'https://www.saurenergy.com/feed',
      sourceType: 'news',
      defaultCategory: 'energy',
      jurisdiction: 'india',
      articleType: 'News'
    },
    {
      name: 'PowerLine',
      type: 'rss',
      url: 'https://powerline.net.in/feed/',
      sourceType: 'news',
      defaultCategory: 'energy',
      jurisdiction: 'india',
      articleType: 'News'
    },
    {
      name: 'Down to Earth',
      type: 'rss',
      url: 'https://www.downtoearth.org.in/rss/energy',
      alternateUrls: ['https://www.downtoearth.org.in/rss/climate-change'],
      sourceType: 'news',
      defaultCategory: 'climate',
      jurisdiction: 'india',
      articleType: 'News'
    },
    {
      name: 'Solar PV Magazine India',
      type: 'rss',
      url: 'https://www.pv-magazine-india.com/feed/',
      sourceType: 'news',
      defaultCategory: 'energy',
      jurisdiction: 'india',
      articleType: 'News'
    },
    {
      name: 'ETEnergyworld',
      type: 'rss',
      url: 'https://energy.economictimes.indiatimes.com/rss/topstories',
      sourceType: 'news',
      defaultCategory: 'energy',
      jurisdiction: 'india',
      articleType: 'News'
    },
    {
      name: 'Mongabay India',
      type: 'rss',
      url: 'https://india.mongabay.com/feed/',
      sourceType: 'news',
      defaultCategory: 'climate',
      jurisdiction: 'india',
      articleType: 'News'
    },
    {
      name: 'LiveMint Energy',
      type: 'rss',
      url: 'https://www.livemint.com/rss/industry',
      sourceType: 'news',
      defaultCategory: 'energy',
      jurisdiction: 'india',
      articleType: 'News',
      filterKeywords: ['energy', 'power', 'solar', 'wind', 'electricity', 'renewable', 'coal', 'hydrogen', 'battery', 'grid', 'DISCOM', 'tariff']
    },
  ],

  // =========================================================
  // INDIA — Think Tanks (RSS + Scrape)
  // =========================================================
  india_thinktank: [
    {
      name: 'CEEW',
      type: 'rss',
      url: 'https://www.ceew.in/feed',
      fallbackType: 'scrape',
      fallbackUrl: 'https://www.ceew.in/publications',
      sourceType: 'thinktank',
      defaultCategory: 'energy',
      jurisdiction: 'india',
      articleType: 'Report',
      selectors: { list: '.views-row, .publication-item', title: 'a, h3', link: 'a', date: '.date' }
    },
    {
      name: 'TERI',
      type: 'scrape',
      url: 'https://www.teriin.org/research-papers',
      alternateUrls: ['https://www.teriin.org/events'],
      sourceType: 'thinktank',
      defaultCategory: 'energy',
      jurisdiction: 'india',
      articleType: 'Report',
      selectors: { list: '.views-row, .node-teaser', title: 'a, h2 a', link: 'a', date: '.date-display-single' }
    },
    {
      name: 'CSE',
      type: 'rss',
      url: 'https://www.cseindia.org/feed',
      fallbackType: 'scrape',
      fallbackUrl: 'https://www.cseindia.org/page/reports',
      sourceType: 'thinktank',
      defaultCategory: 'climate',
      jurisdiction: 'india',
      articleType: 'Report',
      selectors: { list: '.list-group-item, .report-item', title: 'a', link: 'a', date: '.date' }
    },
    {
      name: 'ORF',
      type: 'rss',
      url: 'https://www.orfonline.org/feed',
      sourceType: 'thinktank',
      defaultCategory: 'energy',
      jurisdiction: 'india',
      articleType: 'Paper',
      filterKeywords: ['energy', 'climate', 'renewable', 'solar', 'power', 'electricity', 'carbon', 'emissions', 'hydrogen', 'net zero']
    },
    {
      name: 'Shakti Foundation',
      type: 'scrape',
      url: 'https://shaktifoundation.in/reports/',
      alternateUrls: ['https://shaktifoundation.in/events/'],
      sourceType: 'thinktank',
      defaultCategory: 'energy',
      jurisdiction: 'india',
      articleType: 'Report',
      selectors: { list: '.post-item, article', title: 'a, h2 a', link: 'a', date: '.date, time' }
    },
    {
      name: 'Prayas Energy Group',
      type: 'scrape',
      url: 'https://www.prayaspune.org/peg/publications.html',
      sourceType: 'thinktank',
      defaultCategory: 'energy',
      jurisdiction: 'india',
      articleType: 'Report',
      selectors: { list: '.list-group-item, .publication', title: 'a', link: 'a', date: '.date' }
    },
    {
      name: 'IISD',
      type: 'rss',
      url: 'https://www.iisd.org/feed',
      sourceType: 'thinktank',
      defaultCategory: 'climate',
      jurisdiction: 'india',
      articleType: 'Report',
      filterKeywords: ['india', 'south asia', 'energy subsidy', 'fossil fuel']
    },
  ],

  // =========================================================
  // WORLD — News (RSS Feeds)
  // =========================================================
  world_news: [
    {
      name: 'Reuters Energy',
      type: 'rss',
      url: 'https://www.reuters.com/business/energy/rss',
      sourceType: 'news',
      defaultCategory: 'energy',
      jurisdiction: 'world',
      articleType: 'News'
    },
    {
      name: 'Bloomberg NEF',
      type: 'rss',
      url: 'https://about.bnef.com/feed/',
      sourceType: 'news',
      defaultCategory: 'energy',
      jurisdiction: 'world',
      articleType: 'News'
    },
    {
      name: 'Carbon Brief',
      type: 'rss',
      url: 'https://www.carbonbrief.org/feed',
      sourceType: 'news',
      defaultCategory: 'climate',
      jurisdiction: 'world',
      articleType: 'News'
    },
    {
      name: 'PV Magazine',
      type: 'rss',
      url: 'https://www.pv-magazine.com/feed/',
      sourceType: 'news',
      defaultCategory: 'energy',
      jurisdiction: 'world',
      articleType: 'News'
    },
    {
      name: 'Energy Monitor',
      type: 'rss',
      url: 'https://www.energymonitor.ai/feed/',
      sourceType: 'news',
      defaultCategory: 'energy',
      jurisdiction: 'world',
      articleType: 'News'
    },
    {
      name: 'The Guardian Climate',
      type: 'rss',
      url: 'https://www.theguardian.com/environment/climate-crisis/rss',
      sourceType: 'news',
      defaultCategory: 'climate',
      jurisdiction: 'world',
      articleType: 'News'
    },
    {
      name: 'CleanTechnica',
      type: 'rss',
      url: 'https://cleantechnica.com/feed/',
      sourceType: 'news',
      defaultCategory: 'energy',
      jurisdiction: 'world',
      articleType: 'News'
    },
    {
      name: 'Utility Dive',
      type: 'rss',
      url: 'https://www.utilitydive.com/feeds/news/',
      sourceType: 'news',
      defaultCategory: 'energy',
      jurisdiction: 'world',
      articleType: 'News'
    },
    {
      name: 'Recharge News',
      type: 'rss',
      url: 'https://www.rechargenews.com/rss',
      sourceType: 'news',
      defaultCategory: 'energy',
      jurisdiction: 'world',
      articleType: 'News'
    },
  ],

  // =========================================================
  // WORLD — Think Tanks (RSS)
  // =========================================================
  world_thinktank: [
    {
      name: 'IEA',
      type: 'rss',
      url: 'https://www.iea.org/rss/news',
      sourceType: 'thinktank',
      defaultCategory: 'energy',
      jurisdiction: 'world',
      articleType: 'Report'
    },
    {
      name: 'IRENA',
      type: 'rss',
      url: 'https://www.irena.org/rss',
      fallbackType: 'scrape',
      fallbackUrl: 'https://www.irena.org/Publications',
      sourceType: 'thinktank',
      defaultCategory: 'energy',
      jurisdiction: 'world',
      articleType: 'Report',
      selectors: { list: '.publication-item, .views-row', title: 'a, h3', link: 'a', date: '.date' }
    },
    {
      name: 'Ember',
      type: 'rss',
      url: 'https://ember-climate.org/feed/',
      sourceType: 'thinktank',
      defaultCategory: 'energy',
      jurisdiction: 'world',
      articleType: 'Report'
    },
    {
      name: 'RMI',
      type: 'rss',
      url: 'https://rmi.org/feed/',
      sourceType: 'thinktank',
      defaultCategory: 'energy',
      jurisdiction: 'world',
      articleType: 'Report',
      filterKeywords: ['energy', 'climate', 'electricity', 'grid', 'coal', 'renewable', 'battery', 'transport', 'building']
    },
    {
      name: 'WRI',
      type: 'rss',
      url: 'https://www.wri.org/feed',
      sourceType: 'thinktank',
      defaultCategory: 'climate',
      jurisdiction: 'world',
      articleType: 'Paper',
      filterKeywords: ['energy', 'climate', 'carbon', 'emissions', 'renewable', 'forest', 'finance']
    },
    {
      name: 'BNEF',
      type: 'rss',
      url: 'https://about.bnef.com/feed/',
      sourceType: 'thinktank',
      defaultCategory: 'energy',
      jurisdiction: 'world',
      articleType: 'Report'
    },
    {
      name: 'Nature Energy',
      type: 'rss',
      url: 'https://www.nature.com/nenergy.rss',
      sourceType: 'thinktank',
      defaultCategory: 'energy',
      jurisdiction: 'world',
      articleType: 'Paper'
    },
    {
      name: 'Energy Policy (Elsevier)',
      type: 'rss',
      url: 'https://rss.sciencedirect.com/publication/science/03014215',
      sourceType: 'thinktank',
      defaultCategory: 'energy',
      jurisdiction: 'world',
      articleType: 'Paper'
    },
  ],
};
