#!/usr/bin/env node
/**
 * Upload the built single-file bundle (dist/index.html) to Cloudflare R2
 * using its S3-compatible API with AWS Signature Version 4.
 *
 * Zero extra dependencies required (uses Node.js built-in crypto/fs/fetch + dotenv).
 *
 * Usage:
 *   npm run upload:r2
 *   npm run deploy:r2
 *   node upload-r2.mjs --key=tools/my-tool/index.html
 *   node upload-r2.mjs --file=dist/index.html --key=index.html --dry-run
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDirName = path.basename(__dirname);
const defaultObjectKey = rootDirName ? `${rootDirName}/index.html` : 'index.html';

// Load .env.local first, then .env (existing process.env values always take precedence)
for (const envFile of ['.env.local', '.env']) {
  const envPath = path.join(__dirname, envFile);
  if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath, override: false });
  }
}

function parseArgs(argv) {
  const result = {
    key: undefined,
    file: undefined,
    bucket: undefined,
    cacheControl: undefined,
    noPurge: false,
    dryRun: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      result.help = true;
    } else if (arg === '--dry-run') {
      result.dryRun = true;
    } else if (arg === '--no-purge') {
      result.noPurge = true;
    } else if (arg.startsWith('--key=')) {
      result.key = arg.slice('--key='.length);
    } else if (arg === '--key' && argv[i + 1]) {
      result.key = argv[++i];
    } else if (arg.startsWith('--file=')) {
      result.file = arg.slice('--file='.length);
    } else if (arg === '--file' && argv[i + 1]) {
      result.file = argv[++i];
    } else if (arg.startsWith('--bucket=')) {
      result.bucket = arg.slice('--bucket='.length);
    } else if (arg === '--bucket' && argv[i + 1]) {
      result.bucket = argv[++i];
    } else if (arg.startsWith('--cache-control=')) {
      result.cacheControl = arg.slice('--cache-control='.length);
    } else if (arg === '--cache-control' && argv[i + 1]) {
      result.cacheControl = argv[++i];
    } else if (!arg.startsWith('-') && !result.key) {
      result.key = arg;
    }
  }

  return result;
}

function printHelp() {
  console.log(`
Upload dist/index.html to Cloudflare R2

Usage:
  node upload-r2.mjs [object-key] [options]

Options:
  --key <path>            R2 object key (overrides R2_OBJECT_KEY, default: ${defaultObjectKey})
  --file <path>           Local file to upload (overrides R2_FILE_PATH, default: dist/index.html)
  --bucket <name>         R2 bucket name (overrides R2_BUCKET)
  --cache-control <val>   Cache-Control header (overrides R2_CACHE_CONTROL)
  --no-purge              Skip Cloudflare CDN cache purge even if CF_ZONE_ID/CF_API_TOKEN are set
  --dry-run               Validate config and show upload target without uploading
  -h, --help              Show this help message

Required Environment Variables (in .env.local, .env, or shell):
  R2_ACCOUNT_ID           Cloudflare Account ID (unless R2_ENDPOINT is set)
  R2_ACCESS_KEY_ID        R2 API Token Access Key ID
  R2_SECRET_ACCESS_KEY    R2 API Token Secret Access Key
  R2_BUCKET               Target R2 Bucket name

Optional Environment Variables:
  R2_OBJECT_KEY           Target path inside bucket (default: ${defaultObjectKey})
  R2_FILE_PATH            Local file path (default: dist/index.html)
  R2_CACHE_CONTROL        Cache-Control header (default: public, max-age=300)
  R2_PUBLIC_URL           Custom Domain base URL (required for cache purge & printing URL)
  R2_ENDPOINT             Custom S3 endpoint (default: https://<R2_ACCOUNT_ID>.r2.cloudflarestorage.com)
  CF_ZONE_ID              Cloudflare Zone ID of R2_PUBLIC_URL (enables post-upload cache purge)
  CF_API_TOKEN            Cloudflare API Token with Zone > Cache Purge > Purge permission
`.trim());
}

function sha256Hex(data) {
  return crypto.createHash('sha256').update(data).digest('hex');
}

function hmac(key, data) {
  return crypto.createHmac('sha256', key).update(data).digest();
}

function encodeRfc3986(str) {
  return encodeURIComponent(str).replace(
    /[!'()*]/g,
    (ch) => `%${ch.charCodeAt(0).toString(16).toUpperCase()}`
  );
}

function encodeObjectKey(key) {
  return key
    .replace(/^\/+/, '')
    .split('/')
    .filter((segment) => segment.length > 0)
    .map(encodeRfc3986)
    .join('/');
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function buildPurgeUrls(publicUrl, objectKey, encodedKey) {
  const urls = [`${publicUrl}/${encodedKey}`];
  if (objectKey === 'index.html') {
    urls.push(`${publicUrl}/`);
  } else if (objectKey.endsWith('/index.html')) {
    urls.push(`${publicUrl}/${encodedKey.slice(0, -'index.html'.length)}`);
  }
  return urls;
}

async function purgeCloudflareCache(zoneId, apiToken, files) {
  const purgeEndpoint = `https://api.cloudflare.com/client/v4/zones/${encodeURIComponent(zoneId)}/purge_cache`;
  const response = await fetch(purgeEndpoint, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${apiToken}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({ files }),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok || !data?.success) {
    const details = Array.isArray(data?.errors) && data.errors.length > 0
      ? data.errors.map((e) => `${e.code ?? ''} ${e.message ?? ''}`.trim()).join('; ')
      : `${response.status} ${response.statusText}`;
    throw new Error(`Cloudflare cache purge failed: ${details}`);
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    printHelp();
    return;
  }

  const accountId = process.env.R2_ACCOUNT_ID?.trim();
  const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim();
  const bucket = (args.bucket ?? process.env.R2_BUCKET)?.trim();
  const rawObjectKey =
    args.key?.trim() || process.env.R2_OBJECT_KEY?.trim() || defaultObjectKey;
  const objectKey = rawObjectKey.replace(/^\/+/, '');
  const filePath = path.resolve(
    __dirname,
    (args.file ?? process.env.R2_FILE_PATH ?? 'dist/index.html').trim()
  );
  const cacheControl = (
    args.cacheControl ??
    process.env.R2_CACHE_CONTROL ??
    'public, max-age=300'
  ).trim();
  const contentType = 'text/html; charset=utf-8';
  const publicUrl = process.env.R2_PUBLIC_URL?.trim().replace(/\/+$/, '');
  const cfZoneId = process.env.CF_ZONE_ID?.trim();
  const cfApiToken = process.env.CF_API_TOKEN?.trim();
  const endpointRaw =
    process.env.R2_ENDPOINT?.trim().replace(/\/+$/, '') ||
    (accountId ? `https://${accountId}.r2.cloudflarestorage.com` : '');

  const missing = [];
  if (!endpointRaw) missing.push('R2_ACCOUNT_ID (or R2_ENDPOINT)');
  if (!accessKeyId) missing.push('R2_ACCESS_KEY_ID');
  if (!secretAccessKey) missing.push('R2_SECRET_ACCESS_KEY');
  if (!bucket) missing.push('R2_BUCKET');

  if (missing.length > 0) {
    console.error('Error: Missing required R2 environment variables:');
    for (const name of missing) {
      console.error(`  - ${name}`);
    }
    console.error('\nCopy .env.example to .env.local and fill in your Cloudflare R2 credentials.');
    process.exit(1);
  }

  if (!objectKey) {
    console.error('Error: R2 object key cannot be empty.');
    process.exit(1);
  }

  if (!fs.existsSync(filePath)) {
    console.error(`Error: File not found: ${filePath}`);
    console.error('Run "npm run build" first to generate dist/index.html.');
    process.exit(1);
  }

  const stat = fs.statSync(filePath);
  if (!stat.isFile()) {
    console.error(`Error: Target path is not a file: ${filePath}`);
    process.exit(1);
  }

  const body = fs.readFileSync(filePath);
  const payloadHash = sha256Hex(body);

  let endpointUrl;
  try {
    endpointUrl = new URL(endpointRaw);
  } catch {
    console.error(`Error: Invalid R2_ENDPOINT URL: ${endpointRaw}`);
    process.exit(1);
  }

  const host = endpointUrl.host;
  const encodedBucket = encodeRfc3986(bucket);
  const encodedKey = encodeObjectKey(objectKey);
  const canonicalUri = `/${encodedBucket}/${encodedKey}`;
  const requestUrl = `${endpointUrl.origin}${canonicalUri}`;

  const region = 'auto';
  const service = 's3';
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDate.slice(0, 8);

  const signedHeaderEntries = [
    ['cache-control', cacheControl],
    ['content-type', contentType],
    ['host', host],
    ['x-amz-content-sha256', payloadHash],
    ['x-amz-date', amzDate],
  ];

  const canonicalHeaders = signedHeaderEntries
    .map(([k, v]) => `${k}:${v}\n`)
    .join('');
  const signedHeaders = signedHeaderEntries.map(([k]) => k).join(';');

  const canonicalRequest = [
    'PUT',
    canonicalUri,
    '',
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join('\n');

  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const stringToSign = [
    'AWS4-HMAC-SHA256',
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join('\n');

  const kDate = hmac(`AWS4${secretAccessKey}`, dateStamp);
  const kRegion = hmac(kDate, region);
  const kService = hmac(kRegion, service);
  const kSigning = hmac(kService, 'aws4_request');
  const signature = hmac(kSigning, stringToSign).toString('hex');

  const authorization =
    `AWS4-HMAC-SHA256 Credential=${accessKeyId}/${credentialScope}, ` +
    `SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const relativeFile = path.relative(__dirname, filePath) || filePath;
  console.log(`File:          ${relativeFile} (${formatBytes(body.length)})`);
  console.log(`Target:        r2://${bucket}/${objectKey}`);
  console.log(`Cache-Control: ${cacheControl}`);

  const wantsPurge = !args.noPurge && Boolean(cfZoneId || cfApiToken);
  const purgeMissing = [];
  if (wantsPurge) {
    if (!cfZoneId) purgeMissing.push('CF_ZONE_ID');
    if (!cfApiToken) purgeMissing.push('CF_API_TOKEN');
    if (!publicUrl) purgeMissing.push('R2_PUBLIC_URL');
  }
  const canPurge = wantsPurge && purgeMissing.length === 0;
  const purgeUrls = canPurge ? buildPurgeUrls(publicUrl, objectKey, encodedKey) : [];

  if (args.dryRun) {
    console.log('Dry run enabled — skipping network upload.');
    if (publicUrl) {
      console.log(`Public URL:    ${publicUrl}/${encodedKey}`);
    }
    if (canPurge) {
      console.log(`Cache Purge:   ${purgeUrls.join(', ')}`);
    } else if (wantsPurge) {
      console.warn(`Cache Purge:   skipped (missing ${purgeMissing.join(', ')})`);
    }
    return;
  }

  const response = await fetch(requestUrl, {
    method: 'PUT',
    headers: {
      'cache-control': cacheControl,
      'content-type': contentType,
      'x-amz-content-sha256': payloadHash,
      'x-amz-date': amzDate,
      authorization,
    },
    body,
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    console.error(`Upload failed with HTTP ${response.status} ${response.statusText}`);
    if (errorText) {
      console.error(errorText.slice(0, 1000));
    }
    process.exit(1);
  }

  const etag = response.headers.get('etag');
  console.log(`Upload succeeded (HTTP ${response.status})${etag ? ` · ETag: ${etag}` : ''}`);
  if (publicUrl) {
    console.log(`Public URL:    ${publicUrl}/${encodedKey}`);
  }

  if (canPurge) {
    await purgeCloudflareCache(cfZoneId, cfApiToken, purgeUrls);
    console.log(`Cache purged:  ${purgeUrls.join(', ')}`);
  } else if (wantsPurge) {
    console.warn(`Warning: Skipped Cloudflare cache purge — missing ${purgeMissing.join(', ')}.`);
  }
}

main().catch((err) => {
  console.error('Unexpected error while uploading to R2:', err instanceof Error ? err.message : err);
  process.exit(1);
});
