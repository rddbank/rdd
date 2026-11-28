export const et = {
  // Sidebar
  sidebar: {
    platform: "Platvorm",
    payments: "Maksed",
    balance: "Bilans",
    statistic: "Statistika",
    products: "Tooted",
    services: "Teenused",
    fundraising: "Rahakogumine",
    donations: "Annetused",
    logout: "Logi välja",
    language: "Keel",
    theme: "Teema",
    light: "Hele",
    dark: "Tume",
    system: "Süsteem",
    wallet: "Rahakott",
    notConnected: "Ühendamata",
    settings: "Seaded",
  },

  // Footer
  footer: {
    dev: "Arendus",
    live: "Võrgus",
    down: "Võrguühenduseta",
    documentation: "Dokumentatsioon",
    terms: "Teenusetingimused",
    privacy: "Privaatsuspoliitika",
    support: "Tugi",
    crypto: "Krüpto",
    displayCurrency: "Kuvatav valuuta",
  },
  // Auth page
  auth: {
    title: "Red Diamond Pay",
    subtitle: "Ühendage oma TON rahakott juurdepääsuks armatuurlauale",
    connectButton: "Ühenda TON Rahakott",
    connecting: "Ühendamine...",
    terms: "Ühendades nõustute meie teenusetingimustega",
  },

  // Page titles
  pages: {
    payments: "Maksed",
    balance: "Bilans",
    statistic: "Statistika",
  },

  // Projects component
  projects: {
    createProject: "Loo projekt",
    projectSettings: "Projekti seaded",
    noProjects: "Projekte veel pole. Loo oma esimene projekt, et alustada.",
  },

  // Transactions toolbar
  transactions: {
    search: "Otsi tehinguid...",
    sendCallback: "Saada Callback",
    addTransaction: "Lisa Tehing",
    empty: "Tehinguid ei leitud",
    emptyAdd: "Lisa oma esimene tehing",
    id: "ID",
    title: "Pealkiri",
    amount: "Summa",
    currency: "Valuuta",
    network: "Võrk",
    status: "Olek",
    date: "Kuupäev",
    destination: "Sihtkoht",
    from: "Kellelt",
    to: "Kellele",
    refresh: "Värskenda olekut",
    copy: "Kopeeri",
    copyLink: "Kopeeri link",
    created: "Tehing loodud",
    link: "Link",
  },

  // Transaction statuses
  status: {
    created: "Loodud",
    processing: "Töötlemine",
    success: "Edu",
    failed: "Ebaõnnestus",
    pending: "Ootel",
    confirmed: "Kinnitatud",
  },

  // Balance page
  balance: {
    project: "Projekt",
    amount: "Summa",
    currency: "Valuuta",
    network: "Võrk",
    noProjects: "Projekte ei leitud",
    error: "Viga",
  },

  // Statistic page
  statistic: {
    countOfTransactions: "Tehingute arv",
    transactionAmount: "Tehingute summa",
    conversion: "Konversioon",
    successful: "Edukad",
    unsuccessful: "Ebaedukad",
    created: "Loodud",
    userGeography: "Kasutaja Geograafia",
    geographyNotImplemented: "Geograafiline analüüs ei ole realiseeritud",
  },

  // Forms
  forms: {
    // Project create form
    createProject: "Loo Projekt",
    projectName: "Projekti nimi",
    projectNamePlaceholder: "Minu projekt",
    description: "Kirjeldus",
    descriptionPlaceholder: "Valikuline kirjeldus",
    network: "Võrk",
    selectNetwork: "Valige võrk",
    currency: "Valuuta",
    selectCurrency: "Valige valuuta",
    minAmount: "Miinimumsumma",
    minAmountPlaceholder: "0.1",
    maxAmount: "Maksimumsumma",
    maxAmountPlaceholder: "10",
    merchantUrl: "Kaupmehe URL",
    merchantUrlPlaceholder: "https://example.com/webhook",
    walletAddress: "Rahakoti aadress",
    selectedNetwork: "Valitud võrk",
    creating: "Loomine...",
    create: "Loo Projekt",

    // Project edit form
    projectSettings: "Projekti Seaded",
    noProjects: "No projects yet. Create your first project to get started.",
    projectSettingsDesc: "Muutke projekti nime või kustutage projekt.",
    saveChanges: "Salvesta muudatused",
    saving: "Salvestamine...",
    deleteProject: "Kustuta projekt",
    deleteProjectDesc:
      "Sisestage projekti nimi täpselt kustutamise kinnitamiseks.",
    deleting: "Kustutamine...",
    projectUid: "Projekti UID",

    // Send callback form
    sendCallback: "Saada Callback",
    transactionIds: "Tehingu ID-d",
    transactionIdsPlaceholder:
      "Tehingu ID-d (eraldatud tühikuga, komaga või uue reaga)",
    sending: "Saatmine...",
    send: "Saada",

    // Transaction form
    addTransaction: "Lisa Tehing",
    title: "Pealkiri (valikuline)",
    titlePlaceholder: "Tehingu pealkiri (valikuline)",
    language: "Keel",
    selectLanguage: "Valige keel",
    amount: "Summa",
    amountPlaceholder: "0.1",
    destinationWallet: "Sihtkoha rahakoti aadress",
    destinationWalletPlaceholder: "0Q...",
    advancedSettings: "Täpsemad Seaded",
    successUrl: "Eduka URL",
    successUrlPlaceholder: "https://example.com/success",
    failedUrl: "Ebaõnnestumise URL",
    failedUrlPlaceholder: "https://example.com/failed",
    callbackUrl: "Callback URL",
    callbackUrlPlaceholder: "https://example.com/callback",
    creatingTransaction: "Loomine...",
    createTransaction: "Loo Tehing",
  },

  // Validation errors
  errors: {
    walletRequired: "Rahakoti aadress on kohustuslik",
    projectNameRequired: "Projekti nimi on kohustuslik",
    networkRequired: "Võrk on kohustuslik",
    currencyRequired: "Valuuta on kohustuslik",
    maxAmountGreater:
      "Maksimumsumma peab olema suurem või võrdne miinimumsummaga",
  },
};
