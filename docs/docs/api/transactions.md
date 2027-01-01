---
sidebar_position: 3
---

# Transactions

Transactions represent payment attempts and their status.

## List Transactions

```http
GET /api/transactions?project_uid=:project_uid
```

**Parameters:**
- `project_uid` (query, optional) - Filter by project

**Response:**
```json
[
  {
    "id": "tx_1234567890",
    "project_uid": "1234567890_abcdef1234567890abcdef1234567890",
    "amount": "100.0",
    "currency_symbol": "TON",
    "network_id": 1,
    "wallet_address": "EQ...",
    "from_address": "EQ...",
    "status": "pending",
    "tx_hash": "pending-abc123",
    "created_at": "2024-01-01T00:00:00Z",
    "expiration_time": "2024-01-01T00:30:00Z"
  }
]
```

---

## Get Transaction

```http
GET /api/transaction/:id
```

**Response:**
```json
{
  "id": "tx_1234567890",
  "project_uid": "1234567890_abcdef1234567890abcdef1234567890",
  "amount": "100.0",
  "currency_symbol": "TON",
  "network_id": 1,
  "wallet_address": "EQ...",
  "from_address": "EQ...",
  "status": "confirmed",
  "tx_hash": "abc123...",
  "created_at": "2024-01-01T00:00:00Z",
  "expiration_time": "2024-01-01T00:30:00Z",
  "confirmed_at": "2024-01-01T00:05:00Z"
}
```

---

## Get Transaction Status

```http
GET /api/transaction/:id/status
```

**Response:**
```json
{
  "id": "tx_1234567890",
  "status": "pending",
  "amount": "100.0",
  "currency_symbol": "TON"
}
```

---

## Get Transaction Info

```http
GET /api/transaction/:id/info
```

**Response:**
```json
{
  "id": "tx_1234567890",
  "project_uid": "1234567890_abcdef1234567890abcdef1234567890",
  "amount": "100.0",
  "currency_symbol": "TON",
  "network_id": 1,
  "wallet_address": "EQ...",
  "from_address": "EQ...",
  "status": "pending",
  "tx_hash": "pending-abc123",
  "created_at": "2024-01-01T00:00:00Z",
  "expiration_time": "2024-01-01T00:30:00Z",
  "frontend_link": "https://pay.example.com/pay?tx=tx_1234567890"
}
```

---

## Create Transaction

### Donation Widget

```http
POST /api/transaction/donation
Content-Type: application/json
```

**Request body:**
```json
{
  "project_uid": "1234567890_abcdef1234567890abcdef1234567890",
  "amount": "100.0",
  "currency_symbol": "TON",
  "network_id": 1,
  "wallet_address": "EQ...",
  "from_address": "EQ...",
  "callback_url": "https://example.com/callback",
  "success_url": "https://example.com/success",
  "failed_url": "https://example.com/failed"
}
```

**Response:**
```json
{
  "id": "tx_1234567890",
  "status": "pending",
  "amount": "100.0",
  "currency_symbol": "TON",
  "frontend_link": "https://pay.example.com/pay?tx=tx_1234567890"
}
```

### Merchant Flow (with signature)

```http
POST /api/transaction
Content-Type: application/json
```

**Request body:**
```json
{
  "project_uid": "1234567890_abcdef1234567890abcdef1234567890",
  "amount": "100.0",
  "currency_symbol": "TON",
  "network_id": 1,
  "wallet_address": "EQ...",
  "from_address": "EQ...",
  "callback_url": "https://example.com/callback",
  "success_url": "https://example.com/success",
  "failed_url": "https://example.com/failed",
  "signature": "hmac-sha256-signature"
}
```

**Response:**
```json
{
  "id": "tx_1234567890",
  "status": "pending",
  "amount": "100.0",
  "currency_symbol": "TON",
  "frontend_link": "https://pay.example.com/pay?tx=tx_1234567890"
}
```

### No Signature (development)

```http
POST /api/transaction/no_signature
Content-Type: application/json
```

