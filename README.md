# German E-Rechnung (XRechnung & ZUGFeRD / EN 16931) Automation Starter Pack

Ready-to-use **n8n**, **Make.com**, **Zapier**, **Node.js**, and **Python** examples to parse, validate (§ 14 UStG / EN 16931), and convert German **XRechnung (UBL & CII)** and **ZUGFeRD / Factur-X PDF/A-3** invoices into structured JSON, German Excel CSV, and **DATEV EXTF Buchungsstapel CSV (SKR03 / SKR04)** — without hosting Java/KoSIT containers.

Built ahead of Germany’s **January 1, 2027** mandatory B2B E-Rechnung issuance deadline (>€800k revenue).

- **Stateless REST API (RapidAPI / Edge):** [BelegAPI Docs & Live Playground](https://belegapi.h-autolab-aiventures.workers.dev/) (`german-e-rechnung-zugferd-parser-en-16931-datev.p.rapidapi.com` — Free tier: 100 req/mo, zero invoice storage / GDPR-friendly)
- **Prefer 100% Local Browser Tool (No API / No Upload)?** Try [BelegStapel](https://belegstapel.h-autolab-aiventures.workers.dev/) — drag & drop entire monthly folders locally in your browser.

---

## What’s Inside

| Path | Stack | What It Does |
|---|---|---|
| [`n8n/email-xrechnung-to-datev.json`](n8n/email-xrechnung-to-datev.json) | **n8n** | Importable workflow: takes incoming XML/ZUGFeRD PDF → parses & validates via BelegAPI → routes valid invoices to DATEV EXTF CSV (`SKR03`) and flags invalid/broken-math invoices. |
| [`examples/node/parse-folder.mjs`](examples/node/parse-folder.mjs) | **Node.js 20+** (zero deps) | Scans a local folder of `.xml` & ZUGFeRD `.pdf` files, prints a validation summary table, and writes `EXTF_Buchungsstapel_SKR03.csv`. |
| [`examples/python/validate_invoices.py`](examples/python/validate_invoices.py) | **Python 3** (stdlib only) | Parses & validates any XRechnung XML or ZUGFeRD PDF via BelegAPI on RapidAPI with zero third-party dependencies. |
| [`examples/make-zapier/README.md`](examples/make-zapier/README.md) | **Make / Zapier** | Copy-paste 3-step HTTP module config for no-code invoice intake pipelines. |
| [`samples/sample-xrechnung-cii.xml`](samples/sample-xrechnung-cii.xml) | **EN 16931 XML** | Valid XRechnung 3.0 CII sample invoice for immediate testing. |

---

## 30-Second Quickstart (`curl`)

1. Subscribe to the **Free tier (100 req/mo)** on RapidAPI: search `german-e-rechnung-zugferd-parser-en-16931-datev` on [RapidAPI Hub](https://rapidapi.com/search/german-e-rechnung-zugferd-parser-en-16931-datev) and grab your `X-RapidAPI-Key`.
2. Run against the included sample XRechnung:

```bash
export RAPIDAPI_KEY="YOUR_RAPIDAPI_KEY"

curl -sS -X POST "https://german-e-rechnung-zugferd-parser-en-16931-datev.p.rapidapi.com/v1/parse" \
  -H "Content-Type: application/xml" \
  -H "X-RapidAPI-Host: german-e-rechnung-zugferd-parser-en-16931-datev.p.rapidapi.com" \
  -H "X-RapidAPI-Key: $RAPIDAPI_KEY" \
  --data-binary @samples/sample-xrechnung-cii.xml
```

### Example JSON Output (Trimmed)

```json
{
  "ok": true,
  "invoice": {
    "valid": true,
    "format": "XRechnung-CII",
    "invoiceNumber": "RE-2026-1042",
    "issueDate": "2026-12-02",
    "currency": "EUR",
    "totals": {
      "taxBasisTotal": 100,
      "taxTotal": 19,
      "grandTotal": 119
    },
    "suggestedFilename": "2026-12-02_NordCloud-Hosting-GmbH_RE-2026-1042.xml",
    "validation": {
      "valid": true,
      "errorCount": 0,
      "warningCount": 0
    }
  }
}
```

---

## Run the Zero-Dependency Scripts

### Node.js (Batch Folder → DATEV CSV)
```bash
export RAPIDAPI_KEY="YOUR_RAPIDAPI_KEY"
node examples/node/parse-folder.mjs ./samples
```

### Python 3 (Single or Multiple Files → Validation Report)
```bash
export RAPIDAPI_KEY="YOUR_RAPIDAPI_KEY"
python3 examples/python/validate_invoices.py samples/sample-xrechnung-cii.xml
```

---

## Privacy & DSGVO Note

BelegAPI runs **100% stateless in-memory** on Cloudflare Workers (`Cache-Control: no-store`, zero database, zero invoice payload logging). If your compliance policy forbids *any* server transit, use our 100% client-side browser app **[BelegStapel](https://belegstapel.h-autolab-aiventures.workers.dev/)**, which parses everything inside your browser RAM and works completely offline.

*Disclaimer: Structural & arithmetic EN 16931 / § 14 UStG checks do not replace official KoSIT Schematron certification, GoBD archiving, or a licensed German Steuerberater.*
