export const hr = {
  // Sidebar
  sidebar: {
    platform: "Platforma",
    payments: "Plaćanja",
    balance: "Saldo",
    statistic: "Statistika",
    products: "Proizvodi",
    services: "Usluge",
    fundraising: "Prikupljanje sredstava",
    donations: "Donacije",
    logout: "Odjava",
    language: "Jezik",
    theme: "Tema",
    light: "Svijetla",
    dark: "Tamna",
    system: "Sustav",
    wallet: "Novčanik",
    notConnected: "Nije povezan",
    settings: "Postavke",
  },

  // Footer
  footer: {
    dev: "Razvoj",
    live: "Online",
    down: "Izvan mreže",
    documentation: "Dokumentacija",
    terms: "Uvjeti usluge",
    privacy: "Pravila privatnosti",
    support: "Podrška",
    crypto: "Kripto",
    displayCurrency: "Valuta prikaza",
  },
  // Auth page
  auth: {
    title: "Red Diamond Pay",
    subtitle: "Povežite svoj TON novčanik za pristup nadzornoj ploči",
    connectButton: "Poveži TON Novčanik",
    connecting: "Povezivanje...",
    terms: "Povezivanjem se slažete s našim Uvjetima korištenja",
  },

  // Page titles
  pages: {
    payments: "Plaćanja",
    balance: "Saldo",
    statistic: "Statistika",
  },

  // Projects component
  projects: {
    createProject: "Kreiraj projekt",
    projectSettings: "Postavke projekta",
    noProjects:
      "Još nema projekata. Kreirajte svoj prvi projekt da biste počeli.",
  },

  // Transactions toolbar
  transactions: {
    search: "Pretraživanje transakcija...",
    sendCallback: "Pošalji Callback",
    addTransaction: "Dodaj Transakciju",
    empty: "Nisu pronađene transakcije",
    emptyAdd: "Dodajte svoju prvu transakciju",
    id: "ID",
    title: "Naslov",
    amount: "Iznos",
    currency: "Valuta",
    network: "Mreža",
    status: "Status",
    date: "Datum",
    destination: "Odredište",
    from: "Od",
    to: "Za",
    refresh: "Osvježi status",
    copy: "Kopiraj",
    copyLink: "Kopiraj poveznicu",
    created: "Transakcija kreirana",
    link: "Poveznica",
  },

  // Transaction statuses
  status: {
    created: "Kreirana",
    processing: "Obrada",
    success: "Uspjeh",
    failed: "Neuspjeh",
    pending: "Čekanje",
    confirmed: "Potvrđena",
  },

  // Balance page
  balance: {
    project: "Projekt",
    amount: "Iznos",
    currency: "Valuta",
    network: "Mreža",
    noProjects: "Nisu pronađeni projekti",
    error: "Greška",
  },

  // Statistic page
  statistic: {
    countOfTransactions: "Broj transakcija",
    transactionAmount: "Iznos transakcija",
    conversion: "Konverzija",
    successful: "Uspješne",
    unsuccessful: "Neuspješne",
    created: "Kreirane",
    userGeography: "Geografija Korisnika",
    geographyNotImplemented: "Geografska analiza nije implementirana",
  },

  // Forms
  forms: {
    // Project create form
    createProject: "Kreiraj Projekt",
    projectName: "Naziv projekta",
    projectNamePlaceholder: "Moj projekt",
    description: "Opis",
    descriptionPlaceholder: "Neobavezan opis",
    network: "Mreža",
    selectNetwork: "Odaberi mrežu",
    currency: "Valuta",
    selectCurrency: "Odaberi valutu",
    minAmount: "Minimalni iznos",
    minAmountPlaceholder: "0.1",
    maxAmount: "Maksimalni iznos",
    maxAmountPlaceholder: "10",
    merchantUrl: "URL trgovca",
    merchantUrlPlaceholder: "https://example.com/webhook",
    walletAddress: "Adresa novčanika",
    selectedNetwork: "Odabrana mreža",
    creating: "Kreiranje...",
    create: "Kreiraj Projekt",

    // Project edit form
    projectSettings: "Postavke Projekta",
    noProjects: "No projects yet. Create your first project to get started.",
    projectSettingsDesc: "Uredite naziv projekta ili obrišite projekt.",
    saveChanges: "Spremi promjene",
    saving: "Spremanje...",
    deleteProject: "Obriši projekt",
    deleteProjectDesc: "Unesite točan naziv projekta za potvrdu brisanja.",
    deleting: "Brisanje...",
    projectUid: "UID Projekta",

    // Send callback form
    sendCallback: "Pošalji Callback",
    transactionIds: "ID Transakcija",
    transactionIdsPlaceholder:
      "ID transakcija (razdvojeni razmakom, zarezom ili novim redom)",
    sending: "Slanje...",
    send: "Pošalji",

    // Transaction form
    addTransaction: "Dodaj Transakciju",
    title: "Naslov (neobavezno)",
    titlePlaceholder: "Naslov transakcije (neobavezno)",
    language: "Jezik",
    selectLanguage: "Odaberi jezik",
    amount: "Iznos",
    amountPlaceholder: "0.1",
    destinationWallet: "Adresa novčanika odredišta",
    destinationWalletPlaceholder: "0Q...",
    advancedSettings: "Napredne Postavke",
    successUrl: "URL Uspjeha",
    successUrlPlaceholder: "https://example.com/success",
    failedUrl: "URL Neuspjeha",
    failedUrlPlaceholder: "https://example.com/failed",
    callbackUrl: "URL Callback",
    callbackUrlPlaceholder: "https://example.com/callback",
    creatingTransaction: "Kreiranje...",
    createTransaction: "Kreiraj Transakciju",
  },

  // Validation errors
  errors: {
    walletRequired: "Adresa novčanika je obavezna",
    projectNameRequired: "Naziv projekta je obavezan",
    networkRequired: "Mreža je obavezna",
    currencyRequired: "Valuta je obavezna",
    maxAmountGreater:
      "Maksimalni iznos mora biti veći ili jednak minimalnom iznosu",
  },
};
