---
sidebar_position: 1
---

# Authentication

The Red Diamond Pay API supports two authentication methods for securing API requests.

## TON Connect ton_proof

TON Connect ton_proof provides cryptographic wallet verification using TON blockchain signatures.

### Flow

1. **Request Payload**
   ```http
   POST /api/ton-proof/payload
   Content-Type: application/json
   ```

   Response:
   ```json
   {
     "payload": "32-byte-hex-string",
     "expires_at": "2024-01-01T12:00:00Z"
   }
   ```

2. **Sign with TON Wallet**
   - Use TON Connect SDK to sign the payload
   - Include wallet address, network, public key, and proof

3. **Verify Proof**
   ```http
   POST /api/ton-proof/verify
   Content-Type: application/json
   ```

   Request body:
   ```json
   {
     "address": "EQ...",
     "network": "mainnet",
     "public_key": "...",
     "proof": {
       "timestamp": 1234567890,
       "domain": {
         "lengthBytes": 12,
         "value": "pay.example.com"
       },
       "payload": "32-byte-hex-string",
       "signature": "base64-signature"
     }
   }
   ```

   Response:
   ```json
   {
     "token": "wallet-session-token",
     "address": "EQ..."
   }
   ```

### Session Management

After successful verification:
- A **Bearer token** is returned
- An **HttpOnly cookie** (`rdp_wallet_session`) is set
- Token expires after 30 days

### Using the Token

Include the token in subsequent requests:

```http
Authorization: Bearer <token>
```

Or rely on the HttpOnly cookie (automatic for same-origin requests).

---

## Wallet Session Tokens

For manual wallet address authentication (when `TON_PROOF_ENABLED=false`):

### Create Session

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

### Logout

```http
POST /api/wallet-session/logout
```

Clears the session cookie.

---

## Admin Password Authentication

For local deployments without TON Connect:

### Setup Password

```http
POST /api/admin/password/setup
Content-Type: application/json
```

Request body:
```json
{
  "password": "your-password"
}
```

### Login

```http
POST /api/admin/password/login
Content-Type: application/json
```

Request body:
```json
{
  "password": "your-password",
  "wallet_address": "EQ..."
}
```

Response:
```json
{
  "token": "wallet-session-token"
}
```

---

## Permission System

Admin users have bitmask permissions:

- **Resources**: projects, services, products, transactions, settings, users
- **Actions**: read, create, update, delete
- **Admin bit**: Grants all permissions

Check permissions via:
```http
GET /api/admin/me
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

## Security Notes

- **Never share** your wallet session tokens
- Tokens are **single-use** for TON proof payloads
- Use **HTTPS** in production
- **Rate limits** apply to authentication endpoints
- Session cookies are **HttpOnly** and **SameSite=Lax**
