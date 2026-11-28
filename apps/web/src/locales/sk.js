export const sk = {
  // Sidebar
  sidebar: {
    platform: "Platforma",
    payments: "Platby",
    balance: "Zostatok",
    statistic: "Štatistika",
    products: "Produkty",
    services: "Služby",
    fundraising: "Zbieranie prostriedkov",
    donations: "Dary",
    logout: "Odhlásiť",
    language: "Jazyk",
    theme: "Téma",
    light: "Svetlá",
    dark: "Tmavá",
    system: "Systém",
    wallet: "Peňaženka",
    notConnected: "Nepripojené",
    settings: "Nastavenia",
  },

  // Footer
  footer: {
    dev: "Vývoj",
    live: "Online",
    down: "Offline",
    documentation: "Dokumentácia",
    terms: "Podmienky služby",
    privacy: "Zásady ochrany osobných údajov",
    support: "Podpora",
    crypto: "Krypto",
    displayCurrency: "Zobrazovacia mena",
  },
  // Auth page
  auth: {
    title: "Red Diamond Pay",
    subtitle: "Pripojte svoju TON peňaženku pre prístup k dashboardu",
    connectButton: "Pripojiť TON peňaženku",
    connecting: "Pripájanie...",
    terms: "Pripojením súhlasíte s našimi Podmienkami používania",
  },

  // Page titles
  pages: {
    payments: "Platby",
    balance: "Zostatok",
    statistic: "Štatistika",
  },

  // Projects component
  projects: {
    createProject: "Vytvoriť projekt",
    projectSettings: "Nastavenia projektu",
    noProjects:
      "Projekty ešte nie sú. Vytvorte svoj prvý projekt, aby ste začali.",
  },

  // Transactions toolbar
  transactions: {
    search: "Hľadať transakcie...",
    sendCallback: "Odoslať Callback",
    addTransaction: "Pridať Transakciu",
    empty: "Žiadne transakcie nenájdené",
    emptyAdd: "Pridajte svoju prvú transakciu",
    id: "ID",
    title: "Názov",
    amount: "Suma",
    currency: "Mena",
    network: "Sieť",
    status: "Stav",
    date: "Dátum",
    destination: "Cieľ",
    from: "Od",
    to: "Komu",
    refresh: "Obnoviť stav",
    copy: "Kopírovať",
    copyLink: "Kopírovať odkaz",
    created: "Transakcia vytvorená",
    link: "Odkaz",
  },

  // Transaction statuses
  status: {
    created: "Vytvorená",
    processing: "Spracovanie",
    success: "Úspech",
    failed: "Zlyhanie",
    pending: "Čakajúca",
    confirmed: "Potvrdená",
  },

  // Balance page
  balance: {
    project: "Projekt",
    amount: "Suma",
    currency: "Mena",
    network: "Sieť",
    noProjects: "Žiadne projekty nenájdené",
    error: "Chyba",
  },

  // Statistic page
  statistic: {
    countOfTransactions: "Počet transakcií",
    transactionAmount: "Suma transakcií",
    conversion: "Konverzia",
    successful: "Úspešné",
    unsuccessful: "Neúspešné",
    created: "Vytvorené",
    userGeography: "Geografia používateľov",
    geographyNotImplemented: "Geografická analýza nie je implementovaná",
  },

  // Forms
  forms: {
    // Project create form
    createProject: "Vytvoriť Projekt",
    projectName: "Názov projektu",
    projectNamePlaceholder: "Môj projekt",
    description: "Popis",
    descriptionPlaceholder: "Voliteľný popis",
    network: "Sieť",
    selectNetwork: "Vybrať sieť",
    currency: "Mena",
    selectCurrency: "Vybrať menu",
    minAmount: "Minimálna suma",
    minAmountPlaceholder: "0.1",
    maxAmount: "Maximálna suma",
    maxAmountPlaceholder: "10",
    merchantUrl: "URL obchodníka",
    merchantUrlPlaceholder: "https://example.com/webhook",
    walletAddress: "Adresa peňaženky",
    selectedNetwork: "Vybraná sieť",
    creating: "Vytváranie...",
    create: "Vytvoriť Projekt",

    // Project edit form
    projectSettings: "Nastavenia Projektu",
    noProjects: "No projects yet. Create your first project to get started.",
    projectSettingsDesc: "Upraviť názov projektu alebo zmazať projekt.",
    saveChanges: "Uložiť zmeny",
    saving: "Ukladanie...",
    deleteProject: "Zmazať projekt",
    deleteProjectDesc: "Zadajte presný názov projektu pre potvrdenie zmazania.",
    deleting: "Mazanie...",
    projectUid: "UID Projektu",

    // Send callback form
    sendCallback: "Odoslať Callback",
    transactionIds: "ID Transakcií",
    transactionIdsPlaceholder:
      "ID transakcií (oddelené medzerou, čiarkou alebo novým riadkom)",
    sending: "Odosielanie...",
    send: "Odoslať",

    // Transaction form
    addTransaction: "Pridať Transakciu",
    title: "Názov (voliteľné)",
    titlePlaceholder: "Názov transakcie (voliteľné)",
    language: "Jazyk",
    selectLanguage: "Vybrať jazyk",
    amount: "Suma",
    amountPlaceholder: "0.1",
    destinationWallet: "Cieľová adresa peňaženky",
    destinationWalletPlaceholder: "0Q...",
    advancedSettings: "Pokročilé nastavenia",
    successUrl: "URL úspechu",
    successUrlPlaceholder: "https://example.com/success",
    failedUrl: "URL zlyhania",
    failedUrlPlaceholder: "https://example.com/failed",
    callbackUrl: "URL callback",
    callbackUrlPlaceholder: "https://example.com/callback",
    creatingTransaction: "Vytváranie...",
    createTransaction: "Vytvoriť Transakciu",
  },

  // Validation errors
  errors: {
    walletRequired: "Adresa peňaženky je vyžadovaná",
    projectNameRequired: "Názov projektu je vyžadovaný",
    networkRequired: "Sieť je vyžadovaná",
    currencyRequired: "Mena je vyžadovaná",
    maxAmountGreater:
      "Maximálna suma musí byť väčšia alebo rovná minimálnej sume",
  },
};
