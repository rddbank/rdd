---
sidebar_position: 3
---

# MCP Tools

The MCP server provides tools for interacting with the Red Diamond Pay platform.

## query_transactions

Query transaction history with filters.

### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `project_uid` | string | No | Filter by project UID |
| `limit` | integer | No | Maximum number of results (default: 10) |
| `status` | string | No | Filter by status (pending, confirmed, failed, reverted) |
| `currency_symbol` | string | No | Filter by currency symbol |
| `network_id` | integer | No | Filter by network ID |

### Example

**Request:**
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "query_transactions",
    "arguments": {
      "project_uid": "1234567890_abcdef1234567890abcdef1234567890",
      "limit": 5,
      "status": "confirmed"
    }
  }
}
```

**Response:**
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "content": [
      {
        "type": "text",
        "text": "Found 5 confirmed transactions for project 1234567890_abcdef1234567890abcdef1234567890"
      }
    ],
    "structuredContent": {
      "transactions": [
        {
          "id": "tx_1234567890",
          "project_uid": "1234567890_abcdef1234567890abcdef1234567890",
          "amount": "100.0",
          "currency_symbol": "TON",
          "network_id": 1,
          "status": "confirmed",
          "tx_hash": "abc123...",
          "created_at": "2024-01-01T00:00:00Z"
        }
      ],
      "total": 5
    }
  }
}
```

---

## create_project

Create a new payment project.

### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `name` | string | Yes | Project name |
| `description` | string | No | Project description |
| `min_amount` | string | Yes | Minimum donation amount |
| `max_amount` | string | Yes | Maximum donation amount |
| `goal` | string | No | Fundraising goal |
| `currency_symbol` | string | Yes | Currency symbol (TON, USDT, etc.) |
| `network_id` | integer | Yes | Network ID |
| `wallet_address` | string | Yes | Recipient wallet address |
| `merchant_url` | string | No | Merchant URL |
| `success_url` | string | No | Success redirect URL |
| `failed_url` | string | No | Failed redirect URL |
| `callback_url` | string | No | Callback URL |

### Example

**Request:**
```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "tools/call",
  "params": {
    "name": "create_project",
    "arguments": {
      "name": "My Fundraiser",
      "description": "Support our cause",
      "min_amount": "1.0",
      "max_amount": "1000.0",
      "goal": "10000.0",
      "currency_symbol": "TON",
      "network_id": 1,
      "wallet_address": "EQ...",
      "success_url": "https://example.com/success",
      "failed_url": "https://example.com/failed"
    }
  }
}
```

**Response:**
```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "result": {
    "content": [
      {
        "type": "text",
        "text": "Project created successfully"
      }
    ],
    "structuredContent": {
      "project": {
        "project_uid": "1234567890_abcdef1234567890abcdef1234567890",
        "name": "My Fundraiser",
        "description": "Support our cause",
        "min_amount": "1.0",
        "max_amount": "1000.0",
        "goal": "10000.0",
        "currency_symbol": "TON",
        "network_id": 1,
        "wallet_address": "EQ...",
        "secret_key": "32-byte-secret-key",
        "created_at": "2024-01-01T00:00:00Z"
      }
    }
  }
}
```

**Note:** The `secret_key` is returned only once. Store it securely.

---

## update_project

Update an existing project's settings.

### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `project_uid` | string | Yes | Project UID to update |
| `name` | string | No | New project name |
| `description` | string | No | New description |
| `min_amount` | string | No | New minimum amount |
| `max_amount` | string | No | New maximum amount |
| `goal` | string | No | New fundraising goal |
| `routing_settings` | object | No | Routing settings |

### Example

**Request:**
```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "method": "tools/call",
  "params": {
    "name": "update_project",
    "arguments": {
      "project_uid": "1234567890_abcdef1234567890abcdef1234567890",
      "name": "Updated Fundraiser",
      "goal": "20000.0",
      "routing_settings": {
        "enabled": true,
        "venues": {
          "stonfi": {"enabled": true, "fee_percent": 0.3}
        }
      }
    }
  }
}
```

