import { validateWalletAddress } from "../wallet-address";
import { MOCK_WALLET } from "./config";
import { db, networkName } from "./data";
import { failureReasonFor } from "./failure";

const statusChecks = new Map();
const txLogs = new Map();

function isoTime(ts) {
  return ts == null ? "-" : new Date(ts * 1000).toISOString();
}

// Mirrors the backend transaction_log_entries lifecycle for transactions
// that have no recorded events yet.
function synthesizeBaseLog(tx) {
  const lines = [];
  const push = (time, level, text) =>
    lines.push({ timestamp: time ?? null, level, message: text });

  const createdTs = tx.created_at ?? tx.event_timestamp ?? null;
  const expiresTs = tx.expiration_time ?? null;
  const hops = Array.isArray(tx.swap_path) ? tx.swap_path : [];
  const status = String(tx.status || "").toLowerCase();
  const txHash =
    typeof tx.tx_hash === "string" && !tx.tx_hash.startsWith("pending-")
      ? tx.tx_hash
      : null;
  const terminalTs = tx.event_timestamp ?? createdTs;

  if (createdTs != null) {
    push(createdTs, "info", "transaction created, status=pending");
    push(
      createdTs,
      "blockchain",
      "on-chain status monitor started, poll interval 60s",
    );
  }

  hops.forEach((hop, index) => {
    push(
      toSec(hop.timestamp) ?? createdTs,
      hop.status === "failed" ? "error" : "info",
      `swap hop ${index + 1}: ${hop.from_currency ?? "?"} → ${
        hop.to_currency ?? "?"
      }${hop.provider ? ` via ${hop.provider}` : ""}`,
    );
    if (hop.tx_hash) {
      push(
        toSec(hop.timestamp) ?? createdTs,
        "blockchain",
        `hop transaction hash ${hop.tx_hash}`,
      );
    }
  });

  if (txHash) {
    push(terminalTs, "blockchain", `on-chain hash observed: ${txHash}`);
  }

  if (expiresTs != null && !["confirmed", "success"].includes(status)) {
    push(
      expiresTs,
      "warn",
      `awaiting on-chain confirmation, deadline ${isoTime(expiresTs)}`,
    );
  }

  if (status === "confirmed" || status === "success") {
    push(terminalTs, "info", "status → confirmed");
  } else if (status === "failed") {
    push(
      terminalTs,
      "error",
      `status → failed: ${tx.error_message || tx.error_code || "unknown"}`,
    );
  } else if (status === "reverted") {
    push(terminalTs, "error", "status → reverted");
  } else {
    push(terminalTs, "info", `current status: ${status || "unknown"}`);
  }

  return lines;
}

function toSec(value) {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? null : Math.floor(parsed / 1000);
}

function txLogEntries(tx) {
  let entries = txLogs.get(tx.id);
  if (!entries) {
    entries = synthesizeBaseLog(tx);
    txLogs.set(tx.id, entries);
  }
  return entries;
}

function appendTxLog(tx, level, message) {
  txLogEntries(tx).push({
    timestamp: Math.floor(Date.now() / 1000),
    level,
    message,
  });
}

const PERIOD_SCALE = {
  "1h": 0.02,
  "24h": 0.12,
  "7d": 0.35,
  "1m": 0.6,
  "1y": 0.9,
  all: 1,
};

const PERIOD_SECONDS = {
  "1h": 3600,
  "24h": 86400,
  "7d": 604800,
  "1m": 2592000,
  "1y": 31536000,
  all: Number.POSITIVE_INFINITY,
};

const ok = (body) => ({ status: 200, body });
const created = (body) => ({ status: 201, body });
const notFound = (message) => ({ status: 404, body: { error: message } });
const badRequest = (message) => ({ status: 422, body: { error: message } });

// Mock data is tab-aware: donation tabs should only receive campaign
// projects, every other tab only regular merchant projects.
const DONATION_PAGES = ["/donations", "/fundraising"];

function isDonationPage() {
  if (typeof window === "undefined") return false;

  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  return DONATION_PAGES.includes(path);
}

