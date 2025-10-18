# API Reference

Complete API reference for the Property Ownership Smart Contract.

## Table of Contents

- [Initialization](#initialization)
- [Property Management](#property-management)
- [Fractional Ownership](#fractional-ownership)
- [Lease Management](#lease-management)
- [Query Functions](#query-functions)
- [Admin Functions](#admin-functions)
- [Data Types](#data-types)
- [Error Codes](#error-codes)

---

## Initialization

### `initialize`

Initialize the contract with an admin address.

**Function Signature:**
```rust
pub fn initialize(env: Env, admin: Address) -> Result<(), PropertyError>
```

**Parameters:**
| Name | Type | Description |
|------|------|-------------|
| admin | Address | The admin address with special privileges |

**Returns:** `Result<(), PropertyError>`

**Errors:**
- `AlreadyInitialized`: Contract has already been initialized

**Example:**
```bash
stellar contract invoke \
  --id $CONTRACT_ID \
  --source deployer \
  --network testnet \
  -- \
  initialize \
  --admin GABC...XYZ
```

---

## Property Management

### `register_property`

Register a new property on the blockchain.

**Function Signature:**
```rust
pub fn register_property(
    env: Env,
    owner: Address,
    property_address: String,
    property_type: String,
    area_sqm: u64,
    valuation: i128,
    document_hash: String,
) -> Result<u64, PropertyError>
```

**Parameters:**
| Name | Type | Description |
|------|------|-------------|
| owner | Address | Property owner's address |
| property_address | String | Physical address of the property |
| property_type | String | Type: Residential, Commercial, Industrial, Land |
| area_sqm | u64 | Area in square meters |
| valuation | i128 | Current valuation in stroops |
| document_hash | String | IPFS or document hash |

**Returns:** `Result<u64, PropertyError>` - The new property ID

**Errors:**
- `InvalidAmount`: Valuation is <= 0

**Example:**
```bash
stellar contract invoke \
  --id $CONTRACT_ID \
  --source owner \
  --network testnet \
  -- \
  register_property \
  --owner GABC...XYZ \
  --property_address "123 Main Street" \
  --property_type "Residential" \
  --area_sqm 150 \
  --valuation 100000000000 \
  --document_hash "QmXYZ123..."
```

---

### `transfer_property`

Transfer property ownership to another address.

**Function Signature:**
```rust
pub fn transfer_property(
    env: Env,
    property_id: u64,
    from: Address,
    to: Address,
    price: i128,
) -> Result<(), PropertyError>
```

**Parameters:**
| Name | Type | Description |
|------|------|-------------|
| property_id | u64 | ID of the property to transfer |
| from | Address | Current owner's address |
| to | Address | New owner's address |
| price | i128 | Sale price in stroops |

**Returns:** `Result<(), PropertyError>`

**Errors:**
- `PropertyNotFound`: Property doesn't exist
- `NotOwner`: Caller is not the property owner
- `TransferNotAllowed`: Property has transfer restrictions
- `PropertyLeased`: Property is currently under lease

**Example:**
```bash
stellar contract invoke \
  --id $CONTRACT_ID \
  --source owner \
  --network testnet \
  -- \
  transfer_property \
  --property_id 1 \
  --from GABC...XYZ \
  --to GDEF...UVW \
  --price 110000000000
```

---

### `update_valuation`

Update the property's current valuation.

**Function Signature:**
```rust
pub fn update_valuation(
    env: Env,
    property_id: u64,
    new_valuation: i128,
    updater: Address,
) -> Result<(), PropertyError>
```

**Parameters:**
| Name | Type | Description |
|------|------|-------------|
| property_id | u64 | ID of the property |
| new_valuation | i128 | New valuation amount in stroops |
| updater | Address | Address performing the update |

**Returns:** `Result<(), PropertyError>`

**Authorization:** Updater must be property owner or admin

**Errors:**
- `PropertyNotFound`: Property doesn't exist
- `InvalidAmount`: Valuation is <= 0
- `Unauthorized`: Caller is not owner or admin

**Example:**
```bash
stellar contract invoke \
  --id $CONTRACT_ID \
  --source owner \
  --network testnet \
  -- \
  update_valuation \
  --property_id 1 \
  --new_valuation 120000000000 \
  --updater GABC...XYZ
```

---

## Fractional Ownership

### `enable_fractional_ownership`

Convert a property to fractional ownership model.

**Function Signature:**
```rust
pub fn enable_fractional_ownership(
    env: Env,
    property_id: u64,
    total_shares: u128,
) -> Result<(), PropertyError>
```

**Parameters:**
| Name | Type | Description |
|------|------|-------------|
| property_id | u64 | ID of the property |
| total_shares | u128 | Total number of shares to create |

**Returns:** `Result<(), PropertyError>`

**Authorization:** Must be called by property owner

**Errors:**
- `PropertyNotFound`: Property doesn't exist
- `AlreadyFractional`: Property is already fractional
- `InvalidAmount`: Total shares is 0

**Note:** All initial shares are given to the current owner.

**Example:**
```bash
stellar contract invoke \
  --id $CONTRACT_ID \
  --source owner \
  --network testnet \
  -- \
  enable_fractional_ownership \
  --property_id 1 \
  --total_shares 1000000
```

---

### `transfer_shares`

Transfer fractional ownership shares.

**Function Signature:**
```rust
pub fn transfer_shares(
    env: Env,
    property_id: u64,
    from: Address,
    to: Address,
    shares: u128,
) -> Result<(), PropertyError>
```

**Parameters:**
| Name | Type | Description |
|------|------|-------------|
| property_id | u64 | ID of the property |
| from | Address | Current share holder |
| to | Address | Recipient address |
| shares | u128 | Number of shares to transfer |

**Returns:** `Result<(), PropertyError>`

**Authorization:** Must be called by the `from` address

**Errors:**
- `PropertyNotFound`: Property doesn't exist
- `NotFractional`: Property is not fractional
- `InvalidAmount`: Shares is 0
- `InsufficientShares`: Not enough shares owned

**Example:**
```bash
stellar contract invoke \
  --id $CONTRACT_ID \
  --source owner \
  --network testnet \
  -- \
  transfer_shares \
  --property_id 1 \
  --from GABC...XYZ \
  --to GDEF...UVW \
  --shares 250000
```

---

## Lease Management

### `create_lease`

Create a lease agreement for a property.

**Function Signature:**
```rust
pub fn create_lease(
    env: Env,
    property_id: u64,
    tenant: Address,
    start_date: u64,
    end_date: u64,
    monthly_rent: i128,
    deposit: i128,
) -> Result<(), PropertyError>
```

**Parameters:**
| Name | Type | Description |
|------|------|-------------|
| property_id | u64 | ID of the property |
| tenant | Address | Tenant's address |
| start_date | u64 | Lease start timestamp (Unix) |
| end_date | u64 | Lease end timestamp (Unix) |
| monthly_rent | i128 | Monthly rent in stroops |
| deposit | i128 | Security deposit in stroops |

**Returns:** `Result<(), PropertyError>`

**Authorization:** Must be called by property owner

**Errors:**
- `PropertyNotFound`: Property doesn't exist
- `PropertyLeased`: Property already has active lease
- `InvalidLeaseData`: Invalid dates or amounts

**Example:**
```bash
stellar contract invoke \
  --id $CONTRACT_ID \
  --source owner \
  --network testnet \
  -- \
  create_lease \
  --property_id 1 \
  --tenant GTEN...ANT \
  --start_date 1704067200 \
  --end_date 1735689600 \
  --monthly_rent 50000000 \
  --deposit 100000000
```

---

### `terminate_lease`

Terminate an active lease agreement.

**Function Signature:**
```rust
pub fn terminate_lease(
    env: Env,
    property_id: u64,
    terminator: Address,
) -> Result<(), PropertyError>
```

**Parameters:**
| Name | Type | Description |
|------|------|-------------|
| property_id | u64 | ID of the property |
| terminator | Address | Address terminating the lease |

**Returns:** `Result<(), PropertyError>`

**Authorization:** Must be property owner or tenant

**Errors:**
- `PropertyNotFound`: Property doesn't exist
- `LeaseNotActive`: No active lease found
- `Unauthorized`: Caller is not owner or tenant

**Example:**
```bash
stellar contract invoke \
  --id $CONTRACT_ID \
  --source owner \
  --network testnet \
  -- \
  terminate_lease \
  --property_id 1 \
  --terminator GABC...XYZ
```

---

## Query Functions

### `get_property`

Get complete property details.

**Function Signature:**
```rust
pub fn get_property(env: Env, property_id: u64) -> Result<Property, PropertyError>
```

**Parameters:**
| Name | Type | Description |
|------|------|-------------|
| property_id | u64 | ID of the property |

**Returns:** `Result<Property, PropertyError>`

**Example:**
```bash
stellar contract invoke \
  --id $CONTRACT_ID \
  --source deployer \
  --network testnet \
  -- \
  get_property \
  --property_id 1
```

**Response:**
```json
{
  "id": 1,
  "owner": "GABC...XYZ",
  "property_address": "123 Main Street",
  "property_type": "Residential",
  "area_sqm": 150,
  "valuation": "100000000000",
  "registration_date": 1704067200,
  "document_hash": "QmXYZ123...",
  "is_fractional": false,
  "status": "Active"
}
```

---

### `get_owner`

Get the current owner of a property.

**Function Signature:**
```rust
pub fn get_owner(env: Env, property_id: u64) -> Result<Address, PropertyError>
```

**Parameters:**
| Name | Type | Description |
|------|------|-------------|
| property_id | u64 | ID of the property |

**Returns:** `Result<Address, PropertyError>`

**Example:**
```bash
stellar contract invoke \
  --id $CONTRACT_ID \
  --source deployer \
  --network testnet \
  -- \
  get_owner \
  --property_id 1
```

---

### `get_price_history`

Get the complete price history of a property.

**Function Signature:**
```rust
pub fn get_price_history(env: Env, property_id: u64) -> Result<Vec<PriceRecord>, PropertyError>
```

**Parameters:**
| Name | Type | Description |
|------|------|-------------|
| property_id | u64 | ID of the property |

**Returns:** `Result<Vec<PriceRecord>, PropertyError>`

**Example:**
```bash
stellar contract invoke \
  --id $CONTRACT_ID \
  --source deployer \
  --network testnet \
  -- \
  get_price_history \
  --property_id 1
```

**Response:**
```json
[
  {
    "price": "100000000000",
    "timestamp": 1704067200,
    "recorded_by": "GABC...XYZ"
  },
  {
    "price": "110000000000",
    "timestamp": 1704153600,
    "recorded_by": "GABC...XYZ"
  }
]
```

---

### `get_lease_info`

Get lease information for a property.

**Function Signature:**
```rust
pub fn get_lease_info(env: Env, property_id: u64) -> Result<LeaseInfo, PropertyError>
```

**Parameters:**
| Name | Type | Description |
|------|------|-------------|
| property_id | u64 | ID of the property |

**Returns:** `Result<LeaseInfo, PropertyError>`

**Errors:**
- `LeaseNotActive`: No lease found

**Example:**
```bash
stellar contract invoke \
  --id $CONTRACT_ID \
  --source deployer \
  --network testnet \
  -- \
  get_lease_info \
  --property_id 1
```

---

### `get_shares`

Get number of shares owned by an address.

**Function Signature:**
```rust
pub fn get_shares(env: Env, property_id: u64, owner: Address) -> Result<u128, PropertyError>
```

**Parameters:**
| Name | Type | Description |
|------|------|-------------|
| property_id | u64 | ID of the property |
| owner | Address | Address to check |

**Returns:** `Result<u128, PropertyError>` - Number of shares owned

**Errors:**
- `NotFractional`: Property is not fractional

**Example:**
```bash
stellar contract invoke \
  --id $CONTRACT_ID \
  --source deployer \
  --network testnet \
  -- \
  get_shares \
  --property_id 1 \
  --owner GABC...XYZ
```

---

### `get_total_shares`

Get total number of shares for a fractional property.

**Function Signature:**
```rust
pub fn get_total_shares(env: Env, property_id: u64) -> Result<u128, PropertyError>
```

**Parameters:**
| Name | Type | Description |
|------|------|-------------|
| property_id | u64 | ID of the property |

**Returns:** `Result<u128, PropertyError>`

**Example:**
```bash
stellar contract invoke \
  --id $CONTRACT_ID \
  --source deployer \
  --network testnet \
  -- \
  get_total_shares \
  --property_id 1
```

---

### `get_property_count`

Get the total number of registered properties.

**Function Signature:**
```rust
pub fn get_property_count(env: Env) -> u64
```

**Parameters:** None

**Returns:** `u64` - Total property count

**Example:**
```bash
stellar contract invoke \
  --id $CONTRACT_ID \
  --source deployer \
  --network testnet \
  -- \
  get_property_count
```

---

## Admin Functions

### `set_transfer_restriction`

Set or remove transfer restrictions on a property.

**Function Signature:**
```rust
pub fn set_transfer_restriction(
    env: Env,
    property_id: u64,
    restricted: bool,
) -> Result<(), PropertyError>
```

**Parameters:**
| Name | Type | Description |
|------|------|-------------|
| property_id | u64 | ID of the property |
| restricted | bool | true to restrict, false to allow |

**Returns:** `Result<(), PropertyError>`

**Authorization:** Must be admin

**Example:**
```bash
stellar contract invoke \
  --id $CONTRACT_ID \
  --source admin \
  --network testnet \
  -- \
  set_transfer_restriction \
  --property_id 1 \
  --restricted true
```

---

### `get_admin`

Get the admin address.

**Function Signature:**
```rust
pub fn get_admin(env: Env) -> Result<Address, PropertyError>
```

**Parameters:** None

**Returns:** `Result<Address, PropertyError>`

**Example:**
```bash
stellar contract invoke \
  --id $CONTRACT_ID \
  --source deployer \
  --network testnet \
  -- \
  get_admin
```

---

## Data Types

### Property

```rust
pub struct Property {
    pub id: u64,
    pub owner: Address,
    pub property_address: String,
    pub property_type: String,
    pub area_sqm: u64,
    pub valuation: i128,
    pub registration_date: u64,
    pub document_hash: String,
    pub is_fractional: bool,
    pub status: PropertyStatus,
}
```

### PropertyStatus

```rust
pub enum PropertyStatus {
    Active,
    Leased,
    ForSale,
    Transferred,
    Inactive,
}
```

### LeaseInfo

```rust
pub struct LeaseInfo {
    pub tenant: Address,
    pub start_date: u64,
    pub end_date: u64,
    pub monthly_rent: i128,
    pub deposit: i128,
    pub is_active: bool,
}
```

### PriceRecord

```rust
pub struct PriceRecord {
    pub price: i128,
    pub timestamp: u64,
    pub recorded_by: Address,
}
```

---

## Error Codes

| Error | Code | Description |
|-------|------|-------------|
| NotInitialized | 1 | Contract not initialized |
| AlreadyInitialized | 2 | Contract already initialized |
| Unauthorized | 3 | Caller not authorized |
| PropertyNotFound | 4 | Property doesn't exist |
| InvalidPropertyId | 5 | Invalid property ID |
| InvalidAddress | 6 | Invalid address provided |
| InvalidAmount | 7 | Invalid amount (<=0) |
| PropertyAlreadyExists | 8 | Property already exists |
| TransferNotAllowed | 9 | Transfer is restricted |
| NotOwner | 10 | Caller is not owner |
| PropertyLeased | 11 | Property is leased |
| InvalidLeaseData | 12 | Invalid lease parameters |
| LeaseNotActive | 13 | No active lease found |
| InsufficientShares | 14 | Not enough shares |
| NotFractional | 15 | Property is not fractional |
| AlreadyFractional | 16 | Already fractional |
| InvalidDocumentHash | 17 | Invalid document hash |
| ApprovalRequired | 18 | Approval required |

---

## Constants

### Stroops to XLM Conversion
```
1 XLM = 10,000,000 stroops
```

### Examples
- 1 XLM = 10000000 stroops
- 100 XLM = 1000000000 stroops
- 1,000 XLM = 10000000000 stroops
- 10,000 XLM = 100000000000 stroops

---

**For more examples, see the [README.md](README.md)**
