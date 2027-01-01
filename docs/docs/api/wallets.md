---
sidebar_position: 6
---

# Wallets

Wallets represent registered wallet addresses for receiving payments.

## List Wallets

```http
GET /api/wallets?testnet=true|false
```

**Parameters:**
- `testnet` (query, optional) - Filter by testnet/mainnet environment

**Response:**
```json
[
  {
    "address": "EQ...",
    "network_id": 1,
    "network_testnet": false,
    "created_at": "2024-01-01T00:00:00Z"
  }
]
```

---

## Create Wallet

```http
POST /api/wallets
Authorization: Bearer <token>
Content-Type: application/json
```

**Request body:**
```json
{
  "address": "EQ...",
  "network_id": 1
}
```

**Response:**
```json
{
  "address": "EQ...",
  "network_id": 1,
  "network_testnet": false,
  "created_at": "2024-01-01T00:00:00Z"
}
```

**Note:** Creating an existing wallet address returns the existing wallet (idempotent).

---

## Wallet Address Validation

Wallet addresses are validated per network:

### TON
- Raw format: workchain + 256-bit hash
- Friendly format: base64url with CRC16-CCITT checksum
- Testnet-only addresses rejected for mainnet

### Ethereum
- 0x prefix followed by 40 hex characters

### TRON
- Base58Check encoded address starting with 'T'

### Solana
- Base58 encoded 32-byte public key

### Bitcoin
- SegWit (bech32/bech32m) or legacy (base58check)

---

## Network Association

Wallets can be associated with specific networks:
- `network_id` - Optional network ID
- If not specified, wallet is network-agnostic

---

## Testnet Filtering

When `testnet=true`:
- Returns wallets associated with testnet networks
- Also returns network-agnostic wallets (network_id NULL)

When `testnet=false`:
- Returns wallets associated with mainnet networks
- Also returns network-agnostic wallets

---

## Error Responses

Common error responses:

```json
{
  "errors": {
    "detail": "Invalid wallet address for network"
  }
}
```

Status codes:
- `400` - Bad request (invalid address format)
- `401` - Unauthorized
- `422` - Validation error
