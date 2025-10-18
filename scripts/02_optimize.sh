#!/bin/bash

# ============================================================================
# Property Ownership Smart Contract - Optimize Script
# ============================================================================
# Description: Optimizes the compiled WASM for deployment
# Usage: ./scripts/02_optimize.sh
# ============================================================================

set -e

echo "========================================"
echo "Optimizing Property Ownership Contract"
echo "========================================"

GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m'

WASM_FILE="target/wasm32v1-none/release/property_ownership.wasm"
OPTIMIZED_FILE="target/wasm32v1-none/release/property_ownership.optimized.wasm"

if [ ! -f "$WASM_FILE" ]; then
    echo "Error: WASM file not found. Run ./scripts/01_build.sh first"
    exit 1
fi

echo -e "${BLUE}Original file size:${NC}"
ls -lh "$WASM_FILE" | awk '{print $5, $9}'

echo ""
echo -e "${BLUE}Step 1: Optimizing WASM...${NC}"
stellar contract optimize --wasm "$WASM_FILE"

if [ -f "$OPTIMIZED_FILE" ]; then
    echo -e "${GREEN}✓ Contract optimized successfully!${NC}"
    
    echo ""
    echo -e "${BLUE}Optimized file size:${NC}"
    ls -lh "$OPTIMIZED_FILE" | awk '{print $5, $9}'
    
    # Calculate size reduction
    original_size=$(wc -c < "$WASM_FILE")
    optimized_size=$(wc -c < "$OPTIMIZED_FILE")
    reduction=$(( (original_size - optimized_size) * 100 / original_size ))
    
    echo ""
    echo "Size reduction: ${reduction}%"
else
    echo "Error: Optimization failed"
    exit 1
fi

echo ""
echo -e "${GREEN}========================================"
echo "Optimization Complete!"
echo "========================================${NC}"
echo "Next step: Run ./scripts/03_deploy_testnet.sh to deploy to testnet"
