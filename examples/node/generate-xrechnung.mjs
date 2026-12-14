#!/usr/bin/env node
/**
 * Zero-dependency Node.js 20+ example: Generate valid EN 16931 / XRechnung 3.0 CII XML from JSON.
 * Usage:
 *   export RAPIDAPI_KEY="YOUR_KEY"
 *   node examples/node/generate-xrechnung.mjs [output.xml]
 */

import fs from 'node:fs';

const HOST = 'german-e-rechnung-zugferd-parser-en-16931-datev.p.rapidapi.com';
const API_KEY = process.env.RAPIDAPI_KEY?.trim();

if (!API_KEY) {
  console.error('Missing RAPIDAPI_KEY. Subscribe to the Free tier (100 req/mo) on RapidAPI Hub:');
  console.error('https://rapidapi.com/search/german-e-rechnung-zugferd-parser-en-16931-datev');
  process.exit(1);
}

const payload = {
  invoiceNumber: 'RE-2027-0001',
  issueDate: '2027-01-05',
  dueDate: '2027-01-19',
  currency: 'EUR',
  buyerReference: '04011000-12345-67',
  seller: {
    name: 'Muster Consulting GmbH',
    street: 'Hauptstr. 10',
    postalCode: '20095',
    city: 'Hamburg',
    countryCode: 'DE',
    vatId: 'DE123456789',
    email: 'billing@muster.de',
  },
  buyer: {
    name: 'Kunde AG',
    street: 'Alsterweg 5',
    postalCode: '20099',
    city: 'Hamburg',
    countryCode: 'DE',
  },
  payment: {
    iban: 'DE89370400440532013000',
    bic: 'COBADEFFXXX',
    terms: 'Zahlbar innerhalb von 14 Tagen netto.',
  },
  lines: [
    { name: 'SaaS Beratung Januar 2027', quantity: 5, unitCode: 'HUR', unitPrice: 120, taxRate: 19 },
    { name: 'Dokumentation & Setup', quantity: 1, unitCode: 'C62', unitPrice: 180, taxRate: 19 },
  ],
};

const res = await fetch(`https://${HOST}/v1/generate?format=json`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-RapidAPI-Host': HOST,
    'X-RapidAPI-Key': API_KEY,
  },
  body: JSON.stringify(payload),
});

if (!res.ok) {
  console.error(`HTTP ${res.status}:`, await res.text());
  process.exit(1);
}

const data = await res.json();
const outPath = process.argv[2] || data.suggestedFilename || 'xrechnung-3.0.xml';
fs.writeFileSync(outPath, data.xml, 'utf8');
console.log(`Generated ${outPath}`);
console.log(
  `Totals: Net=${data.totals.taxBasisTotal} EUR | VAT=${data.totals.taxTotal} EUR | Gross=${data.totals.grandTotal} EUR`
);
