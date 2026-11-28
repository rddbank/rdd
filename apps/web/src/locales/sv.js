export const sv = {
  // Sidebar
  sidebar: {
    platform: "Plattform",
    payments: "Betalningar",
    balance: "Saldo",
    statistic: "Statistik",
    products: "Produkter",
    services: "Tjänster",
    fundraising: "Insamling",
    donations: "Donationer",
    logout: "Logga ut",
    language: "Språk",
    theme: "Tema",
    light: "Ljus",
    dark: "Mörk",
    system: "System",
    wallet: "Plånbok",
    notConnected: "Inte ansluten",
    settings: "Inställningar",
  },

  // Footer
  footer: {
    dev: "Utveckling",
    live: "Online",
    down: "Offline",
    documentation: "Dokumentation",
    terms: "Användarvillkor",
    privacy: "Integritetspolicy",
    support: "Support",
    crypto: "Krypto",
    displayCurrency: "Visningsvaluta",
  },
  // Auth page
  auth: {
    title: "Red Diamond Pay",
    subtitle:
      "Anslut din TON-plånbok för att få tillgång till instrumentpanelen",
    connectButton: "Anslut TON-plånbok",
    connecting: "Ansluter...",
    terms: "Genom att ansluta godkänner du våra Användarvillkor",
  },

  // Page titles
  pages: {
    payments: "Betalningar",
    balance: "Saldo",
    statistic: "Statistik",
  },

  // Projects component
  projects: {
    createProject: "Skapa projekt",
    projectSettings: "Projektinställningar",
    noProjects:
      "Inga projekt än. Skapa ditt första projekt för att komma igång.",
  },

  // Transactions toolbar
  transactions: {
    search: "Sök transaktioner...",
    sendCallback: "Skicka Callback",
    addTransaction: "Lägg till Transaktion",
    empty: "Inga transaktioner hittades",
    emptyAdd: "Lägg till din första transaktion",
    id: "ID",
    title: "Titel",
    amount: "Belopp",
    currency: "Valuta",
    network: "Nätverk",
    status: "Status",
    date: "Datum",
    destination: "Destination",
    from: "Från",
    to: "Till",
    refresh: "Uppdatera status",
    copy: "Kopiera",
    copyLink: "Kopiera länk",
    created: "Transaktion skapad",
    link: "Länk",
  },

  // Transaction statuses
  status: {
    created: "Skapad",
    processing: "Bearbetar",
    success: "Lyckades",
    failed: "Misslyckades",
    pending: "Väntande",
    confirmed: "Bekräftad",
  },

  // Balance page
  balance: {
    project: "Projekt",
    amount: "Belopp",
    currency: "Valuta",
    network: "Nätverk",
    noProjects: "Inga projekt hittades",
    error: "Fel",
  },

  // Statistic page
  statistic: {
    countOfTransactions: "Antal transaktioner",
    transactionAmount: "Transaktionsbelopp",
    conversion: "Konvertering",
    successful: "Lyckade",
    unsuccessful: "Misslyckade",
    created: "Skapade",
    userGeography: "Användargeografi",
    geographyNotImplemented: "Geografisk analys inte implementerad",
  },

  // Forms
  forms: {
    // Project create form
    createProject: "Skapa Projekt",
    projectName: "Projektnamn",
    projectNamePlaceholder: "Mitt projekt",
    description: "Beskrivning",
    descriptionPlaceholder: "Valfri beskrivning",
    network: "Nätverk",
    selectNetwork: "Välj nätverk",
    currency: "Valuta",
    selectCurrency: "Välj valuta",
    minAmount: "Minsta belopp",
    minAmountPlaceholder: "0.1",
    maxAmount: "Största belopp",
    maxAmountPlaceholder: "10",
    merchantUrl: "Handlar-URL",
    merchantUrlPlaceholder: "https://example.com/webhook",
    walletAddress: "Plånboksadress",
    selectedNetwork: "Valt nätverk",
    creating: "Skapar...",
    create: "Skapa Projekt",

    // Project edit form
    projectSettings: "Projektinställningar",
    noProjects: "No projects yet. Create your first project to get started.",
    projectSettingsDesc: "Redigera projektnamnet eller ta bort projektet.",
    saveChanges: "Spara ändringar",
    saving: "Sparar...",
    deleteProject: "Ta bort projekt",
    deleteProjectDesc: "Ange projektnamnet exakt för att bekräfta borttagning.",
    deleting: "Tar bort...",
    projectUid: "Projekt-UID",

    // Send callback form
    sendCallback: "Skicka Callback",
    transactionIds: "Transaktions-ID:n",
    transactionIdsPlaceholder:
      "Transaktions-ID:n (åtskilda av mellanslag, komma eller ny rad)",
    sending: "Skickar...",
    send: "Skicka",

    // Transaction form
    addTransaction: "Lägg till Transaktion",
    title: "Titel (valfritt)",
    titlePlaceholder: "Transaktionstitel (valfritt)",
    language: "Språk",
    selectLanguage: "Välj språk",
    amount: "Belopp",
    amountPlaceholder: "0.1",
    destinationWallet: "Målplånboksadress",
    destinationWalletPlaceholder: "0Q...",
    advancedSettings: "Avancerade Inställningar",
    successUrl: "Framgångs-URL",
    successUrlPlaceholder: "https://example.com/success",
    failedUrl: "Misslyckande-URL",
    failedUrlPlaceholder: "https://example.com/failed",
    callbackUrl: "Callback-URL",
    callbackUrlPlaceholder: "https://example.com/callback",
    creatingTransaction: "Skapar...",
    createTransaction: "Skapa Transaktion",
  },

  // Validation errors
  errors: {
    walletRequired: "Plånboksadress krävs",
    projectNameRequired: "Projektnamn krävs",
    networkRequired: "Nätverk krävs",
    currencyRequired: "Valuta krävs",
    maxAmountGreater:
      "Största belopp måste vara större än eller lika med minsta belopp",
  },
};
