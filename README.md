# German E-Rechnung (XRechnung 3.0 & ZUGFeRD / EN 16931) Automation Starter Pack

Ready-to-use **n8n workflows**, **MCP Server (Claude / Cursor)**, **Make.com / Zapier**, **Node.js**, and **Python** examples to **parse**, **validate (§ 14 UStG / EN 16931)**, **convert to DATEV EXTF CSV**, and **generate XRechnung 3.0 XML** — without hosting Java/KoSIT containers.

Built for Germany’s **January 1, 2027** mandatory B2B E-Rechnung issuance deadline (>€800k revenue).

- **Stateless REST API (RapidAPI / Edge):** [BelegAPI Docs & Live Playground](https://belegapi.h-autolab-aiventures.workers.dev/) (`german-e-rechnung-zugferd-parser-en-16931-datev.p.rapidapi.com` — **Free tier: 100 req/mo**, zero invoice storage / GDPR-friendly)
- **Developer Guides:** [Generate XRechnung 3.0 XML](https://belegapi.h-autolab-aiventures.workers.dev/guides/xrechnung-erstellen-api) · [n8n → DATEV Workflow](https://belegapi.h-autolab-aiventures.workers.dev/guides/n8n-xrechnung-zugferd-datev) · [Extract ZUGFeRD PDF](https://belegapi.h-autolab-aiventures.workers.dev/guides/zugferd-pdf-auslesen-api) · [Validate § 14 UStG](https://belegapi.h-autolab-aiventures.workers.dev/guides/xrechnung-validieren-api)
- **Prefer 100% Local Browser Tool (No API / No Upload)?** Try [BelegStapel](https://belegstapel.h-autolab-aiventures.workers.dev/) — inspect monthly folders AND create XRechnung 3.0 XML locally in your browser.

---

## What’s Inside

| Path | Stack | What It Does |
|---|---|---|
| [`n8n/email-xrechnung-to-datev.json`](n8n/email-xrechnung-to-datev.json) | **n8n** | Incoming invoices: parses & validates XRechnung XML / ZUGFeRD PDF → routes valid invoices to **DATEV EXTF CSV (`SKR03`)** and flags math/field errors. |
| [`n8n/json-to-xrechnung-xml.json`](n8n/json-to-xrechnung-xml.json) | **n8n** | Outgoing invoices (2027): converts CRM/Shop JSON → valid **XRechnung 3.0 CII XML** via `POST /v1/generate` and auto-verifies via `/v1/validate`. |
| [`mcp-server/index.mjs`](mcp-server/index.mjs) | **MCP Server (Node 20+)** | Zero-dependency Model Context Protocol server for **Claude Desktop, Cursor & VS Code** (`parse_erechnung`, `validate_erechnung`, `convert_erechnung_csv`, `generate_xrechnung_xml`). |
| [`examples/node/parse-folder.mjs`](examples/node/parse-folder.mjs) | **Node.js 20+** (zero deps) | Scans a local folder of `.xml` & ZUGFeRD `.pdf` files, prints a validation summary table, and writes `EXTF_Buchungsstapel_SKR03.csv`. |
| [`examples/node/generate-xrechnung.mjs`](examples/node/generate-xrechnung.mjs) | **Node.js 20+** (zero deps) | Generates a valid EN 16931 / XRechnung 3.0 XML invoice from JSON in 1 API call. |
| [`examples/python/validate_invoices.py`](examples/python/validate_invoices.py) | **Python 3** (stdlib only) | Parses & validates any XRechnung XML or ZUGFeRD PDF via BelegAPI on RapidAPI. |
| [`examples/python/generate_xrechnung.py`](examples/python/generate_xrechnung.py) | **Python 3** (stdlib only) | Generates a valid XRechnung 3.0 XML invoice from a Python dict. |
| [`examples/make-zapier/README.md`](examples/make-zapier/README.md) | **Make / Zapier** | Copy-paste 3-step HTTP module config for no-code invoice intake pipelines. |
| [`samples/sample-xrechnung-cii.xml`](samples/sample-xrechnung-cii.xml) | **EN 16931 XML** | Valid XRechnung 3.0 CII sample invoice for immediate testing. |

---

## 30-Second Quickstart (`curl`)

1. Subscribe to the **Free tier (100 req/mo)** on RapidAPI: search `german-e-rechnung-zugferd-parser-en-16931-datev` on [RapidAPI Hub](https://rapidapi.com/search/german-e-rechnung-zugferd-parser-en-16931-datev) and copy your `X-RapidAPI-Key`.
2. **Parse** an incoming XRechnung or ZUGFeRD PDF:

```bash
export RAPIDAPI_KEY="YOUR_RAPIDAPI_KEY"

curl -sS -X POST "https://german-e-rechnung-zugferd-parser-en-16931-datev.p.rapidapi.com/v1/parse" \
  -H "Content-Type: application/xml" \
  -H "X-RapidAPI-Host: german-e-rechnung-zugferd-parser-en-16931-datev.p.rapidapi.com" \
  -H "X-RapidAPI-Key: $RAPIDAPI_KEY" \
  --data-binary @samples/sample-xrechnung-cii.xml
```

3. **Generate** a valid XRechnung 3.0 XML from JSON:

```bash
curl -sS -X POST "https://german-e-rechnung-zugferd-parser-en-16931-datev.p.rapidapi.com/v1/generate" \
  -H "Content-Type: application/json" \
  -H "X-RapidAPI-Host: german-e-rechnung-zugferd-parser-en-16931-datev.p.rapidapi.com" \
  -H "X-RapidAPI-Key: $RAPIDAPI_KEY" \
  -d '{"invoiceNumber":"RE-2027-001","issueDate":"2027-01-05","seller":{"name":"Muster GmbH","vatId":"DE123456789"},"buyer":{"name":"Kunde AG"},"lines":[{"name":"Beratung","quantity":5,"unitPrice":120,"taxRate":19}]}' \
  -o RE-2027-001.xml
```

---

## Use with Claude Desktop / Cursor (Zero-Dep MCP Server)

```json
{
  "mcpServers": {
    "belegapi": {
      "command": "node",
      "args": ["/path/to/german-erechnung-n8n-examples/mcp-server/index.mjs"],
      "env": {
        "RAPIDAPI_KEY": "YOUR_RAPIDAPI_KEY"
      }
    }
  }
}
```

See [`mcp-server/README.md`](mcp-server/README.md) for all 4 MCP tools.

---

## Run the Zero-Dependency Scripts

```bash
export RAPIDAPI_KEY="YOUR_RAPIDAPI_KEY"

# Node.js: Parse folder -> DATEV EXTF CSV
node examples/node/parse-folder.mjs ./samples

# Node.js: Generate XRechnung 3.0 XML from JSON
node examples/node/generate-xrechnung.mjs ./out-xrechnung.xml

# Python 3: Validate invoices
python3 examples/python/validate_invoices.py samples/sample-xrechnung-cii.xml

# Python 3: Generate XRechnung 3.0 XML
python3 examples/python/generate_xrechnung.py ./out-xrechnung.xml
```

---

## Privacy & DSGVO Note

BelegAPI runs **100% stateless in-memory** on Cloudflare Workers (`Cache-Control: no-store`, zero database, zero invoice payload logging). If your compliance policy forbids *any* server transit, use our 100% client-side browser app **[BelegStapel](https://belegstapel.h-autolab-aiventures.workers.dev/)**, which parses and generates XRechnung XML strictly inside your browser RAM and works completely offline.

*Disclaimer: Structural & arithmetic EN 16931 / § 14 UStG checks do not replace official KoSIT Schematron certification, GoBD archiving, or a licensed German Steuerberater.*
