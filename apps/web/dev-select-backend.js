#!/usr/bin/env node
const readline = require("node:readline");
const path = require("node:path");
const { spawn } = require("node:child_process");

const BACKENDS = {
  1: {
    title: "Local backend (localhost:4000)",
    env: {
      BACKEND_URL: "http://localhost:4000",
      NEXT_PUBLIC_WS_URL: "ws://localhost:4000/socket/websocket?vsn=2.0.0",
      NEXT_PUBLIC_API_URL: "http://localhost:4000",
      NEXT_PUBLIC_PAY_URL: "http://localhost:4000/pay",
    },
    mocks: "0",
  },
  2: {
    title: "Production backend (https://my.rddbank.com/api)",
    env: {
      BACKEND_URL: "https://my.rddbank.com/api",
      NEXT_PUBLIC_WS_URL: "wss://my.rddbank.com/socket/websocket?vsn=2.0.0",
      NEXT_PUBLIC_API_URL: "https://my.rddbank.com",
      NEXT_PUBLIC_PAY_URL: "https://my.rddbank.com/pay",
    },
    mocks: "0",
  },
  3: {
    title: "Mock data (dev, no backend)",
    env: {
      BACKEND_URL: "http://localhost:4000",
      NEXT_PUBLIC_WS_URL: "ws://localhost:4000/socket/websocket?vsn=2.0.0",
      NEXT_PUBLIC_API_URL: "https://my.rddbank.com",
      NEXT_PUBLIC_PAY_URL: "https://my.rddbank.com/pay",
    },
    mocks: "1",
  },
};

function startNext(env, port) {
  const nextBin = path.join(
    path.dirname(require.resolve("next/package.json")),
    "dist",
    "bin",
    "next",
  );

  const child = spawn(
    process.execPath,
    [nextBin, "dev", "--webpack", "--port", String(port || 3000)],
    {
      cwd: process.cwd(),
      env: { ...process.env, ...env },
      stdio: "inherit",
    },
  );

  child.on("error", (error) => {
    console.error("Startup error:", error);
    process.exit(1);
  });

  child.on("exit", (code) => {
    process.exit(code ?? 0);
  });
}

function start(choice, port) {
  const backend = BACKENDS[choice] || BACKENDS[3];

  console.log(`\n🚀 Red Diamond Pay Dashboard - Development Mode\n`);
  console.log(`✅ ${backend.title}\n`);

  startNext({ ...backend.env, NEXT_PUBLIC_USE_MOCKS: backend.mocks }, port);
}

const choiceFromCli = process.argv[2];
const portFromCli = process.argv[3];

if (choiceFromCli) {
  start(choiceFromCli, portFromCli);
} else {
  console.log("\n🚀 Red Diamond Pay Dashboard - Development Mode\n");
  console.log("Choose a data source:");
  console.log("1. Local backend (localhost:4000)");
  console.log("2. Production backend (https://my.rddbank.com/api)");
  console.log("3. Mock data (dev, no backend)");

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  rl.question("\nEnter option number (1, 2 or 3): ", (answer) => {
    rl.close();
    start(answer.trim());
  });
}
