# BelegAPI MCP Server (German XRechnung & ZUGFeRD for AI Agents)

Zero-dependency **Model Context Protocol (MCP)** server that gives Claude Desktop, Cursor, VS Code, or any MCP-compatible AI agent 4 tools for German EN 16931 e-invoices (powered by [BelegAPI](https://belegapi.h-autolab-aiventures.workers.dev/) on RapidAPI — **Free tier: 100 req/mo**, zero invoice storage):

- `parse_erechnung` — Parse `.xml` (XRechnung UBL/CII) or ZUGFeRD `.pdf` into structured EN 16931 JSON.
- `validate_erechnung` — Check § 14 UStG / EN 16931 required fields & Net + VAT = Gross arithmetic.
- `convert_erechnung_csv` — Batch convert 1–50 local invoices into German Excel CSV or DATEV EXTF CSV (`SKR03` / `SKR04`).
- `generate_xrechnung_xml` — Generate valid EN 16931 / XRechnung 3.0 CII XML from JSON (Jan 1, 2027 mandate ready).

## Setup (Claude Desktop / Cursor / VS Code)

1. Get a free RapidAPI key (100 req/mo): [BelegAPI on RapidAPI Hub](https://rapidapi.com/search/german-e-rechnung-zugferd-parser-en-16931-datev)
2. Clone this repo and add to your MCP config (`claude_desktop_config.json` or `.cursor/mcp.json`):

```json
{
  "mcpServers": {
    "belegapi": {
      "command": "node",
      "args": ["/ABSOLUTE/PATH/TO/german-erechnung-n8n-examples/mcp-server/index.mjs"],
      "env": {
        "RAPIDAPI_KEY": "YOUR_RAPIDAPI_KEY"
      }
    }
  }
}
```

Requires **Node.js 20+**, zero `npm install` needed!
