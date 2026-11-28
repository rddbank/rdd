export const en = {
  // Sidebar
  sidebar: {
    platform: "Platform",
    payments: "Payments",
    balance: "Balance",
    statistic: "Statistic",
    products: "Products",
    services: "Services",
    fundraising: "Fundraising",
    donations: "Donations",
    widgets: "Widgets",
    theme: "Theme",
    light: "Light",
    dark: "Dark",
    system: "System",
    wallet: "Wallet",
    notConnected: "Not connected",
    logout: "Log Out",
    language: "Language",
    settings: "Settings",
    admin: "Admin",
  },

  common: {
    copied: "Copied to clipboard",
    copyFailed: "Could not copy",
  },

  settings: {
    title: "Settings",
    description: "Manage your dashboard preferences.",
    general: "General",
    appearance: "Appearance",
    language: "Language",
    languageHint: "Interface language",
    theme: "Theme",
    themeHint: "Choose how the dashboard looks.",
  },

  // Footer
  footer: {
    dev: "Dev",
    live: "Live",
    down: "Down",
    documentation: "Documentation",
    terms: "Terms of Service",
    privacy: "Privacy Policy",
    support: "Support",
    crypto: "Crypto",
    displayCurrency: "Display currency",
  },
  // Auth page
  auth: {
    title: "Red Diamond Pay",
    subtitle: "Connect your TON wallet to access the dashboard",
    connectButton: "Connect TON Wallet",
    connecting: "Connecting...",
    terms:
      'By connecting, you agree to our <a href="/terms-of-use.txt" target="_blank" rel="noopener noreferrer">Terms of Service</a> and <a href="/privacy-policy.txt" target="_blank" rel="noopener noreferrer">Privacy Policy</a>',
  },

  // Page titles
  pages: {
    payments: "Payments",
    balance: "Balance",
    statistic: "Statistic",
    products: "Products",
    services: "Services",
    fundraising: "Fundraising",
    donations: "Donations",
    widgets: "Widgets",
    admin: "Admin",
  },

  // Projects component
  projects: {
    createProject: "Create project",
    projectSettings: "Project settings",
    noProjects: "No projects yet. Create your first project to get started.",
  },

  // Transactions toolbar
  transactions: {
    search: "Search transactions...",
    sendCallback: "Send Callback",
    addTransaction: "Add Transaction",
    empty: "No transactions found",
    emptyAdd: "Add your first transaction",
    id: "ID",
    title: "Title",
    amount: "Amount",
    currency: "Currency",
    network: "Network",
    status: "Status",
    date: "Date",
    destination: "Destination",
    from: "From",
    to: "To",
    refresh: "Refresh status",
    copy: "Copy",
    copyLink: "Copy link",
    details: "Details",
    detailsTitle: "Transaction details",
    errorReason: "Error reason",
    errorCode: "Error code",
    failureStage: "Failure stage",
    technicalDetails: "Technical details",
    created: "Transaction created",
    link: "Link",
    all: "All",
    filter: "Filter",
    filters: "Filters",
    addFilter: "Add filter...",
    reset: "Reset",
    showResults: "Show",
    compact: "Compact rows",
    total: "Total",
    normal: "Normal rows",
    noResults: "No results",
    calc: {
      sum: "SUM",
      avg: "AVG",
      count: "COUNT",
      min: "MIN",
      max: "MAX",
    },
  },

  // Export
  export: {
    title: "Export",
    csv: "CSV",
    json: "JSON",
    xlsx: "XLSX",
    jpg: "JPG",
    png: "PNG",
    empty: "Nothing to export",
  },

  // Sections that are not released yet
  comingSoon: {
    title: "Section in development",
    description:
      "This section is not ready yet. Follow the news to be the first to know when it launches.",
    follow: "Follow the news",
    telegram: "Telegram",
    twitter: "X (Twitter)",
  },

  // Transaction statuses
  status: {
    created: "Created",
    processing: "Processing",
    success: "Success",
    failed: "Failed",
    pending: "Pending",
    confirmed: "Confirmed",
  },

  // Balance page
  balance: {
    project: "Project",
    amount: "Amount",
    currency: "Currency",
    network: "Network",
    noProjects: "No projects found",
    error: "Error",
    viewGrid: "Grid view",
    viewSquare: "Square cards",
  },

  // Statistic page
  statistic: {
    countOfTransactions: "Count of transactions",
    transactionAmount: "Transaction amount",
    conversion: "Conversion",
    successful: "Successful",
    unsuccessful: "Unsuccessful",
    created: "Created",
    userGeography: "User Geography",
    geographyNotImplemented: "Geography analytics not implemented",
  },

  // Forms
  forms: {
    // Project create form
    createProject: "Create Project",
    projectName: "Project name",
    projectNamePlaceholder: "My project",
    description: "Description",
    descriptionPlaceholder: "Optional description",
    network: "Network",
    selectNetwork: "Select network",
    currency: "Currency",
    selectCurrency: "Select currency",
    minAmount: "Minimum amount",
    minAmountPlaceholder: "0.1",
    maxAmount: "Maximum amount",
    maxAmountPlaceholder: "10",
    merchantUrl: "Merchant URL",
    merchantUrlPlaceholder: "https://example.com/webhook",
    walletAddress: "Wallet address",
    selectedNetwork: "Selected network",
    creating: "Creating...",
    create: "Create Project",

    // Project edit form
    projectSettings: "Project Settings",
    projectSettingsDesc: "Edit the project name or delete the project.",
    saveChanges: "Save changes",
    saving: "Saving...",
    deleteProject: "Delete project",
    deleteProjectDesc: "Enter the project name exactly to confirm deletion.",
    deleting: "Deleting...",
    projectUid: "Project UID",

    // Send callback form
    sendCallback: "Send Callback",
    transactionIds: "Transaction IDs",
    transactionIdsPlaceholder:
      "Transaction IDs (space, comma or newline separated)",
    sending: "Sending...",
    send: "Send",

    // Transaction form
    addTransaction: "Add Transaction",
    title: "Title (optional)",
    titlePlaceholder: "Transaction title (optional)",
    language: "Language",
    selectLanguage: "Select language",
    amount: "Amount",
    amountPlaceholder: "0.1",
    destinationWallet: "Destination wallet address",
    destinationWalletPlaceholder: "0Q...",
    advancedSettings: "Advanced Settings",
    successUrl: "Success URL",
    successUrlPlaceholder: "https://example.com/success",
    failedUrl: "Failed URL",
    failedUrlPlaceholder: "https://example.com/failed",
    callbackUrl: "Callback URL",
    callbackUrlPlaceholder: "https://example.com/callback",
    creatingTransaction: "Creating...",
    createTransaction: "Create Transaction",
  },

  // Subscription
  subscription: {
    limitTitle: "Transaction limit reached",
    limitDescription:
      "You've reached 500 transactions on the current plan. Subscribe to keep receiving new transactions.",
    subscribe: "Subscribe",
    later: "Maybe later",
  },

  // Admin
  admin: {
    loading: "Loading…",
    save: "Save",
    saving: "Saving…",
    noAccess: "No access",
    noAccessHint: "Your wallet does not have admin permissions.",
    fullAccess: "Full access",
    permission: "Permission",
    permissionsHint:
      "Permissions are bitmask flags. Full access grants every permission.",
    actions: {
      read: "View",
      create: "Create",
      update: "Edit",
      delete: "Delete",
    },
    resources: {
      projects: "Projects",
      services: "Services",
      products: "Products",
      transactions: "Transactions",
      settings: "Settings",
      users: "Users",
    },
    database: {
      title: "Database",
      description:
        "PostgreSQL connection used by the backend. Changes apply immediately: the connection is re-established and migrations run.",
      hostname: "Host",
      port: "Port",
      database: "Database",
      username: "Username",
      password: "Password",
      poolSize: "Pool size",
      source: {
        default: "Default config",
        override: "Saved override",
      },
      saved: "Database settings saved",
      save: "Save and reconnect",
      saving: "Reconnecting…",
      restartHint: "The database connection restarts on save.",
    },
    mcp: {
      title: "MCP server",
      description:
        "Read-only Model Context Protocol endpoint for AI clients. Tools are filtered by your wallet permissions.",
      endpoint: "Endpoint",
      copyEndpoint: "Copy endpoint",
      authHint:
        "Send the x-wallet-address header with an admin wallet address. Every tool is read-only.",
      readOnly: "Read-only",
      tools: "Available tools",
      tool: "Tool",
      toolDescription: "Description",
      empty: "No tools available for your permissions",
      reload: "Reload tools",
      example: "Example request",
    },
    users: {
      title: "Users",
      description:
        "Dashboard users identified by wallet address. Permissions are stored as a bitmask.",
      add: "Add user",
      addTitle: "Add user",
      addHint: "The user gets no permissions until you edit them.",
      wallet: "Wallet address",
      name: "Name",
      permissions: "Permissions",
      permissionsCount: "permissions",
      status: "Status",
      active: "Active",
      inactive: "Inactive",
      empty: "No users yet",
      edit: "Edit permissions",
      editTitle: "Edit user",
      created: "User added",
      saved: "User updated",
      deleted: "User deleted",
      delete: "Delete",
      deleteTitle: "Delete user?",
      deleteHint: "All permissions for this wallet will be revoked:",
    },
  },

  // Validation errors
  errors: {
    walletRequired: "Wallet address is required",
    projectNameRequired: "Project name is required",
    networkRequired: "Network is required",
    currencyRequired: "Currency is required",
    maxAmountGreater:
      "Maximum amount must be greater than or equal to minimum amount",
  },
};
