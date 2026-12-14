# Make.com & Zapier Setup Guide (3 Steps)

Automate incoming German XRechnung (`.xml`) and ZUGFeRD (`.pdf`) email attachments in **Make.com** or **Zapier** without writing code.

## Make.com (HTTP — Make a request)
1. **Trigger:** *Email → Watch Emails* (filter attachments ending in `.xml` or `.pdf`).
2. **Action:** *HTTP → Make a request*:
   - **URL:** `https://german-e-rechnung-zugferd-parser-en-16931-datev.p.rapidapi.com/v1/parse`
   - **Method:** `POST`
   - **Headers:**
     - `X-RapidAPI-Host`: `german-e-rechnung-zugferd-parser-en-16931-datev.p.rapidapi.com`
     - `X-RapidAPI-Key`: `<YOUR_RAPIDAPI_KEY>`
   - **Body type:** `Multipart/form-data` → Field name: `file` → Map the Email attachment binary data.
   - **Parse response:** `Yes`
3. **Next Step:** Map `invoice.seller.name`, `invoice.invoiceNumber`, `invoice.issueDate`, `invoice.totals.grandTotal`, `invoice.payment.iban`, and `invoice.suggestedFilename` directly into Google Sheets, Airtable, Notion, SevDesk, or Google Drive!

## Zapier (Webhooks by Zapier — Custom Request)
1. **Trigger:** *Gmail → New Attachment*.
2. **Action:** *Webhooks by Zapier → Custom Request*:
   - **Method:** `POST`
   - **URL:** `https://german-e-rechnung-zugferd-parser-en-16931-datev.p.rapidapi.com/v1/parse`
   - **Headers:** `X-RapidAPI-Host`, `X-RapidAPI-Key`, `Content-Type: application/json`
   - **Data:** `{"filename": "{{Attachment Filename}}", "contentBase64": "{{Base64 Encoded Attachment}}"}`
3. **Filter:** Continue only if `invoice__valid` is `true`; otherwise send a Slack/Email alert with `invoice__validation__issues`.
