# CIN and LLPIN checker

Paste a list, see what each number means, filter it and download a CSV.

Run: `npm install`, `npm run dev`. Test: `npm test`. API locally: `npx vercel dev`.

## How it works
`src/checker.js` is the only place with rules. The page (`src/App.jsx`) runs it in the browser, so nothing is uploaded.
`api/check.js` offers the same function as `POST /api/check` with `{"text": "..."}`.

## Format
Listing (1), NIC industry code (5), state/ROC (2), year (4), company type (3), registration number (6). LLPIN: AAA-1234.

Code lists reference: https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html
The 2026 ROC codes (DC, UW, MR, ME, WR) still need checking against MCA notification S.O. 4850(E).

## Limits
Checks format only, not the MCA register. Industry code is checked for digits, not against the NIC list. Up to 5,000 entries.
