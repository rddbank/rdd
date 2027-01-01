---
sidebar_position: 2
---

# MCP Authentication

The MCP server supports two authentication methods.

## MCP Tokens

MCP tokens are dedicated bearer tokens for AI agents and applications.

### Creating a Token

1. **Get Admin Access**
   - Authenticate with your wallet via TON Connect or admin password
   - Ensure you have admin permissions

2. **Create Token**
   ```http
   POST /api/admin/mcp-tokens
   Authorization: Bearer <wallet-session-token>
   Content-Type: application/json
   ```

   Request body:
   ```json
   {
     "wallet_address": "EQ...",
     "label": "My AI Assistant"
   }
   ```

   Response:
   ```json
   {
     "id": 1,
     "wallet_address": "EQ...",
     "label": "My AI Assistant",
     "is_active": true,
     "token": "rdmcp_full_secret_token_here",
     "token_prefix": "rdmcp_abc123...",
     "created_at": "2024-01-01T00:00:00Z"
   }
   ```

3. **Store the Token**
   - The full `token` is shown **only once**
   - Store it securely (environment variable, secrets manager, etc.)
   - The `token_prefix` can be used for identification

### Using the Token

Include the token in the `Authorization` header:

```http
Authorization: Bearer rdmcp_full_secret_token_here
```

Or in JSON-RPC requests:

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/list",
  "params": {}
}
```

With header:
```http
Authorization: Bearer rdmcp_full_secret_token_here
```

### Managing Tokens

#### List Tokens

```http
GET /api/admin/mcp-tokens
Authorization: Bearer <wallet-session-token>
```

#### Revoke Token

```http
DELETE /api/admin/mcp-tokens/:id
Authorization: Bearer <wallet-session-token>
```

**Response:**
```json
{
  "status": "revoked"
}
```

---

## Wallet Session Tokens

You can also use wallet session tokens (same as REST API):

### TON Connect ton_proof

1. **Request Payload**
   ```http
   POST /api/ton-proof/payload
   ```

2. **Sign with TON Wallet**
   - Use TON Connect SDK

3. **Verify Proof**
   ```http
   POST /api/ton-proof/verify
   ```

   Response:
   ```json
   {
     "token": "wallet-session-token",
     "address": "EQ..."
   }
   ```

### Manual Wallet (Development)

```http
POST /api/wallet-session
Content-Type: application/json
```

Request body:
```json
{
  "address": "EQ...",
  "network_id": 1
}
```

Response:
```json
{
  "token": "wallet-session-token",
  "address": "EQ..."
}
```

---

## Permission Requirements

Different tools require different permissions:

| Tool | Required Permission |
|------|-------------------|
| `query_transactions` | `transactions:read` |
| `list_projects` | `projects:read` |
| `get_project` | `projects:read` |
| `create_project` | `projects:create` |
| `update_project` | `projects:update` |
| `create_payment` | `transactions:create` |

### Permission Bits

- **Admin bit** (position 24) grants all permissions
- **Resource bits** (0-23) grant specific resource:action combinations

### Checking Permissions

```http
GET /api/admin/me
Authorization: Bearer <token>
```

Response:
```json
{
  "wallet_address": "EQ...",
  "permissions": 16777215,
  "admin": true
}
```

---

## Security Best Practices

1. **Use MCP Tokens** for AI agents (not wallet session tokens)
2. **Rotate tokens** regularly
3. **Revoke unused tokens**
4. **Use HTTPS** in production
5. **Never commit tokens** to version control
6. **Use environment variables** for token storage

---

## Token Format

MCP tokens have the format:

```
rdmcp_<64-hex-characters>
```

Example:
```
rdmcp_a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2
```

The token is stored as a SHA-256 hash in the database. The plaintext token is never stored.

---

## Error Handling

### Invalid Token

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "error": {
    "code": -32600,
    "message": "Invalid request",
    "data": "Invalid or expired token"
  }
}
```

### Insufficient Permissions

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "error": {
    "code": -32603,
    "message": "Internal error",
    "data": "Insufficient permissions for tool: create_project"
  }
}
```

### Tool Execution Error

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "content": [
      {
        "type": "text",
        "text": "Error: Project not found"
      }
    ],
    "isError": true
  }
}
```
