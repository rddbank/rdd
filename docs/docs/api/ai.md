---
sidebar_position: 9
---

# AI Assistant

The AI assistant provides an OpenAI-compatible chat interface for interacting with the platform through natural language.

## AI Settings

### Get AI Settings

```http
GET /api/admin/settings/ai
Authorization: Bearer <token>
```

**Response:**
```json
{
  "provider": "openai",
  "base_url": "https://api.openai.com/v1",
  "model": "gpt-4",
  "temperature": 0.7,
  "max_tokens": 1000,
  "custom_instructions": "You are a helpful assistant.",
  "extra_headers": {},
  "configured": true,
  "source": "override",
  "api_key_set": true
}
```

### Update AI Settings

```http
PUT /api/admin/settings/ai
Authorization: Bearer <token>
Content-Type: application/json
```

**Request body:**
```json
{
  "provider": "openai",
  "base_url": "https://api.openai.com/v1",
  "model": "gpt-4",
  "temperature": 0.7,
  "max_tokens": 1000,
  "custom_instructions": "You are a helpful assistant.",
  "extra_headers": {
    "X-Custom-Header": "value"
  },
  "api_key": "sk-..."
}
```

**Response:**
```json
{
  "status": "updated"
}
```

**Note:** The `api_key` is write-only and never returned in responses.

---

## List Models

```http
GET /api/admin/settings/ai/models
Authorization: Bearer <token>
```

**Response:**
```json
{
  "models": [
    {
      "id": "gpt-4",
      "name": "GPT-4"
    },
    {
      "id": "gpt-3.5-turbo",
      "name": "GPT-3.5 Turbo"
    }
  ]
}
```

---

## Test Connection

```http
POST /api/admin/settings/ai/test
Authorization: Bearer <token>
```

**Response:**
```json
{
  "connected": true,
  "model": "gpt-4",
  "latency_ms": 150
}
```

Or on failure:
```json
{
  "connected": false,
  "reason": "Invalid API key"
}
```

---

## Chat

```http
POST /api/admin/ai/chat
Authorization: Bearer <token>
Content-Type: application/json
```

**Request body:**
```json
{
  "messages": [
    {
      "role": "user",
      "content": "Show me my recent transactions"
    }
  ],
  "testnet": false
}
```

**Response:**
```json
{
  "message": {
    "role": "assistant",
    "content": "Here are your recent transactions..."
  },
  "tool_calls": [
    {
      "name": "query_transactions",
      "arguments": {
        "limit": 10
      }
    }
  ]
}
```

---

## AI Tools

The AI assistant can use the following tools:

- `query_transactions` - Query transaction history
- `create_project` - Create a new project
- `update_project` - Update project settings
- `list_projects` - List all projects
- `get_project` - Get project details
- `create_payment` - Create a payment transaction

---

## Environment Scoping

The `testnet` parameter controls which environment the AI can access:

- `true` - Only testnet data
- `false` - Only mainnet data
- `null` (omitted) - Both environments

---

## Error Responses

Common error responses:

```json
{
  "errors": {
    "detail": "AI not configured"
  }
}
```

Status codes:
- `400` - Bad request (empty message)
- `401` - Unauthorized (missing wallet)
- `403` - Forbidden (insufficient permissions)
- `422` - Validation error
- `502` - Bad gateway (upstream AI provider error)
