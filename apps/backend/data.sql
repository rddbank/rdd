INSERT INTO networks (name, testnet, icon)
VALUES
  ('TON', true, '/pay/icons/ton.svg')
ON CONFLICT (name) DO UPDATE
SET testnet = EXCLUDED.testnet, icon = EXCLUDED.icon;

INSERT INTO currencies (symbol, name, decimals, contract_address, network_id, is_active, icon)
VALUES
  ('GRAM', 'Gram Token', 9, NULL, (SELECT id FROM networks WHERE name = 'TON'), true, '/pay/icons/gram.svg')
ON CONFLICT (symbol) DO UPDATE
SET
  name = EXCLUDED.name,
  decimals = EXCLUDED.decimals,
  contract_address = EXCLUDED.contract_address,
  network_id = EXCLUDED.network_id,
  is_active = EXCLUDED.is_active,
  icon = EXCLUDED.icon;

INSERT INTO users (email)
VALUES
  ('alpha@example.com'),
  ('beta@example.com'),
  ('gamma@example.com'),
  ('delta@example.com')
ON CONFLICT (email) DO NOTHING;

INSERT INTO wallet (user_id, address)
SELECT u.id, w.address
FROM (
  VALUES
    ('alpha@example.com', '0QCTLnVY3rn0cL3oV4VtJMLssh8q86ODkbVIb0bXH6jmPf-W'),
    ('beta@example.com', '7xKXtg2CWkPfVYb6D8uS7wB9z9u5VnXN6dYrusS4x2QV'),
    ('gamma@example.com', '0x742d35Cc6634C0532925a3b844Bc454e4438f44e'),
    ('delta@example.com', 'TVDGpn4hCSzJ5nkHPLetk8KQBtwaTppnkr')
) AS w(email, address)
JOIN users u ON u.email = w.email
ON CONFLICT (address) DO NOTHING;

INSERT INTO projects (
  project_name,
  description,
  currency_symbol,
  wallet_address,
  network_id,
  merchant_url,
  secret_key,
  min_amount,
  max_amount,
  finalization_time,
  goal,
  current_amount
)
SELECT
  'Test Project Alpha',
  'TON project for smoke testing the signed payment flow',
  'GRAM',
  '0QCTLnVY3rn0cL3oV4VtJMLssh8q86ODkbVIb0bXH6jmPf-W',
  (SELECT id FROM networks WHERE name = 'TON'),
  'https://merchant-alpha.example.com/callback',
  decode('0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef', 'hex'),
  1.00,
  5000.00,
  1800,
  10000.00,
  450.00
WHERE NOT EXISTS (
  SELECT 1 FROM projects WHERE project_name = 'Test Project Alpha'
);

INSERT INTO projects (
  project_name,
  description,
  currency_symbol,
  wallet_address,
  network_id,
  merchant_url,
  secret_key,
  min_amount,
  max_amount,
  finalization_time,
  goal,
  current_amount
)
SELECT
  'Test Project Beta',
  'TON project for native GRAM payments',
  'GRAM',
  '7xKXtg2CWkPfVYb6D8uS7wB9z9u5VnXN6dYrusS4x2QV',
  (SELECT id FROM networks WHERE name = 'TON'),
  'https://merchant-beta.example.com/callback',
  decode('1111111111111111111111111111111111111111111111111111111111111111', 'hex'),
  0.10,
  250.00,
  900,
  5000.00,
  1250.00
WHERE NOT EXISTS (
  SELECT 1 FROM projects WHERE project_name = 'Test Project Beta'
);

INSERT INTO projects (
  project_name,
  description,
  currency_symbol,
  wallet_address,
  network_id,
  merchant_url,
  secret_key,
  min_amount,
  max_amount,
  finalization_time,
  goal,
  current_amount
)
SELECT
  'Test Project Gamma',
  'TON project for GRAM settlements',
  'GRAM',
  '0x742d35Cc6634C0532925a3b844Bc454e4438f44e',
  (SELECT id FROM networks WHERE name = 'TON'),
  'https://merchant-gamma.example.com/callback',
  decode('2222222222222222222222222222222222222222222222222222222222222222', 'hex'),
  5.00,
  10000.00,
  3600,
  50000.00,
  15000.00
WHERE NOT EXISTS (
  SELECT 1 FROM projects WHERE project_name = 'Test Project Gamma'
);

INSERT INTO projects (
  project_name,
  description,
  currency_symbol,
  wallet_address,
  network_id,
  merchant_url,
  secret_key,
  min_amount,
  max_amount,
  finalization_time,
  goal,
  current_amount
)
SELECT
  'Test Project Delta',
  'TON project for GRAM payments',
  'GRAM',
  'TVDGpn4hCSzJ5nkHPLetk8KQBtwaTppnkr',
  (SELECT id FROM networks WHERE name = 'TON'),
  'https://merchant-delta.example.com/callback',
  decode('3333333333333333333333333333333333333333333333333333333333333333', 'hex'),
  10.00,
  25000.00,
  1200,
  100000.00,
  25000.00
