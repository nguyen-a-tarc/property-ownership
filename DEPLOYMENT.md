# Deployment Guide

Complete step-by-step guide for deploying the Property Ownership Smart Contract.

## Prerequisites Checklist

- [ ] Stellar CLI installed (`stellar --version`)
- [ ] Rust installed (`rustc --version`)
- [ ] wasm32 target added (`rustup target list | grep wasm32`)
- [ ] Git installed (for version control)

## Step 1: Build the Contract

```bash
cd stellar-property-ownership
chmod +x scripts/*.sh
chmod +x scripts/utils/*.sh
./scripts/01_build.sh
```

**Expected Output:**
```
========================================
Building Property Ownership Contract
========================================
Step 1: Building contract...
   Compiling property-ownership v0.1.0
    Finished release [optimized] target(s) in 45.32s
✓ Contract built successfully!
Contract size: 125847 bytes
```

## Step 2: Optimize the Contract

```bash
./scripts/02_optimize.sh
```

**Expected Output:**
```
========================================
Optimizing Property Ownership Contract
========================================
Original file size: 123K property_ownership.wasm

Step 1: Optimizing WASM...
✓ Contract optimized successfully!

Optimized file size: 45K property_ownership_optimized.wasm
Size reduction: 63%
```

## Step 3: Deploy to Testnet

```bash
./scripts/03_deploy_testnet.sh
```

**What This Does:**
1. Creates or uses existing 'deployer' identity
2. Funds the account from Friendbot
3. Configures testnet network
4. Deploys the optimized contract
5. Saves contract ID to `.contract-id-testnet`

**Expected Output:**
```
========================================
Deploying to Stellar Testnet
========================================
Step 1: Setting up deployer identity...
Deployer address: GCXYZ...ABC

Step 2: Funding deployer account...
✓ Account funded

Step 3: Configuring network...
✓ Network configured

Step 4: Deploying contract...
This may take a minute...

========================================
Deployment Successful!
========================================

Contract ID: CABC123...XYZ789
Network: Testnet
Deployer: GCXYZ...ABC

Contract ID saved to .contract-id-testnet
```

## Step 4: Initialize the Contract

```bash
./scripts/04_initialize.sh
```

**Expected Output:**
```
========================================
Initializing Property Ownership Contract
========================================
Contract ID: CABC123...XYZ789
Admin address: GCXYZ...ABC

Initializing contract...

========================================
Initialization Complete!
========================================

Admin: GCXYZ...ABC
```

## Step 5: Verify Deployment

```bash
./scripts/utils/contract_info.sh
```

**Expected Output:**
```
========================================
Property Ownership Contract Info
========================================

Contract ID: CABC123...XYZ789
Network: Testnet

Admin: GCXYZ...ABC

Total Properties: 0

========================================
```

## Step 6: Register a Test Property

```bash
./scripts/05_register_property.sh
```

**Interactive Prompts:**
```
Enter property details:
Property Address: 123 Main Street, San Francisco, CA
Property Type: Residential
Area (square meters): 150
Valuation (in stroops): 100000000000
Document Hash: QmXYZ123abc456...
```

**Expected Output:**
```
========================================
Property Registered Successfully!
========================================

Property ID: 1
Owner: GCXYZ...ABC
Address: 123 Main Street, San Francisco, CA
Type: Residential
Area: 150 sqm
Valuation: 100000000000 stroops
```

## Troubleshooting

### Error: "stellar: command not found"

**Solution:**
```bash
# Install Stellar CLI
cargo install --locked stellar-cli --features opt
```

### Error: "Account not found"

**Solution:**
Wait a few seconds after funding from Friendbot, then retry.

### Error: "WASM file not found"

**Solution:**
```bash
./scripts/01_build.sh
./scripts/02_optimize.sh
```

### Error: "Contract ID file not found"

**Solution:**
Deploy the contract first:
```bash
./scripts/03_deploy_testnet.sh
```

### Error: "Authorization failed"

**Solution:**
Ensure you're using the correct identity:
```bash
stellar keys address deployer
```

## Mainnet Deployment (Production)

**⚠️ WARNING: Only deploy to mainnet after thorough testing!**

1. **Complete Security Audit**
2. **Test All Functions on Testnet**
3. **Create Mainnet Identity**:
   ```bash
   stellar keys generate mainnet-deployer --network mainnet
   ```
4. **Fund Account** (real XLM required)
5. **Modify Scripts** for mainnet network
6. **Deploy**:
   ```bash
   # Update scripts to use mainnet
   stellar contract deploy \
     --wasm target/wasm32-unknown-unknown/release/property_ownership_optimized.wasm \
     --source mainnet-deployer \
     --network mainnet
   ```

## Next Steps

After successful deployment:

1. **Test All Functions**:
   ```bash
   # Register properties
   ./scripts/05_register_property.sh
   
   # Enable fractional ownership
   ./scripts/07_enable_fractional.sh 1 1000000
   
   # Create a lease
   ./scripts/09_create_lease.sh 1
   ```

2. **Create Additional Identities**:
   ```bash
   stellar keys generate user1 --network testnet
   stellar keys generate user2 --network testnet
   ```

3. **Test Multi-Party Operations**:
   ```bash
   # Transfer property
   ./scripts/06_transfer_property.sh 1 deployer <user1_address> 110000000000
   
   # Transfer shares
   ./scripts/08_transfer_shares.sh 1 250000 deployer <user2_address>
   ```

4. **Monitor Contract**:
   ```bash
   # Check property count
   ./scripts/utils/get_property_count.sh
   
   # View specific property
   ./scripts/utils/get_property.sh 1
   ```

## Backup and Version Control

1. **Backup Contract ID**:
   ```bash
   cp .contract-id-testnet .contract-id-testnet.backup
   ```

2. **Backup Identities**:
   ```bash
   cp -r ~/.config/soroban/identity ~/.config/soroban/identity.backup
   ```

3. **Version Control**:
   ```bash
   git add .
   git commit -m "Deploy property ownership contract to testnet"
   git tag v1.0.0-testnet
   ```

## Performance Optimization

### Contract Size
- Current optimized size: ~45KB
- Target size: <64KB (Stellar limit: 256KB)

### Gas Optimization
- Use persistent storage efficiently
- Batch operations when possible
- Minimize storage reads/writes

### Cost Estimates (Testnet)
- Deployment: ~10 XLM
- Initialize: ~1 XLM
- Register property: ~0.5 XLM
- Transfer: ~0.3 XLM
- Query functions: ~0.01 XLM

## Security Checklist

- [ ] Contract deployed successfully
- [ ] Admin address verified
- [ ] Test property registration works
- [ ] Test transfers work
- [ ] Test fractional ownership works
- [ ] Test lease management works
- [ ] Test authorization checks
- [ ] Test error handling
- [ ] All tests pass (`cargo test`)
- [ ] No security vulnerabilities found

## Support

If you encounter issues:
1. Check the troubleshooting section
2. Review contract logs
3. Open an issue on GitHub
4. Ask in Stellar Developer Discord

---

**Deployment Complete! 🎉**
