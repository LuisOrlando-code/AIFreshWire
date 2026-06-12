import fs from 'node:fs';

const envPath = '.env.local';

if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z0-9_]+)=(.*)$/);
    if (match && !process.env[match[1]]) {
      process.env[match[1]] = match[2].trim().replace(/^['"]|['"]$/g, '');
    }
  }
}

const baseUrl = process.env.AIFRESHWIRE_BASE_URL || 'http://127.0.0.1:3000';
const secret = process.env.CRON_SECRET || process.env.INGEST_SECRET;

if (!secret) {
  console.error('CRON_SECRET or INGEST_SECRET is required to refresh news.');
  process.exit(1);
}

const response = await fetch(`${baseUrl.replace(/\/$/, '')}/api/ingest`, {
  method: 'GET',
  headers: {
    Authorization: `Bearer ${secret}`,
  },
});

const body = await response.text();

if (!response.ok) {
  console.error(`News refresh failed with HTTP ${response.status}: ${body}`);
  process.exit(1);
}

console.log(body);
