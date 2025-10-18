#!/bin/bash

# ============================================================================
# Get Property Owner
# ============================================================================

set -e

if [ "$#" -lt 1 ]; then
    echo "Usage: $0 <property_id>"
    exit 1
fi

PROPERTY_ID="$1"
CONTRACT_ID=$(cat .contract-id-testnet)

echo "Fetching owner of property $PROPERTY_ID..."
echo ""

stellar contract invoke \
  --id "$CONTRACT_ID" \
  --source deployer \
  --network testnet \
  -- \
  get_owner \
  --property_id "$PROPERTY_ID"
