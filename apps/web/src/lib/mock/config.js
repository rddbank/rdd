// Mock API.
//
// Enabled automatically in development unless NEXT_PUBLIC_USE_MOCKS=0.
// Never enabled in production builds: mock mode bypasses real auth and
// business logic, so it is gated to NODE_ENV=development only.
// The selector (`npm run dev`) sets the flag explicitly:
//   1/2 -> NEXT_PUBLIC_USE_MOCKS=0 (real backend)
//   3   -> NEXT_PUBLIC_USE_MOCKS=1 (in-memory demo data)

export const MOCKS_ENABLED =
  process.env.NODE_ENV === "development" &&
  process.env.NEXT_PUBLIC_USE_MOCKS !== "0";

// Fake merchant wallet used when no TonConnect wallet is connected.
export const MOCK_WALLET = "UQDmXv3Fq9Kp2Lr8Ts5Wn7Yz4Bc6Hj1Ga0Me2Rt8Ui3Op4As";

// Demo payer addresses. Kept here so live demo hooks do not pull the whole
// mock dataset into the production bundle.
export const BUYERS = {
  ton: [
    "UQAt0xJ1e0m9G2bB7kQ4y5c9Z8p3xR2vN6m1sL0dT4uWfHqK",
    "UQBFx7mN0pQ2sR4tV6wY8zA1cD3eF5gH7jK9lM2nO4pQ6rS8t",
    "UQCi9yT2uW4oP6aS8dF0gH2jK4lZ6xC8vB1nM3qR5sT7uV9w",
  ],
  tron: "TJ5xN8rPq3Wm2Kc7Yb4Vd9Ls6Gh1Fa0Ze",
  eth: "0x7a3f9C2e5B8d1A4c6F0e3D9b2C7a5F8e1B4d6A0c",
};
