---
sidebar_position: 4
---

# MCP Examples

This page provides code examples for using the Red Diamond Pay MCP server.

## JavaScript/Node.js Example

```javascript
const MCP_ENDPOINT = 'https://your-domain.com/api/admin/mcp';
const MCP_TOKEN = 'rdmcp_your_token_here';

async function callMCP(method, params) {
  const response = await fetch(MCP_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${MCP_TOKEN}`
    },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: Date.now(),
      method,
      params
    })
  });

  const data = await response.json();
  if (data.error) {
    throw new Error(data.error.message);
  }
  return data.result;
}

// Initialize
async function initialize() {
  return callMCP('initialize', {
    protocolVersion: '2024-11-05',
    capabilities: {},
    clientInfo: {
      name: 'my-client',
      version: '1.0.0'
    }
  });
}

// List tools
async function listTools() {
  return callMCP('tools/list', {});
}

// Call a tool
async function callTool(name, arguments_) {
  return callMCP('tools/call', {
    name,
    arguments: arguments_
  });
}

// Example usage
async function main() {
  try {
    // Initialize
    const initResult = await initialize();
    console.log('Initialized:', initResult);

    // List tools
    const tools = await listTools();
    console.log('Available tools:', tools.tools.map(t => t.name));

    // Query transactions
    const txResult = await callTool('query_transactions', {
      project_uid: '1234567890_abcdef1234567890abcdef1234567890',
      limit: 5
    });
    console.log('Transactions:', txResult.structuredContent);

    // Create project
    const projectResult = await callTool('create_project', {
      name: 'My Fundraiser',
      description: 'Support our cause',
      min_amount: '1.0',
      max_amount: '1000.0',
      goal: '10000.0',
      currency_symbol: 'TON',
      network_id: 1,
      wallet_address: 'EQ...'
    });
    console.log('Project created:', projectResult.structuredContent);

  } catch (error) {
    console.error('Error:', error);
  }
}

main();
```

---

## Python Example

```python
import requests
import json

MCP_ENDPOINT = 'https://your-domain.com/api/admin/mcp'
MCP_TOKEN = 'rdmcp_your_token_here'

def call_mcp(method, params):
    headers = {
        'Content-Type': 'application/json',
        'Authorization': f'Bearer {MCP_TOKEN}'
    }
    
    payload = {
        'jsonrpc': '2.0',
        'id': 1,
        'method': method,
        'params': params
    }
    
    response = requests.post(MCP_ENDPOINT, headers=headers, json=payload)
    response.raise_for_status()
    
    data = response.json()
    if 'error' in data:
        raise Exception(data['error']['message'])
    
    return data['result']

def initialize():
    return call_mcp('initialize', {
        'protocolVersion': '2024-11-05',
        'capabilities': {},
        'clientInfo': {
            'name': 'my-client',
            'version': '1.0.0'
        }
    })

def list_tools():
    return call_mcp('tools/list', {})

def call_tool(name, arguments):
    return call_mcp('tools/call', {
        'name': name,
        'arguments': arguments
    })

# Example usage
if __name__ == '__main__':
    try:
        # Initialize
        init_result = initialize()
        print('Initialized:', init_result)
        
        # List tools
        tools = list_tools()
        print('Available tools:', [t['name'] for t in tools['tools']])
        
        # Query transactions
        tx_result = call_tool('query_transactions', {
            'project_uid': '1234567890_abcdef1234567890abcdef1234567890',
            'limit': 5
        })
        print('Transactions:', tx_result.get('structuredContent', {}))
        
        # Create project
        project_result = call_tool('create_project', {
            'name': 'My Fundraiser',
            'description': 'Support our cause',
            'min_amount': '1.0',
            'max_amount': '1000.0',
            'goal': '10000.0',
            'currency_symbol': 'TON',
            'network_id': 1,
            'wallet_address': 'EQ...'
        })
        print('Project created:', project_result.get('structuredContent', {}))
        
    except Exception as e:
        print('Error:', e)
```

---

## cURL Examples

### Initialize

```bash
curl -X POST https://your-domain.com/api/admin/mcp \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer rdmcp_your_token_here" \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "initialize",
    "params": {
      "protocolVersion": "2024-11-05",
      "capabilities": {},
      "clientInfo": {
        "name": "curl",
        "version": "1.0.0"
      }
    }
  }'
```

### List Tools

```bash
curl -X POST https://your-domain.com/api/admin/mcp \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer rdmcp_your_token_here" \
  -d '{
    "jsonrpc": "2.0",
    "id": 2,
    "method": "tools/list",
    "params": {}
  }'
```

### Call Tool

```bash
curl -X POST https://your-domain.com/api/admin/mcp \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer rdmcp_your_token_here" \
  -d '{
    "jsonrpc": "2.0",
    "id": 3,
    "method": "tools/call",
    "params": {
      "name": "query_transactions",
      "arguments": {
        "project_uid": "1234567890_abcdef1234567890abcdef1234567890",
        "limit": 5
      }
    }
  }'
```

---

## Environment-Specific Endpoints

### Testnet Only

```bash
curl -X POST https://your-domain.com/api/admin/mcp/testnet \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer rdmcp_your_token_here" \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "tools/list",
    "params": {}
  }'
```

### Mainnet Only

```bash
curl -X POST https://your-domain.com/api/admin/mcp/mainnet \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer rdmcp_your_token_here" \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "tools/list",
    "params": {}
  }'
```

---

## Error Handling

### JavaScript

```javascript
try {
  const result = await callTool('query_transactions', {
    project_uid: 'invalid_uid'
  });
} catch (error) {
  console.error('MCP Error:', error.message);
  // Handle error appropriately
}
```

### Python

```python
try:
    result = call_tool('query_transactions', {
        'project_uid': 'invalid_uid'
    })
except Exception as e:
    print('MCP Error:', str(e))
    # Handle error appropriately
```

---

## Rate Limiting

The MCP server enforces rate limits:

- **Standard endpoints**: 60 requests per minute per IP
- **Write operations**: 10 requests per minute per IP

Implement exponential backoff for retries:

```javascript
async function callWithRetry(method, params, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await callMCP(method, params);
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      const delay = Math.pow(2, i) * 1000; // Exponential backoff
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
}
```

---

## Best Practices

1. **Use MCP tokens** for AI agents, not wallet session tokens
2. **Store tokens securely** in environment variables or secrets managers
3. **Implement error handling** for network and API errors
4. **Respect rate limits** with exponential backoff
5. **Use environment-specific endpoints** for better isolation
6. **Validate tool arguments** before calling
7. **Log tool calls** for debugging and monitoring
