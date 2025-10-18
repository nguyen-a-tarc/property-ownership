#!/bin/bash

# ============================================================================
# Property Ownership Smart Contract - Initialize Contract
# ============================================================================
# Description: Initializes the deployed contract with admin
# Usage: ./scripts/04_initialize.sh
# ============================================================================

set -e

echo "========================================"
echo "Initializing Property Ownership Contract"
echo "========================================"

GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m'

# Configuration
NETWORK="testnet"

# Check if contract ID exists
if [ ! -f ".contract-id-testnet" ]; then
    echo "Error: Contract ID file not found. Deploy the contract first."
    exit 1
fi

CONTRACT_ID=$(cat .contract-id-testnet)
echo "Contract ID: $CONTRACT_ID"

# Get admin address (using deployer as admin)
ADMIN_ADDRESS=$(stellar keys address deployer)
echo "Admin address: $ADMIN_ADDRESS"

# Initialize contract
echo ""
echo -e "${BLUE}Initializing contract...${NC}"

stellar contract invoke \
  --id "$CONTRACT_ID" \
  --source deployer \
  --network testnet \
  -- \
  initialize \
  --admin "$ADMIN_ADDRESS"

echo ""
echo -e "${GREEN}========================================"
echo "Initialization Complete!"
echo "========================================${NC}"
echo ""
echo "Admin: $ADMIN_ADDRESS"
echo ""
echo "Next: Register a property with ./scripts/05_register_property.sh"
