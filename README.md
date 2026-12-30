# CIN and LLPIN checker

Paste a list, see what each number means, filter it and download a CSV.

## Run
    pip install -r requirements.txt
    python app.py            # open http://127.0.0.1:5000
    python -m unittest       # tests

## How it works
Browser (`public/app.js`) sends the text to `POST /api/check` (`app.py`), which uses the rules in `checker.py`.
Nothing is stored.

## Deploy
Import the GitHub repo in Vercel. It detects Flask.

## Format
Listing (1), NIC industry code (5), state/ROC (2), year (4), company type (3), registration number (6). LLPIN: AAA-1234.

Code lists reference: https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html
The 2026 ROC codes (DC, UW, MR, ME, WR) still need checking against MCA notification S.O. 4850(E).

## Limits
Format check only, not the MCA register. Industry code is not matched against the NIC list. Up to 5,000 entries.

## Features
Live checking, highlighted wrong parts, O/0 and I/1 fix suggestions, plain-English summary, counts and top states, search, file upload, CSV, print/PDF, dark mode.
