export const no = {
  // Sidebar
  sidebar: {
    platform: "Plattform",
    payments: "Betalinger",
    balance: "Saldo",
    statistic: "Statistikk",
    products: "Produkter",
    services: "Tjenester",
    fundraising: "Innsamling",
    donations: "Donasjoner",
    logout: "Logg ut",
    language: "Språk",
    theme: "Tema",
    light: "Lys",
    dark: "Mørk",
    system: "System",
    wallet: "Lommebok",
    notConnected: "Ikke tilkoblet",
    settings: "Innstillinger",
  },

  // Footer
  footer: {
    dev: "Utvikling",
    live: "Online",
    down: "Frakoblet",
    documentation: "Dokumentasjon",
    terms: "Vilkår for bruk",
    privacy: "Personvernpolicy",
    support: "Støtte",
    crypto: "Krypto",
    displayCurrency: "Visningsvaluta",
  },
  // Auth page
  auth: {
    title: "Red Diamond Pay",
    subtitle: "Koble til TON-lommeboken din for å få tilgang til dashbordet",
    connectButton: "Koble til TON-lommebok",
    connecting: "Kobler til...",
    terms: "Ved å koble til godtar du våre Bruksvilkår",
  },

  // Page titles
  pages: {
    payments: "Betalinger",
    balance: "Saldo",
    statistic: "Statistikk",
  },

  // Projects component
  projects: {
    createProject: "Opprett prosjekt",
    projectSettings: "Prosjektinnstillinger",
    noProjects:
      "Ingen prosjekter ennå. Opprett ditt første prosjekt for å komme i gang.",
  },

  // Transactions toolbar
  transactions: {
    search: "Søk etter transaksjoner...",
    sendCallback: "Send Callback",
    addTransaction: "Legg til Transaksjon",
    empty: "Ingen transaksjoner funnet",
    emptyAdd: "Legg til din første transaksjon",
    id: "ID",
    title: "Tittel",
    amount: "Beløp",
    currency: "Valuta",
    network: "Nettverk",
    status: "Status",
    date: "Dato",
    destination: "Destinasjon",
    from: "Fra",
    to: "Til",
    refresh: "Oppdater status",
    copy: "Kopier",
    copyLink: "Kopier lenke",
    created: "Transaksjon opprettet",
    link: "Lenke",
  },

  // Transaction statuses
  status: {
    created: "Opprettet",
    processing: "Behandler",
    success: "Vellykket",
    failed: "Mislykket",
    pending: "Ventende",
    confirmed: "Bekreftet",
  },

  // Balance page
  balance: {
    project: "Prosjekt",
    amount: "Beløp",
    currency: "Valuta",
    network: "Nettverk",
    noProjects: "Ingen prosjekter funnet",
    error: "Feil",
  },

  // Statistic page
  statistic: {
    countOfTransactions: "Antall transaksjoner",
    transactionAmount: "Transaksjonsbeløp",
    conversion: "Konvertering",
    successful: "Vellykkede",
    unsuccessful: "Mislykkede",
    created: "Opprettet",
    userGeography: "Brukergeografi",
    geographyNotImplemented: "Geografisk analyse ikke implementert",
  },

  // Forms
  forms: {
    // Project create form
    createProject: "Opprett Prosjekt",
    projectName: "Prosjektnavn",
    projectNamePlaceholder: "Mitt prosjekt",
    description: "Beskrivelse",
    descriptionPlaceholder: "Valgfri beskrivelse",
    network: "Nettverk",
    selectNetwork: "Velg nettverk",
    currency: "Valuta",
    selectCurrency: "Velg valuta",
    minAmount: "Minste beløp",
    minAmountPlaceholder: "0.1",
    maxAmount: "Største beløp",
    maxAmountPlaceholder: "10",
    merchantUrl: "Handler-URL",
    merchantUrlPlaceholder: "https://example.com/webhook",
    walletAddress: "Lommebokadresse",
    selectedNetwork: "Valgt nettverk",
    creating: "Oppretter...",
    create: "Opprett Prosjekt",

    // Project edit form
    projectSettings: "Prosjektinnstillinger",
    noProjects: "No projects yet. Create your first project to get started.",
    projectSettingsDesc: "Rediger prosjektnavnet eller slett prosjektet.",
    saveChanges: "Lagre endringer",
    saving: "Lagrer...",
    deleteProject: "Slett prosjekt",
    deleteProjectDesc:
      "Skriv inn prosjektnavnet nøyaktig for å bekrefte sletting.",
    deleting: "Sletter...",
    projectUid: "Prosjekt-UID",

    // Send callback form
    sendCallback: "Send Callback",
    transactionIds: "Transaksjons-ID-er",
    transactionIdsPlaceholder:
      "Transaksjons-ID-er (atskilt med mellomrom, komma eller ny linje)",
    sending: "Sender...",
    send: "Send",

    // Transaction form
    addTransaction: "Legg til Transaksjon",
    title: "Tittel (valgfritt)",
    titlePlaceholder: "Transaksjonstittel (valgfritt)",
    language: "Språk",
    selectLanguage: "Velg språk",
    amount: "Beløp",
    amountPlaceholder: "0.1",
    destinationWallet: "Mål-lommebokadresse",
    destinationWalletPlaceholder: "0Q...",
    advancedSettings: "Avanserte Innstillinger",
    successUrl: "Suksess-URL",
    successUrlPlaceholder: "https://example.com/success",
    failedUrl: "Feil-URL",
    failedUrlPlaceholder: "https://example.com/failed",
    callbackUrl: "Callback-URL",
    callbackUrlPlaceholder: "https://example.com/callback",
    creatingTransaction: "Oppretter...",
    createTransaction: "Opprett Transaksjon",
  },

  // Validation errors
  errors: {
    walletRequired: "Lommebokadresse er påkrevd",
    projectNameRequired: "Prosjektnavn er påkrevd",
    networkRequired: "Nettverk er påkrevd",
    currencyRequired: "Valuta er påkrevd",
    maxAmountGreater: "Største beløp må være større enn eller lik minste beløp",
  },
};
