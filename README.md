# StellarPay 🌟
### Stellar dApp – White Belt Level 1 | Rise In Monthly Builder Challenge

StellarPay is a fully functional decentralized application (dApp) built on 
the Stellar blockchain testnet. It allows users to connect their Freighter 
wallet, view their XLM balance, send payments, and track transaction history 
— all from a clean, modern React interface.

---

## 🚀 Live Demo
👉 https://govindmote.github.io/stellar-pay-dapp

---

## 📸 Screenshot
![StellarPay Dashboard](./screenshot.png)

---

## ✅ Features Built (Level 1 Requirements)

### 1. Wallet Connection
- Connect and disconnect Freighter wallet with one click
- Displays shortened wallet address (GCDA...QSFB format)
- Detects if Freighter is installed — shows install prompt if not

### 2. XLM Balance Display
- Fetches real-time XLM balance from Stellar Horizon testnet
- Refresh button to manually update balance
- Handles unfunded accounts with clear error message

### 3. Send XLM Payments
- Send XLM to any valid Stellar address
- Amount input with XLM label
- Transaction signed via Freighter popup
- Shows transaction hash with Stellar Expert explorer link on success
- Shows clear error message on failure

### 4. Transaction History
- Displays last 8 payments (sent and received)
- Shows direction (↑ sent / ↓ received)
- Shows counterparty address, amount, and date
- Auto-refreshes after each new transaction

### 5. Testnet Faucet
- One-click Friendbot funding (10,000 testnet XLM)
- Shows success/failure result
- Displays your full public key for reference

---

## 🛠 Tech Stack

| Technology | Purpose |
|---|---|
| React 18 | Frontend framework |
| @stellar/stellar-sdk v14 | Transaction building and signing |
| @stellar/freighter-api v6 | Wallet connection and signing |
| Stellar Horizon Testnet | Blockchain API for balance and history |
| GitHub Pages | Deployment |

---

## 🏗 Run Locally

### Prerequisites
- Node.js v18 or higher
- Freighter browser extension installed
- Freighter set to Test SDF Network (Testnet)

### Steps

1. Clone the repository:
   git clone https://github.com/govindmote/stellar-pay-dapp.git

2. Navigate into the project:
   cd stellar-pay-dapp

3. Install dependencies:
   npm install

4. Start the development server:
   npm start

5. Open your browser and go to:
   http://localhost:3000

6. Connect your Freighter wallet and make sure it is set to Testnet

7. Use the Faucet tab to fund your wallet with testnet XLM

---

## 💧 Fund Your Testnet Wallet

Use the built-in Faucet tab in the app, or run:

   curl "https://friendbot.stellar.org?addr=YOUR_PUBLIC_KEY"

Or visit: https://friendbot.stellar.org

---

## 📦 Deploy to GitHub Pages

   npm run deploy

App will be live at: https://govindmote.github.io/stellar-pay-dapp

---

## 🌐 Useful Links

- Stellar Developer Docs: https://developers.stellar.org
- Horizon Testnet API: https://horizon-testnet.stellar.org
- Freighter Wallet: https://freighter.app
- Stellar Expert Explorer: https://stellar.expert/explorer/testnet
- Friendbot Faucet: https://friendbot.stellar.org

---

## 👨‍💻 Author

**Govind Mote**
GitHub: https://github.com/govindmote
Built for Rise In – Stellar Monthly Builder Challenge
Level 1: White Belt ✅

---

## 📄 License
MIT License – free to use and modify
## Screenshots

<img src="https://github.com/user-attachments/assets/73cc9788-5f07-4548-b19d-40f01537a232" width="600" />

<img src="https://github.com/user-attachments/assets/bef968f0-309f-4ca3-b45a-5e9d109b492b" width="600" />

<img src="https://github.com/user-attachments/assets/0be57266-f68b-467f-863f-42adc04a0f84" width="600" />

<img src="https://github.com/user-attachments/assets/d648ae54-3412-4c95-91f8-666bb5aa964d" width="600" />

<img src="https://github.com/user-attachments/assets/083eb5ae-779f-497b-95f5-bd803a4a36eb" width="600" />

<img src="https://github.com/user-attachments/assets/4abc85e5-3ae8-4b97-84ae-2b25573981c6" width="600" />