function randomId(prefix) {
  const suffix =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID().replace(/-/g, "").slice(0, 10)
      : Math.random().toString(16).slice(2, 12);
  return `${prefix}${suffix}`;
}

function round(value) {
  return Math.round(value * 100) / 100;
}

function periodScale(period) {
  return PERIOD_SCALE[period] ?? 1;
}

function testnetParam(searchParams) {
  const value = searchParams.get("testnet");
  if (value === "true" || value === "1") return true;
  if (value === "false" || value === "0") return false;
  return null;
}

function networkTestnet(networkId) {
  return (
    db.networks.find((network) => network.id === Number(networkId))?.testnet ??
    null
  );
}

function projectTransactions(projectUid) {
  return db.transactions.filter((tx) => tx.project_uid === projectUid);
}

function statsFor(project, period = "all") {
  const maxAge = PERIOD_SECONDS[period] ?? Number.POSITIVE_INFINITY;
  const now = Math.floor(Date.now() / 1000);
  const list = projectTransactions(project.project_uid).filter(
    (tx) =>
      maxAge === Number.POSITIVE_INFINITY || now - tx.event_timestamp <= maxAge,
  );

  const success = list.filter(
    (tx) => tx.status === "confirmed" || tx.status === "success",
  );
  const failed = list.filter((tx) => tx.status === "failed");

  return {
    total_count: list.length,
    total_sum: round(
      success.reduce((sum, tx) => sum + Number(tx.amount || 0), 0),
    ),
    success_count: success.length,
    failed_count: failed.length,
  };
}

function nextNumericId(list) {
  return list.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1;
}

function createProject(body = {}) {
  const networkId = Number(body.network_id ?? db.networks[0]?.id ?? 1);
  const project = {
    id: nextNumericId(db.projects),
    project_uid: randomId("prj_"),
    project_name: body.project_name ?? "New project",
    description: body.description ?? "",
    wallet_address: body.wallet_address ?? MOCK_WALLET,
    network_id: networkId,
    currency_symbol: body.currency_symbol ?? "GRAM",
    network: networkName(networkId),
    min_amount: body.min_amount ?? 0,
    max_amount: body.max_amount ?? 0,
    goal: body.goal ?? 0,
    current_amount: 0,
    amount: 0,
    merchant_url: body.merchant_url ?? "",
    created_at: new Date().toISOString(),
  };

  db.projects.push(project);
  return project;
}

function createProduct(body = {}) {
  const networkId = Number(body.network_id ?? 1);
  const product = {
    id: nextNumericId(db.products),
    product_uid: randomId("prod_"),
    title: body.title ?? "New product",
    price: String(body.price ?? "0"),
    quantity: Number(body.quantity ?? 0),
    currency_symbol: body.currency_symbol ?? "GRAM",
    network_id: networkId,
    wallet_address: body.wallet_address ?? MOCK_WALLET,
    project_id: body.project_id
      ? Number(body.project_id)
      : (db.projects[0]?.id ?? null),
    created_at: new Date().toISOString(),
    transactions: [],
  };

  db.products.unshift(product);
  return product;
}

function createService(body = {}) {
  const networkId = Number(body.network_id ?? 1);
  const service = {
    id: nextNumericId(db.services),
    service_uid: randomId("svc_"),
    title: body.title ?? "New service",
    price: String(body.price ?? "0"),
    quantity: Number(body.quantity ?? 0),
    currency_symbol: body.currency_symbol ?? "GRAM",
    network_id: networkId,
    wallet_address: body.wallet_address ?? MOCK_WALLET,
    project_id: body.project_id
      ? Number(body.project_id)
      : (db.projects[0]?.id ?? null),
    created_at: new Date().toISOString(),
    transactions: [],
  };

  db.services.unshift(service);
  return service;
}

