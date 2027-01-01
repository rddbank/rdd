---
sidebar_position: 1
---

# MCP Server Overview

The Red Diamond Pay MCP (Model Context Protocol) server exposes platform functionality as tools that AI agents and applications can use.

## What is MCP?

MCP (Model Context Protocol) is a standard protocol for AI agents to interact with external systems. It allows AI assistants to:

- Query data (transactions, projects, etc.)
- Perform actions (create payments, update projects)
- Access platform functionality through a standardized interface

## Endpoint

The MCP server is available at:

```
POST /api/admin/mcp
```

It uses JSON-RPC 2.0 protocol.

## Protocol

### Initialize

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "initialize",
  "params": {
    "protocolVersion": "2024-11-05",
    "capabilities": {},
    "clientInfo": {
      "name": "my-client",
      "version": "1.0.0"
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
    "protocolVersion": "2024-11-05",
    "capabilities": {
      "tools": {}
    },
    "serverInfo": {
      "name": "Red Diamond Pay MCP",
      "version": "1.0.0"
    }
  }
}
```

### List Tools

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "tools/list"
}
```

**Response:**
```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "result": {
    "tools": [
      {
        "name": "query_transactions",
        "description": "Query transaction history",
        "inputSchema": {
          "type": "object",
          "properties": {
            "project_uid": {"type": "string"},
            "limit": {"type": "integer"},
            "status": {"type": "string"}
          }
        }
      },
      {
        "name": "create_project",
        "description": "Create a new payment project",
        "inputSchema": {
          "type": "object",
          "properties": {
            "name": {"type": "string"},
            "description": {"type": "string"},
            "min_amount": {"type": "string"},
            "max_amount": {"type": "string"},
            "goal": {"type": "string"},
            "currency_symbol": {"type": "string"},
            "network_id": {"type": "integer"},
            "wallet_address": {"type": "string"}
          },
          "required": ["name", "min_amount", "max_amount", "currency_symbol", "network_id", "wallet_address"]
        }
      }
    ]
  }
}
```

### Call Tool

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "method": "tools/call",
  "params": {
    "name": "query_transactions",
    "arguments": {
      "project_uid": "1234567890_abcdef1234567890abcdef1234567890",
      "limit": 10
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
        "text": "Found 10 transactions..."
      }
    ],
    "structuredContent": {
      "transactions": [
        {
          "id": "tx_1234567890",
          "amount": "100.0",
          "status": "confirmed"
        }
      ]
    }
  }
}
```

## Environment Scoping

The MCP server supports environment-specific endpoints:

- `/api/admin/mcp` - All environments
- `/api/admin/mcp/testnet` - Testnet only
- `/api/admin/mcp/mainnet` - Mainnet only

## Available Tools

The MCP server provides the following tools:

1. **query_transactions** - Query transaction history
2. **create_project** - Create a new payment project
3. **update_project** - Update project settings
4. **list_projects** - List all projects
5. **get_project** - Get project details
6. **create_payment** - Create a payment transaction

See [MCP Tools](./tools) for detailed documentation.

## Permissions

Tools are gated by permission bitmask:

- **Read operations** - Require `read` permission
- **Write operations** - Require `create` or `update` permission
- **Admin operations** - Require admin bit

See [Authentication](./authentication) for permission details.

## Error Handling

MCP errors follow JSON-RPC 2.0 format:

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "error": {
    "code": -32602,
    "message": "Invalid params",
    "data": "Missing required field: name"
  }
}
```

Common error codes:
- `-32600` - Invalid request
- `-32601` - Method not found
- `-32602` - Invalid params
- `-32603` - Internal error

## Rate Limiting

MCP endpoints are rate-limited:
- **Standard**: 60 requests per minute per IP
- **Strict**: 10 requests per minute per IP (for write operations)

## Next Steps

- [MCP Authentication](./authentication) - Learn how to authenticate
- [MCP Tools](./tools) - Detailed tool documentation
- [MCP Examples](./examples) - Code examples
