// scripts/setup.js — First-time setup
const fs = require('fs');
const path = require('path');

console.log('⚡ EnergyPulse Setup\n');

// 1. Create .env from example if not exists
const envPath = path.join(__dirname, '..', '.env');
const envExample = path.join(__dirname, '..', '.env.example');
if (!fs.existsSync(envPath) && fs.existsSync(envExample)) {
  fs.copyFileSync(envExample, envPath);
  console.log('✓ Created .env from .env.example');
} else if (fs.existsSync(envPath)) {
  console.log('○ .env already exists, skipping');
} else {
  console.log('✗ .env.example not found');
}

// 2. Create data directory
const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
  console.log('✓ Created data/ directory');
} else {
  console.log('○ data/ directory already exists');
}

// 3. Create .gitignore
const gitignore = `node_modules/
data/
.env
*.db
*.db-wal
*.db-shm
`;
const gitignorePath = path.join(__dirname, '..', '.gitignore');
if (!fs.existsSync(gitignorePath)) {
  fs.writeFileSync(gitignorePath, gitignore);
  console.log('✓ Created .gitignore');
}

console.log('\n✅ Setup complete! Run these commands:');
console.log('   npm install');
console.log('   npm start');
console.log('\nThe server will:');
console.log('  1. Start on http://localhost:3000');
console.log('  2. Run an initial fetch from all sources');
console.log('  3. Auto-fetch every 2 hours (configurable in .env)\n');
