#!/bin/bash

# Development environment setup for blockchain_app

# Set required environment variables
export TON_NETWORK="${TON_NETWORK:-testnet}"
export DOMAIN="${DOMAIN:-http://localhost:4000}"
export TON_PROOF_ENABLED="${TON_PROOF_ENABLED:-true}"
export PAY_URL="${PAY_URL:-http://localhost:5173/pay}"

echo "Starting blockchain_app with development settings:"
echo "TON_NETWORK: $TON_NETWORK"
echo "DOMAIN: $DOMAIN"
echo "TON_PROOF_ENABLED: $TON_PROOF_ENABLED"
echo "PAY_URL: $PAY_URL"

# Start the server
mix phx.server