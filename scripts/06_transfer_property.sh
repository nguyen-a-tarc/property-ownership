#!/bin/bash

# ============================================================================
# Property Ownership Smart Contract - Transfer Property
# ============================================================================
# Description: Transfer property ownership
# Usage: ./scripts/06_transfer_property.sh <property_id> <from_identity> <to_address> <price>
# ============================================================================

set -e

echo "========================================"
echo "Transfer Property"
echo "========================================"

GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m'

# Check arguments
if [ "$#" -lt 1 ]; then
    echo "Usage: $0 <property_id> [from_identity] [to_address] [price]"
    exit 1
fi

PROPERTY_ID="$1"
FROM_IDENTITY="${2:-deployer}"
CONTRACT_ID=$(cat .contract-id-testnet)
FROM_ADDRESS=$(stellar keys address "$FROM_IDENTITY")

echo "Contract ID: $CONTRACT_ID"
echo "Property ID: $PROPERTY_ID"
echo ""

# Get interactive input if not provided
if [ -z "$3" ]; then
    read -p "Enter recipient address: " TO_ADDRESS
else
    TO_ADDRESS="$3"
fi

if [ -z "$4" ]; then
    read -p "Enter sale price (in stroops): " PRICE
else
    PRICE="$4"
fi

echo ""
echo -e "${BLUE}Transferring property...${NC}"

stellar contract invoke \
  --id "$CONTRACT_ID" \
  --source "$FROM_IDENTITY" \
  --network testnet \
  -- \
  transfer_property \
  --property_id "$PROPERTY_ID" \
  --from "$FROM_ADDRESS" \
  --to "$TO_ADDRESS" \
  --price "$PRICE"

echo ""
echo -e "${GREEN}========================================"
echo "Property Transferred Successfully!"
echo "========================================${NC}"
echo ""
echo "Property ID: $PROPERTY_ID"
echo "From: $FROM_ADDRESS"
echo "To: $TO_ADDRESS"
echo "Price: $PRICE stroops"
