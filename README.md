# Property Ownership Smart Contract

A comprehensive blockchain-based property ownership management system built on the Stellar network using Soroban smart contracts, with a modern React frontend.

## � Project Overview

This project consists of two main components:

1. **Smart Contract** (`/src`): Rust-based Soroban contract for property management
2. **Frontend DApp** (`/frontend`): React + TypeScript web application with Stellar wallet integration

## �🏗️ Features

### Core Functionality
- ✅ **Property Registration**: Register real estate properties with complete details
- ✅ **Ownership Transfer**: Transfer property ownership with price tracking
- ✅ **Fractional Ownership**: Tokenize properties into shares for multiple owners
- ✅ **Lease Management**: Create and manage property lease agreements
- ✅ **Price History**: Track valuation changes over time
- ✅ **Document Verification**: Store IPFS/document hashes on-chain
- ✅ **Transfer Restrictions**: Admin-controlled transfer limitations
- ✅ **Multi-Signature Support**: Multiple ownership verification
- ✅ **Web Interface**: User-friendly DApp for all contract interactions

### Property Types
- 🏠 Residential
- 🏢 Commercial
- 🏭 Industrial
- 🌾 Land

## 📋 Table of Contents

- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Quick Start](#quick-start)
- [Frontend DApp](#frontend-dapp)
- [Contract Functions](#contract-functions)
- [Usage Examples](#usage-examples)
- [Testing](#testing)
- [Architecture](#architecture)
- [Security](#security)
- [License](#license)

## 🔧 Prerequisites

Before you begin, ensure you have the following installed:

```bash
# Stellar CLI (formerly Soroban CLI)
# Visit: https://developers.stellar.org/docs/tools/developer-tools

# Rust (for building contracts)
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

# Add wasm32 target
rustup target add wasm32-unknown-unknown

# Node.js 18.14.1 or higher (for frontend)
# Visit: https://nodejs.org/
```

## 📦 Installation

### Smart Contract

1. Clone the repository:
```bash
cd stellar-property-ownership
```

2. Build the contract:
```bash
./scripts/01_build.sh
```

3. Optimize for deployment:
```bash
./scripts/02_optimize.sh
```

### Frontend DApp

```bash
cd frontend
npm install
```

## 🚀 Quick Start

### 1. Deploy Contract to Testnet

```bash
./scripts/03_deploy_testnet.sh
```

This will:
- Create a deployer identity (if not exists)
- Fund the account from Friendbot
- Deploy the contract to Stellar Testnet
- Save the contract ID to `.contract-id-testnet`

### 2. Initialize the Contract

```bash
./scripts/04_initialize.sh
```

### 3. Start Frontend DApp

```bash
cd frontend
npm run dev
```

Open http://localhost:5173 in your browser and start interacting with the contract!

## 🌐 Frontend DApp

The frontend provides a complete web interface for all contract interactions:

### Features
- 🔌 **Wallet Connection**: Connect with Freighter and other Stellar wallets
- 📝 **Property Registration**: Interactive form for registering properties
- 🔍 **Property Viewer**: Search and view property details
- 🔄 **Transfer Interface**: Easy-to-use property transfer form
- 📊 **Fractional Ownership**: Manage shares and tokenized properties
- 🏠 **Lease Management**: Create, view, and terminate leases
- 🌙 **Dark Mode**: Automatic theme switching
- 📱 **Responsive**: Works on all devices

### Quick Frontend Guide

1. **Connect Wallet**: Click "Connect Wallet" and approve connection
2. **Register Property**: Fill in property details and sign transaction
3. **View Properties**: Enter property ID to see all details
4. **Transfer Ownership**: Select property and enter recipient details
5. **Enable Fractional**: Convert property to shares
6. **Manage Leases**: Create and manage rental agreements

For detailed frontend documentation, see [frontend/README.md](./frontend/README.md)

### Register Your First Property (CLI)

```bash
./scripts/05_register_property.sh
```

Follow the interactive prompts to enter property details.

## 📚 Contract Functions

### Initialization

#### `initialize(admin: Address)`
Initialize the contract with an admin address.

```bash
stellar contract invoke --id <CONTRACT_ID> --source deployer --network testnet -- initialize --admin <ADMIN_ADDRESS>
```

### Property Management

#### `register_property(owner, property_address, property_type, area_sqm, valuation, document_hash)`
Register a new property on the blockchain.

**Parameters:**
- `owner`: Property owner's address
- `property_address`: Physical address (string)
- `property_type`: Type of property (Residential/Commercial/Industrial/Land)
- `area_sqm`: Area in square meters
- `valuation`: Current valuation in stroops (1 XLM = 10,000,000 stroops)
- `document_hash`: IPFS or document hash for verification

**Returns:** Property ID (u64)

#### `transfer_property(property_id, from, to, price)`
Transfer property ownership from one address to another.

**Parameters:**
- `property_id`: ID of the property
- `from`: Current owner's address
- `to`: New owner's address
- `price`: Sale price in stroops

#### `update_valuation(property_id, new_valuation, updater)`
Update the property's current valuation.

**Parameters:**
- `property_id`: ID of the property
- `new_valuation`: New valuation amount
- `updater`: Address of the updater (must be owner or admin)

### Fractional Ownership

#### `enable_fractional_ownership(property_id, total_shares)`
Convert a property to fractional ownership model.

**Parameters:**
- `property_id`: ID of the property
- `total_shares`: Total number of shares to create

#### `transfer_shares(property_id, from, to, shares)`
Transfer fractional ownership shares.

**Parameters:**
- `property_id`: ID of the property
- `from`: Current share holder
- `to`: Recipient address
- `shares`: Number of shares to transfer

### Lease Management

#### `create_lease(property_id, tenant, start_date, end_date, monthly_rent, deposit)`
Create a lease agreement for a property.

**Parameters:**
- `property_id`: ID of the property
- `tenant`: Tenant's address
- `start_date`: Lease start timestamp
- `end_date`: Lease end timestamp
- `monthly_rent`: Monthly rent amount in stroops
- `deposit`: Security deposit amount

#### `terminate_lease(property_id, terminator)`
Terminate an active lease agreement.

**Parameters:**
- `property_id`: ID of the property
- `terminator`: Address terminating the lease (owner or tenant)

### Query Functions

#### `get_property(property_id)`
Get complete property details.

#### `get_owner(property_id)`
Get the current owner of a property.

#### `get_price_history(property_id)`
Get the complete price history of a property.

#### `get_lease_info(property_id)`
Get lease information for a property.

#### `get_shares(property_id, owner)`
Get number of shares owned by an address.

#### `get_total_shares(property_id)`
Get total number of shares for a fractional property.

#### `get_property_count()`
Get the total number of registered properties.

### Admin Functions

#### `set_transfer_restriction(property_id, restricted)`
Set or remove transfer restrictions on a property.

**Parameters:**
- `property_id`: ID of the property
- `restricted`: true to restrict, false to allow transfers

#### `get_admin()`
Get the admin address.

## 💡 Usage Examples

### Example 1: Register and Transfer Property

```bash
# Register a property
./scripts/05_register_property.sh
# Enter: 123 Main Street, City, State
# Enter: Residential
# Enter: 150
# Enter: 100000000000 (10,000 XLM)
# Enter: QmXYZ123...

# Transfer to another address
./scripts/06_transfer_property.sh 1 deployer GB7X... 110000000000
```

### Example 2: Fractional Ownership

```bash
# Enable fractional ownership with 1 million shares
./scripts/07_enable_fractional.sh 1 1000000

# Transfer 250,000 shares to another address
./scripts/08_transfer_shares.sh 1 250000 deployer GB7X...

# Check shares
./scripts/utils/get_shares.sh 1 GB7X...
```

### Example 3: Lease Management

```bash
# Create a lease for 365 days
./scripts/09_create_lease.sh 1
# Enter tenant address
# Enter start date (or press Enter for now)
# Enter 365 (days)
# Enter 50000000 (5 XLM monthly rent)
# Enter 100000000 (10 XLM deposit)

# View lease info
./scripts/utils/get_lease_info.sh 1

# Terminate lease when done
./scripts/10_terminate_lease.sh 1
```

### Example 4: Update Valuation

```bash
# Update property valuation
./scripts/11_update_valuation.sh 1 120000000000

# View price history
./scripts/utils/get_price_history.sh 1
```

## 🧪 Testing

Run the comprehensive test suite:

```bash
cargo test
```

Run specific tests:

```bash
cargo test test_register_property
cargo test test_fractional_ownership
cargo test test_lease_management
```

### Test Coverage

The contract includes 20+ unit tests covering:
- ✅ Initialization and configuration
- ✅ Property registration and validation
- ✅ Ownership transfers and restrictions
- ✅ Fractional ownership operations
- ✅ Share transfers and validation
- ✅ Lease creation and termination
- ✅ Price history tracking
- ✅ Error handling and edge cases
- ✅ Authorization and permissions

## 🏛️ Architecture

### Data Structures

```rust
Property {
    id: u64,
    owner: Address,
    property_address: String,
    property_type: String,
    area_sqm: u64,
    valuation: i128,
    registration_date: u64,
    document_hash: String,
    is_fractional: bool,
    status: PropertyStatus,
}

LeaseInfo {
    tenant: Address,
    start_date: u64,
    end_date: u64,
    monthly_rent: i128,
    deposit: i128,
    is_active: bool,
}

PriceRecord {
    price: i128,
    timestamp: u64,
    recorded_by: Address,
}
```

### Storage Model

The contract uses three storage types:
- **Instance Storage**: Admin address, property count
- **Persistent Storage**: Property data, ownership, leases, price history
- **Map Storage**: Fractional ownership shares

### Error Handling

Comprehensive error codes:
- `NotInitialized`: Contract not initialized
- `Unauthorized`: Caller not authorized
- `PropertyNotFound`: Property doesn't exist
- `NotOwner`: Caller is not the property owner
- `PropertyLeased`: Operation not allowed on leased property
- `InsufficientShares`: Not enough shares for transfer
- And more...

## 🔐 Security

### Security Features

1. **Authentication**: All state-changing functions require `require_auth()`
2. **Ownership Verification**: Strict owner checks before transfers
3. **Transfer Restrictions**: Admin-controlled transfer limitations
4. **Lease Protection**: Properties under lease cannot be transferred
5. **Share Validation**: Prevents transfer of non-existent shares
6. **Price Validation**: Ensures positive valuations

### Best Practices

- Always verify property ownership before operations
- Use document hashes (IPFS) for off-chain verification
- Implement multi-signature for high-value properties
- Regular valuation updates with proper authorization
- Lease agreements should be legally binding off-chain

### Audit Recommendations

Before mainnet deployment:
1. Professional security audit
2. Formal verification of critical functions
3. Gas optimization review
4. Edge case testing
5. Multi-party testing on testnet

## 📊 Scripts Overview

### Deployment Scripts
- `01_build.sh` - Build the contract
- `02_optimize.sh` - Optimize WASM
- `03_deploy_testnet.sh` - Deploy to testnet
- `04_initialize.sh` - Initialize contract

### Operation Scripts
- `05_register_property.sh` - Register new property
- `06_transfer_property.sh` - Transfer ownership
- `07_enable_fractional.sh` - Enable fractional ownership
- `08_transfer_shares.sh` - Transfer shares
- `09_create_lease.sh` - Create lease
- `10_terminate_lease.sh` - Terminate lease
- `11_update_valuation.sh` - Update valuation

### Utility Scripts (in `utils/`)
- `get_property.sh` - Get property details
- `get_owner.sh` - Get property owner
- `get_price_history.sh` - Get price history
- `get_lease_info.sh` - Get lease info
- `get_shares.sh` - Get share balance
- `get_total_shares.sh` - Get total shares
- `get_property_count.sh` - Get property count
- `contract_info.sh` - Contract summary

## 🌐 Network Information

### Testnet
- **RPC URL**: https://soroban-testnet.stellar.org:443
- **Network Passphrase**: "Test SDF Network ; September 2015"
- **Friendbot**: https://friendbot.stellar.org

### Mainnet (When Ready)
- **RPC URL**: https://soroban-mainnet.stellar.org:443
- **Network Passphrase**: "Public Global Stellar Network ; September 2015"

## 🤝 Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Add tests for new functionality
4. Ensure all tests pass
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🔗 Resources

- [Stellar Documentation](https://developers.stellar.org/)
- [Soroban Documentation](https://developers.stellar.org/docs/build/smart-contracts)
- [Stellar Discord](https://discord.gg/stellardev)
- [Stellar Stack Exchange](https://stellar.stackexchange.com/)

## 📞 Support

For questions and support:
- Open an issue on GitHub
- Join the Stellar Developer Discord
- Visit Stellar Stack Exchange

---

**Built with ❤️ on Stellar**
