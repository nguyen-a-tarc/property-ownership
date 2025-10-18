# Property Ownership DApp - Frontend# React + TypeScript + Vite



A modern, responsive frontend for the Stellar Property Ownership smart contract built with React, TypeScript, Vite, and Tailwind CSS.This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.



## 🌟 FeaturesCurrently, two official plugins are available:



- **Wallet Integration**: Connect with Freighter and other Stellar wallets- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh

- **Property Management**: - [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

  - Register new properties with full details

  - View property information## React Compiler

  - Transfer property ownership

- **Fractional Ownership**:The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

  - Enable fractional ownership for properties

  - Transfer shares between owners## Expanding the ESLint configuration

  - Check share balances

- **Lease Management**:If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

  - Create lease agreements

  - View lease details```js

  - Terminate leasesexport default defineConfig([

- **Dark Mode**: Automatic dark mode support  globalIgnores(['dist']),

- **Responsive Design**: Works on desktop, tablet, and mobile  {

    files: ['**/*.{ts,tsx}'],

## 📋 Prerequisites    extends: [

      // Other configs...

- Node.js 18.14.1 or higher

- npm or yarn      // Remove tseslint.configs.recommended and replace with this

- Freighter wallet extension (or other Stellar wallet)      tseslint.configs.recommendedTypeChecked,

- Stellar Testnet account with XLM      // Alternatively, use this for stricter rules

      tseslint.configs.strictTypeChecked,

## 🚀 Quick Start      // Optionally, add this for stylistic rules

      tseslint.configs.stylisticTypeChecked,

### 1. Install Dependencies

      // Other configs...

```bash    ],

cd frontend    languageOptions: {

npm install      parserOptions: {

```        project: ['./tsconfig.node.json', './tsconfig.app.json'],

        tsconfigRootDir: import.meta.dirname,

### 2. Environment Configuration      },

      // other options...

The `.env` file is already configured with the deployed contract:    },

  },

```env])

VITE_STELLAR_NETWORK_PASSPHRASE="Test SDF Network ; September 2015"```

VITE_STELLAR_RPC_URL="https://soroban-testnet.stellar.org:443"

VITE_STELLAR_NETWORK="testnet"You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

VITE_CONTRACT_ID="CDVDKHJTXW5ZYRHXVZCER6UC7MQNEAUAXVDHETAOQUP5QD6LF2IKD3H7"

VITE_EXPLORER_URL="https://stellar.expert/explorer/testnet"```js

```// eslint.config.js

import reactX from 'eslint-plugin-react-x'

### 3. Start Development Serverimport reactDom from 'eslint-plugin-react-dom'



```bashexport default defineConfig([

npm run dev  globalIgnores(['dist']),

```  {

    files: ['**/*.{ts,tsx}'],

The app will be available at `http://localhost:5173`    extends: [

      // Other configs...

### 4. Build for Production      // Enable lint rules for React

      reactX.configs['recommended-typescript'],

```bash      // Enable lint rules for React DOM

npm run build      reactDom.configs.recommended,

```    ],

    languageOptions: {

The optimized build will be in the `dist` directory.      parserOptions: {

        project: ['./tsconfig.node.json', './tsconfig.app.json'],

## 🏗️ Project Structure        tsconfigRootDir: import.meta.dirname,

      },

```      // other options...

frontend/    },

├── src/  },

│   ├── components/           # React components])

│   │   ├── WalletConnect.tsx        # Wallet connection UI```

│   │   ├── RegisterProperty.tsx     # Property registration form
│   │   ├── ViewProperty.tsx         # Property details viewer
│   │   ├── TransferProperty.tsx     # Property transfer form
│   │   ├── FractionalOwnership.tsx  # Fractional ownership management
│   │   └── LeaseManagement.tsx      # Lease creation and management
│   ├── contracts/            # Generated contract bindings
│   │   └── property-ownership/      # TypeScript client for contract
│   ├── utils/                # Utility functions
│   │   └── stellar-wallets.ts       # Wallet integration utilities
│   ├── contract-client.ts    # Contract client wrapper
│   ├── App.tsx               # Main application component
│   ├── main.tsx              # Application entry point
│   └── index.css             # Global styles with Tailwind
├── .env                      # Environment variables
├── tailwind.config.js        # Tailwind CSS configuration
├── postcss.config.js         # PostCSS configuration
├── vite.config.ts            # Vite configuration
└── package.json              # Project dependencies
```

## 💡 Usage Guide

### Connect Your Wallet

1. Click "Connect Wallet" in the header
2. Select your preferred wallet (Freighter recommended)
3. Approve the connection request
4. Your address will appear in the header

### Register a Property

1. Go to the "Register" tab
2. Fill in all required fields
3. Click "Register Property"
4. Approve the transaction in your wallet

### View Property Details

1. Go to the "View Property" tab
2. Enter the Property ID
3. Click "Search"

### Transfer Ownership

1. Go to the "Transfer" tab
2. Enter property details
3. Approve the transaction (must be property owner)

### Enable Fractional Ownership

1. Go to the "Fractional" tab
2. Select "Enable" sub-tab
3. Enter property ID and total shares
4. You'll receive all shares initially

### Create a Lease

1. Go to the "Lease" tab
2. Select "Create Lease"
3. Enter lease details
4. Approve the transaction (must be property owner)

## 🔧 Technical Details

### Contract Integration

The frontend uses automatically generated TypeScript bindings from the smart contract for type-safe interactions.

### Wallet Integration

Uses `@creit.tech/stellar-wallets-kit` for universal wallet support including Freighter, xBull, Albedo, and more.

### Styling

- **Tailwind CSS**: Utility-first CSS framework
- **Custom Color Scheme**: Stellar brand colors
- **Dark Mode**: Automatic theme switching
- **Responsive**: Mobile-first design

## 🐛 Troubleshooting

### Wallet Connection Issues
- Ensure wallet extension is installed and unlocked
- Check that you're on Stellar Testnet

### Contract Interaction Errors
- "Unauthorized": You must be the property owner
- "Property not found": Verify the property ID
- "Invalid address": Ensure Stellar address format is correct

### Network Issues
- Check if Stellar Testnet RPC is online
- Wait a few minutes and try again if timeouts occur

## 📚 Additional Resources

- [Stellar Documentation](https://developers.stellar.org/docs)
- [Soroban Smart Contracts](https://developers.stellar.org/docs/build/smart-contracts)
- [Freighter Wallet](https://freighter.app/)
- [Stellar Explorer](https://stellar.expert/explorer/testnet)

## 📄 License

MIT License - feel free to use this project as a template for your own Stellar DApps!

---

Built with ❤️ for the Stellar ecosystem
