---
sidebar_position: 4
---

# Products

Products represent physical or digital goods for sale.

## List Products

```http
GET /api/products?project_id=:project_id&testnet=true|false
```

**Parameters:**
- `project_id` (query, optional) - Filter by project
- `testnet` (query, optional) - Filter by testnet/mainnet environment

**Response:**
```json
[
  {
    "product_uid": "1234567890_abcdef1234567890abcdef1234567890",
    "title": "Digital Course",
    "description": "Learn blockchain development",
    "price": "99.0",
    "quantity": 100,
    "currency_symbol": "TON",
    "network_id": 1,
    "wallet_address": "EQ...",
    "project_id": 1,
    "created_at": "2024-01-01T00:00:00Z"
  }
]
```

---

## Get Product

```http
GET /api/products/:product_uid
```

**Response:**
```json
{
  "product_uid": "1234567890_abcdef1234567890abcdef1234567890",
  "title": "Digital Course",
  "description": "Learn blockchain development",
  "price": "99.0",
  "quantity": 100,
  "currency_symbol": "TON",
  "network_id": 1,
  "wallet_address": "EQ...",
  "project_id": 1,
  "created_at": "2024-01-01T00:00:00Z"
}
```

---

## Create Product

```http
POST /api/products
Authorization: Bearer <token>
Content-Type: application/json
```

**Request body:**
```json
{
  "title": "Digital Course",
  "description": "Learn blockchain development",
  "price": "99.0",
  "quantity": 100,
  "currency_symbol": "TON",
  "network_id": 1,
  "wallet_address": "EQ...",
  "project_id": 1
}
```

**Response:**
```json
{
  "product_uid": "1234567890_abcdef1234567890abcdef1234567890",
  "title": "Digital Course",
  "description": "Learn blockchain development",
  "price": "99.0",
  "quantity": 100,
  "currency_symbol": "TON",
  "network_id": 1,
  "wallet_address": "EQ...",
  "project_id": 1,
  "created_at": "2024-01-01T00:00:00Z"
}
```

---

## Update Product

```http
PATCH /api/products/:product_uid
Authorization: Bearer <token>
Content-Type: application/json
```

**Request body:**
```json
{
  "title": "Updated Course",
  "description": "Updated description",
  "price": "149.0",
  "quantity": 50
}
```

**Response:**
```json
{
  "product_uid": "1234567890_abcdef1234567890abcdef1234567890",
  "title": "Updated Course",
  "description": "Updated description",
  "price": "149.0",
  "quantity": 50,
  "currency_symbol": "TON",
  "network_id": 1,
  "wallet_address": "EQ...",
  "project_id": 1,
  "created_at": "2024-01-01T00:00:00Z"
}
```

---

## Delete Product

```http
DELETE /api/products/:product_uid
Authorization: Bearer <token>
```

**Response:**
```json
{
  "status": "deleted"
}
```

---

## List Product Transactions

```http
GET /api/products/:product_uid/transactions
```

**Response:**
```json
[
  {
    "id": "tx_1234567890",
    "product_uid": "1234567890_abcdef1234567890abcdef1234567890",
    "amount": "99.0",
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

## Create Product Transaction

```http
POST /api/products/:product_uid/transactions
Content-Type: application/json
```

**Request body:**
```json
{
  "amount": "99.0",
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
  "amount": "99.0",
  "currency_symbol": "TON",
  "frontend_link": "https://pay.example.com/pay?tx=tx_1234567890"
}
```

---

## Product Fields

| Field | Type | Description |
|-------|------|-------------|
| `product_uid` | string | Unique product identifier |
| `title` | string | Product title |
| `description` | string | Product description |
| `price` | string | Price in currency units |
| `quantity` | integer | Available quantity |
| `currency_symbol` | string | Currency symbol (TON, USDT, etc.) |
| `network_id` | integer | Network ID |
| `wallet_address` | string | Recipient wallet address |
| `project_id` | integer | Associated project ID |
| `created_at` | datetime | Creation timestamp |

---

## Error Responses

Common error responses:

```json
{
  "errors": {
    "detail": "Product not found"
  }
}
```

Status codes:
- `400` - Bad request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not found
- `422` - Validation error
