export const it = {
  // Sidebar
  sidebar: {
    platform: "Piattaforma",
    payments: "Pagamenti",
    balance: "Saldo",
    statistic: "Statistiche",
    products: "Prodotti",
    services: "Servizi",
    fundraising: "Raccolta fondi",
    donations: "Donazioni",
    logout: "Esci",
    language: "Lingua",
    theme: "Tema",
    light: "Chiaro",
    dark: "Scuro",
    system: "Sistema",
    wallet: "Portafoglio",
    notConnected: "Non connesso",
    settings: "Impostazioni",
  },

  // Footer
  footer: {
    dev: "Sviluppo",
    live: "Online",
    down: "Offline",
    documentation: "Documentazione",
    terms: "Termini di servizio",
    privacy: "Informativa sulla privacy",
    support: "Supporto",
    crypto: "Cripto",
    displayCurrency: "Valuta di visualizzazione",
  },
  // Auth page
  auth: {
    title: "Red Diamond Pay",
    subtitle: "Connetti il tuo portafoglio TON per accedere alla dashboard",
    connectButton: "Connetti Portafoglio TON",
    connecting: "Connessione...",
    terms:
      'Connettendoti, accetti i nostri <a href="/terms-of-use.txt" target="_blank" rel="noopener noreferrer">Termini di Servizio</a> e la nostra <a href="/privacy-policy.txt" target="_blank" rel="noopener noreferrer">Privacy Policy</a>',
  },

  // Page titles
  pages: {
    payments: "Pagamenti",
    balance: "Saldo",
    statistic: "Statistiche",
  },

  // Projects component
  projects: {
    createProject: "Crea progetto",
    projectSettings: "Impostazioni progetto",
    noProjects:
      "Nessun progetto ancora. Crea il tuo primo progetto per iniziare.",
  },

  // Transactions toolbar
  transactions: {
    search: "Cerca transazioni...",
    sendCallback: "Invia Callback",
    addTransaction: "Aggiungi Transazione",
    empty: "Nessuna transazione trovata",
    emptyAdd: "Aggiungi la tua prima transazione",
    id: "ID",
    title: "Titolo",
    amount: "Importo",
    currency: "Valuta",
    network: "Rete",
    status: "Stato",
    date: "Data",
    destination: "Destinazione",
    from: "Da",
    to: "A",
    refresh: "Aggiorna stato",
    copy: "Copia",
    copyLink: "Copia link",
    created: "Transazione creata",
    link: "Link",
  },

  // Transaction statuses
  status: {
    created: "Creata",
    processing: "In elaborazione",
    success: "Successo",
    failed: "Fallita",
    pending: "In attesa",
    confirmed: "Confermata",
  },

  // Balance page
  balance: {
    project: "Progetto",
    amount: "Importo",
    currency: "Valuta",
    network: "Rete",
    noProjects: "Nessun progetto trovato",
    error: "Errore",
  },

  // Statistic page
  statistic: {
    countOfTransactions: "Numero di transazioni",
    transactionAmount: "Importo transazioni",
    conversion: "Conversione",
    successful: "Riuscite",
    unsuccessful: "Fallite",
    created: "Create",
    userGeography: "Geografia Utenti",
    geographyNotImplemented: "Analisi geografica non implementata",
  },

  // Forms
  forms: {
    // Project create form
    createProject: "Crea Progetto",
    projectName: "Nome del progetto",
    projectNamePlaceholder: "Il mio progetto",
    description: "Descrizione",
    descriptionPlaceholder: "Descrizione opzionale",
    network: "Rete",
    selectNetwork: "Seleziona rete",
    currency: "Valuta",
    selectCurrency: "Seleziona valuta",
    minAmount: "Importo minimo",
    minAmountPlaceholder: "0.1",
    maxAmount: "Importo massimo",
    maxAmountPlaceholder: "10",
    merchantUrl: "URL commerciante",
    merchantUrlPlaceholder: "https://example.com/webhook",
    walletAddress: "Indirizzo portafoglio",
    selectedNetwork: "Rete selezionata",
    creating: "Creazione...",
    create: "Crea Progetto",

    // Project edit form
    projectSettings: "Impostazioni Progetto",
    projectSettingsDesc: "Modifica il nome del progetto o elimina il progetto.",
    saveChanges: "Salva modifiche",
    saving: "Salvataggio...",
    deleteProject: "Elimina progetto",
    deleteProjectDesc:
      "Inserisci il nome del progetto esattamente per confermare l'eliminazione.",
    deleting: "Eliminazione...",
    projectUid: "UID Progetto",

    // Send callback form
    sendCallback: "Invia Callback",
    transactionIds: "ID Transazioni",
    transactionIdsPlaceholder:
      "ID transazioni (separati da spazio, virgola o nuova riga)",
    sending: "Invio...",
    send: "Invia",

    // Transaction form
    addTransaction: "Aggiungi Transazione",
    title: "Titolo (opzionale)",
    titlePlaceholder: "Titolo transazione (opzionale)",
    language: "Lingua",
    selectLanguage: "Seleziona lingua",
    amount: "Importo",
    amountPlaceholder: "0.1",
    destinationWallet: "Indirizzo portafoglio destinazione",
    destinationWalletPlaceholder: "0Q...",
    advancedSettings: "Impostazioni Avanzate",
    successUrl: "URL successo",
    successUrlPlaceholder: "https://example.com/success",
    failedUrl: "URL fallimento",
    failedUrlPlaceholder: "https://example.com/failed",
    callbackUrl: "URL callback",
    callbackUrlPlaceholder: "https://example.com/callback",
    creatingTransaction: "Creazione...",
    createTransaction: "Crea Transazione",
  },

  // Validation errors
  errors: {
    walletRequired: "L'indirizzo del portafoglio è richiesto",
    projectNameRequired: "Il nome del progetto è richiesto",
    networkRequired: "La rete è richiesta",
    currencyRequired: "La valuta è richiesta",
    maxAmountGreater:
      "L'importo massimo deve essere maggiore o uguale all'importo minimo",
  },
};
