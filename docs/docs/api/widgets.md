---
sidebar_position: 7
---

# Widgets

Widgets are embeddable payment links and buttons for integrating payments into websites.

## Widget Types

- `payment_link` - Simple payment link
- `pay_button` - Embeddable payment button
- `paywall` - Content paywall
- `subscription` - Recurring subscription

## List Widgets

```http
GET /api/admin/widgets?wallet_address=:wallet&project_id=:project_id
Authorization: Bearer <token>
```

**Parameters:**
- `wallet_address` (query) - Filter by wallet
- `project_id` (query) - Filter by project

**Response:**
```json
[
  {
    "widget_uid": "w_1234567890_abcdef1234567890abcdef1234567890",
    "project_id": 1,
    "type": "payment_link",
    "title": "Support Us",
    "description": "Make a donation",
    "amount": "10.0",
    "currency_symbol": "TON",
    "network_id": 1,
    "success_url": "https://example.com/success",
    "failed_url": "https://example.com/failed",
    "callback_url": "https://example.com/callback",
    "is_active": true,
    "payment_url": "https://pay.example.com/api/widgets?widget=w_1234567890_abcdef1234567890abcdef1234567890",
    "created_at": "2024-01-01T00:00:00Z"
  }
]
```

---

## Get Widget

```http
GET /api/admin/widgets/:widget_uid
Authorization: Bearer <token>
```

**Response:**
```json
{
  "widget_uid": "w_1234567890_abcdef1234567890abcdef1234567890",
  "project_id": 1,
  "type": "payment_link",
  "title": "Support Us",
  "description": "Make a donation",
  "amount": "10.0",
  "currency_symbol": "TON",
  "network_id": 1,
  "success_url": "https://example.com/success",
  "failed_url": "https://example.com/failed",
  "callback_url": "https://example.com/callback",
  "is_active": true,
  "payment_url": "https://pay.example.com/api/widgets?widget=w_1234567890_abcdef1234567890abcdef1234567890",
  "created_at": "2024-01-01T00:00:00Z"
}
```

---

## Create Widget

```http
POST /api/admin/widgets
Authorization: Bearer <token>
Content-Type: application/json
```

**Request body:**
```json
{
  "project_id": 1,
  "type": "payment_link",
  "title": "Support Us",
  "description": "Make a donation",
  "amount": "10.0",
  "currency_symbol": "TON",
  "network_id": 1,
  "success_url": "https://example.com/success",
  "failed_url": "https://example.com/failed",
  "callback_url": "https://example.com/callback",
  "is_active": true
}
```

**Response:**
```json
{
  "widget_uid": "w_1234567890_abcdef1234567890abcdef1234567890",
  "project_id": 1,
  "type": "payment_link",
  "title": "Support Us",
  "description": "Make a donation",
  "amount": "10.0",
  "currency_symbol": "TON",
  "network_id": 1,
  "success_url": "https://example.com/success",
  "failed_url": "https://example.com/failed",
  "callback_url": "https://example.com/callback",
  "is_active": true,
  "payment_url": "https://pay.example.com/api/widgets?widget=w_1234567890_abcdef1234567890abcdef1234567890",
  "created_at": "2024-01-01T00:00:00Z"
}
```

---

## Update Widget

```http
PATCH /api/admin/widgets/:widget_uid
Authorization: Bearer <token>
Content-Type: application/json
```

**Request body:**
```json
{
  "title": "Updated Support",
  "description": "Updated description",
  "amount": "15.0",
  "is_active": false
}
```

**Response:**
```json
{
  "widget_uid": "w_1234567890_abcdef1234567890abcdef1234567890",
  "project_id": 1,
  "type": "payment_link",
  "title": "Updated Support",
  "description": "Updated description",
  "amount": "15.0",
  "currency_symbol": "TON",
  "network_id": 1,
  "success_url": "https://example.com/success",
  "failed_url": "https://example.com/failed",
  "callback_url": "https://example.com/callback",
  "is_active": false,
  "payment_url": "https://pay.example.com/api/widgets?widget=w_1234567890_abcdef1234567890abcdef1234567890",
  "created_at": "2024-01-01T00:00:00Z"
}
```

---

## Delete Widget

```http
DELETE /api/admin/widgets/:widget_uid
Authorization: Bearer <token>
```

**Response:**
```json
{
  "status": "deleted"
}
```

---

## Widget Payment URL

Each widget has a public payment URL:

```
https://pay.example.com/api/widgets?widget=w_1234567890_abcdef1234567890abcdef1234567890
```

This URL redirects to the checkout page with the widget configuration.

---

## Widget Fields

| Field | Type | Description |
|-------|------|-------------|
| `widget_uid` | string | Unique widget identifier |
| `project_id` | integer | Associated project ID |
| `type` | string | Widget type (payment_link, pay_button, etc.) |
| `title` | string | Widget title |
| `description` | string | Widget description |
| `amount` | string | Fixed amount (null for custom amount) |
| `currency_symbol` | string | Currency symbol |
| `network_id` | integer | Network ID |
| `success_url` | string | Success redirect URL |
| `failed_url` | string | Failed redirect URL |
| `callback_url` | string | Callback URL |
| `is_active` | boolean | Whether widget is active |
| `payment_url` | string | Public payment URL |
| `created_at` | datetime | Creation timestamp |

---

## Embed Snippets

### Payment Link

```html
<a href="https://pay.example.com/api/widgets?widget=w_1234567890_abcdef1234567890abcdef1234567890" target="_blank">
  Make a Payment
</a>
```

### Pay Button

```html
<script src="https://pay.example.com/widget.js"></script>
<button onclick="RedDiamondPay.open('w_1234567890_abcdef1234567890abcdef1234567890')">
  Pay Now
</button>
```

### Modal

```html
<script src="https://pay.example.com/widget.js"></script>
<button onclick="RedDiamondPay.openModal('w_1234567890_abcdef1234567890abcdef1234567890')">
  Pay in Modal
</button>
```

---

## Error Responses

Common error responses:

```json
{
  "errors": {
    "detail": "Widget not found"
  }
}
```

Status codes:
- `400` - Bad request
- `401` - Unauthorized
- `403` - Forbidden (insufficient permissions)
- `404` - Not found
- `422` - Validation error
