export const cs = {
  // Sidebar
  sidebar: {
    platform: "Platforma",
    payments: "Platby",
    balance: "Zůstatek",
    statistic: "Statistika",
    products: "Produkty",
    services: "Služby",
    fundraising: "Sbírka",
    donations: "Dary",
    logout: "Odhlásit",
    language: "Jazyk",
    theme: "Téma",
    light: "Světlé",
    dark: "Tmavé",
    system: "Systémové",
    wallet: "Peněženka",
    notConnected: "Nepřipojeno",
    settings: "Nastavení",
  },

  // Footer
  footer: {
    dev: "Vývoj",
    live: "Online",
    down: "Offline",
    documentation: "Dokumentace",
    terms: "Podmínky služby",
    privacy: "Zásady ochrany osobních údajů",
    support: "Podpora",
    crypto: "Krypto",
    displayCurrency: "Zobrazovací měna",
  },
  // Auth page
  auth: {
    title: "Red Diamond Pay",
    subtitle: "Připojte svou TON peněženku pro přístup k dashboardu",
    connectButton: "Připojit TON peněženku",
    connecting: "Připojování...",
    terms: "Připojením souhlasíte s našimi Podmínkami používání",
  },

  // Page titles
  pages: {
    payments: "Platby",
    balance: "Zůstatek",
    statistic: "Statistika",
  },

  // Projects component
  projects: {
    createProject: "Vytvořit projekt",
    projectSettings: "Nastavení projektu",
    noProjects:
      "Zatím žádné projekty. Vytvořte svůj první projekt, abyste mohli začít.",
  },

  // Transactions toolbar
  transactions: {
    search: "Hledat transakce...",
    sendCallback: "Odeslat Callback",
    addTransaction: "Přidat Transakci",
    empty: "Žádné transakce nenalezeny",
    emptyAdd: "Přidejte svou první transakci",
    id: "ID",
    title: "Název",
    amount: "Částka",
    currency: "Měna",
    network: "Síť",
    status: "Stav",
    date: "Datum",
    destination: "Cíl",
    from: "Od",
    to: "Komu",
    refresh: "Obnovit stav",
    copy: "Kopírovat",
    copyLink: "Kopírovat odkaz",
    created: "Transakce vytvořena",
    link: "Odkaz",
  },

  // Transaction statuses
  status: {
    created: "Vytvořena",
    processing: "Zpracování",
    success: "Úspěch",
    failed: "Selhání",
    pending: "Čekající",
    confirmed: "Potvrzena",
  },

  // Balance page
  balance: {
    project: "Projekt",
    amount: "Částka",
    currency: "Měna",
    network: "Síť",
    noProjects: "Žádné projekty nenalezeny",
    error: "Chyba",
  },

  // Statistic page
  statistic: {
    countOfTransactions: "Počet transakcí",
    transactionAmount: "Částka transakcí",
    conversion: "Konverze",
    successful: "Úspěšné",
    unsuccessful: "Neúspěšné",
    created: "Vytvořené",
    userGeography: "Geografie uživatelů",
    geographyNotImplemented: "Geografická analýza není implementována",
  },

  // Forms
  forms: {
    // Project create form
    createProject: "Vytvořit Projekt",
    projectName: "Název projektu",
    projectNamePlaceholder: "Můj projekt",
    description: "Popis",
    descriptionPlaceholder: "Volitelný popis",
    network: "Síť",
    selectNetwork: "Vybrat síť",
    currency: "Měna",
    selectCurrency: "Vybrat měnu",
    minAmount: "Minimální částka",
    minAmountPlaceholder: "0.1",
    maxAmount: "Maximální částka",
    maxAmountPlaceholder: "10",
    merchantUrl: "URL obchodníka",
    merchantUrlPlaceholder: "https://example.com/webhook",
    walletAddress: "Adresa peněženky",
    selectedNetwork: "Vybraná síť",
    creating: "Vytváření...",
    create: "Vytvořit Projekt",

    // Project edit form
    projectSettings: "Nastavení Projektu",
    noProjects: "No projects yet. Create your first project to get started.",
    projectSettingsDesc: "Upravit název projektu nebo smazat projekt.",
    saveChanges: "Uložit změny",
    saving: "Ukládání...",
    deleteProject: "Smazat projekt",
    deleteProjectDesc: "Zadejte přesný název projektu pro potvrzení smazání.",
    deleting: "Mazání...",
    projectUid: "UID Projektu",

    // Send callback form
    sendCallback: "Odeslat Callback",
    transactionIds: "ID Transakcí",
    transactionIdsPlaceholder:
      "ID transakcí (oddělené mezerou, čárkou nebo novým řádkem)",
    sending: "Odesílání...",
    send: "Odeslat",

    // Transaction form
    addTransaction: "Přidat Transakci",
    title: "Název (volitelné)",
    titlePlaceholder: "Název transakce (volitelné)",
    language: "Jazyk",
    selectLanguage: "Vybrat jazyk",
    amount: "Částka",
    amountPlaceholder: "0.1",
    destinationWallet: "Cílová adresa peněženky",
    destinationWalletPlaceholder: "0Q...",
    advancedSettings: "Pokročilá nastavení",
    successUrl: "URL úspěchu",
    successUrlPlaceholder: "https://example.com/success",
    failedUrl: "URL selhání",
    failedUrlPlaceholder: "https://example.com/failed",
    callbackUrl: "URL callback",
    callbackUrlPlaceholder: "https://example.com/callback",
    creatingTransaction: "Vytváření...",
    createTransaction: "Vytvořit Transakci",
  },

  // Validation errors
  errors: {
    walletRequired: "Adresa peněženky je vyžadována",
    projectNameRequired: "Název projektu je vyžadován",
    networkRequired: "Síť je vyžadována",
    currencyRequired: "Měna je vyžadována",
    maxAmountGreater:
      "Maximální částka musí být větší nebo rovna minimální částce",
  },
};
