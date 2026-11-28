export const ro = {
  // Sidebar
  sidebar: {
    platform: "Platformă",
    payments: "Plăți",
    balance: "Sold",
    statistic: "Statistică",
    products: "Produse",
    services: "Servicii",
    fundraising: "Strângere de fonduri",
    donations: "Donații",
    logout: "Deconectare",
    language: "Limbă",
    theme: "Temă",
    light: "Luminoasă",
    dark: "Întunecată",
    system: "Sistem",
    wallet: "Portofel",
    notConnected: "Neconectat",
    settings: "Setări",
  },

  // Footer
  footer: {
    dev: "Dezvoltare",
    live: "Online",
    down: "Offline",
    documentation: "Documentație",
    terms: "Termeni și condiții",
    privacy: "Politica de confidențialitate",
    support: "Suport",
    crypto: "Cripto",
    displayCurrency: "Monedă de afișare",
  },
  // Auth page
  auth: {
    title: "Red Diamond Pay",
    subtitle: "Conectați-vă portofelul TON pentru a accesa panoul de control",
    connectButton: "Conectare Portofel TON",
    connecting: "Conectare...",
    terms: "Conectându-vă, sunteți de acord cu Termenii noștri de Serviciu",
  },

  // Page titles
  pages: {
    payments: "Plăți",
    balance: "Sold",
    statistic: "Statistică",
  },

  // Projects component
  projects: {
    createProject: "Creați proiect",
    projectSettings: "Setări proiect",
    noProjects:
      "Nu există încă proiecte. Creați primul proiect pentru a începe.",
  },

  // Transactions toolbar
  transactions: {
    search: "Căutați tranzacții...",
    sendCallback: "Trimite Callback",
    addTransaction: "Adăugați Tranzacție",
    empty: "Nu s-au găsit tranzacții",
    emptyAdd: "Adăugați prima tranzacție",
    id: "ID",
    title: "Titlu",
    amount: "Sumă",
    currency: "Valută",
    network: "Rețea",
    status: "Stare",
    date: "Dată",
    destination: "Destinație",
    from: "De la",
    to: "Către",
    refresh: "Actualizați starea",
    copy: "Copiați",
    copyLink: "Copiați linkul",
    created: "Tranzacție creată",
    link: "Link",
  },

  // Transaction statuses
  status: {
    created: "Creată",
    processing: "Procesare",
    success: "Succes",
    failed: "Eșec",
    pending: "În așteptare",
    confirmed: "Confirmată",
  },

  // Balance page
  balance: {
    project: "Proiect",
    amount: "Sumă",
    currency: "Valută",
    network: "Rețea",
    noProjects: "Nu s-au găsit proiecte",
    error: "Eroare",
  },

  // Statistic page
  statistic: {
    countOfTransactions: "Număr de tranzacții",
    transactionAmount: "Suma tranzacțiilor",
    conversion: "Conversie",
    successful: "Reușite",
    unsuccessful: "Eșuate",
    created: "Create",
    userGeography: "Geografia Utilizatorilor",
    geographyNotImplemented: "Analiza geografică nu este implementată",
  },

  // Forms
  forms: {
    // Project create form
    createProject: "Creați Proiect",
    projectName: "Nume proiect",
    projectNamePlaceholder: "Proiectul meu",
    description: "Descriere",
    descriptionPlaceholder: "Descriere opțională",
    network: "Rețea",
    selectNetwork: "Selectați rețeaua",
    currency: "Valută",
    selectCurrency: "Selectați valuta",
    minAmount: "Suma minimă",
    minAmountPlaceholder: "0.1",
    maxAmount: "Suma maximă",
    maxAmountPlaceholder: "10",
    merchantUrl: "URL comerciant",
    merchantUrlPlaceholder: "https://example.com/webhook",
    walletAddress: "Adresă portofel",
    selectedNetwork: "Rețea selectată",
    creating: "Creare...",
    create: "Creați Proiect",

    // Project edit form
    projectSettings: "Setări Proiect",
    noProjects: "No projects yet. Create your first project to get started.",
    projectSettingsDesc: "Editați numele proiectului sau ștergeți proiectul.",
    saveChanges: "Salvați modificările",
    saving: "Salvare...",
    deleteProject: "Ștergeți proiectul",
    deleteProjectDesc:
      "Introduceți numele proiectului exact pentru a confirma ștergerea.",
    deleting: "Ștergere...",
    projectUid: "UID Proiect",

    // Send callback form
    sendCallback: "Trimite Callback",
    transactionIds: "ID-uri Tranzacții",
    transactionIdsPlaceholder:
      "ID-uri tranzacții (separate prin spațiu, virgulă sau linie nouă)",
    sending: "Trimitere...",
    send: "Trimiteți",

    // Transaction form
    addTransaction: "Adăugați Tranzacție",
    title: "Titlu (opțional)",
    titlePlaceholder: "Titlu tranzacție (opțional)",
    language: "Limbă",
    selectLanguage: "Selectați limba",
    amount: "Sumă",
    amountPlaceholder: "0.1",
    destinationWallet: "Adresă portofel destinație",
    destinationWalletPlaceholder: "0Q...",
    advancedSettings: "Setări Avansate",
    successUrl: "URL Succes",
    successUrlPlaceholder: "https://example.com/success",
    failedUrl: "URL Eșec",
    failedUrlPlaceholder: "https://example.com/failed",
    callbackUrl: "URL Callback",
    callbackUrlPlaceholder: "https://example.com/callback",
    creatingTransaction: "Creare...",
    createTransaction: "Creați Tranzacție",
  },

  // Validation errors
  errors: {
    walletRequired: "Adresa portofelului este necesară",
    projectNameRequired: "Numele proiectului este necesar",
    networkRequired: "Rețeaua este necesară",
    currencyRequired: "Valuta este necesară",
    maxAmountGreater:
      "Suma maximă trebuie să fie mai mare sau egală cu suma minimă",
  },
};
