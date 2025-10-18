#!/bin/bash

# ============================================================================
# Property Ownership Smart Contract - Build Script
# ============================================================================
# Description: Builds the smart contract for deployment
# Usage: ./scripts/01_build.sh
# ============================================================================

set -e

echo "========================================"
echo "Building Property Ownership Contract"
echo "========================================"

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check if soroban CLI is installed
if ! command -v stellar &> /dev/null; then
    echo "Error: stellar CLI not found. Please install it first."
    echo "Visit: https://developers.stellar.org/docs/tools/developer-tools"
    exit 1
fi

echo -e "${BLUE}Step 1: Building contract...${NC}"
stellar contract build

if [ -f "target/wasm32v1-none/release/property_ownership.wasm" ]; then
    echo -e "${GREEN}✓ Contract built successfully!${NC}"
    
    # Display file size
    size=$(wc -c < "target/wasm32v1-none/release/property_ownership.wasm")
    echo "Contract size: $size bytes"
else
    echo "Error: Build failed - WASM file not found"
    exit 1
fi

echo ""
echo -e "${GREEN}========================================"
echo "Build Complete!"
echo "========================================${NC}"
echo "Next step: Run ./scripts/02_optimize.sh to optimize the contract"
