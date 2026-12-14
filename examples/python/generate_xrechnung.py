#!/usr/bin/env python3
"""
Zero-dependency Python 3 example: Generate valid EN 16931 / XRechnung 3.0 CII XML via BelegAPI.
Usage:
    export RAPIDAPI_KEY="YOUR_KEY"
    python3 examples/python/generate_xrechnung.py [output.xml]
"""

import json
import os
import sys
import urllib.request

HOST = "german-e-rechnung-zugferd-parser-en-16931-datev.p.rapidapi.com"
API_KEY = os.environ.get("RAPIDAPI_KEY", "").strip()

if not API_KEY:
    print("Missing RAPIDAPI_KEY. Subscribe to the Free tier (100 req/mo) on RapidAPI Hub:", file=sys.stderr)
    print("https://rapidapi.com/search/german-e-rechnung-zugferd-parser-en-16931-datev", file=sys.stderr)
    sys.exit(1)

payload = {
    "invoiceNumber": "RE-2027-0001",
    "issueDate": "2027-01-05",
    "dueDate": "2027-01-19",
    "currency": "EUR",
    "buyerReference": "04011000-12345-67",
    "seller": {
        "name": "Muster Consulting GmbH",
        "street": "Hauptstr. 10",
        "postalCode": "20095",
        "city": "Hamburg",
        "countryCode": "DE",
        "vatId": "DE123456789",
        "email": "billing@muster.de",
    },
    "buyer": {
        "name": "Kunde AG",
        "street": "Alsterweg 5",
        "postalCode": "20099",
        "city": "Hamburg",
        "countryCode": "DE",
    },
    "payment": {
        "iban": "DE89370400440532013000",
        "bic": "COBADEFFXXX",
        "terms": "Zahlbar innerhalb von 14 Tagen netto.",
    },
    "lines": [
        {"name": "SaaS Beratung Januar 2027", "quantity": 5, "unitCode": "HUR", "unitPrice": 120, "taxRate": 19},
    ],
}

req = urllib.request.Request(
    f"https://{HOST}/v1/generate?format=json",
    data=json.dumps(payload).encode("utf-8"),
    headers={
        "Content-Type": "application/json",
        "X-RapidAPI-Host": HOST,
        "X-RapidAPI-Key": API_KEY,
        "User-Agent": "BelegAPI-Python-Example/1.0",
    },
    method="POST",
)

with urllib.request.urlopen(req, timeout=20) as resp:
    data = json.loads(resp.read().decode("utf-8"))

out_path = sys.argv[1] if len(sys.argv) > 1 else data.get("suggestedFilename", "xrechnung-3.0.xml")
with open(out_path, "w", encoding="utf-8") as f:
    f.write(data["xml"])

totals = data["totals"]
print(f"Generated {out_path} (Net={totals['taxBasisTotal']} EUR, VAT={totals['taxTotal']} EUR, Gross={totals['grandTotal']} EUR)")
