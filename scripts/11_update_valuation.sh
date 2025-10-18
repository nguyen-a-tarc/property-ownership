#!/bin/bash

# ============================================================================
# Property Ownership Smart Contract - Update Valuation
# ============================================================================
# Description: Update property valuation
# Usage: ./scripts/11_update_valuation.sh <property_id> <new_valuation> [updater_identity]
# ============================================================================

set -e

echo "========================================"
echo "Update Property Valuation"
echo "========================================"

GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m'

# Check arguments
if [ "$#" -lt 2 ]; then
    echo "Usage: $0 <property_id> <new_valuation> [updater_identity]"
    exit 1
fi

PROPERTY_ID="$1"
NEW_VALUATION="$2"
UPDATER_IDENTITY="${3:-deployer}"
CONTRACT_ID=$(cat .contract-id-testnet)
UPDATER_ADDRESS=$(stellar keys address "$UPDATER_IDENTITY")

echo "Contract ID: $CONTRACT_ID"
echo "Property ID: $PROPERTY_ID"
echo "New Valuation: $NEW_VALUATION stroops"
echo ""

echo -e "${BLUE}Updating valuation...${NC}"

stellar contract invoke \
  --id "$CONTRACT_ID" \
  --source "$UPDATER_IDENTITY" \
  --network testnet \
  -- \
  update_valuation \
  --property_id "$PROPERTY_ID" \
  --new_valuation "$NEW_VALUATION" \
  --updater "$UPDATER_ADDRESS"

echo ""
echo -e "${GREEN}========================================"
echo "Valuation Updated Successfully!"
echo "========================================${NC}"
echo ""
echo "Property ID: $PROPERTY_ID"
echo "New Valuation: $NEW_VALUATION stroops"
echo ""
echo "View price history: ./scripts/utils/get_price_history.sh $PROPERTY_ID"
