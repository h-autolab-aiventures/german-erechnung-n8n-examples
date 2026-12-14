#!/usr/bin/env python3
"""
Zero-dependency Python 3 validator for German XRechnung (UBL/CII) and ZUGFeRD PDF/A-3
invoices using BelegAPI on RapidAPI.

Usage:
  RAPIDAPI_KEY=your_key python3 examples/python/validate_invoices.py samples/sample-xrechnung-cii.xml
"""

import base64
import json
import os
import sys
import urllib.error
import urllib.request
from pathlib import Path

RAPIDAPI_HOST = "german-e-rechnung-zugferd-parser-en-16931-datev.p.rapidapi.com"


def validate_file(file_path: Path, api_key: str, lang: str = "de") -> dict:
    payload = json.dumps({
        "filename": file_path.name,
        "contentBase64": base64.b64encode(file_path.read_bytes()).decode("ascii"),
    }).encode("utf-8")

    req = urllib.request.Request(
        f"https://{RAPIDAPI_HOST}/v1/validate?lang={lang}",
        data=payload,
        headers={
            "User-Agent": "belegapi-python-example/1.0",
            "Content-Type": "application/json",
            "X-RapidAPI-Host": RAPIDAPI_HOST,
            "X-RapidAPI-Key": api_key,
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))


def main() -> int:
    api_key = os.environ.get("RAPIDAPI_KEY", "").strip()
    if not api_key:
        print("Error: set RAPIDAPI_KEY first.", file=sys.stderr)
        return 1

    paths = [Path(p) for p in sys.argv[1:]] or [Path("samples/sample-xrechnung-cii.xml")]
    exit_code = 0

    for p in paths:
        if not p.exists():
            print(f"[SKIP] Not found: {p}", file=sys.stderr)
            exit_code = 1
            continue
        try:
            res = validate_file(p, api_key)
            status = "VALID" if res.get("valid") else "INVALID"
            print(
                f"[{status}] {p.name} | format={res.get('format')} | "
                f"invoice={res.get('invoiceNumber')} | gross={res.get('grandTotal')} {res.get('currency')} | "
                f"errors={res.get('errorCount')} warnings={res.get('warningCount')}"
            )
            for issue in res.get("issues", []):
                print(f"   - ({issue['severity']}) {issue['code']}: {issue['message']}")
            if not res.get("valid"):
                exit_code = 1
        except urllib.error.HTTPError as exc:
            print(f"[HTTP {exc.code}] {p.name}: {exc.read().decode('utf-8', errors='replace')}", file=sys.stderr)
            exit_code = 1

    return exit_code


if __name__ == "__main__":
    raise SystemExit(main())
