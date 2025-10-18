#!/bin/bash

# ============================================================================
# Contract Information Summary
# ============================================================================

set -e

GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

if [ ! -f ".contract-id-testnet" ]; then
    echo "Error: Contract not deployed"
    exit 1
fi

CONTRACT_ID=$(cat .contract-id-testnet)

echo -e "${GREEN}========================================"
echo "Property Ownership Contract Info"
echo "========================================${NC}"
echo ""
echo -e "${BLUE}Contract ID:${NC} $CONTRACT_ID"
echo -e "${BLUE}Network:${NC} Testnet"
echo ""

# Get admin
echo -e "${YELLOW}Admin:${NC}"
stellar contract invoke \
  --id "$CONTRACT_ID" \
  --source deployer \
  --network testnet \
  -- \
  get_admin 2>/dev/null || echo "Not initialized"

echo ""

# Get property count
echo -e "${YELLOW}Total Properties:${NC}"
stellar contract invoke \
  --id "$CONTRACT_ID" \
  --source deployer \
  --network testnet \
  -- \
  get_property_count 2>/dev/null || echo "0"

echo ""
echo -e "${GREEN}========================================${NC}"
