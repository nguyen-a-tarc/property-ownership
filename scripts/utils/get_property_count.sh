#!/bin/bash

# ============================================================================
# Get Property Count
# ============================================================================

set -e

CONTRACT_ID=$(cat .contract-id-testnet)

echo "Fetching total property count..."
echo ""

stellar contract invoke \
  --id "$CONTRACT_ID" \
  --source deployer \
  --network testnet \
  -- \
  get_property_count
