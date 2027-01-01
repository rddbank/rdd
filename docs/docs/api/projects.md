---
sidebar_position: 2
---

# Projects

Projects represent fundraising campaigns or payment collection pages.

## List Projects

```http
GET /api/projects/wallet/:wallet_address?testnet=true|false
```

**Parameters:**
- `wallet_address` (path) - Wallet address to filter projects
- `testnet` (query, optional) - Filter by testnet/mainnet environment

**Response:**
```json
[
  {
    "project_uid": "1234567890_abcdef1234567890abcdef1234567890",
    "name": "My Fundraiser",
    "description": "Support our cause",
    "min_amount": "1.0",
    "max_amount": "1000.0",
    "goal": "10000.0",
    "currency_symbol": "TON",
    "network_id": 1,
    "wallet_address": "EQ...",
    "created_at": "2024-01-01T00:00:00Z"
  }
]
```

---

## Get Project

```http
GET /api/projects/:project_uid
```

**Response:**
```json
{
  "project_uid": "1234567890_abcdef1234567890abcdef1234567890",
  "name": "My Fundraiser",
  "description": "Support our cause",
  "min_amount": "1.0",
  "max_amount": "1000.0",
  "goal": "10000.0",
  "currency_symbol": "TON",
  "network_id": 1,
  "wallet_address": "EQ...",
  "merchant_url": "https://example.com",
  "success_url": "https://example.com/success",
  "failed_url": "https://example.com/failed",
  "callback_url": "https://example.com/callback",
  "created_at": "2024-01-01T00:00:00Z"
}
```

---

## Create Project

```http
POST /api/projects
Authorization: Bearer <token>
Content-Type: application/json
```

**Request body:**
```json
{
  "name": "My Fundraiser",
  "description": "Support our cause",
  "min_amount": "1.0",
  "max_amount": "1000.0",
  "goal": "10000.0",
  "currency_symbol": "TON",
  "network_id": 1,
  "wallet_address": "EQ...",
  "merchant_url": "https://example.com",
  "success_url": "https://example.com/success",
  "failed_url": "https://example.com/failed",
  "callback_url": "https://example.com/callback"
}
```

**Response:**
```json
{
  "project_uid": "1234567890_abcdef1234567890abcdef1234567890",
  "secret_key": "32-byte-secret-key",
  "name": "My Fundraiser",
  ...
}
```

**Note:** The `secret_key` is returned only once. Store it securely.

---

## Update Project

```http
PATCH /api/projects/:project_uid
Authorization: Bearer <token>
Content-Type: application/json
```

**Request body:**
```json
{
  "name": "Updated Fundraiser",
  "description": "Updated description",
  "min_amount": "2.0",
  "max_amount": "2000.0",
  "goal": "20000.0"
}
```

**Response:**
```json
{
  "project_uid": "1234567890_abcdef1234567890abcdef1234567890",
  "name": "Updated Fundraiser",
  ...
}
```

---

## Delete Project

```http
DELETE /api/projects/:project_uid
Authorization: Bearer <token>
```

**Response:**
```json
{
  "status": "deleted"
}
```

---

## Get Project Stats

```http
GET /api/projects/:project_uid/stats
```

**Response:**
```json
{
  "total_raised": "5000.0",
  "transaction_count": 42,
  "average_amount": "119.05",
  "currency_symbol": "TON"
}
```

---

## Update Project Settings

```http
PUT /api/projects/:project_uid/settings
Authorization: Bearer <token>
Content-Type: application/json
```

**Request body:**
```json
{
  "routing_settings": {
    "enabled": true,
    "venues": {
      "stonfi": {"enabled": true, "fee_percent": 0.3},
      "dedust": {"enabled": true, "fee_percent": 0.25}
    }
  }
}
```

**Response:**
```json
{
  "project_uid": "1234567890_abcdef1234567890abcdef1234567890",
  "routing_settings": {
    "enabled": true,
    "venues": {
      "stonfi": {"enabled": true, "fee_percent": 0.3},
      "dedust": {"enabled": true, "fee_percent": 0.25}
    }
  }
}
```

---

## Reference Data

### List Networks

```http
GET /api/networks?testnet=true|false
```

**Response:**
```json
[
  {
    "id": 1,
    "name": "TON",
    "testnet": false,
    "icon": "ton.svg"
  },
  {
    "id": 2,
    "name": "Ethereum",
    "testnet": false,
    "icon": "eth.svg"
  }
]
```

### List Currencies

```http
GET /api/networks/:network_id/currencies
```

**Response:**
```json
[
  {
    "symbol": "TON",
    "name": "Toncoin",
    "decimals": 9,
    "contract_address": null,
    "is_active": true
  },
  {
    "symbol": "USDT",
    "name": "Tether USD",
    "decimals": 6,
    "contract_address": "EQ...",
    "is_active": true
  }
]
```

---

## Error Responses

Common error responses:

```json
{
  "errors": {
    "detail": "Project not found"
  }
}
```

Status codes:
- `400` - Bad request (validation error)
- `401` - Unauthorized (missing or invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not found
- `422` - Unprocessable entity (validation error)
- `500` - Internal server error
