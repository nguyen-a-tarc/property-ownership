#!/bin/bash

# ============================================================================
# Property Ownership Smart Contract - Deploy to Testnet
# ============================================================================
# Description: Deploys the contract to Stellar Testnet
# Usage: ./scripts/03_deploy_testnet.sh
# ============================================================================

set -e

echo "========================================"
echo "Deploying to Stellar Testnet"
echo "========================================"

GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Configuration
NETWORK="testnet"
WASM_FILE="target/wasm32v1-none/release/property_ownership.optimized.wasm"
CONFIG_DIR="$HOME/.config/soroban"
IDENTITY_DIR="$CONFIG_DIR/identity"

# Check if WASM file exists
if [ ! -f "$WASM_FILE" ]; then
    echo "Error: Optimized WASM file not found. Run ./scripts/02_optimize.sh first"
    exit 1
fi

# Setup identity
echo -e "${BLUE}Step 1: Setting up deployer identity...${NC}"

if [ ! -d "$IDENTITY_DIR" ]; then
    mkdir -p "$IDENTITY_DIR"
fi

IDENTITY_FILE="$IDENTITY_DIR/deployer.json"

if [ ! -f "$IDENTITY_FILE" ]; then
    echo "Creating new identity 'deployer'..."
    stellar keys generate deployer --network testnet
else
    echo "Using existing identity 'deployer'"
fi

# Get deployer address
DEPLOYER_ADDRESS=$(stellar keys address deployer)
echo "Deployer address: $DEPLOYER_ADDRESS"

# Fund account on testnet
echo ""
echo -e "${BLUE}Step 2: Funding deployer account...${NC}"
echo "Requesting testnet tokens from Friendbot..."
curl -s "https://friendbot.stellar.org?addr=$DEPLOYER_ADDRESS" > /dev/null
echo -e "${GREEN}✓ Account funded${NC}"

# Add testnet network if not exists
echo ""
echo -e "${BLUE}Step 3: Configuring network...${NC}"
stellar network add \
  --global testnet \
  --rpc-url https://soroban-testnet.stellar.org:443 \
  --network-passphrase "Test SDF Network ; September 2015" 2>/dev/null || true

echo -e "${GREEN}✓ Network configured${NC}"

# Deploy contract
echo ""
echo -e "${BLUE}Step 4: Deploying contract...${NC}"
echo "This may take a minute..."

CONTRACT_ID=$(stellar contract deploy \
  --wasm "$WASM_FILE" \
  --source deployer \
  --network testnet)

if [ -z "$CONTRACT_ID" ]; then
    echo "Error: Deployment failed"
    exit 1
fi

echo ""
echo -e "${GREEN}========================================"
echo "Deployment Successful!"
echo "========================================${NC}"
echo ""
echo "Contract ID: $CONTRACT_ID"
echo "Network: Testnet"
echo "Deployer: $DEPLOYER_ADDRESS"
echo ""

# Save contract ID to file
echo "$CONTRACT_ID" > .contract-id-testnet
echo -e "${BLUE}Contract ID saved to .contract-id-testnet${NC}"

echo ""
echo -e "${YELLOW}========================================"
echo "Next Steps:"
echo "========================================${NC}"
echo "1. Initialize the contract: ./scripts/04_initialize.sh"
echo "2. Register a property: ./scripts/05_register_property.sh"
echo "3. View contract info: ./scripts/utils/contract_info.sh"