**Response:**
```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "result": {
    "content": [
      {
        "type": "text",
        "text": "Project updated successfully"
      }
    ],
    "structuredContent": {
      "project": {
        "project_uid": "1234567890_abcdef1234567890abcdef1234567890",
        "name": "Updated Fundraiser",
        "goal": "20000.0",
        "routing_settings": {
          "enabled": true,
          "venues": {
            "stonfi": {"enabled": true, "fee_percent": 0.3}
          }
        }
      }
    }
  }
}
```

---

## list_projects

List all projects for the authenticated wallet.

### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `testnet` | boolean | No | Filter by testnet environment |

### Example

**Request:**
```json
{
  "jsonrpc": "2.0",
  "id": 4,
  "method": "tools/call",
  "params": {
    "name": "list_projects",
    "arguments": {
      "testnet": false
    }
  }
}
```

**Response:**
```json
{
  "jsonrpc": "2.0",
  "id": 4,
  "result": {
    "content": [
      {
        "type": "text",
        "text": "Found 3 projects"
      }
    ],
    "structuredContent": {
      "projects": [
        {
          "project_uid": "1234567890_abcdef1234567890abcdef1234567890",
          "name": "My Fundraiser",
          "currency_symbol": "TON",
          "network_id": 1
        }
      ],
      "total": 3
    }
  }
}
```

---

## get_project

Get detailed information about a specific project.

### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `project_uid` | string | Yes | Project UID |

### Example

**Request:**
```json
{
  "jsonrpc": "2.0",
  "id": 5,
  "method": "tools/call",
  "params": {
    "name": "get_project",
    "arguments": {
      "project_uid": "1234567890_abcdef1234567890abcdef1234567890"
    }
  }
}
```

**Response:**
```json
{
  "jsonrpc": "2.0",
  "id": 5,
  "result": {
    "content": [
      {
        "type": "text",
        "text": "Project details retrieved"
      }
    ],
    "structuredContent": {
      "project": {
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
    }
  }
}
```

---

## create_payment

Create a payment transaction.

### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `project_uid` | string | Yes | Project UID |
| `amount` | string | Yes | Payment amount |
| `currency_symbol` | string | Yes | Currency symbol |
| `network_id` | integer | Yes | Network ID |
| `wallet_address` | string | Yes | Recipient wallet address |
| `from_address` | string | No | Payer wallet address |
| `callback_url` | string | No | Callback URL |
| `success_url` | string | No | Success redirect URL |
| `failed_url` | string | No | Failed redirect URL |

### Example

**Request:**
```json
{
  "jsonrpc": "2.0",
  "id": 6,
  "method": "tools/call",
  "params": {
    "name": "create_payment",
    "arguments": {
      "project_uid": "1234567890_abcdef1234567890abcdef1234567890",
      "amount": "100.0",
      "currency_symbol": "TON",
      "network_id": 1,
      "wallet_address": "EQ...",
      "from_address": "EQ...",
      "success_url": "https://example.com/success",
      "failed_url": "https://example.com/failed"
    }
  }
}
```

**Response:**
```json
{
  "jsonrpc": "2.0",
  "id": 6,
  "result": {
    "content": [
      {
        "type": "text",
        "text": "Payment transaction created"
      }
    ],
    "structuredContent": {
      "transaction": {
        "id": "tx_1234567890",
        "status": "pending",
        "amount": "100.0",
        "currency_symbol": "TON",
        "frontend_link": "https://pay.example.com/pay?tx=tx_1234567890"
      }
    }
  }
}
```

---

## Tool Permissions

| Tool | Required Permission |
|------|-------------------|
| `query_transactions` | `transactions:read` |
| `list_projects` | `projects:read` |
| `get_project` | `projects:read` |
| `create_project` | `projects:create` |
| `update_project` | `projects:update` |
| `create_payment` | `transactions:create` |

---

## Environment Scoping

When using environment-specific endpoints:

- `/api/admin/mcp/testnet` - Only testnet networks
- `/api/admin/mcp/mainnet` - Only mainnet networks
- `/api/admin/mcp` - All environments

Tools will automatically filter results based on the environment.
