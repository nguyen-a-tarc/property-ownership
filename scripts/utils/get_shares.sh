#!/bin/bash

# ============================================================================
# Get Fractional Ownership Shares
# ============================================================================

set -e

if [ "$#" -lt 2 ]; then
    echo "Usage: $0 <property_id> <owner_address>"
    exit 1
fi

PROPERTY_ID="$1"
OWNER_ADDRESS="$2"
CONTRACT_ID=$(cat .contract-id-testnet)

echo "Fetching shares for $OWNER_ADDRESS in property $PROPERTY_ID..."
echo ""

stellar contract invoke \
  --id "$CONTRACT_ID" \
  --source deployer \
  --network testnet \
  -- \
  get_shares \
  --property_id "$PROPERTY_ID" \
  --owner "$OWNER_ADDRESS"
