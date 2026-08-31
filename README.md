# 🏧 Lloyds Apex ATM Simulator

A full-stack, hardware-accurate **ATM Simulator** built with **Next.js App Router**, **TypeScript**, **Tailwind CSS**, and a **server-side in-memory data store**. Designed and optimized for direct deployment to **Vercel** with **zero external database dependencies**.

> [!IMPORTANT]
> **This application is an ATM simulation. It does not use a database and all data is stored temporarily in server-side memory.**
> In serverless environments such as Vercel, state is maintained in server memory per instance lifecycle and resets gracefully.

---

## ✨ Features

### 🏦 Realistic ATM Kiosk Hardware Interface
* **Metallic Kiosk Bezel**: Ultra-realistic brushed dark titanium ATM machine chassis with top illuminated canopy and live clock.
* **Side Soft-Keys**: 8 physical tactile function buttons (4 on left, 4 on right) mapped directly to screen actions.
* **Tactile 3D Metal Keypad**: Numeric keypad (0-9, Clear [Yellow], Cancel [Red], Enter [Green]) with Braille label, Web Audio API acoustic feedback, and physical keyboard support.
* **Animated EMV Chip Card Reader**: Flashing neon-green intake light with smooth card insertion and ejection animations.
* **Motorized Cash Dispenser**: Mechanical shutter door that slides open during withdrawals to reveal banknotes with exact denomination tags (₹500, ₹200, ₹100).
* **Thermal Paper Receipt**: Jagged-edge paper receipt modal with reference IDs, barcodes, breakdown of notes, and instant print/download functionality.
* **Web Audio Synthesis**: Built-in sound effects (keypad beeps, card sliding, cash counting whirr, receipt printing, success chimes, and error buzzers) with mute toggle.

### 💳 Complete Banking & ATM Operations
1. **PIN Authentication & Security**:
   - 4-digit masked PIN entry.
   - Server-side SHA-256 HMAC PIN hashing with per-account salt and server pepper.
   - 3-strike lockout policy (locks account after 3 consecutive wrong attempts).
   - Secure HTTP-only cookies for session management (`atm_session_token`).
2. **Balance Enquiry**:
   - Available balance and ledger balance display.
   - Real-time daily withdrawal limit tracking and progress indicator.
   - Instant balance slip printing.
3. **Cash Withdrawal**:
   - Quick presets (₹500, ₹1,000, ₹2,000, ₹5,000, ₹10,000, ₹15,000) and custom amount entry.
   - Smart denomination algorithm optimizing physical note dispensation from available ₹500, ₹200, ₹100 inventory.
   - Daily limit enforcement (₹20,000/day).
4. **Cash Deposit**:
   - Quick presets (₹1,000 to ₹50,000) and custom deposits.
   - Real-time projected balance calculation.
   - Replenishes the ATM's physical cash inventory.
5. **Fund Transfer**:
   - Transfer between demo accounts.
   - Live beneficiary lookup and name verification badge (`POST /api/transactions/validate-recipient`) to eliminate typos.
   - 2-step confirmation modal before funds are debited.
   - Atomic debit/credit updates with dual transaction audit logging.
6. **Mini Statement**:
   - Filterable transaction history (`ALL`, `WITHDRAWAL`, `DEPOSIT`, `TRANSFER`).
   - Timestamps, running balances, credit/debit indicators, and printable statement slips.
7. **Change PIN**:
   - 3-step PIN workflow (Current PIN &rarr; New 4-digit PIN &rarr; Confirm PIN).
   - Real-time security validation checklist.
8. **Account Information**:
   - Holder details, account type, daily limits, today's total spending, and opening dates.
9. **Card Ejection & Session Inactivity**:
   - Inactivity countdown tracker (default 5 minutes with 30-second warning popup).
   - "Please collect your card and cash" transition with auto-redirect to welcome screen.
10. **In-Memory Diagnostics Drawer**:
    - Live insight into server-side physical cash inventory and note counts.
    - One-click "Reset All Demo Data" button.

---

## 🔑 Demo Account Credentials

| Account Holder | Account Number | PIN | Initial Balance | Account Type | Daily Limit |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Demo User** *(Primary)* | `1234567890` | `1234` | ₹50,000.00 | Savings | ₹20,000.00 |
| **Alice Sharma** | `9876543210` | `5678` | ₹35,000.00 | Savings | ₹20,000.00 |
| **Bob Verma** | `5555666677` | `9999` | ₹15,000.00 | Current | ₹25,000.00 |

*Quick 1-click demo card insertion is available directly on the Welcome Screen.*

---

## 🏗️ Architecture & Technology Stack

```
Frontend (Next.js App Router, React 19, TypeScript, Tailwind CSS)
   │
   ▼  HTTP Requests / JSON / HTTP-Only Session Cookies
Next.js Route Handlers (app/api/...) & Zod Input Validation
   │
   ▼  Clean TypeScript Service Invocations
Service Layer (AtmService, CashDispenserService)
   │
   ▼  Atomic State Mutations
Singleton In-Memory Data Store (lib/store/memory-store.ts on globalThis)
```

* **Framework**: Next.js (App Router)
* **Language**: TypeScript (Strict mode enabled)
* **Styling**: Tailwind CSS (Dark aesthetic with hardware textures)
* **Validation**: Zod
* **Icons**: Lucide React
* **Testing**: Vitest
* **Audio**: Web Audio API Synthesizer (Zero external media assets required)

---

## 📡 API Endpoints Reference

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Authenticate account & issue HTTP-only cookie | No |
| `POST` | `/api/auth/logout` | Terminate session & clear cookies | Yes |
| `POST` | `/api/auth/change-pin` | Update 4-digit security PIN | Yes |
| `GET` | `/api/account` | Retrieve sanitized account details & limits | Yes |
| `GET` | `/api/account/balance` | Balance enquiry & remaining daily limit | Yes |
| `GET` | `/api/account/transactions` | Mini statement with optional type filter | Yes |
| `POST` | `/api/transactions/withdraw` | Cash withdrawal with note calculation | Yes |
| `POST` | `/api/transactions/deposit` | Cash deposit & cash inventory replenishment | Yes |
| `POST` | `/api/transactions/transfer` | Atomic transfer between accounts | Yes |
| `POST` | `/api/transactions/validate-recipient` | Lookup beneficiary holder name | Yes |
| `GET` | `/api/atm/status` | ATM online status & note inventory | No |
| `POST` | `/api/atm/reset` | Reset memory store to default seed | No |

---

## 🚀 Getting Started

### 1. Prerequisites
* **Node.js** 18.18+ or 20+
* **npm** or **pnpm** / **yarn**

### 2. Installation
```bash
git clone <repository-url>
cd lloyds
npm install
```

### 3. Running Locally
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Running Automated Tests
```bash
npm run test
```
All unit and integration tests for authentication, note dispensing algorithms, transactions, and API routes will execute.

### 5. Building for Production
```bash
npm run build
npm run start
```

---

## ☁️ Vercel Deployment

1. Push your repository to GitHub / GitLab / Bitbucket.
2. Import the repository in the **Vercel Dashboard**.
3. Framework Preset: **Next.js**.
4. Click **Deploy**.

*No environment variables or external databases are required.*

---

## 📄 License
MIT License. Built for demonstration and educational purposes.
