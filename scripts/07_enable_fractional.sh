#!/bin/bash

# ============================================================================
# Property Ownership Smart Contract - Enable Fractional Ownership
# ============================================================================
# Description: Convert a property to fractional ownership
# Usage: ./scripts/07_enable_fractional.sh <property_id> <total_shares> [owner_identity]
# ============================================================================

set -e

echo "========================================"
echo "Enable Fractional Ownership"
echo "========================================"

GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m'

# Check arguments
if [ "$#" -lt 2 ]; then
    echo "Usage: $0 <property_id> <total_shares> [owner_identity]"
    exit 1
fi

PROPERTY_ID="$1"
TOTAL_SHARES="$2"
OWNER_IDENTITY="${3:-deployer}"
CONTRACT_ID=$(cat .contract-id-testnet)

echo "Contract ID: $CONTRACT_ID"
echo "Property ID: $PROPERTY_ID"
echo "Total Shares: $TOTAL_SHARES"
echo ""

echo -e "${BLUE}Enabling fractional ownership...${NC}"

stellar contract invoke \
  --id "$CONTRACT_ID" \
  --source "$OWNER_IDENTITY" \
  --network testnet \
  -- \
  enable_fractional_ownership \
  --property_id "$PROPERTY_ID" \
  --total_shares "$TOTAL_SHARES"

echo ""
echo -e "${GREEN}========================================"
echo "Fractional Ownership Enabled!"
echo "========================================${NC}"
echo ""
echo "Property ID: $PROPERTY_ID"
echo "Total Shares: $TOTAL_SHARES"
echo ""
echo "Transfer shares with: ./scripts/08_transfer_shares.sh"