WHERE NOT EXISTS (
  SELECT 1 FROM projects WHERE project_name = 'Test Project Delta'
);

INSERT INTO blockchain_transactions (
  id,
  event_timestamp,
  wallet_address,
  project_id,
  currency_symbol,
  network_id,
  tx_hash,
  amount,
  expiration_time,
  status,
  confirmations,
  success_url,
  failed_url,
  callback_url,
  merchant_url,
  language,
  title
)
SELECT
  'tx_ton_1',
  EXTRACT(EPOCH FROM now())::BIGINT,
  '0QCTLnVY3rn0cL3oV4VtJMLssh8q86ODkbVIb0bXH6jmPf-W',
  p.id,
  'GRAM',
  (SELECT id FROM networks WHERE name = 'TON'),
  'ton_tx_hash_abc123',
  10.50,
  now() + interval '30 minutes',
  'confirmed',
  1,
  'https://example.com/success/tx_ton_1',
  'https://example.com/failed/tx_ton_1',
  'https://api.example.com/callback/tx_ton_1',
  'https://merchant-alpha.example.com/callback',
  'en',
  'Test Payment'
FROM projects p
WHERE p.project_name = 'Test Project Alpha'
  AND NOT EXISTS (
    SELECT 1 FROM blockchain_transactions WHERE id = 'tx_ton_1'
  );

INSERT INTO blockchain_transactions (
  id,
  event_timestamp,
  wallet_address,
  project_id,
  currency_symbol,
  network_id,
  tx_hash,
  amount,
  expiration_time,
  status,
  confirmations,
  success_url,
  failed_url,
  callback_url,
  merchant_url,
  language,
  title
)
SELECT
  'tx_sol_1',
  EXTRACT(EPOCH FROM now())::BIGINT,
  '7xKXtg2CWkPfVYb6D8uS7wB9z9u5VnXN6dYrusS4x2QV',
  p.id,
  'GRAM',
  (SELECT id FROM networks WHERE name = 'TON'),
  'sol_tx_hash_def456',
  3.25,
  now() + interval '20 minutes',
  'confirmed',
  3,
  'https://example.com/success/tx_sol_1',
  'https://example.com/failed/tx_sol_1',
  'https://api.example.com/callback/tx_sol_1',
  'https://merchant-beta.example.com/callback',
  'ru',
  'Test payment'
FROM projects p
WHERE p.project_name = 'Test Project Beta'
  AND NOT EXISTS (
    SELECT 1 FROM blockchain_transactions WHERE id = 'tx_sol_1'
  );

INSERT INTO blockchain_transactions (
  id,
  event_timestamp,
  wallet_address,
  project_id,
  currency_symbol,
  network_id,
  tx_hash,
  amount,
  expiration_time,
  status,
  confirmations,
  success_url,
  failed_url,
  callback_url,
  merchant_url
)
SELECT
  'tx_usdt_1',
  EXTRACT(EPOCH FROM now())::BIGINT,
  '0x742d35Cc6634C0532925a3b844Bc454e4438f44e',
  p.id,
  'GRAM',
  (SELECT id FROM networks WHERE name = 'TON'),
  'eth_tx_hash_ghi789',
  250.00,
  now() + interval '45 minutes',
  'pending',
  0,
  'https://example.com/success/tx_usdt_1',
  'https://example.com/failed/tx_usdt_1',
  'https://api.example.com/callback/tx_usdt_1',
  'https://merchant-gamma.example.com/callback'
FROM projects p
WHERE p.project_name = 'Test Project Gamma'
  AND NOT EXISTS (
    SELECT 1 FROM blockchain_transactions WHERE id = 'tx_usdt_1'
  );

INSERT INTO blockchain_transactions (
  id,
  event_timestamp,
  wallet_address,
  project_id,
  currency_symbol,
  network_id,
  tx_hash,
  amount,
  expiration_time,
  status,
  confirmations,
  success_url,
  failed_url,
  callback_url,
  merchant_url
)
SELECT
  'tx_trx_1',
  EXTRACT(EPOCH FROM now())::BIGINT,
  'TVDGpn4hCSzJ5nkHPLetk8KQBtwaTppnkr',
  p.id,
  'GRAM',
  (SELECT id FROM networks WHERE name = 'TON'),
  'trx_tx_hash_jkl012',
  1250.00,
  now() + interval '15 minutes',
  'failed',
  0,
  'https://example.com/success/tx_trx_1',
  'https://example.com/failed/tx_trx_1',
  'https://api.example.com/callback/tx_trx_1',
  'https://merchant-delta.example.com/callback'
FROM projects p
WHERE p.project_name = 'Test Project Delta'
  AND NOT EXISTS (
    SELECT 1 FROM blockchain_transactions WHERE id = 'tx_trx_1'
  );

INSERT INTO widgets (project_id, amount, widget_uid)
SELECT p.id, 1500, 'w_seed_alpha_1500'
FROM projects p
WHERE p.project_name = 'Test Project Alpha'
  AND NOT EXISTS (
    SELECT 1
    FROM widgets
    WHERE project_id = p.id
      AND amount = 1500
  );
