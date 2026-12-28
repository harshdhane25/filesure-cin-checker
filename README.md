# FileSure – CIN & LLPIN Checker

A web-based tool to validate and decode Indian Corporate Identification Numbers (CIN) and Limited Liability Partnership Identification Numbers (LLPIN).

## 🔗 Project Links

- **Live Application:** https://filesure-cin-checker-psi-sooty.vercel.app
- **GitHub Repository:** https://github.com/harshdhane25/filesure-cin-checker
- **Demo Video:** [Add your actual YouTube video link here]

## ✨ Features

- Validate multiple CINs and LLPINs at once.
- Accept one identification number per line.
- Display valid and invalid results.
- Show detailed validation errors.
- Decode available company information, including:
  - Listed or unlisted classification
  - State or ROC code
  - Incorporation year
  - Company type
- Filter validation results.
- Export results as a CSV file.
- Responsive interface for desktop and mobile devices.

## 🛠️ Tech Stack

- **Frontend:** React.js, Vite, JavaScript
- **Backend:** Node.js, Vercel Serverless Functions
- **Testing:** Automated tests
- **Deployment:** Vercel

## 🚀 Run Locally

### Prerequisites

- Node.js
- npm
- Git

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/harshdhane25/filesure-cin-checker.git
   ```

2. Open the project folder:

   ```bash
   cd filesure-cin-checker
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the local URL displayed in your terminal.

### Run Tests

```bash
npm test
```

### Run the API Locally

```bash
npx vercel dev
```

## 🔍 CIN and LLPIN Format

### CIN

A Corporate Identification Number (CIN) contains 21 characters.

Example:

`L17110MH1973PLC019786`

It contains information about:

- Listing classification
- Industry code
- State or ROC code
- Incorporation year
- Company type
- Registration number

### LLPIN

A Limited Liability Partnership Identification Number (LLPIN) follows this format:

`AAA-1234`

LLPIN does not encode the company's state, incorporation year, listing status, or company type.

## ⚠️ Important Limitations

- This application performs structural format validation.
- It does not verify company registration against the live Ministry of Corporate Affairs (MCA) database.
- A structurally valid CIN or LLPIN does not necessarily mean that the entity currently exists or is active.
- Listing classification is decoded from the CIN format and does not independently verify current stock exchange listing status.
- Some information cannot be determined from an LLPIN alone.

## 📁 Project Structure

```text
filesure-cin-checker/
├── api/
│   └── check.js
├── src/
│   ├── App.jsx
│   └── checker.js
├── checker.test.js
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
└── README.md
```

## 🤖 AI-Assisted Development

AI tools were used during development for assistance with:

- Understanding CIN and LLPIN formats.
- Planning application architecture.
- Generating and improving code.
- Identifying edge cases and validation errors.
- Reviewing and improving the user interface.

AI-generated suggestions were reviewed and tested during development.

Original AI conversation exports and share links are included in the `ai-chats/` folder, where applicable.

## 👨‍💻 Author

**Harshvardhan Dhane**

GitHub: https://github.com/harshdhane25

---

*Built as part of the FileSure CIN Checker assignment.*
