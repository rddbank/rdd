export const lt = {
  // Sidebar
  sidebar: {
    platform: "Platforma",
    payments: "Mokėjimai",
    balance: "Balansas",
    statistic: "Statistika",
    products: "Produktai",
    services: "Paslaugos",
    fundraising: "Lėšų rinkimas",
    donations: "Aukos",
    logout: "Atsijungti",
    language: "Kalba",
    theme: "Tema",
    light: "Šviesi",
    dark: "Tamsi",
    system: "Sistema",
    wallet: "Piniginė",
    notConnected: "Neprijungta",
    settings: "Nustatymai",
  },

  // Footer
  footer: {
    dev: "Kūrimas",
    live: "Prisijungta",
    down: "Neprisijungta",
    documentation: "Dokumentacija",
    terms: "Paslaugos sąlygos",
    privacy: "Privatumo politika",
    support: "Pagalba",
    crypto: "Kriptovaliuta",
    displayCurrency: "Rodymo valiuta",
  },
  // Auth page
  auth: {
    title: "Red Diamond Pay",
    subtitle:
      "Prisijunkite prie savo TON piniginės, kad gautumėte prieigą prie skydelio",
    connectButton: "Prisijungti TON Piniginę",
    connecting: "Prisijungiama...",
    terms: "Prisijungdami sutinkate su mūsų Paslaugų sąlygomis",
  },

  // Page titles
  pages: {
    payments: "Mokėjimai",
    balance: "Balansas",
    statistic: "Statistika",
  },

  // Projects component
  projects: {
    createProject: "Sukurti projektą",
    projectSettings: "Projekto nustatymai",
    noProjects:
      "Projektų dar nėra. Sukurkite savą pirmąjį projektą, kad pradėtumėte.",
  },

  // Transactions toolbar
  transactions: {
    search: "Ieškoti transakcijų...",
    sendCallback: "Siųsti Callback",
    addTransaction: "Pridėti Transakciją",
    empty: "Transakcijų nerasta",
    emptyAdd: "Pridėkite savo pirmąją transakciją",
    id: "ID",
    title: "Pavadinimas",
    amount: "Suma",
    currency: "Valiuta",
    network: "Tinklas",
    status: "Būsena",
    date: "Data",
    destination: "Paskirtis",
    from: "Nuo",
    to: "Kam",
    refresh: "Atnaujinti būseną",
    copy: "Kopijuoti",
    copyLink: "Kopijuoti nuorodą",
    created: "Transakcija sukurta",
    link: "Nuoroda",
  },

  // Transaction statuses
  status: {
    created: "Sukurta",
    processing: "Apdorojimas",
    success: "Sėkmė",
    failed: "Nepavyko",
    pending: "Laukiama",
    confirmed: "Patvirtinta",
  },

  // Balance page
  balance: {
    project: "Projektas",
    amount: "Suma",
    currency: "Valiuta",
    network: "Tinklas",
    noProjects: "Projektų nerasta",
    error: "Klaida",
  },

  // Statistic page
  statistic: {
    countOfTransactions: "Transakcijų skaičius",
    transactionAmount: "Transakcijų suma",
    conversion: "Konversija",
    successful: "Sėkmingos",
    unsuccessful: "Nesėkmingos",
    created: "Sukurtos",
    userGeography: "Vartotojų Geografija",
    geographyNotImplemented: "Geografinė analizė neįgyvendinta",
  },

  // Forms
  forms: {
    // Project create form
    createProject: "Sukurti Projektą",
    projectName: "Projekto pavadinimas",
    projectNamePlaceholder: "Mano projektas",
    description: "Aprašymas",
    descriptionPlaceholder: "Neprivalomas aprašymas",
    network: "Tinklas",
    selectNetwork: "Pasirinkite tinklą",
    currency: "Valiuta",
    selectCurrency: "Pasirinkite valiutą",
    minAmount: "Minimali suma",
    minAmountPlaceholder: "0.1",
    maxAmount: "Maksimali suma",
    maxAmountPlaceholder: "10",
    merchantUrl: "Prekybininko URL",
    merchantUrlPlaceholder: "https://example.com/webhook",
    walletAddress: "Piniginės adresas",
    selectedNetwork: "Pasirinktas tinklas",
    creating: "Kuriama...",
    create: "Sukurti Projektą",

    // Project edit form
    projectSettings: "Projekto Nustatymai",
    noProjects: "No projects yet. Create your first project to get started.",
    projectSettingsDesc:
      "Redaguoti projekto pavadinimą arba ištrinti projektą.",
    saveChanges: "Išsaugoti pakeitimus",
    saving: "Išsaugoma...",
    deleteProject: "Ištrinti projektą",
    deleteProjectDesc:
      "Įveskite tikslų projekto pavadinimą, kad patvirtintumėte ištrynimą.",
    deleting: "Ištrinama...",
    projectUid: "Projekto UID",

    // Send callback form
    sendCallback: "Siųsti Callback",
    transactionIds: "Transakcijų ID",
    transactionIdsPlaceholder:
      "Transakcijų ID (atskirti tarpu, kableliu arba nauja eilute)",
    sending: "Siunčiama...",
    send: "Siųsti",

    // Transaction form
    addTransaction: "Pridėti Transakciją",
    title: "Pavadinimas (neprivaloma)",
    titlePlaceholder: "Transakcijos pavadinimas (neprivaloma)",
    language: "Kalba",
    selectLanguage: "Pasirinkite kalbą",
    amount: "Suma",
    amountPlaceholder: "0.1",
    destinationWallet: "Paskirties piniginės adresas",
    destinationWalletPlaceholder: "0Q...",
    advancedSettings: "Išplėstiniai Nustatymai",
    successUrl: "Sėkmės URL",
    successUrlPlaceholder: "https://example.com/success",
    failedUrl: "Nesėkmės URL",
    failedUrlPlaceholder: "https://example.com/failed",
    callbackUrl: "Callback URL",
    callbackUrlPlaceholder: "https://example.com/callback",
    creatingTransaction: "Kuriama...",
    createTransaction: "Sukurti Transakciją",
  },

  // Validation errors
  errors: {
    walletRequired: "Piniginės adresas būtinas",
    projectNameRequired: "Projekto pavadinimas būtinas",
    networkRequired: "Tinklas būtinas",
    currencyRequired: "Valiuta būtina",
    maxAmountGreater:
      "Maksimali suma turi būti didesnė arba lygi minimaliai sumai",
  },
};
