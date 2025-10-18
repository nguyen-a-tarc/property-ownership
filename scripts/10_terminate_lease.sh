#!/bin/bash

# ============================================================================
# Property Ownership Smart Contract - Terminate Lease
# ============================================================================
# Description: Terminate an active lease
# Usage: ./scripts/10_terminate_lease.sh <property_id> [terminator_identity]
# ============================================================================

set -e

echo "========================================"
echo "Terminate Lease"
echo "========================================"

GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m'

# Check arguments
if [ "$#" -lt 1 ]; then
    echo "Usage: $0 <property_id> [terminator_identity]"
    exit 1
fi

PROPERTY_ID="$1"
TERMINATOR_IDENTITY="${2:-deployer}"
CONTRACT_ID=$(cat .contract-id-testnet)
TERMINATOR_ADDRESS=$(stellar keys address "$TERMINATOR_IDENTITY")

echo "Contract ID: $CONTRACT_ID"
echo "Property ID: $PROPERTY_ID"
echo "Terminated by: $TERMINATOR_ADDRESS"
echo ""

echo -e "${BLUE}Terminating lease...${NC}"

stellar contract invoke \
  --id "$CONTRACT_ID" \
  --source "$TERMINATOR_IDENTITY" \
  --network testnet \
  -- \
  terminate_lease \
  --property_id "$PROPERTY_ID" \
  --terminator "$TERMINATOR_ADDRESS"

echo ""
echo -e "${GREEN}========================================"
echo "Lease Terminated Successfully!"
echo "========================================${NC}"
echo ""
echo "Property ID: $PROPERTY_ID"
