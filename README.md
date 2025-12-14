# IOTA Notarization Project

A decentralized application (dApp) for notarizing and verifying documents on the IOTA blockchain. This project ensures data integrity and proof of existence by storing document hashes on-chain.

![Project Screenshot](./screenshot.png)

## Project Structure

The project encompasses three main components:

- **`iota-notarization-frontend/`**: A React-based web interface for users to upload documents, interact with their wallet, and verify existing notarizations.
- **`iota-notarization-backend/`**: An Express.js server providing API endpoints to facilitate interaction between the frontend, the IOTA SDK, and the notarization library.
- **`iota-notarization-smart-contract/`**: Contains the core IOTA smart contracts and notarization logic (Move package).

## Features

- **Wallet Integration**: Connect with IOTA wallets to sign transactions.
- **Document Hashing**: Client-side hashing of files to ensure privacy (only the hash is sent to the chain).
- **On-Chain Notarization**: immutable storage of document fingerprints.
- **Verification**: Verify if a document has been validly notarized and by whom.
- **IPFS Integration**: Optional storage of document metadata/content (if configured).

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v16 or higher)
- [IOTA Wallet](https://iota.org/get-started/wallet) (e.g., IOTA Identity Wallet or compatible browser extension)

### Installation & Running

#### 1. Backend

Navigate to the backend directory, install dependencies, and start the development server:

```bash
cd iota-notarization-backend
npm install
npm run dev
```

The backend server will typically run on `http://localhost:3000` (check console output).

#### 2. Frontend

Open a new terminal, navigate to the frontend directory, install dependencies, and start the Vite dev server:

```bash
cd iota-notarization-frontend
npm install
npm run dev
```

The frontend will be accessible at `http://localhost:5173` (or the port shown in the terminal).

## Smart Contracts

The project's smart contracts are deployed on the IOTA network.

### Deployment Details

| Artifact | ID / Digest |
|----------|-------------|
| **Package ID** | `0xcc34305f4b96dff2fc5d072be2f5e496a9abc4c4572de4d02ee8812050680445` |
| **UpgradeCap** | `0x1a6b87477f1b99a3cc1a42ca96e30ca911aba0b2d11f58a35155a6ab22872bbb` |
| **Transaction**| `2D5eujtUDGu5wDosHsQKoEjerY9cVihsuqJ7VYvcpxRU` |
| **Sender**     | `0xba2e4dc835a3051a6affb371c8eebdb4a23f0a9710ef553f78c9ddea1bdea879` |

**Published Modules**:
- `dynamic_notarization`
- `locked_notarization`
- `method`
- `notarization`
- `timelock`

For details on the Move package source code and development, refer to the [Notarization README](./notarization/README.md).

## Tech Stack

- **Frontend**: React, TypeScript, Vite, Tailwind CSS, Shadcn UI, Framer Motion
- **Backend**: Node.js, Express, TypeScript
- **Blockchain**: IOTA SDK, IOTA Notarization Library
