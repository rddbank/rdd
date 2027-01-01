---
sidebar_position: 1
---

# Red Diamond Pay API & MCP Server Documentation

Welcome to the Red Diamond Pay documentation. This guide covers the REST API and MCP (Model Context Protocol) server for the crypto payment platform.

## Overview

Red Diamond Pay is a crypto payment platform that supports:
- **TON** (The Open Network)
- **Ethereum**
- **TRON**
- **Solana**
- **Bitcoin**

The platform provides:
- **REST API** for programmatic access to payment projects, transactions, products, services, and wallets
- **MCP Server** for AI agents and tools to interact with the platform
- **Admin Dashboard** for managing projects, transactions, and settings
- **Checkout DApp** for processing payments

## API Endpoints

The API is served by a Phoenix/Elixir backend and is accessible at `/api/*` endpoints. All endpoints return JSON responses.

### Base URL

- **Development**: `http://localhost:4000/api`
- **Production**: `https://your-domain.com/api`

### Authentication

The API supports two authentication methods:

1. **TON Connect ton_proof** - Cryptographic wallet verification
2. **Wallet Session Tokens** - Bearer tokens or HttpOnly cookies

### Rate Limiting

Some endpoints are rate-limited:
- **Standard**: 60 requests per minute per IP
- **Strict**: 10 requests per minute per IP (for sensitive operations)

## MCP Server

The MCP server exposes the platform's functionality as tools that AI agents can use. It's available at `/admin/mcp` and uses JSON-RPC 2.0 protocol.

### Authentication

MCP server accepts:
- **MCP Tokens** (`rdmcp_` prefix) - Dedicated bearer tokens
- **Wallet Session Tokens** - Same as REST API

### Available Tools

The MCP server provides tools for:
- Querying transactions
- Managing projects
- Creating payments
- Managing wallets

## Getting Started

1. **For API Users**: See the [API Reference](./api/authentication) section
2. **For MCP Clients**: See the [MCP Server](./mcp/overview) section
3. **For Developers**: Check the [GitHub Repository](https://github.com/your-username/pay-platform)

## Support

For issues and questions:
- **GitHub Issues**: [Report bugs](https://github.com/your-username/pay-platform/issues)
- **Documentation**: This site
- **Admin Panel**: Access via your deployment URL

---

*Last updated: January 2027*
