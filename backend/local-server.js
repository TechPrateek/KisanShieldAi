const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

// Load .env from project root if present without extra dependencies
function loadEnvFile() {
  const envPath = path.join(__dirname, '..', '.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

loadEnvFile();

const weatherFn = require('./functions/weather');
const riskFn = require('./functions/risk');
const assistantFn = require('./functions/assistant');
const farmsFn = require('./functions/farms');
const alertsFn = require('./functions/alerts');
const { jsonResponse, errorResponse } = require('./services/validation');

const PORT = Number(process.env.PORT || 3001);
const RATE_LIMIT_MAX = Number(process.env.RATE_LIMIT_MAX_PER_MIN || 120);
const rateBuckets = new Map();

function checkRateLimit(ip) {
  const now = Date.now();
  const entry = rateBuckets.get(ip) || { count: 0, resetAt: now + 60_000 };
  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + 60_000;
  }
  entry.count += 1;
  rateBuckets.set(ip, entry);
  return entry.count <= RATE_LIMIT_MAX;
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > 1_048_576) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

async function routeRequest(req, res) {
  const start = Date.now();
  const ip = req.socket?.remoteAddress || '127.0.0.1';
  if (!checkRateLimit(ip)) {
    const out = errorResponse(429, 'Too many requests. Please try again shortly.', 'RATE_LIMITED');
    res.writeHead(out.statusCode, out.headers);
    res.end(out.body);
    return;
  }

  const parsedUrl = new URL(req.url || '/', `http://localhost:${PORT}`);
  const pathname = parsedUrl.pathname;
  const queryStringParameters = Object.fromEntries(parsedUrl.searchParams.entries());
  const body = req.method === 'POST' || req.method === 'PUT' ? await readBody(req) : '';

  const event = {
    httpMethod: req.method,
    path: pathname,
    rawPath: pathname,
    headers: req.headers,
    queryStringParameters,
    body,
    pathParameters: {},
  };

  let result;
  if (req.method === 'OPTIONS') {
    result = jsonResponse(204, {});
  } else if (pathname === '/api/health') {
    result = jsonResponse(200, {
      status: 'ok',
      mode: 'local-nodejs',
      awsServices: {
        bedrockEnabled: process.env.ENABLE_BEDROCK === 'true',
        dynamoEnabled: process.env.ENABLE_DYNAMODB === 'true',
        snsEnabled: process.env.ENABLE_SNS === 'true',
      },
      timestamp: new Date().toISOString(),
    });
  } else if (pathname === '/api/weather' || pathname === '/api/geocode') {
    result = await weatherFn.handler(event);
  } else if (pathname.startsWith('/api/risk')) {
    result = await riskFn.handler(event);
  } else if (pathname === '/api/assistant') {
    result = await assistantFn.handler(event);
  } else if (pathname === '/api/farms' || pathname.startsWith('/api/farms/')) {
    const id = pathname.startsWith('/api/farms/') ? pathname.slice('/api/farms/'.length) : undefined;
    if (id) event.pathParameters = { id };
    result = await farmsFn.handler(event);
  } else if (pathname.startsWith('/api/alerts')) {
    result = await alertsFn.handler(event);
  } else {
    result = errorResponse(404, `Route not found: ${pathname}`, 'NOT_FOUND');
  }

  res.writeHead(result.statusCode, result.headers);
  res.end(result.body || '');

  const ms = Date.now() - start;
  console.log(`${new Date().toISOString()} ${req.method} ${pathname} -> ${result.statusCode} (${ms}ms)`);
}

function createServer() {
  return http.createServer((req, res) => {
    routeRequest(req, res).catch((err) => {
      console.error('Unhandled local server error:', err);
      const out = errorResponse(500, 'Internal server error', 'INTERNAL_ERROR');
      res.writeHead(out.statusCode, out.headers);
      res.end(out.body);
    });
  });
}

if (require.main === module) {
  const server = createServer();
  server.listen(PORT, () => {
    console.log(`KisanShield local API listening on http://127.0.0.1:${PORT}`);
    console.log(`Bedrock=${process.env.ENABLE_BEDROCK === 'true'} | DynamoDB=${process.env.ENABLE_DYNAMODB === 'true'} | SNS=${process.env.ENABLE_SNS === 'true'}`);
  });
}

module.exports = { createServer };
