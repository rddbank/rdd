/**
 * Test TonConsole TON API with Node.js
 * 
 * This script tests the TonConsole TON API to verify it's working correctly
 * and can retrieve account information for TON proof verification.
 */
// Hardcoded values - replace with your actual data
const API_KEY = 'your_tonconsole_api_key_here';
const ADDRESS = 'EQB22u_EPF5DyqtZRhjJ2YiZliN-w5ZCq6F_PY6Ia6bvi3Et';
const NETWORK = 'mainnet'; // or 'testnet'

async function run() {
  // Use TonConsole REST API
  const baseUrl = NETWORK === 'testnet' ? 'https://testnet.tonapi.io' : 'https://tonapi.io';
  
  // Test getAccount endpoint
  const accountUrl = `${baseUrl}/v2/accounts/${ADDRESS}`;
  
  // Test getAccountPublicKey endpoint
  const publicKeyUrl = `${baseUrl}/v2/accounts/${ADDRESS}/publickey`;

  try {
    console.log('Testing getAccount endpoint...');
    const accountRes = await fetch(accountUrl, {
      method: 'GET',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`
      },
    });

    const accountText = await accountRes.text();
    if (!accountText || !accountText.trim()) {
      throw new Error(`Empty response: HTTP ${accountRes.status} ${accountRes.statusText}`);
    }

    let accountJson;
    try {
      accountJson = JSON.parse(accountText);
    } catch (e) {
      throw new Error(`Failed to parse response as JSON. Raw: ${accountText}`);
    }

    console.log('Account info:', JSON.stringify(accountJson, null, 2));

    console.log('\nTesting getAccountPublicKey endpoint...');
    const publicKeyRes = await fetch(publicKeyUrl, {
      method: 'GET',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`
      },
    });

    const publicKeyText = await publicKeyRes.text();
    if (!publicKeyText || !publicKeyText.trim()) {
      throw new Error(`Empty response: HTTP ${publicKeyRes.status} ${publicKeyRes.statusText}`);
    }

    let publicKeyJson;
    try {
      publicKeyJson = JSON.parse(publicKeyText);
    } catch (e) {
      throw new Error(`Failed to parse response as JSON. Raw: ${publicKeyText}`);
    }

    console.log('Public key info:', JSON.stringify(publicKeyJson, null, 2));
  } catch (err) {
    console.error('Request error:', err.message);
  }
}

run();