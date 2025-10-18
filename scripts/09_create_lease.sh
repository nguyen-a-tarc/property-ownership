#!/bin/bash

# ============================================================================
# Property Ownership Smart Contract - Create Lease
# ============================================================================
# Description: Create a lease agreement for a property
# Usage: ./scripts/09_create_lease.sh <property_id> [owner_identity]
# ============================================================================

set -e

echo "========================================"
echo "Create Lease Agreement"
echo "========================================"

GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Check arguments
if [ "$#" -lt 1 ]; then
    echo "Usage: $0 <property_id> [owner_identity]"
    exit 1
fi

PROPERTY_ID="$1"
OWNER_IDENTITY="${2:-deployer}"
CONTRACT_ID=$(cat .contract-id-testnet)

echo "Contract ID: $CONTRACT_ID"
echo "Property ID: $PROPERTY_ID"
echo ""

# Get lease details
echo -e "${YELLOW}Enter lease details:${NC}"
read -p "Tenant address: " TENANT_ADDRESS
read -p "Start date (Unix timestamp, or press Enter for now): " START_DATE
read -p "Duration in days: " DURATION_DAYS
read -p "Monthly rent (in stroops): " MONTHLY_RENT
read -p "Security deposit (in stroops): " DEPOSIT

# Calculate dates
if [ -z "$START_DATE" ]; then
    START_DATE=$(date +%s)
fi
END_DATE=$((START_DATE + (DURATION_DAYS * 86400)))

echo ""
echo -e "${BLUE}Creating lease...${NC}"

stellar contract invoke \
  --id "$CONTRACT_ID" \
  --source "$OWNER_IDENTITY" \
  --network testnet \
  -- \
  create_lease \
  --property_id "$PROPERTY_ID" \
  --tenant "$TENANT_ADDRESS" \
  --start_date "$START_DATE" \
  --end_date "$END_DATE" \
  --monthly_rent "$MONTHLY_RENT" \
  --deposit "$DEPOSIT"

echo ""
echo -e "${GREEN}========================================"
echo "Lease Created Successfully!"
echo "========================================${NC}"
echo ""
echo "Property ID: $PROPERTY_ID"
echo "Tenant: $TENANT_ADDRESS"
echo "Start: $(date -d @$START_DATE)"
echo "End: $(date -d @$END_DATE)"
echo "Monthly Rent: $MONTHLY_RENT stroops"
echo "Deposit: $DEPOSIT stroops"
echo ""
echo "View lease: ./scripts/utils/get_lease_info.sh $PROPERTY_ID"