**Request body:**
```json
{
  "project_uid": "1234567890_abcdef1234567890abcdef1234567890",
  "amount": "100.0",
  "currency_symbol": "TON",
  "network_id": 1,
  "wallet_address": "EQ...",
  "from_address": "EQ...",
  "callback_url": "https://example.com/callback",
  "success_url": "https://example.com/success",
  "failed_url": "https://example.com/failed"
}
```

**Note:** Only available when `TON_PROOF_ENABLED=false`.

---

## Select Currency

```http
POST /api/transaction/:id/select
Content-Type: application/json
```

**Request body:**
```json
{
  "currency_symbol": "USDT",
  "network_id": 1
}
```

**Response:**
```json
{
  "id": "tx_1234567890",
  "currency_symbol": "USDT",
  "amount": "100.0",
  "frontend_link": "https://pay.example.com/pay?tx=tx_1234567890"
}
```

---

## Get Payment Options

```http
GET /api/transaction/:id/payment_options
```

**Response:**
```json
[
  {
    "currency_symbol": "TON",
    "network_id": 1,
    "amount": "100.0",
    "usd_rate": 5.25
  },
  {
    "currency_symbol": "USDT",
    "network_id": 1,
    "amount": "525.0",
    "usd_rate": 1.0
  }
]
```

---

## Get Switched Amount

```http
GET /api/transaction/:id/switched_amount?currency_symbol=USDT&network_id=1
```

**Response:**
```json
{
  "amount": "525.0",
  "currency_symbol": "USDT",
  "usd_rate": 1.0
}
```

---

## Get Pay Swap Params

```http
GET /api/transaction/:id/pay_swap_params
```

**Response:**
```json
{
  "swap": {
    "type": "ton_route_swap",
    "params": {
      "ask_token": "EQ...",
      "bid_token": "EQ...",
      "amount": "1000000000"
    }
  }
}
```

---

## Get Transaction Log

```http
GET /api/transaction/:id/log
```

**Response:**
```json
[
  {
    "level": "info",
    "message": "Transaction created",
    "timestamp": "2024-01-01T00:00:00Z"
  },
  {
    "level": "info",
    "message": "Payment confirmed",
    "timestamp": "2024-01-01T00:05:00Z"
  }
]
```

---

## Get Transaction Comments

```http
GET /api/transaction/:id/comments
```

**Response:**
```json
[
  {
    "id": 1,
    "transaction_id": "tx_1234567890",
    "comment": "Thank you!",
    "is_public": true,
    "created_at": "2024-01-01T00:10:00Z"
  }
]
```

---

## Add Transaction Comment

```http
POST /api/transaction/:id/comments
Content-Type: application/json
```

**Request body:**
```json
{
  "comment": "Thank you!",
  "is_public": true
}
```

**Response:**
```json
{
  "id": 2,
  "transaction_id": "tx_1234567890",
  "comment": "Thank you!",
  "is_public": true,
  "created_at": "2024-01-01T00:15:00Z"
}
```

---

## Resend Callbacks

```http
POST /api/transactions/callbacks
Authorization: Bearer <token>
Content-Type: application/json
```

**Request body:**
```json
{
  "transaction_ids": ["tx_1234567890", "tx_1234567891"]
}
```

**Response:**
```json
{
  "status": "callbacks_sent"
}
```

---

## Transaction Status Values

- `pending` - Waiting for payment
- `confirmed` - Payment confirmed on-chain
- `failed` - Payment failed or expired
- `reverted` - Transaction reverted

---

## WebSocket Updates

Subscribe to transaction updates via WebSocket:

```javascript
const socket = new WebSocket('wss://your-domain.com/socket');

socket.onopen = () => {
  socket.send(JSON.stringify({
    topic: 'transactions:project:123',
    event: 'phx_join'
  }));
};

socket.onmessage = (event) => {
  const data = JSON.parse(event.data);
  console.log('Transaction update:', data);
};
```

Topics:
- `transactions:project:<project_id>` - All transactions for a project
- `transactions:tx:<transaction_id>` - Specific transaction updates