export async function handleMockRequest(pathname, searchParams, method, body) {
  const path = pathname.replace(/\/+$/, "") || "/";
  const verb = method.toUpperCase();
  const payload = body && typeof body === "object" ? body : {};

  // Health
  if (path === "/api/health" && verb === "GET") {
    return ok({ status: "ok", mode: "mock", version: "0.1.0" });
  }

  if (
    (path === "/api/version" || path === "/api/admin/settings/versions") &&
    verb === "GET"
  ) {
    return ok({
      status: "ok",
      current: "0.1.0",
      codename: "mock",
      app_version: "0.1.0",
      releases: [
        {
          version: "0.1.0",
          date: "2026-11-28",
          title: "Initial release",
          url: "https://github.com/rddbank/rdd/releases/tag/v0.1.0",
          changes: [
            {
              type: "added",
              text: "Dashboard admin, payment checkout, Phoenix API",
            },
            {
              type: "added",
              text: "Version API endpoint and admin Version tab",
            },
          ],
        },
      ],
    });
  }

  // Wallets
  if (path === "/api/wallets") {
    if (verb === "GET") {
      const flag = testnetParam(searchParams);
      const wallets =
        flag == null
          ? db.wallets
          : db.wallets.filter((wallet) => {
              const env = networkTestnet(wallet.network_id);
              return env == null || env === flag;
            });
      return ok({ status: "ok", wallets });
    }

    if (verb === "POST") {
      const address = String(payload.address ?? "").trim();

      if (!address) {
        return badRequest("address is required");
      }

      const networkId = payload.network_id ? Number(payload.network_id) : null;
      const network = db.networks.find((n) => n.id === networkId);

      if (networkId && !network) {
        return {
          status: 404,
          body: { status: "error", error: "network_not_found" },
        };
      }

      if (
        network &&
        !validateWalletAddress(address, network.name, {
          testnet: network.testnet,
        }).ok
      ) {
        return {
          status: 422,
          body: {
            status: "error",
            error: "validation_error",
            errors: {
              address: ["Invalid wallet address for the selected network"],
            },
          },
        };
      }

      const existing = db.wallets.find((wallet) => wallet.address === address);
      if (existing) {
        return ok({ status: "ok", wallet: existing });
      }

      const wallet = {
        id: nextNumericId(db.wallets),
        address,
        network_id: Number.isFinite(networkId) ? networkId : null,
        network_name: db.networks.find((n) => n.id === networkId)?.name ?? null,
      };
      db.wallets.push(wallet);

      return created({ status: "ok", wallet });
    }
  }

  // Networks
  if (path === "/api/networks" && verb === "GET") {
    const flag = testnetParam(searchParams);
    const networks =
      flag == null
        ? db.networks
        : db.networks.filter((network) => network.testnet === flag);
    return ok({ networks });
  }

  const currenciesMatch = path.match(/^\/api\/networks\/([^/]+)\/currencies$/);
  if (currenciesMatch && verb === "GET") {
    return ok({ currencies: db.currencies[currenciesMatch[1]] ?? [] });
  }

  // Projects
  if (path === "/api/projects" && verb === "POST") {
    return created({ status: "ok", project: createProject(payload) });
  }

  const walletProjectsMatch = path.match(/^\/api\/projects\/wallet\/([^/]+)$/);
  if (walletProjectsMatch && verb === "GET") {
    const scale = periodScale(searchParams.get("period"));
    const forDonations = isDonationPage();
    const flag = testnetParam(searchParams);
    const projects = db.projects
      .filter((project) => Boolean(project.goal) === forDonations)
      .filter(
        (project) =>
          flag == null || networkTestnet(project.network_id) === flag,
      )
      .map((project) => ({
        ...project,
        amount: round(project.amount * scale),
      }));

    return ok({ status: "ok", projects });
  }

  const projectStatsMatch = path.match(/^\/api\/projects\/([^/]+)\/stats$/);
  if (projectStatsMatch && verb === "GET") {
    const project = db.projects.find(
      (entry) => entry.project_uid === projectStatsMatch[1],
    );

    if (!project) return notFound("Project not found");

    return ok({
      status: "ok",
      stats: statsFor(project, searchParams.get("period") ?? "all"),
    });
  }

  const projectMatch = path.match(/^\/api\/projects\/([^/]+)$/);
  if (projectMatch) {
    const project = db.projects.find(
      (entry) => entry.project_uid === projectMatch[1],
    );

    if (!project) return notFound("Project not found");

    if (verb === "PATCH") {
      Object.assign(project, payload);

      if (payload.network_id !== undefined) {
        project.network = networkName(payload.network_id);
      }

      return ok({ status: "ok", project });
    }

    if (verb === "DELETE") {
      db.projects = db.projects.filter((entry) => entry !== project);
      db.transactions = db.transactions.filter(
        (tx) => tx.project_uid !== project.project_uid,
      );
      return ok({ status: "ok" });
    }

    if (verb === "GET") {
      return ok({ status: "ok", project });
    }
  }

  // Transactions
  if (path === "/api/transactions" && verb === "GET") {
    const projectUid = searchParams.get("project_uid");
    const transactions = projectUid
      ? projectTransactions(projectUid)
      : db.transactions;

    return ok({ status: "ok", transactions });
  }

  if (path === "/api/transactions/callbacks" && verb === "POST") {
    const ids = Array.isArray(payload.tx_ids) ? payload.tx_ids : [];
    return ok({ status: "ok", sent: ids.length });
  }

  if (path === "/api/transaction/no_signature" && verb === "POST") {
    const project = db.projects.find(
      (entry) => entry.project_uid === payload.project_uid,
    );
    const transaction = {
      id: randomId("tx_"),
      project_uid: payload.project_uid ?? null,
      amount: Number(payload.amount ?? 0),
      currency_symbol: payload.currency ?? project?.currency_symbol ?? "GRAM",
      status: "pending",
      event_timestamp: Math.floor(Date.now() / 1000),
      created_at: Math.floor(Date.now() / 1000),
      expiration_time: Math.floor(Date.now() / 1000) + 1800,
      from_address: payload.wallet_address ?? MOCK_WALLET,
      wallet_address: payload.wallet_address ?? MOCK_WALLET,
      network: project ? networkName(project.network_id) : "TON",
      ...(payload.title ? { title: payload.title } : {}),
    };

    db.transactions.unshift(transaction);
    txLogs.set(transaction.id, synthesizeBaseLog(transaction));

    return ok({
      status: "ok",
      tx: transaction,
      tx_id: transaction.id,
      frontend_link: `https://my.rddbank.com/pay/?id=${transaction.id}`,
    });
  }

  const txStatusMatch = path.match(/^\/api\/transaction\/([^/]+)\/status$/);
  if (txStatusMatch && verb === "GET") {
    const transaction = db.transactions.find(
      (entry) => String(entry.id) === txStatusMatch[1],
    );

    if (!transaction) return notFound("Transaction not found");

    // Mimic OnchainStatusChecker: each status poll advances live
    // transactions one step until they reach a terminal state.
    appendTxLog(transaction, "blockchain", "on-chain status check started");

    if (
      ["pending", "processing", "created", "new"].includes(transaction.status)
    ) {
      const checks = (statusChecks.get(transaction.id) || 0) + 1;
      statusChecks.set(transaction.id, checks);

      appendTxLog(
        transaction,
        "blockchain",
        `querying chain for incoming transfers (poll #${checks})`,
      );

      if (transaction.status === "processing" || checks >= 2) {
        if (Math.random() < 0.15) {
          Object.assign(transaction, failureReasonFor(transaction.id), {
            status: "failed",
          });
          appendTxLog(
            transaction,
            "error",
            `status → failed: ${transaction.error_message}`,
          );
        } else {
          transaction.status = "confirmed";
          appendTxLog(transaction, "info", "status → confirmed");
        }
      } else {
        transaction.status = "processing";
        appendTxLog(transaction, "info", "status → processing");
      }
    } else {
      appendTxLog(
        transaction,
        "debug",
        `check skipped, transaction already ${transaction.status}`,
      );
    }

    return ok({ status: "ok", tx: transaction });
  }

  const txLogMatch = path.match(/^\/api\/transaction\/([^/]+)\/log$/);
  if (txLogMatch && verb === "GET") {
    const transaction = db.transactions.find(
      (entry) => String(entry.id) === txLogMatch[1],
    );

    if (!transaction) return notFound("Transaction not found");

    return ok({ status: "ok", entries: txLogEntries(transaction) });
  }

  const txCommentsMatch = path.match(/^\/api\/transaction\/([^/]+)\/comments$/);
  if (txCommentsMatch) {
    const txId = txCommentsMatch[1];

    if (verb === "GET") {
      return ok({ comments: db.comments[txId] ?? [] });
    }

    if (verb === "POST") {
      const comment = {
        id: randomId("cmt_"),
        user_name: payload.user_name ?? "You",
        comment: payload.comment ?? "",
        inserted_at: new Date().toISOString(),
      };

      db.comments[txId] = [...(db.comments[txId] ?? []), comment];
      return created({ status: "ok", comment });
    }
  }

  // Products
  if (path === "/api/products" && verb === "GET") {
    const projectId = searchParams.get("project_id");
    const flag = testnetParam(searchParams);
    let products = projectId
      ? db.products.filter(
          (product) => String(product.project_id) === projectId,
        )
      : db.products;

    if (flag != null) {
      products = products.filter(
        (product) => networkTestnet(product.network_id) === flag,
      );
    }

    return ok({ status: "ok", products });
  }

  if (path === "/api/products" && verb === "POST") {
    return created({ status: "ok", product: createProduct(payload) });
  }

  const productTxMatch = path.match(/^\/api\/products\/([^/]+)\/transactions$/);
  if (productTxMatch) {
    const product = db.products.find(
      (entry) => entry.product_uid === productTxMatch[1],
    );

    if (!product) return notFound("Product not found");

    if (verb === "GET") {
      return ok({ status: "ok", transactions: product.transactions ?? [] });
    }

    if (verb === "POST") {
      const transaction = {
        id: randomId("ptrx_"),
        walletAddress: payload.wallet_address ?? MOCK_WALLET,
        amount: product.price,
        status: "completed",
        createdAt: new Date().toISOString(),
      };

      product.transactions = [transaction, ...(product.transactions ?? [])];
      return created({ status: "ok", transaction });
    }
  }

  const productMatch = path.match(/^\/api\/products\/([^/]+)$/);
  if (productMatch) {
    const product = db.products.find(
      (entry) => entry.product_uid === productMatch[1],
    );

    if (!product) return notFound("Product not found");

    if (verb === "GET") {
      return ok({ status: "ok", product });
    }

    if (verb === "PATCH") {
      Object.assign(product, payload);
      return ok({ status: "ok", product });
    }

    if (verb === "DELETE") {
      db.products = db.products.filter((entry) => entry !== product);
      return ok({ status: "ok" });
    }
  }

  // Services
  if (path === "/api/services" && verb === "GET") {
    const projectId = searchParams.get("project_id");
    const flag = testnetParam(searchParams);
    let services = projectId
      ? db.services.filter(
          (service) => String(service.project_id) === projectId,
        )
      : db.services;

    if (flag != null) {
      services = services.filter(
        (service) => networkTestnet(service.network_id) === flag,
      );
    }

    return ok({ status: "ok", services });
  }

  if (path === "/api/services" && verb === "POST") {
    return created({ status: "ok", service: createService(payload) });
  }

  const serviceTxMatch = path.match(/^\/api\/services\/([^/]+)\/transactions$/);
  if (serviceTxMatch) {
    const service = db.services.find(
      (entry) => entry.service_uid === serviceTxMatch[1],
    );

    if (!service) return notFound("Service not found");

    if (verb === "GET") {
      return ok({ status: "ok", transactions: service.transactions ?? [] });
    }

    if (verb === "POST") {
      const transaction = {
        id: randomId("strx_"),
        walletAddress: payload.wallet_address ?? MOCK_WALLET,
        amount: service.price,
        status: "completed",
        createdAt: new Date().toISOString(),
      };

      service.transactions = [transaction, ...(service.transactions ?? [])];
      return created({ status: "ok", transaction });
    }
  }

  const serviceMatch = path.match(/^\/api\/services\/([^/]+)$/);
  if (serviceMatch) {
    const service = db.services.find(
      (entry) => entry.service_uid === serviceMatch[1],
    );

    if (!service) return notFound("Service not found");

    if (verb === "GET") {
      return ok({ status: "ok", service });
    }

    if (verb === "PATCH") {
      Object.assign(service, payload);
      return ok({ status: "ok", service });
    }

    if (verb === "DELETE") {
      db.services = db.services.filter((entry) => entry !== service);
      return ok({ status: "ok" });
    }
  }

  // Widgets (admin CRUD mirrors the Phoenix WidgetsController shape)
  const widgetMatch = path.match(/^\/api\/admin\/widgets(?:\/([^/]+))?$/);
  if (widgetMatch) {
    const serializeWidget = (widget) => {
      const project = db.projects.find((p) => p.id === widget.project_id);
      const origin =
        typeof window !== "undefined" ? window.location.origin : "";
      return {
        ...widget,
        project_name: project?.project_name ?? null,
        project_wallet_address: project?.wallet_address ?? null,
        project_currency_symbol: project?.currency_symbol ?? null,
        payment_url: `${origin}/api/widgets?widget=${widget.widget_uid}`,
      };
    };

    const widgetByUid = (uid) =>
      db.widgets.find((widget) => widget.widget_uid === uid);

    if (!widgetMatch[1] && verb === "GET") {
      const projectId = searchParams.get("project_id");
      // wallet_address is ignored: mock projects all belong to MOCK_WALLET
      // while the dev wallet may differ, and the project list itself is
      // already wallet-scoped upstream.
      const widgets = db.widgets.filter((widget) => {
        if (projectId && String(widget.project_id) !== projectId) return false;
        return true;
      });
      return ok({
        status: "ok",
        widgets: widgets
          .slice()
          .sort((a, b) =>
            String(b.created_at).localeCompare(String(a.created_at)),
          )
          .map(serializeWidget),
      });
    }

    if (!widgetMatch[1] && verb === "POST") {
      const project = db.projects.find(
        (p) => p.id === Number(payload.project_id),
      );
      if (!project) return notFound("project_not_found");

      if (
        payload.type === "subscription" &&
        (payload.amount == null ||
          payload.amount === "" ||
          !payload.billing_period)
      ) {
        return badRequest("validation_error");
      }

      const now = new Date().toISOString();
      const widget = {
        id: nextNumericId(db.widgets),
        widget_uid: randomId("w_"),
        project_id: project.id,
        type: payload.type ?? "payment_link",
        title: payload.title ?? null,
        description: payload.description ?? null,
        amount: payload.amount ?? null,
        currency_symbol: payload.currency_symbol ?? null,
        billing_period:
          payload.type === "subscription"
            ? (payload.billing_period ?? null)
            : null,
        success_url: payload.success_url ?? null,
        failed_url: payload.failed_url ?? null,
        callback_url: payload.callback_url ?? null,
        content_url: payload.content_url ?? null,
        is_active: payload.is_active !== false,
        created_at: now,
        updated_at: now,
      };
      db.widgets.unshift(widget);
      return created({ status: "ok", widget: serializeWidget(widget) });
    }

    const widget = widgetByUid(widgetMatch[1]);
    if (!widget) return notFound("widget_not_found");

    if ((verb === "PATCH" || verb === "PUT") && widgetMatch[1]) {
      const editable = [
        "type",
        "title",
        "description",
        "amount",
        "currency_symbol",
        "billing_period",
        "success_url",
        "failed_url",
        "callback_url",
        "content_url",
        "is_active",
      ];
      for (const key of editable) {
        if (payload[key] !== undefined) widget[key] = payload[key];
      }
      if (widget.type !== "subscription") widget.billing_period = null;
      widget.updated_at = new Date().toISOString();
      return ok({ status: "ok", widget: serializeWidget(widget) });
    }

    if (verb === "DELETE" && widgetMatch[1]) {
      db.widgets = db.widgets.filter((entry) => entry !== widget);
      return ok({
        status: "ok",
        message: "widget_deleted",
        widget_uid: widget.widget_uid,
      });
    }
  }

  if (!db.projects.length && path.startsWith("/api/projects")) {
    return notFound("Project not found");
  }

  return badRequest(`Mock endpoint is not implemented: ${verb} ${path}`);
}
