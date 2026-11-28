export const de = {
  // Sidebar
  sidebar: {
    platform: "Plattform",
    payments: "Zahlungen",
    balance: "Guthaben",
    statistic: "Statistik",
    products: "Produkte",
    services: "Dienste",
    fundraising: "Spendenaktionen",
    donations: "Spenden",
    logout: "Abmelden",
    language: "Sprache",
    theme: "Design",
    light: "Hell",
    dark: "Dunkel",
    system: "System",
    wallet: "Brieftasche",
    notConnected: "Nicht verbunden",
    settings: "Einstellungen",
  },

  // Footer
  footer: {
    dev: "Entwicklung",
    live: "Online",
    down: "Offline",
    documentation: "Dokumentation",
    terms: "Nutzungsbedingungen",
    privacy: "Datenschutzrichtlinie",
    support: "Support",
    crypto: "Krypto",
    displayCurrency: "Anzeigewährung",
  },
  // Auth page
  auth: {
    title: "Red Diamond Pay",
    subtitle:
      "Verbinden Sie Ihre TON-Brieftasche für den Zugriff auf das Dashboard",
    connectButton: "TON-Brieftasche verbinden",
    connecting: "Verbindung wird hergestellt...",
    terms:
      'Durch Verbindung stimmen Sie unseren <a href="/terms-of-use.txt" target="_blank" rel="noopener noreferrer">Nutzungsbedingungen</a> und der <a href="/privacy-policy.txt" target="_blank" rel="noopener noreferrer">Datenschutzrichtlinie</a> zu',
  },

  // Page titles
  pages: {
    payments: "Zahlungen",
    balance: "Guthaben",
    statistic: "Statistik",
  },

  // Projects component
  projects: {
    createProject: "Projekt erstellen",
    projectSettings: "Projekteinstellungen",
    noProjects:
      "Noch keine Projekte. Erstellen Sie Ihr erstes Projekt, um zu beginnen.",
  },

  // Transactions toolbar
  transactions: {
    search: "Transaktionen suchen...",
    sendCallback: "Callback senden",
    addTransaction: "Transaktion hinzufügen",
    empty: "Keine Transaktionen gefunden",
    emptyAdd: "Fügen Sie Ihre erste Transaktion hinzu",
    id: "ID",
    title: "Titel",
    amount: "Betrag",
    currency: "Währung",
    network: "Netzwerk",
    status: "Status",
    date: "Datum",
    destination: "Ziel",
    from: "Von",
    to: "An",
    refresh: "Status aktualisieren",
    copy: "Kopieren",
    copyLink: "Link kopieren",
    created: "Transaktion erstellt",
    link: "Link",
  },

  // Transaction statuses
  status: {
    created: "Erstellt",
    processing: "Verarbeitung",
    success: "Erfolg",
    failed: "Fehlgeschlagen",
    pending: "Ausstehend",
    confirmed: "Bestätigt",
  },

  // Balance page
  balance: {
    project: "Projekt",
    amount: "Betrag",
    currency: "Währung",
    network: "Netzwerk",
    noProjects: "Keine Projekte gefunden",
    error: "Fehler",
  },

  // Statistic page
  statistic: {
    countOfTransactions: "Anzahl der Transaktionen",
    transactionAmount: "Transaktionsbetrag",
    conversion: "Konversion",
    successful: "Erfolgreiche",
    unsuccessful: "Erfolglose",
    created: "Erstellte",
    userGeography: "Benutzergeografie",
    geographyNotImplemented: "Geografieanalyse nicht implementiert",
  },

  // Forms
  forms: {
    // Project create form
    createProject: "Projekt erstellen",
    projectName: "Projektname",
    projectNamePlaceholder: "Mein Projekt",
    description: "Beschreibung",
    descriptionPlaceholder: "Optionale Beschreibung",
    network: "Netzwerk",
    selectNetwork: "Netzwerk auswählen",
    currency: "Währung",
    selectCurrency: "Währung auswählen",
    minAmount: "Mindestbetrag",
    minAmountPlaceholder: "0.1",
    maxAmount: "Höchstbetrag",
    maxAmountPlaceholder: "10",
    merchantUrl: "Händler-URL",
    merchantUrlPlaceholder: "https://example.com/webhook",
    walletAddress: "Brieftaschenadresse",
    selectedNetwork: "Ausgewähltes Netzwerk",
    creating: "Erstellung...",
    create: "Projekt erstellen",

    // Project edit form
    projectSettings: "Projekteinstellungen",
    projectSettingsDesc: "Projektname bearbeiten oder Projekt löschen.",
    saveChanges: "Änderungen speichern",
    saving: "Speichern...",
    deleteProject: "Projekt löschen",
    deleteProjectDesc:
      "Geben Sie den Projektnamen genau ein, um das Löschen zu bestätigen.",
    deleting: "Löschen...",
    projectUid: "Projekt-UID",

    // Send callback form
    sendCallback: "Callback senden",
    transactionIds: "Transaktions-IDs",
    transactionIdsPlaceholder:
      "Transaktions-IDs (durch Leerzeichen, Komma oder neue Zeile getrennt)",
    sending: "Senden...",
    send: "Senden",

    // Transaction form
    addTransaction: "Transaktion hinzufügen",
    title: "Titel (optional)",
    titlePlaceholder: "Transaktionstitel (optional)",
    language: "Sprache",
    selectLanguage: "Sprache auswählen",
    amount: "Betrag",
    amountPlaceholder: "0.1",
    destinationWallet: "Zielbrieftaschenadresse",
    destinationWalletPlaceholder: "0Q...",
    advancedSettings: "Erweiterte Einstellungen",
    successUrl: "Erfolgs-URL",
    successUrlPlaceholder: "https://example.com/success",
    failedUrl: "Fehler-URL",
    failedUrlPlaceholder: "https://example.com/failed",
    callbackUrl: "Callback-URL",
    callbackUrlPlaceholder: "https://example.com/callback",
    creatingTransaction: "Erstellung...",
    createTransaction: "Transaktion erstellen",
  },

  // Validation errors
  errors: {
    walletRequired: "Brieftaschenadresse ist erforderlich",
    projectNameRequired: "Projektname ist erforderlich",
    networkRequired: "Netzwerk ist erforderlich",
    currencyRequired: "Währung ist erforderlich",
    maxAmountGreater:
      "Höchstbetrag muss größer oder gleich dem Mindestbetrag sein",
  },
};
