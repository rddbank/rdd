export const hu = {
  // Sidebar
  sidebar: {
    platform: "Platform",
    payments: "Fizetések",
    balance: "Egyenleg",
    statistic: "Statisztika",
    products: "Termékek",
    services: "Szolgáltatások",
    fundraising: "Adománygyűjtés",
    donations: "Adományok",
    logout: "Kijelentkezés",
    language: "Nyelv",
    theme: "Téma",
    light: "Világos",
    dark: "Sötét",
    system: "Rendszer",
    wallet: "Tárca",
    notConnected: "Nincs csatlakoztatva",
    settings: "Beállítások",
  },

  // Footer
  footer: {
    dev: "Fejlesztés",
    live: "Online",
    down: "Offline",
    documentation: "Dokumentáció",
    terms: "Szolgáltatási feltételek",
    privacy: "Adatvédelmi irányelvek",
    support: "Támogatás",
    crypto: "Kripto",
    displayCurrency: "Megjelenítési pénznem",
  },
  // Auth page
  auth: {
    title: "Red Diamond Pay",
    subtitle: "Csatlakoztassa TON pénztárcáját a hozzáféréshez",
    connectButton: "TON Pénztárca Csatlakoztatása",
    connecting: "Csatlakozás...",
    terms: "Csatlakozással elfogadja szolgáltatási feltételeinket",
  },

  // Page titles
  pages: {
    payments: "Fizetések",
    balance: "Egyenleg",
    statistic: "Statisztika",
  },

  // Projects component
  projects: {
    createProject: "Projekt létrehozása",
    projectSettings: "Projekt beállítások",
    noProjects:
      "Még nincsenek projektek. Hozza létre az első projektjét a kezdéshez.",
  },

  // Transactions toolbar
  transactions: {
    search: "Tranzakciók keresése...",
    sendCallback: "Callback Küldése",
    addTransaction: "Tranzakció Hozzáadása",
    empty: "Nincsenek tranzakciók",
    emptyAdd: "Adja hozzá első tranzakcióját",
    id: "ID",
    title: "Cím",
    amount: "Összeg",
    currency: "Pénznem",
    network: "Hálózat",
    status: "Állapot",
    date: "Dátum",
    destination: "Cél",
    from: "Feladó",
    to: "Címzett",
    refresh: "Állapot frissítése",
    copy: "Másolás",
    copyLink: "Link másolása",
    created: "Tranzakció létrehozva",
    link: "Link",
  },

  // Transaction statuses
  status: {
    created: "Létrehozva",
    processing: "Feldolgozás",
    success: "Siker",
    failed: "Sikertelen",
    pending: "Függőben",
    confirmed: "Megerősítve",
  },

  // Balance page
  balance: {
    project: "Projekt",
    amount: "Összeg",
    currency: "Pénznem",
    network: "Hálózat",
    noProjects: "Nincsenek projektek",
    error: "Hiba",
  },

  // Statistic page
  statistic: {
    countOfTransactions: "Tranzakciók száma",
    transactionAmount: "Tranzakció összeg",
    conversion: "Konverzió",
    successful: "Sikeres",
    unsuccessful: "Sikertelen",
    created: "Létrehozott",
    userGeography: "Felhasználói Földrajz",
    geographyNotImplemented: "Földrajzi elemzés nem implementált",
  },

  // Forms
  forms: {
    // Project create form
    createProject: "Projekt Létrehozása",
    projectName: "Projekt neve",
    projectNamePlaceholder: "Projektom",
    description: "Leírás",
    descriptionPlaceholder: "Opcionális leírás",
    network: "Hálózat",
    selectNetwork: "Hálózat kiválasztása",
    currency: "Pénznem",
    selectCurrency: "Pénznem kiválasztása",
    minAmount: "Minimális összeg",
    minAmountPlaceholder: "0.1",
    maxAmount: "Maximális összeg",
    maxAmountPlaceholder: "10",
    merchantUrl: "Kereskedő URL",
    merchantUrlPlaceholder: "https://example.com/webhook",
    walletAddress: "Pénztárca cím",
    selectedNetwork: "Kiválasztott hálózat",
    creating: "Létrehozás...",
    create: "Projekt Létrehozása",

    // Project edit form
    projectSettings: "Projekt Beállítások",
    noProjects: "No projects yet. Create your first project to get started.",
    projectSettingsDesc: "Projekt nevének szerkesztése vagy projekt törlése.",
    saveChanges: "Változtatások mentése",
    saving: "Mentés...",
    deleteProject: "Projekt törlése",
    deleteProjectDesc:
      "Adja meg a projekt nevét pontosan a törlés megerősítéséhez.",
    deleting: "Törlés...",
    projectUid: "Projekt UID",

    // Send callback form
    sendCallback: "Callback Küldése",
    transactionIds: "Tranzakció ID-k",
    transactionIdsPlaceholder:
      "Tranzakció ID-k (szóközzel, vesszővel vagy új sorral elválasztva)",
    sending: "Küldés...",
    send: "Küldés",

    // Transaction form
    addTransaction: "Tranzakció Hozzáadása",
    title: "Cím (opcionális)",
    titlePlaceholder: "Tranzakció címe (opcionális)",
    language: "Nyelv",
    selectLanguage: "Nyelv kiválasztása",
    amount: "Összeg",
    amountPlaceholder: "0.1",
    destinationWallet: "Cél pénztárca cím",
    destinationWalletPlaceholder: "0Q...",
    advancedSettings: "Haladó Beállítások",
    successUrl: "Siker URL",
    successUrlPlaceholder: "https://example.com/success",
    failedUrl: "Hiba URL",
    failedUrlPlaceholder: "https://example.com/failed",
    callbackUrl: "Callback URL",
    callbackUrlPlaceholder: "https://example.com/callback",
    creatingTransaction: "Létrehozás...",
    createTransaction: "Tranzakció Létrehozása",
  },

  // Validation errors
  errors: {
    walletRequired: "Pénztárca cím szükséges",
    projectNameRequired: "Projekt név szükséges",
    networkRequired: "Hálózat szükséges",
    currencyRequired: "Pénznem szükséges",
    maxAmountGreater:
      "Maximális összeg nagyobb vagy egyenlő kell legyen a minimális összeggel",
  },
};
