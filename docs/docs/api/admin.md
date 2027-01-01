---
sidebar_position: 8
---

# Admin Endpoints

Admin endpoints require admin permissions and are used for platform management.

## Get Current User

```http
GET /api/admin/me
Authorization: Bearer <token>
```

**Response:**
```json
{
  "wallet_address": "EQ...",
  "display_name": "Admin User",
  "permissions": 16777215,
  "admin": true,
  "is_active": true
}
```

---

## List Admin Users

```http
GET /api/admin/users
Authorization: Bearer <token>
```

**Response:**
```json
[
  {
    "wallet_address": "EQ...",
    "display_name": "Admin User",
    "permissions": 16777215,
    "admin": true,
    "is_active": true,
    "created_at": "2024-01-01T00:00:00Z"
  }
]
```

---

## Create Admin User

```http
POST /api/admin/users
Authorization: Bearer <token>
Content-Type: application/json
```

**Request body:**
```json
{
  "wallet_address": "EQ...",
  "display_name": "New Admin",
  "permissions": 16777215,
  "is_active": true
}
```

**Response:**
```json
{
  "wallet_address": "EQ...",
  "display_name": "New Admin",
  "permissions": 16777215,
  "admin": true,
  "is_active": true,
  "created_at": "2024-01-01T00:00:00Z"
}
```

---

## Update Admin User

```http
PATCH /api/admin/users/:wallet_address
Authorization: Bearer <token>
Content-Type: application/json
```

**Request body:**
```json
{
  "display_name": "Updated Admin",
  "permissions": 16777215,
  "is_active": false
}
```

**Response:**
```json
{
  "wallet_address": "EQ...",
  "display_name": "Updated Admin",
  "permissions": 16777215,
  "admin": true,
  "is_active": false,
  "created_at": "2024-01-01T00:00:00Z"
}
```

---

## Delete Admin User

```http
DELETE /api/admin/users/:wallet_address
Authorization: Bearer <token>
```

**Response:**
```json
{
  "status": "deleted"
}
```

---

## Database Settings

### Get Database Settings

```http
GET /api/admin/settings/database
Authorization: Bearer <token>
```

**Response:**
```json
{
  "host": "localhost",
  "port": 5432,
  "database": "blockchain_app",
  "username": "postgres",
  "password": "***",
  "pool_size": 10,
  "source": "override"
}
```

### Update Database Settings

```http
PUT /api/admin/settings/database
Authorization: Bearer <token>
Content-Type: application/json
```

**Request body:**
```json
{
  "host": "localhost",
  "port": 5432,
  "database": "blockchain_app",
  "username": "postgres",
  "password": "new-password",
  "pool_size": 10
}
```

**Response:**
```json
{
  "status": "updated",
  "message": "Database settings updated. Restart required."
}
```

**Note:** Changes take effect after backend restart.

### Test Database Connection

```http
POST /api/admin/settings/database/test
Authorization: Bearer <token>
Content-Type: application/json
```

**Request body:**
```json
{
  "host": "localhost",
  "port": 5432,
  "database": "blockchain_app",
  "username": "postgres",
  "password": "password",
  "pool_size": 10
}
```

**Response:**
```json
{
  "connected": true
}
```

Or on failure:
```json
{
  "connected": false,
  "reason": "Connection refused"
}
```

---

## Platform Settings

### Get Platform Settings

```http
GET /api/admin/settings/platform
Authorization: Bearer <token>
```

**Response:**
```json
{
  "domain_url": "https://example.com",
  "pay_url": "https://pay.example.com",
  "ton_proof_domain": "example.com",
  "source": "override"
}
```

### Update Platform Settings

```http
PUT /api/admin/settings/platform
Authorization: Bearer <token>
Content-Type: application/json
```

**Request body:**
```json
{
  "domain_url": "https://example.com",
  "pay_url": "https://pay.example.com",
  "ton_proof_domain": "example.com"
}
```

**Response:**
```json
{
  "status": "updated"
}
```

---

## MCP Tokens

### List MCP Tokens

```http
GET /api/admin/mcp-tokens
Authorization: Bearer <token>
```

**Response:**
```json
[
  {
    "id": 1,
    "wallet_address": "EQ...",
    "label": "AI Assistant",
    "is_active": true,
    "token_prefix": "rdmcp_abc123...",
    "created_at": "2024-01-01T00:00:00Z"
  }
]
```

### Create MCP Token

```http
POST /api/admin/mcp-tokens
Authorization: Bearer <token>
Content-Type: application/json
```

**Request body:**
```json
{
  "wallet_address": "EQ...",
  "label": "AI Assistant"
}
```

**Response:**
```json
{
  "id": 1,
  "wallet_address": "EQ...",
  "label": "AI Assistant",
  "is_active": true,
  "token": "rdmcp_full_secret_token_here",
  "token_prefix": "rdmcp_abc123...",
  "created_at": "2024-01-01T00:00:00Z"
}
```

**Note:** The full `token` is shown only once. Store it securely.

### Revoke MCP Token

```http
DELETE /api/admin/mcp-tokens/:id
Authorization: Bearer <token>
```

**Response:**
```json
{
  "status": "revoked"
}
```

---

## Permission Bits

Admin permissions use a bitmask system:

| Resource | Actions | Bit Range |
|----------|---------|-----------|
| projects | read, create, update, delete | 0-3 |
| services | read, create, update, delete | 4-7 |
| products | read, create, update, delete | 8-11 |
| transactions | read, create, update, delete | 12-15 |
| settings | read, create, update, delete | 16-19 |
| users | read, create, update, delete | 20-23 |
| admin | all permissions | 24 |

**Full mask:** `16777215` (all bits set)

---

## Error Responses

Common error responses:

```json
{
  "errors": {
    "detail": "Insufficient permissions"
  }
}
```

Status codes:
- `400` - Bad request
- `401` - Unauthorized
- `403` - Forbidden (insufficient permissions)
- `404` - Not found
- `422` - Validation error
