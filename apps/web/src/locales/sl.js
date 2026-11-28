export const sl = {
  // Sidebar
  sidebar: {
    platform: "Platforma",
    payments: "Plačila",
    balance: "Stanje",
    statistic: "Statistika",
    products: "Izdelki",
    services: "Storitve",
    fundraising: "Zbiranje sredstev",
    donations: "Donacije",
    logout: "Odjava",
    language: "Jezik",
    theme: "Tema",
    light: "Svetla",
    dark: "Temna",
    system: "Sistem",
    wallet: "Denarnica",
    notConnected: "Ni povezano",
    settings: "Nastavitve",
  },

  // Footer
  footer: {
    dev: "Razvoj",
    live: "Na voljo",
    down: "Ni na voljo",
    documentation: "Dokumentacija",
    terms: "Pogoji storitve",
    privacy: "Politika zasebnosti",
    support: "Podpora",
    crypto: "Kripto",
    displayCurrency: "Valuta prikaza",
  },
  // Auth page
  auth: {
    title: "Red Diamond Pay",
    subtitle: "Povežite svoj TON denarnico za dostop do nadzorne plošče",
    connectButton: "Poveži TON Denarnico",
    connecting: "Povezovanje...",
    terms: "S povezovanjem se strinjate z našimi Pogoji uporabe",
  },

  // Page titles
  pages: {
    payments: "Plačila",
    balance: "Stanje",
    statistic: "Statistika",
  },

  // Projects component
  projects: {
    createProject: "Ustvari projekt",
    projectSettings: "Nastavitve projekta",
    noProjects: "Projektov še ni. Ustvarite svoj prvi projekt, da začnete.",
  },

  // Transactions toolbar
  transactions: {
    search: "Iskanje transakcij...",
    sendCallback: "Pošlji Callback",
    addTransaction: "Dodaj Transakcijo",
    empty: "Transakcij ni bilo mogoče najti",
    emptyAdd: "Dodajte svojo prvo transakcijo",
    id: "ID",
    title: "Naslov",
    amount: "Znesek",
    currency: "Valuta",
    network: "Omrežje",
    status: "Status",
    date: "Datum",
    destination: "Cilj",
    from: "Od",
    to: "Za",
    refresh: "Osveži status",
    copy: "Kopiraj",
    copyLink: "Kopiraj povezavo",
    created: "Transakcija ustvarjena",
    link: "Povezava",
  },

  // Transaction statuses
  status: {
    created: "Ustvarjena",
    processing: "Obdelovanje",
    success: "Uspeh",
    failed: "Neuspeh",
    pending: "Čakanje",
    confirmed: "Potrjena",
  },

  // Balance page
  balance: {
    project: "Projekt",
    amount: "Znesek",
    currency: "Valuta",
    network: "Omrežje",
    noProjects: "Projektov ni bilo mogoče najti",
    error: "Napaka",
  },

  // Statistic page
  statistic: {
    countOfTransactions: "Število transakcij",
    transactionAmount: "Znesek transakcij",
    conversion: "Konverzija",
    successful: "Uspešne",
    unsuccessful: "Neuspešne",
    created: "Ustvarjene",
    userGeography: "Geografija Uporabnikov",
    geographyNotImplemented: "Geografska analiza ni implementirana",
  },

  // Forms
  forms: {
    // Project create form
    createProject: "Ustvari Projekt",
    projectName: "Ime projekta",
    projectNamePlaceholder: "Moj projekt",
    description: "Opis",
    descriptionPlaceholder: "Neobvezen opis",
    network: "Omrežje",
    selectNetwork: "Izberi omrežje",
    currency: "Valuta",
    selectCurrency: "Izberi valuto",
    minAmount: "Minimalni znesek",
    minAmountPlaceholder: "0.1",
    maxAmount: "Maksimalni znesek",
    maxAmountPlaceholder: "10",
    merchantUrl: "URL trgovca",
    merchantUrlPlaceholder: "https://example.com/webhook",
    walletAddress: "Naslov denarnice",
    selectedNetwork: "Izbrano omrežje",
    creating: "Ustvarjanje...",
    create: "Ustvari Projekt",

    // Project edit form
    projectSettings: "Nastavitve Projekta",
    noProjects: "No projects yet. Create your first project to get started.",
    projectSettingsDesc: "Uredite ime projekta ali izbrišite projekt.",
    saveChanges: "Shrani spremembe",
    saving: "Shranjevanje...",
    deleteProject: "Izbriši projekt",
    deleteProjectDesc: "Vnesite natanko ime projekta za potrditev brisanja.",
    deleting: "Brisanje...",
    projectUid: "UID Projekta",

    // Send callback form
    sendCallback: "Pošlji Callback",
    transactionIds: "ID Transakcij",
    transactionIdsPlaceholder:
      "ID transakcij (ločeni s presledkom, vejico ali novo vrstico)",
    sending: "Pošiljanje...",
    send: "Pošlji",

    // Transaction form
    addTransaction: "Dodaj Transakcijo",
    title: "Naslov (neobvezno)",
    titlePlaceholder: "Naslov transakcije (neobvezno)",
    language: "Jezik",
    selectLanguage: "Izberi jezik",
    amount: "Znesek",
    amountPlaceholder: "0.1",
    destinationWallet: "Naslov ciljne denarnice",
    destinationWalletPlaceholder: "0Q...",
    advancedSettings: "Napredne Nastavitve",
    successUrl: "URL Uspeha",
    successUrlPlaceholder: "https://example.com/success",
    failedUrl: "URL Neuspeha",
    failedUrlPlaceholder: "https://example.com/failed",
    callbackUrl: "URL Callback",
    callbackUrlPlaceholder: "https://example.com/callback",
    creatingTransaction: "Ustvarjanje...",
    createTransaction: "Ustvari Transakcijo",
  },

  // Validation errors
  errors: {
    walletRequired: "Naslov denarnice je obvezen",
    projectNameRequired: "Ime projekta je obvezno",
    networkRequired: "Omrežje je obvezno",
    currencyRequired: "Valuta je obvezna",
    maxAmountGreater:
      "Maksimalni znesek mora biti večji ali enak minimalnemu znesku",
  },
};
