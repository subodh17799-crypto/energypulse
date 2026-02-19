// backend/classifier.js — Keyword-based article classification
// Classifies articles into 'energy' or 'climate' categories

const ENERGY_KEYWORDS = [
  'solar', 'wind', 'renewable', 'electricity', 'power plant', 'grid',
  'tariff', 'DISCOM', 'transmission', 'distribution', 'generation',
  'battery', 'energy storage', 'BESS', 'hydropower', 'nuclear',
  'offshore wind', 'onshore', 'rooftop solar', 'solar module',
  'inverter', 'EV charging', 'electric vehicle', 'smart grid',
  'smart meter', 'open access', 'power purchase', 'PPA',
  'energy transition', 'clean energy', 'green hydrogen',
  'electrolyzer', 'fuel cell', 'LNG', 'natural gas', 'coal power',
  'thermal power', 'power sector', 'utility', 'RPO',
  'renewable purchase obligation', 'net metering', 'gross metering',
  'energy efficiency', 'demand response', 'peak demand',
  'load shedding', 'power cut', 'blackout', 'frequency',
  'ancillary services', 'spinning reserve', 'merit order',
  'day-ahead market', 'real-time market', 'power exchange',
  'IEX', 'PXIL', 'cross-border electricity', 'interconnection',
  'SECI', 'NTPC', 'NHPC', 'PGCIL', 'power grid', 'CEA',
  'GW', 'MW', 'kWh', 'PLF', 'CUF', 'capacity addition',
  'commissioning', 'CERC', 'SERC', 'tariff order', 'ARR',
  'perovskite', 'silicon', 'photovoltaic', 'wind turbine',
  'offshore', 'floating solar', 'agrivoltaic', 'bifacial',
  'tracker', 'module', 'cell', 'wafer', 'polysilicon',
  'critical mineral', 'lithium', 'cobalt', 'rare earth',
  'energy security', 'energy access', 'electrification',
  'mini grid', 'microgrid', 'decentralized', 'off-grid',
  'subsidy', 'viability gap', 'PLI', 'DCR', 'BCD', 'ALMM',
  'manufacturing', 'gigafactory', 'supply chain',
];

const CLIMATE_KEYWORDS = [
  'climate change', 'global warming', 'greenhouse gas', 'GHG',
  'carbon', 'CO2', 'methane', 'emissions', 'net zero', 'net-zero',
  'decarbonization', 'decarbonisation', 'Paris Agreement',
  'UNFCCC', 'COP', 'NDC', 'nationally determined',
  'carbon market', 'carbon credit', 'carbon trading', 'ETS',
  'emission trading', 'CBAM', 'carbon border', 'carbon tax',
  'carbon capture', 'CCUS', 'CCS', 'carbon sequestration',
  'climate finance', 'green bond', 'ESG', 'sustainability',
  'climate adaptation', 'climate resilience', 'climate risk',
  'sea level rise', 'extreme weather', 'flood', 'drought',
  'heatwave', 'cyclone', 'disaster', 'vulnerability',
  'biodiversity', 'ecosystem', 'deforestation', 'reforestation',
  'afforestation', 'wetland', 'mangrove', 'coral',
  'wildlife', 'endangered species', 'conservation',
  'pollution', 'air quality', 'PM2.5', 'PM10', 'SO2', 'NOx',
  'environment', 'environmental clearance', 'EIA',
  'environmental impact', 'green tribunal', 'NGT',
  'waste management', 'circular economy', 'recycling',
  'plastic', 'e-waste', 'hazardous waste',
  'MoEFCC', 'EPA', 'IPCC', 'UNEP',
  'forest', 'land use', 'LULUCF', 'soil carbon',
  'just transition', 'loss and damage', 'climate justice',
  'climate action', 'sustainable development', 'SDG',
  'Ramsar', 'ozone', 'Montreal Protocol',
];

/**
 * Classify an article as 'energy' or 'climate' based on title + excerpt content.
 * Returns the category string.
 */
function classify(title, excerpt, defaultCategory) {
  const text = ((title || '') + ' ' + (excerpt || '')).toLowerCase();

  let energyScore = 0;
  let climateScore = 0;

  for (const kw of ENERGY_KEYWORDS) {
    if (text.includes(kw.toLowerCase())) energyScore++;
  }
  for (const kw of CLIMATE_KEYWORDS) {
    if (text.includes(kw.toLowerCase())) climateScore++;
  }

  // If both scores are 0, use default
  if (energyScore === 0 && climateScore === 0) {
    return defaultCategory || 'energy';
  }

  // Climate needs a stronger signal since energy is the broader bucket
  if (climateScore > energyScore * 1.2) return 'climate';
  if (energyScore > 0) return 'energy';
  return defaultCategory || 'energy';
}

/**
 * Check if an article matches a keyword filter (for sources that need filtering)
 */
function matchesFilter(title, excerpt, keywords) {
  if (!keywords || keywords.length === 0) return true;
  const text = ((title || '') + ' ' + (excerpt || '')).toLowerCase();
  return keywords.some(kw => text.includes(kw.toLowerCase()));
}

/**
 * Determine article type from title/content heuristics
 */
function inferType(title, source) {
  const t = (title || '').toLowerCase();
  if (t.includes('draft regulation') || t.includes('draft rule')) return 'Draft Regulation';
  if (t.includes('draft policy') || t.includes('draft guideline')) return 'Draft Policy';
  if (t.includes('notification') || t.includes('gazette')) return 'Notification';
  if (t.includes('tariff order') || t.includes('tariff determination')) return 'Tariff Order';
  if (t.includes('order') && !t.includes('order to')) return 'Order';
  if (t.includes('notice') || t.includes('circular')) return 'Notice';
  if (t.includes('report') || t.includes('analysis') || t.includes('review')) return 'Report';
  if (t.includes('paper') || t.includes('study') || t.includes('research')) return 'Paper';
  if (t.includes('event') || t.includes('conference') || t.includes('webinar') || t.includes('workshop')) return 'Event';
  return 'News';
}

module.exports = { classify, matchesFilter, inferType };
