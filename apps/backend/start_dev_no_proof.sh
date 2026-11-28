#!/bin/bash

# Development environment setup for blockchain_app with TON proof verification DISABLED

# Set required environment variables
export TON_NETWORK="${TON_NETWORK:-testnet}"
export DOMAIN="${DOMAIN:-http://localhost:4000}"
export TON_PROOF_ENABLED="false"  # DISABLE TON proof verification for development

echo "Starting blockchain_app with development settings (TON PROOF DISABLED):"
echo "TON_NETWORK: $TON_NETWORK"
echo "DOMAIN: $DOMAIN"
echo "TON_PROOF_ENABLED: $TON_PROOF_ENABLED"

# Start the server
mix phx.server