export const da = {
  // Sidebar
  sidebar: {
    platform: "Platform",
    payments: "Betalinger",
    balance: "Saldo",
    statistic: "Statistik",
    products: "Produkter",
    services: "Tjenester",
    fundraising: "Indsamling",
    donations: "Donationer",
    logout: "Log ud",
    language: "Sprog",
    theme: "Tema",
    light: "Lys",
    dark: "Mørk",
    system: "System",
    wallet: "Tegnebog",
    notConnected: "Ikke tilsluttet",
    settings: "Indstillinger",
  },

  // Footer
  footer: {
    dev: "Udvikling",
    live: "Online",
    down: "Offline",
    documentation: "Dokumentation",
    terms: "Servicevilkår",
    privacy: "Privatlivspolitik",
    support: "Support",
    crypto: "Krypto",
    displayCurrency: "Visningsvaluta",
  },
  // Auth page
  auth: {
    title: "Red Diamond Pay",
    subtitle: "Forbind din TON-tegnebog for at få adgang til dashboardet",
    connectButton: "Forbind TON-tegnebog",
    connecting: "Forbinder...",
    terms: "Ved at forbinde accepterer du vores Brugsvilkår",
  },

  // Page titles
  pages: {
    payments: "Betalinger",
    balance: "Saldo",
    statistic: "Statistik",
  },

  // Projects component
  projects: {
    createProject: "Opret projekt",
    projectSettings: "Projektindstillinger",
    noProjects:
      "Ingen projekter endnu. Opret dit første projekt for at komme i gang.",
  },

  // Transactions toolbar
  transactions: {
    search: "Søg transaktioner...",
    sendCallback: "Send Callback",
    addTransaction: "Tilføj Transaktion",
    empty: "Ingen transaktioner fundet",
    emptyAdd: "Tilføj din første transaktion",
    id: "ID",
    title: "Titel",
    amount: "Beløb",
    currency: "Valuta",
    network: "Netværk",
    status: "Status",
    date: "Dato",
    destination: "Destination",
    from: "Fra",
    to: "Til",
    refresh: "Opdater status",
    copy: "Kopier",
    copyLink: "Kopier link",
    created: "Transaktion oprettet",
    link: "Link",
  },

  // Transaction statuses
  status: {
    created: "Oprettet",
    processing: "Behandler",
    success: "Succes",
    failed: "Fejlet",
    pending: "Afventer",
    confirmed: "Bekræftet",
  },

  // Balance page
  balance: {
    project: "Projekt",
    amount: "Beløb",
    currency: "Valuta",
    network: "Netværk",
    noProjects: "Ingen projekter fundet",
    error: "Fejl",
  },

  // Statistic page
  statistic: {
    countOfTransactions: "Antal transaktioner",
    transactionAmount: "Transaktionsbeløb",
    conversion: "Konvertering",
    successful: "Succesfulde",
    unsuccessful: "Fejlede",
    created: "Oprettede",
    userGeography: "Brugergeografi",
    geographyNotImplemented: "Geografisk analyse ikke implementeret",
  },

  // Forms
  forms: {
    // Project create form
    createProject: "Opret Projekt",
    projectName: "Projektnavn",
    projectNamePlaceholder: "Mit projekt",
    description: "Beskrivelse",
    descriptionPlaceholder: "Valgfri beskrivelse",
    network: "Netværk",
    selectNetwork: "Vælg netværk",
    currency: "Valuta",
    selectCurrency: "Vælg valuta",
    minAmount: "Minimum beløb",
    minAmountPlaceholder: "0.1",
    maxAmount: "Maksimum beløb",
    maxAmountPlaceholder: "10",
    merchantUrl: "Handler-URL",
    merchantUrlPlaceholder: "https://example.com/webhook",
    walletAddress: "Tegnebogsadresse",
    selectedNetwork: "Valgt netværk",
    creating: "Opretter...",
    create: "Opret Projekt",

    // Project edit form
    projectSettings: "Projektindstillinger",
    noProjects: "No projects yet. Create your first project to get started.",
    projectSettingsDesc: "Rediger projektnavnet eller slet projektet.",
    saveChanges: "Gem ændringer",
    saving: "Gemmer...",
    deleteProject: "Slet projekt",
    deleteProjectDesc:
      "Indtast projektnavnet præcist for at bekræfte sletning.",
    deleting: "Sletter...",
    projectUid: "Projekt-UID",

    // Send callback form
    sendCallback: "Send Callback",
    transactionIds: "Transaktions-ID'er",
    transactionIdsPlaceholder:
      "Transaktions-ID'er (adskilt af mellemrum, komma eller ny linje)",
    sending: "Sender...",
    send: "Send",

    // Transaction form
    addTransaction: "Tilføj Transaktion",
    title: "Titel (valgfrit)",
    titlePlaceholder: "Transaktionstitel (valgfrit)",
    language: "Sprog",
    selectLanguage: "Vælg sprog",
    amount: "Beløb",
    amountPlaceholder: "0.1",
    destinationWallet: "Mål-tegnebogsadresse",
    destinationWalletPlaceholder: "0Q...",
    advancedSettings: "Avancerede Indstillinger",
    successUrl: "Succes-URL",
    successUrlPlaceholder: "https://example.com/success",
    failedUrl: "Fejl-URL",
    failedUrlPlaceholder: "https://example.com/failed",
    callbackUrl: "Callback-URL",
    callbackUrlPlaceholder: "https://example.com/callback",
    creatingTransaction: "Opretter...",
    createTransaction: "Opret Transaktion",
  },

  // Validation errors
  errors: {
    walletRequired: "Tegnebogsadresse er påkrævet",
    projectNameRequired: "Projektnavn er påkrævet",
    networkRequired: "Netværk er påkrævet",
    currencyRequired: "Valuta er påkrævet",
    maxAmountGreater:
      "Maksimum beløb skal være større end eller lig med minimum beløb",
  },
};
