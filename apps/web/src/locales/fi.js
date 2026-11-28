export const fi = {
  // Sidebar
  sidebar: {
    platform: "Alusta",
    payments: "Maksut",
    balance: "Saldo",
    statistic: "Tilastot",
    products: "Tuotteet",
    services: "Palvelut",
    fundraising: "Varainkeruu",
    donations: "Lahjoitukset",
    logout: "Kirjaudu ulos",
    language: "Kieli",
    theme: "Teema",
    light: "Vaalea",
    dark: "Tumma",
    system: "Järjestelmä",
    wallet: "Lompakko",
    notConnected: "Ei yhdistetty",
    settings: "Asetukset",
  },

  // Footer
  footer: {
    dev: "Kehitys",
    live: "Online",
    down: "Offline",
    documentation: "Dokumentaatio",
    terms: "Käyttöehdot",
    privacy: "Tietosuojakäytäntö",
    support: "Tuki",
    crypto: "Krypto",
    displayCurrency: "Näyttövaluutta",
  },
  // Auth page
  auth: {
    title: "Red Diamond Pay",
    subtitle: "Yhdistä TON-lompakkosi päästäksesi kojetauluun",
    connectButton: "Yhdistä TON-lompakko",
    connecting: "Yhdistetään...",
    terms: "Yhdistämällä hyväksyt käyttöehtomme",
  },

  // Page titles
  pages: {
    payments: "Maksut",
    balance: "Saldo",
    statistic: "Tilastot",
  },

  // Projects component
  projects: {
    createProject: "Luo projekti",
    projectSettings: "Projektiasetukset",
    noProjects:
      "Projekteja ei vielä ole. Luo ensimmäinen projekti aloittaaksesi.",
  },

  // Transactions toolbar
  transactions: {
    search: "Hae transaktioita...",
    sendCallback: "Lähetä Callback",
    addTransaction: "Lisää Transaktio",
    empty: "Transaktioita ei löytynyt",
    emptyAdd: "Lisää ensimmäinen transaktiosi",
    id: "ID",
    title: "Otsikko",
    amount: "Summa",
    currency: "Valuutta",
    network: "Verkko",
    status: "Tila",
    date: "Päivämäärä",
    destination: "Kohde",
    from: "Lähettäjä",
    to: "Vastaanottaja",
    refresh: "Päivitä tila",
    copy: "Kopioi",
    copyLink: "Kopioi linkki",
    created: "Transaktio luotu",
    link: "Linkki",
  },

  // Transaction statuses
  status: {
    created: "Luotu",
    processing: "Käsitellään",
    success: "Onnistui",
    failed: "Epäonnistui",
    pending: "Odottaa",
    confirmed: "Vahvistettu",
  },

  // Balance page
  balance: {
    project: "Projekti",
    amount: "Summa",
    currency: "Valuutta",
    network: "Verkko",
    noProjects: "Projekteja ei löytynyt",
    error: "Virhe",
  },

  // Statistic page
  statistic: {
    countOfTransactions: "Transaktioiden määrä",
    transactionAmount: "Transaktiosumma",
    conversion: "Konversio",
    successful: "Onnistuneet",
    unsuccessful: "Epäonnistuneet",
    created: "Luodut",
    userGeography: "Käyttäjämaantiede",
    geographyNotImplemented: "Maantieteellinen analyysi ei toteutettu",
  },

  // Forms
  forms: {
    // Project create form
    createProject: "Luo Projekti",
    projectName: "Projektin nimi",
    projectNamePlaceholder: "Projektini",
    description: "Kuvaus",
    descriptionPlaceholder: "Valinnainen kuvaus",
    network: "Verkko",
    selectNetwork: "Valitse verkko",
    currency: "Valuutta",
    selectCurrency: "Valitse valuutta",
    minAmount: "Vähimmäissumma",
    minAmountPlaceholder: "0.1",
    maxAmount: "Enimmäissumma",
    maxAmountPlaceholder: "10",
    merchantUrl: "Kauppiaan URL",
    merchantUrlPlaceholder: "https://example.com/webhook",
    walletAddress: "Lompakon osoite",
    selectedNetwork: "Valittu verkko",
    creating: "Luodaan...",
    create: "Luo Projekti",

    // Project edit form
    projectSettings: "Projektiasetukset",
    noProjects: "No projects yet. Create your first project to get started.",
    projectSettingsDesc: "Muokkaa projektin nimeä tai poista projekti.",
    saveChanges: "Tallenna muutokset",
    saving: "Tallennetaan...",
    deleteProject: "Poista projekti",
    deleteProjectDesc:
      "Kirjoita projektin nimi tarkalleen vahvistaaksesi poiston.",
    deleting: "Poistetaan...",
    projectUid: "Projektin UID",

    // Send callback form
    sendCallback: "Lähetä Callback",
    transactionIds: "Transaktiotunnukset",
    transactionIdsPlaceholder:
      "Transaktiotunnukset (erotettuna välilyönnillä, pilkulla tai uudella rivillä)",
    sending: "Lähetetään...",
    send: "Lähetä",

    // Transaction form
    addTransaction: "Lisää Transaktio",
    title: "Otsikko (valinnainen)",
    titlePlaceholder: "Transaktion otsikko (valinnainen)",
    language: "Kieli",
    selectLanguage: "Valitse kieli",
    amount: "Summa",
    amountPlaceholder: "0.1",
    destinationWallet: "Kohdelompakon osoite",
    destinationWalletPlaceholder: "0Q...",
    advancedSettings: "Lisäasetukset",
    successUrl: "Onnistumis-URL",
    successUrlPlaceholder: "https://example.com/success",
    failedUrl: "Epäonnistumis-URL",
    failedUrlPlaceholder: "https://example.com/failed",
    callbackUrl: "Callback-URL",
    callbackUrlPlaceholder: "https://example.com/callback",
    creatingTransaction: "Luodaan...",
    createTransaction: "Luo Transaktio",
  },

  // Validation errors
  errors: {
    walletRequired: "Lompakon osoite vaaditaan",
    projectNameRequired: "Projektin nimi vaaditaan",
    networkRequired: "Verkko vaaditaan",
    currencyRequired: "Valuutta vaaditaan",
    maxAmountGreater:
      "Enimmäissumman on oltava suurempi tai yhtä suuri kuin vähimmäissumman",
  },
};
