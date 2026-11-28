export const lv = {
  // Sidebar
  sidebar: {
    platform: "Platforma",
    payments: "Maksājumi",
    balance: "Bilance",
    statistic: "Statistika",
    products: "Produkti",
    services: "Pakalpojumi",
    fundraising: "Līdzekļu vākšana",
    donations: "Ziedojumi",
    logout: "Iziet",
    language: "Valoda",
    theme: "Tēma",
    light: "Gaišs",
    dark: "Tumšs",
    system: "Sistēma",
    wallet: "Maks",
    notConnected: "Nav savienots",
    settings: "Iestatījumi",
  },

  // Footer
  footer: {
    dev: "Izstrāde",
    live: "Tiešsaistē",
    down: "Bezsaistē",
    documentation: "Dokumentācija",
    terms: "Pakalpojuma noteikumi",
    privacy: "Privātuma politika",
    support: "Atbalsts",
    crypto: "Kriptovalūta",
    displayCurrency: "Attēlošanas valūta",
  },
  // Auth page
  auth: {
    title: "Red Diamond Pay",
    subtitle: "Savienojiet savu TON maciņu, lai piekļūtu panelim",
    connectButton: "Savienot TON Maciņu",
    connecting: "Savienošana...",
    terms: "Savienojoties, jūs piekrītat mūsu Pakalpojumu noteikumiem",
  },

  // Page titles
  pages: {
    payments: "Maksājumi",
    balance: "Bilance",
    statistic: "Statistika",
  },

  // Projects component
  projects: {
    createProject: "Izveidot projektu",
    projectSettings: "Projekta iestatījumi",
    noProjects: "Projektu vēl nav. Izveidojiet savu pirmo projektu, lai sāktu.",
  },

  // Transactions toolbar
  transactions: {
    search: "Meklēt transakcijas...",
    sendCallback: "Sūtīt Callback",
    addTransaction: "Pievienot Transakciju",
    empty: "Transakcijas nav atrastas",
    emptyAdd: "Pievienojiet savu pirmo transakciju",
    id: "ID",
    title: "Nosaukums",
    amount: "Summa",
    currency: "Valūta",
    network: "Tīkls",
    status: "Statuss",
    date: "Datums",
    destination: "Galamērķis",
    from: "No",
    to: "Kam",
    refresh: "Atjaunināt statusu",
    copy: "Kopēt",
    copyLink: "Kopēt saiti",
    created: "Transakcija izveidota",
    link: "Saite",
  },

  // Transaction statuses
  status: {
    created: "Izveidota",
    processing: "Apstrāde",
    success: "Veiksmīgi",
    failed: "Neveiksmīgi",
    pending: "Gaida",
    confirmed: "Apstiprināta",
  },

  // Balance page
  balance: {
    project: "Projekts",
    amount: "Summa",
    currency: "Valūta",
    network: "Tīkls",
    noProjects: "Projekti nav atrasti",
    error: "Kļūda",
  },

  // Statistic page
  statistic: {
    countOfTransactions: "Transakciju skaits",
    transactionAmount: "Transakciju summa",
    conversion: "Konversija",
    successful: "Veiksmīgas",
    unsuccessful: "Neveiksmīgas",
    created: "Izveidotas",
    userGeography: "Lietotāju Ģeogrāfija",
    geographyNotImplemented: "Ģeogrāfiskā analīze nav ieviesta",
  },

  // Forms
  forms: {
    // Project create form
    createProject: "Izveidot Projektu",
    projectName: "Projekta nosaukums",
    projectNamePlaceholder: "Mans projekts",
    description: "Apraksts",
    descriptionPlaceholder: "Neobligāts apraksts",
    network: "Tīkls",
    selectNetwork: "Izvēlēties tīklu",
    currency: "Valūta",
    selectCurrency: "Izvēlēties valūtu",
    minAmount: "Minimālā summa",
    minAmountPlaceholder: "0.1",
    maxAmount: "Maksimālā summa",
    maxAmountPlaceholder: "10",
    merchantUrl: " tirgotāja URL",
    merchantUrlPlaceholder: "https://example.com/webhook",
    walletAddress: "Maciņa adrese",
    selectedNetwork: "Izvēlētais tīkls",
    creating: "Izveido...",
    create: "Izveidot Projektu",

    // Project edit form
    projectSettings: "Projekta Iestatījumi",
    noProjects: "No projects yet. Create your first project to get started.",
    projectSettingsDesc: "Rediģēt projekta nosaukumu vai dzēst projektu.",
    saveChanges: "Saglabāt izmaiņas",
    saving: "Saglabā...",
    deleteProject: "Dzēst projektu",
    deleteProjectDesc:
      "Ievadiet projekta nosaukumu precīzi, lai apstiprinātu dzēšanu.",
    deleting: "Dzēš...",
    projectUid: "Projekta UID",

    // Send callback form
    sendCallback: "Sūtīt Callback",
    transactionIds: "Transakciju ID",
    transactionIdsPlaceholder:
      "Transakciju ID (atdalīti ar atstarpi, komatu vai jaunu rindu)",
    sending: "Sūta...",
    send: "Sūtīt",

    // Transaction form
    addTransaction: "Pievienot Transakciju",
    title: "Nosaukums (neobligāti)",
    titlePlaceholder: "Transakcijas nosaukums (neobligāti)",
    language: "Valoda",
    selectLanguage: "Izvēlēties valodu",
    amount: "Summa",
    amountPlaceholder: "0.1",
    destinationWallet: "Galamērķa maciņa adrese",
    destinationWalletPlaceholder: "0Q...",
    advancedSettings: "Papildu Iestatījumi",
    successUrl: "Veiksmes URL",
    successUrlPlaceholder: "https://example.com/success",
    failedUrl: "Neveiksmes URL",
    failedUrlPlaceholder: "https://example.com/failed",
    callbackUrl: "Callback URL",
    callbackUrlPlaceholder: "https://example.com/callback",
    creatingTransaction: "Izveido...",
    createTransaction: "Izveidot Transakciju",
  },

  // Validation errors
  errors: {
    walletRequired: "Maciņa adrese ir obligāta",
    projectNameRequired: "Projekta nosaukums ir obligāts",
    networkRequired: "Tīkls ir obligāts",
    currencyRequired: "Valūta ir obligāta",
    maxAmountGreater:
      "Maksimālā summa jābūt lielākai vai vienādai ar minimālo summu",
  },
};
