import { MOCK_WALLET } from "./config";
import { db, networkName } from "./data";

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
    return ok({ status: "ok", mode: "mock" });
  }

  // Networks
  if (path === "/api/networks" && verb === "GET") {
    return ok({ networks: db.networks });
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
    const projects = db.projects
      .filter((project) => Boolean(project.goal) === forDonations)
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
      from_address: payload.wallet_address ?? MOCK_WALLET,
      wallet_address: payload.wallet_address ?? MOCK_WALLET,
      network: project ? networkName(project.network_id) : "TON",
      ...(payload.title ? { title: payload.title } : {}),
    };

    db.transactions.unshift(transaction);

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

    return ok({ status: "ok", tx: transaction });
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
    const products = projectId
      ? db.products.filter(
          (product) => String(product.project_id) === projectId,
        )
      : db.products;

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
    const services = projectId
      ? db.services.filter(
          (service) => String(service.project_id) === projectId,
        )
      : db.services;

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

  if (!db.projects.length && path.startsWith("/api/projects")) {
    return notFound("Project not found");
  }

  return badRequest(`Mock endpoint is not implemented: ${verb} ${path}`);
}
