#!/usr/bin/env node
/**
 * BelegAPI MCP Server (Zero-Dependency Node.js 20+ Stdio JSON-RPC 2.0)
 * Exposes German E-Rechnung (XRechnung UBL/CII & ZUGFeRD PDF/A-3) tools to
 * Claude Desktop, Cursor, VS Code, Windsurf, and any MCP-compatible AI agent.
 *
 * Environment:
 *   RAPIDAPI_KEY   — Free tier (100 req/mo) from RapidAPI Hub
 *                    https://rapidapi.com/search/german-e-rechnung-zugferd-parser-en-16931-datev
 *   BELEGAPI_HOST  — Optional override (default: german-e-rechnung-zugferd-parser-en-16931-datev.p.rapidapi.com)
 */

import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';

const HOST =
  process.env.BELEGAPI_HOST?.trim() ||
  'german-e-rechnung-zugferd-parser-en-16931-datev.p.rapidapi.com';
const API_KEY = process.env.RAPIDAPI_KEY?.trim() || '';

const TOOLS = [
  {
    name: 'parse_erechnung',
    description:
      'Parse a German XRechnung (UBL/CII) XML or ZUGFeRD / Factur-X PDF/A-3 invoice into structured EN 16931 JSON with seller, buyer, totals, line items, IBAN, and § 14 UStG validation.',
    inputSchema: {
      type: 'object',
      properties: {
        filePath: { type: 'string', description: 'Absolute or relative path to a local .xml or ZUGFeRD .pdf file.' },
        xml: { type: 'string', description: 'Raw XRechnung XML string (alternative to filePath).' },
        filename: { type: 'string', description: 'Optional filename hint.' },
      },
    },
  },
  {
    name: 'validate_erechnung',
    description:
      'Validate a German XRechnung XML or ZUGFeRD PDF against EN 16931 / § 14 UStG required fields and Net + VAT = Gross arithmetic.',
    inputSchema: {
      type: 'object',
      properties: {
        filePath: { type: 'string', description: 'Path to a local .xml or ZUGFeRD .pdf file.' },
        xml: { type: 'string', description: 'Raw XRechnung XML string (alternative to filePath).' },
        lang: { type: 'string', enum: ['de', 'en'], default: 'de' },
      },
    },
  },
  {
    name: 'convert_erechnung_csv',
    description:
      'Convert one or more German XRechnung/ZUGFeRD invoices into German Excel CSV or DATEV EXTF Buchungsstapel CSV (SKR03 / SKR04).',
    inputSchema: {
      type: 'object',
      required: ['filePaths'],
      properties: {
        filePaths: { type: 'array', items: { type: 'string' }, description: 'List of local .xml or ZUGFeRD .pdf file paths (1-50).' },
        output: { type: 'string', enum: ['datev_csv', 'excel_csv'], default: 'datev_csv' },
        skr: { type: 'string', enum: ['SKR03', 'SKR04'], default: 'SKR03' },
      },
    },
  },
  {
    name: 'generate_xrechnung_xml',
    description:
      'Generate a valid EN 16931 / XRechnung 3.0 CII XML invoice from structured JSON (ready for Germany Jan 1, 2027 B2B e-invoicing mandate).',
    inputSchema: {
      type: 'object',
      required: ['invoiceNumber', 'issueDate', 'seller', 'buyer', 'lines'],
      properties: {
        invoiceNumber: { type: 'string' },
        issueDate: { type: 'string', description: 'YYYY-MM-DD' },
        dueDate: { type: 'string', description: 'YYYY-MM-DD' },
        buyerReference: { type: 'string', description: 'Leitweg-ID or buyer reference' },
        currency: { type: 'string', default: 'EUR' },
        seller: { type: 'object' },
        buyer: { type: 'object' },
        payment: { type: 'object' },
        lines: { type: 'array', items: { type: 'object' } },
      },
    },
  },
];

function buildInvoicePayload(args) {
  if (typeof args.xml === 'string' && args.xml.trim()) {
    return { filename: args.filename || 'invoice.xml', xml: args.xml };
  }
  if (typeof args.filePath === 'string' && args.filePath.trim()) {
    const resolved = path.resolve(args.filePath);
    const bytes = fs.readFileSync(resolved);
    return {
      filename: args.filename || path.basename(resolved),
      contentBase64: bytes.toString('base64'),
    };
  }
  throw new Error('Provide either "filePath" or "xml".');
}

async function callBelegApi(endpoint, bodyObj) {
  if (!API_KEY) {
    throw new Error(
      'RAPIDAPI_KEY is not set. Get a free key (100 req/mo) at https://rapidapi.com/search/german-e-rechnung-zugferd-parser-en-16931-datev'
    );
  }
  const res = await fetch(`https://${HOST}${endpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-RapidAPI-Host': HOST,
      'X-RapidAPI-Key': API_KEY,
    },
    body: JSON.stringify(bodyObj),
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`BelegAPI HTTP ${res.status}: ${text}`);
  }
  return text;
}

async function handleToolCall(name, args = {}) {
  if (name === 'parse_erechnung') {
    const payload = buildInvoicePayload(args);
    return await callBelegApi('/v1/parse', payload);
  }
  if (name === 'validate_erechnung') {
    const payload = buildInvoicePayload(args);
    const lang = args.lang === 'en' ? 'en' : 'de';
    return await callBelegApi(`/v1/validate?lang=${lang}`, payload);
  }
  if (name === 'convert_erechnung_csv') {
    const paths = Array.isArray(args.filePaths) ? args.filePaths : [];
    if (paths.length === 0) throw new Error('filePaths must contain at least one path.');
    const files = paths.map((p) => {
      const resolved = path.resolve(p);
      return {
        filename: path.basename(resolved),
        contentBase64: fs.readFileSync(resolved).toString('base64'),
      };
    });
    const output = args.output === 'excel_csv' ? 'excel_csv' : 'datev_csv';
    const skr = args.skr === 'SKR04' ? 'SKR04' : 'SKR03';
    return await callBelegApi('/v1/convert?format=json', { output, skr, files });
  }
  if (name === 'generate_xrechnung_xml') {
    return await callBelegApi('/v1/generate?format=json', args);
  }
  throw new Error(`Unknown tool: ${name}`);
}

function writeMessage(obj) {
  process.stdout.write(`${JSON.stringify(obj)}\n`);
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });

rl.on('line', async (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let req;
  try {
    req = JSON.parse(trimmed);
  } catch {
    return;
  }

  const { id, method, params } = req;
  if (method === 'notifications/initialized') return;

  try {
    if (method === 'initialize') {
      writeMessage({
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: '2024-11-05',
          capabilities: { tools: {} },
          serverInfo: { name: 'belegapi-mcp', version: '1.0.0' },
        },
      });
      return;
    }

    if (method === 'tools/list') {
      writeMessage({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
      return;
    }

    if (method === 'tools/call') {
      const text = await handleToolCall(params?.name, params?.arguments);
      writeMessage({
        jsonrpc: '2.0',
        id,
        result: { content: [{ type: 'text', text }] },
      });
      return;
    }

    if (id !== undefined) {
      writeMessage({
        jsonrpc: '2.0',
        id,
        error: { code: -32601, message: `Method not found: ${method}` },
      });
    }
  } catch (err) {
    if (id !== undefined) {
      writeMessage({
        jsonrpc: '2.0',
        id,
        result: {
          isError: true,
          content: [{ type: 'text', text: err instanceof Error ? err.message : String(err) }],
        },
      });
    }
  }
});
