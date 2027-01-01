---
sidebar_position: 5
---

# Services

Services represent recurring or one-time service payments.

## List Services

```http
GET /api/services?project_id=:project_id&testnet=true|false
```

**Parameters:**
- `project_id` (query, optional) - Filter by project
- `testnet` (query, optional) - Filter by testnet/mainnet environment

**Response:**
```json
[
  {
    "service_uid": "1234567890_abcdef1234567890abcdef1234567890",
    "title": "Monthly Subscription",
    "description": "Premium service access",
    "price": "10.0",
    "currency_symbol": "TON",
    "network_id": 1,
    "wallet_address": "EQ...",
    "project_id": 1,
    "created_at": "2024-01-01T00:00:00Z"
  }
]
```

---

## Get Service

```http
GET /api/services/:service_uid
```

**Response:**
```json
{
  "service_uid": "1234567890_abcdef1234567890abcdef1234567890",
  "title": "Monthly Subscription",
  "description": "Premium service access",
  "price": "10.0",
  "currency_symbol": "TON",
  "network_id": 1,
  "wallet_address": "EQ...",
  "project_id": 1,
  "created_at": "2024-01-01T00:00:00Z"
}
```

---

## Create Service

```http
POST /api/services
Authorization: Bearer <token>
Content-Type: application/json
```

**Request body:**
```json
{
  "title": "Monthly Subscription",
  "description": "Premium service access",
  "price": "10.0",
  "currency_symbol": "TON",
  "network_id": 1,
  "wallet_address": "EQ...",
  "project_id": 1
}
```

**Response:**
```json
{
  "service_uid": "1234567890_abcdef1234567890abcdef1234567890",
  "title": "Monthly Subscription",
  "description": "Premium service access",
  "price": "10.0",
  "currency_symbol": "TON",
  "network_id": 1,
  "wallet_address": "EQ...",
  "project_id": 1,
  "created_at": "2024-01-01T00:00:00Z"
}
```

---

## Update Service

```http
PATCH /api/services/:service_uid
Authorization: Bearer <token>
Content-Type: application/json
```

**Request body:**
```json
{
  "title": "Updated Subscription",
  "description": "Updated description",
  "price": "15.0"
}
```

**Response:**
```json
{
  "service_uid": "1234567890_abcdef1234567890abcdef1234567890",
  "title": "Updated Subscription",
  "description": "Updated description",
  "price": "15.0",
  "currency_symbol": "TON",
  "network_id": 1,
  "wallet_address": "EQ...",
  "project_id": 1,
  "created_at": "2024-01-01T00:00:00Z"
}
```

---

## Delete Service

```http
DELETE /api/services/:service_uid
Authorization: Bearer <token>
```

**Response:**
```json
{
  "status": "deleted"
}
```

---

## List Service Transactions

```http
GET /api/services/:service_uid/transactions
```

**Response:**
```json
[
  {
    "id": "tx_1234567890",
    "service_uid": "1234567890_abcdef1234567890abcdef1234567890",
    "amount": "10.0",
    "currency_symbol": "TON",
    "network_id": 1,
    "wallet_address": "EQ...",
    "from_address": "EQ...",
    "status": "confirmed",
    "tx_hash": "abc123...",
    "created_at": "2024-01-01T00:00:00Z"
  }
]
```

---

## Create Service Transaction

```http
POST /api/services/:service_uid/transactions
Content-Type: application/json
```

**Request body:**
```json
{
  "amount": "10.0",
  "currency_symbol": "TON",
  "network_id": 1,
  "wallet_address": "EQ...",
  "from_address": "EQ...",
  "callback_url": "https://example.com/callback"
}
```

**Response:**
```json
{
  "id": "tx_1234567890",
  "status": "pending",
  "amount": "10.0",
  "currency_symbol": "TON",
  "frontend_link": "https://pay.example.com/pay?tx=tx_1234567890"
}
```

---

## Service Fields

| Field | Type | Description |
|-------|------|-------------|
| `service_uid` | string | Unique service identifier |
| `title` | string | Service title |
| `description` | string | Service description |
| `price` | string | Price in currency units |
| `currency_symbol` | string | Currency symbol (TON, USDT, etc.) |
| `network_id` | integer | Network ID |
| `wallet_address` | string | Recipient wallet address |
| `project_id` | integer | Associated project ID |
| `created_at` | datetime | Creation timestamp |

**Note:** Services do not have a quantity field (unlike products).

---

## Error Responses

Common error responses:

```json
{
  "errors": {
    "detail": "Service not found"
  }
}
```

Status codes:
- `400` - Bad request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not found
- `422` - Validation error
