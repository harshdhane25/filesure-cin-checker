# FileSure – CIN & LLPIN Checker

A web-based tool to validate and decode multiple Indian Corporate Identification Numbers (CIN) and Limited Liability Partnership Identification Numbers (LLPIN).

Paste a list of identification numbers, check their formats, understand what each number represents, filter the results, and download them as a CSV file.

## 🔗 Project Submission Links

| Item | Link |
|---|---|
| **Live Page** | https://harshdhane25-filesure-cin-checker.vercel.app/ |
| **GitHub Repository** | https://github.com/harshdhane25/filesure-cin-checker |
| **Demo Video** | https://www.loom.com/share/696714b003154ff39f10ad37ae302cb5 |

## 🤖 AI Chat Share Links

The following links are for the original AI conversations used during development. Each link should open the corresponding shared conversation.

1. https://claude.ai/share/40ec1391-5196-4567-a7d0-7ddb0233a9b0

Additional original AI conversations are available in the `ai-chats/` folder as Markdown exports.

**Important:** The Markdown files must contain the actual exported conversations, not summaries or recreated examples.

## ✨ Features

- Bulk CIN and LLPIN validation.
- Enter multiple identification numbers, one per line.
- Live checking and validation results.
- Highlights incorrect parts of an identification number.
- Detects common character mistakes such as `O/0` and `I/1` and provides correction suggestions.
- Plain-English explanations of validation results.
- Decodes available CIN information:
  - Listing classification
  - NIC industry code
  - State or ROC code
  - Incorporation year
  - Company type
  - Registration number
- Search and filter validation results.
- Upload input files.
- Download results as CSV.
- Print results or save as PDF.
- Summary counts and top states.
- Dark mode support.
- Supports up to 5,000 entries.

## 🛠️ Technology Stack

- **Backend:** Python, Flask
- **Frontend:** HTML, CSS, JavaScript
- **Validation Logic:** Python
- **Testing:** Python unittest
- **Deployment:** Vercel
- **Version Control:** Git and GitHub

## 📁 Project Structure

```text
filesure-cin-checker/
│
├── public/
│   └── app.js
|   └── style.css
│
├── templates/
│   └── index.html
|
├── ai-chats/
│   ├── chat-01.md
│   ├── chat-02.md
│   └── ...
│
├── app.py
├── checker.py
├── requirements.txt
├── test_checker.py
└── README.md
```

## 🚀 Run Locally

### Prerequisites

- Python 3.x
- pip
- Git

### Installation

1. Clone the repository:

```bash
git clone https://github.com/harshdhane25/filesure-cin-checker.git
```

2. Navigate to the project folder:

```bash
cd filesure-cin-checker
```

3. Install dependencies:

```bash
pip install -r requirements.txt
```

4. Start the Flask application:

```bash
python app.py
```

5. Open the application in your browser:

```text
http://127.0.0.1:5000
```

### Run Tests

```bash
python -m unittest
```

## ⚙️ How It Works

The application follows a simple request-and-response architecture.

1. The user enters multiple CINs and LLPINs in the browser.
2. The frontend JavaScript (`public/app.js`) sends the input to the backend.
3. Flask receives the request through the `POST /api/check` endpoint.
4. The backend uses the validation rules implemented in `checker.py`.
5. The application returns the validation results.
6. The frontend displays the results, explanations, and available company information.

**Privacy:** The application does not store submitted identification numbers.

## 🔍 Understanding CIN and LLPIN Formats

### Corporate Identification Number (CIN)

A CIN contains 21 characters.

Example:

```text
L17110MH1973PLC019786
```

| Part | Length | Meaning |
|---|---:|---|
| Listing classification | 1 | Listed or unlisted classification |
| NIC industry code | 5 | Industry classification |
| State/ROC code | 2 | State or ROC identifier |
| Incorporation year | 4 | Year of incorporation |
| Company type | 3 | Company classification |
| Registration number | 6 | Registration number |

### Limited Liability Partnership Identification Number (LLPIN)

Example:

```text
AAA-1234
```

The expected format consists of three letters, a hyphen, and four digits.

An LLPIN does not independently encode the state, incorporation year, listing status, or company type.

## 📚 Reference

CIN format and state code reference:

https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html

The 2026 ROC code changes, including DC, UW, MR, ME and WR, require verification against the relevant MCA notification S.O. 4850(E).

## ⚠️ Limitations

- This application performs structural format validation only.
- It does not verify actual company or LLP registration against the live MCA database.
- A valid format does not guarantee that an entity exists or is currently active.
- Industry codes are not matched against the complete official NIC code list.
- Current stock exchange listing status is not independently verified.
- Some information, such as state and incorporation year, cannot be decoded from an LLPIN alone.
- Maximum supported input: 5,000 entries.

## 🤖 AI-Assisted Development

AI tools were used as development assistants for:

- Understanding CIN and LLPIN formats.
- Planning the application architecture.
- Generating and improving initial code.
- Identifying validation edge cases.
- Reviewing validation logic.
- Improving error messages and user experience.

AI-generated suggestions were reviewed and checked during development rather than accepted without verification.

Original AI conversations are shared through the links above and preserved as Markdown exports in the `ai-chats/` directory.

## 👨‍💻 Author

**Harshvardhan Dhane**

GitHub: https://github.com/harshdhane25

---

**Project:** FileSure CIN & LLPIN Checker

**Purpose:** Simplifying bulk validation of Indian corporate identification numbers.
