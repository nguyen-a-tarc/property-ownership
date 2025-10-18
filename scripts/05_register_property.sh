#!/bin/bash

# ============================================================================
# Property Ownership Smart Contract - Register Property
# ============================================================================
# Description: Registers a new property on the blockchain
# Usage: ./scripts/05_register_property.sh [owner_identity]
# ============================================================================

set -e

echo "========================================"
echo "Register Property"
echo "========================================"

GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Configuration
NETWORK="testnet"
OWNER_IDENTITY="${1:-deployer}"

# Check if contract ID exists
if [ ! -f ".contract-id-testnet" ]; then
    echo "Error: Contract ID file not found. Deploy and initialize first."
    exit 1
fi

CONTRACT_ID=$(cat .contract-id-testnet)
OWNER_ADDRESS=$(stellar keys address "$OWNER_IDENTITY")

echo "Contract ID: $CONTRACT_ID"
echo "Owner: $OWNER_ADDRESS"
echo ""

# Property details
echo -e "${YELLOW}Enter property details:${NC}"
read -p "Property Address (e.g., '123 Main Street, City, State'): " PROPERTY_ADDRESS
read -p "Property Type (Residential/Commercial/Industrial/Land): " PROPERTY_TYPE
read -p "Area (square meters): " AREA_SQM
read -p "Valuation (in stroops, 1 XLM = 10000000 stroops): " VALUATION
read -p "Document Hash (e.g., IPFS hash): " DOCUMENT_HASH

echo ""
echo -e "${BLUE}Registering property...${NC}"

PROPERTY_ID=$(stellar contract invoke \
  --id "$CONTRACT_ID" \
  --source "$OWNER_IDENTITY" \
  --network testnet \
  -- \
  register_property \
  --owner "$OWNER_ADDRESS" \
  --property_address "$PROPERTY_ADDRESS" \
  --property_type "$PROPERTY_TYPE" \
  --area_sqm "$AREA_SQM" \
  --valuation "$VALUATION" \
  --document_hash "$DOCUMENT_HASH")

echo ""
echo -e "${GREEN}========================================"
echo "Property Registered Successfully!"
echo "========================================${NC}"
echo ""
echo "Property ID: $PROPERTY_ID"
echo "Owner: $OWNER_ADDRESS"
echo "Address: $PROPERTY_ADDRESS"
echo "Type: $PROPERTY_TYPE"
echo "Area: $AREA_SQM sqm"
echo "Valuation: $VALUATION stroops"
echo ""
echo "View property: ./scripts/utils/get_property.sh $PROPERTY_ID"
