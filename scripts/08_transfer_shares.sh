#!/bin/bash

# ============================================================================
# Property Ownership Smart Contract - Transfer Shares
# ============================================================================
# Description: Transfer fractional ownership shares
# Usage: ./scripts/08_transfer_shares.sh <property_id> <shares> [from_identity] [to_address]
# ============================================================================

set -e

echo "========================================"
echo "Transfer Shares"
echo "========================================"

GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m'

# Check arguments
if [ "$#" -lt 2 ]; then
    echo "Usage: $0 <property_id> <shares> [from_identity] [to_address]"
    exit 1
fi

PROPERTY_ID="$1"
SHARES="$2"
FROM_IDENTITY="${3:-deployer}"
CONTRACT_ID=$(cat .contract-id-testnet)
FROM_ADDRESS=$(stellar keys address "$FROM_IDENTITY")

echo "Contract ID: $CONTRACT_ID"
echo "Property ID: $PROPERTY_ID"
echo "Shares to transfer: $SHARES"
echo ""

# Get recipient if not provided
if [ -z "$4" ]; then
    read -p "Enter recipient address: " TO_ADDRESS
else
    TO_ADDRESS="$4"
fi

echo ""
echo -e "${BLUE}Transferring shares...${NC}"

stellar contract invoke \
  --id "$CONTRACT_ID" \
  --source "$FROM_IDENTITY" \
  --network testnet \
  -- \
  transfer_shares \
  --property_id "$PROPERTY_ID" \
  --from "$FROM_ADDRESS" \
  --to "$TO_ADDRESS" \
  --shares "$SHARES"

echo ""
echo -e "${GREEN}========================================"
echo "Shares Transferred Successfully!"
echo "========================================${NC}"
echo ""
echo "Property ID: $PROPERTY_ID"
echo "Shares: $SHARES"
echo "From: $FROM_ADDRESS"
echo "To: $TO_ADDRESS"
