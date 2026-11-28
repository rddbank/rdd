// Small, side-effect-free helpers shared by live demo transactions.
// Kept out of data.js so the heavy mock dataset stays out of the
// production bundle.

export function hashOf(value) {
  let hash = 0;
  const text = String(value);
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  }
  return hash;
}

const FAILURE_REASONS = [
  {
    error_code: "INSUFFICIENT_FUNDS",
    error_message: "Not enough funds to cover the network fee.",
    failure_stage: "broadcast",
  },
  {
    error_code: "TX_REVERTED",
    error_message: "The transaction was reverted by the network.",
    failure_stage: "confirm",
    error_details: "exit_code: 37 (not enough gas)",
  },
  {
    error_code: "TIMEOUT",
    error_message: "The network did not confirm the transaction in time.",
    failure_stage: "confirm",
  },
  {
    error_code: "INVALID_ADDRESS",
    error_message: "The destination address is not valid for this network.",
    failure_stage: "broadcast",
  },
  {
    error_code: "CALLBACK_FAILED",
    error_message: "Payment succeeded, but the merchant callback failed.",
    failure_stage: "callback",
  },
];

export function failureReasonFor(id) {
  return FAILURE_REASONS[hashOf(id) % FAILURE_REASONS.length];
}
