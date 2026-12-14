#!/usr/bin/env node
/**
 * Zero-dependency Node.js 20+ batch E-Rechnung parser & DATEV EXTF exporter
 * powered by BelegAPI on RapidAPI.
 *
 * Usage:
 *   RAPIDAPI_KEY=your_key node examples/node/parse-folder.mjs ./samples
 */

import fs from 'node:fs';
import path from 'node:path';

const RAPIDAPI_HOST = 'german-e-rechnung-zugferd-parser-en-16931-datev.p.rapidapi.com';
const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY?.trim();

if (!RAPIDAPI_KEY) {
  console.error('Error: Set RAPIDAPI_KEY environment variable first.');
  console.error('Get a free key (100 req/mo): https://rapidapi.com/search/german-e-rechnung-zugferd-parser-en-16931-datev');
  process.exit(1);
}

const inputDir = process.argv[2] || './samples';
const files = fs
  .readdirSync(inputDir)
  .filter((name) => /\.(xml|pdf)$/i.test(name))
  .map((name) => {
    const fullPath = path.join(inputDir, name);
    const bytes = fs.readFileSync(fullPath);
    return {
      filename: name,
      contentBase64: bytes.toString('base64'),
    };
  });

if (files.length === 0) {
  console.error(`No .xml or .pdf files found in ${inputDir}`);
  process.exit(1);
}

const headers = {
  'Content-Type': 'application/json',
  'X-RapidAPI-Host': RAPIDAPI_HOST,
  'X-RapidAPI-Key': RAPIDAPI_KEY,
};

console.log(`Parsing ${files.length} invoice(s) via BelegAPI (stateless edge)...\n`);

for (const file of files) {
  const res = await fetch(`https://${RAPIDAPI_HOST}/v1/parse`, {
    method: 'POST',
    headers,
    body: JSON.stringify(file),
  });
  const data = await res.json();
  if (!res.ok || !data.ok) {
    console.error(`[ERROR] ${file.filename}:`, data.error || res.status);
    continue;
  }
  const inv = data.invoice;
  console.log(
    `${inv.valid ? 'OK  ' : 'FAIL'} | ${inv.format.padEnd(13)} | ${(inv.issueDate || '----').padEnd(10)} | ${(inv.invoiceNumber || '-').padEnd(16)} | ${inv.totals.grandTotal ?? '-'} ${inv.currency} | -> ${inv.suggestedFilename}`
  );
}

// Batch convert all files to DATEV EXTF Buchungsstapel CSV (SKR03)
const csvRes = await fetch(`https://${RAPIDAPI_HOST}/v1/convert`, {
  method: 'POST',
  headers,
  body: JSON.stringify({
    output: 'datev_csv',
    skr: 'SKR03',
    files,
  }),
});

if (!csvRes.ok) {
  console.error('DATEV export failed:', csvRes.status, await csvRes.text());
  process.exit(1);
}

const outPath = path.join(process.cwd(), 'EXTF_Buchungsstapel_SKR03.csv');
fs.writeFileSync(outPath, await csvRes.text(), 'utf8');
console.log(`\nWrote DATEV EXTF CSV: ${outPath}`);
