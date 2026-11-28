export const pl = {
  // Sidebar
  sidebar: {
    platform: "Platforma",
    payments: "Płatności",
    balance: "Saldo",
    statistic: "Statystyki",
    products: "Produkty",
    services: "Usługi",
    fundraising: "Zbiórka funduszy",
    donations: "Darowizny",
    logout: "Wyloguj",
    language: "Język",
    theme: "Motyw",
    light: "Jasny",
    dark: "Ciemny",
    system: "Systemowy",
    wallet: "Portfel",
    notConnected: "Nie połączono",
    settings: "Ustawienia",
  },

  // Footer
  footer: {
    dev: "Programowanie",
    live: "Online",
    down: "Offline",
    documentation: "Dokumentacja",
    terms: "Warunki korzystania",
    privacy: "Polityka prywatności",
    support: "Wsparcie",
    crypto: "Krypto",
    displayCurrency: "Waluta wyświetlania",
  },
  // Auth page
  auth: {
    title: "Red Diamond Pay",
    subtitle: "Podłącz swój portfel TON, aby uzyskać dostęp do panelu",
    connectButton: "Podłącz Portfel TON",
    connecting: "Łączenie...",
    terms: "Podłączając, zgadzasz się z naszymi Warunkami Korzystania",
  },

  // Page titles
  pages: {
    payments: "Płatności",
    balance: "Saldo",
    statistic: "Statystyki",
  },

  // Projects component
  projects: {
    createProject: "Utwórz projekt",
    projectSettings: "Ustawienia projektu",
    noProjects: "Brak projektów. Utwórz swój pierwszy projekt, aby rozpocząć.",
  },

  // Transactions toolbar
  transactions: {
    search: "Szukaj transakcji...",
    sendCallback: "Wyślij Callback",
    addTransaction: "Dodaj Transakcję",
    empty: "Nie znaleziono transakcji",
    emptyAdd: "Dodaj swoją pierwszą transakcję",
    id: "ID",
    title: "Tytuł",
    amount: "Kwota",
    currency: "Waluta",
    network: "Sieć",
    status: "Status",
    date: "Data",
    destination: "Cel",
    from: "Od",
    to: "Do",
    refresh: "Odśwież status",
    copy: "Kopiuj",
    copyLink: "Kopiuj link",
    created: "Transakcja utworzona",
    link: "Link",
  },

  // Transaction statuses
  status: {
    created: "Utworzona",
    processing: "Przetwarzanie",
    success: "Sukces",
    failed: "Niepowodzenie",
    pending: "Oczekująca",
    confirmed: "Potwierdzona",
  },

  // Balance page
  balance: {
    project: "Projekt",
    amount: "Kwota",
    currency: "Waluta",
    network: "Sieć",
    noProjects: "Nie znaleziono projektów",
    error: "Błąd",
  },

  // Statistic page
  statistic: {
    countOfTransactions: "Liczba transakcji",
    transactionAmount: "Kwota transakcji",
    conversion: "Konwersja",
    successful: "Udane",
    unsuccessful: "Nieudane",
    created: "Utworzone",
    userGeography: "Geografia Użytkowników",
    geographyNotImplemented: "Analiza geograficzna nie zaimplementowana",
  },

  // Forms
  forms: {
    // Project create form
    createProject: "Utwórz Projekt",
    projectName: "Nazwa projektu",
    projectNamePlaceholder: "Mój projekt",
    description: "Opis",
    descriptionPlaceholder: "Opcjonalny opis",
    network: "Sieć",
    selectNetwork: "Wybierz sieć",
    currency: "Waluta",
    selectCurrency: "Wybierz walutę",
    minAmount: "Minimalna kwota",
    minAmountPlaceholder: "0.1",
    maxAmount: "Maksymalna kwota",
    maxAmountPlaceholder: "10",
    merchantUrl: "URL sprzedawcy",
    merchantUrlPlaceholder: "https://example.com/webhook",
    walletAddress: "Adres portfela",
    selectedNetwork: "Wybrana sieć",
    creating: "Tworzenie...",
    create: "Utwórz Projekt",

    // Project edit form
    projectSettings: "Ustawienia Projektu",
    noProjects: "No projects yet. Create your first project to get started.",
    projectSettingsDesc: "Edytuj nazwę projektu lub usuń projekt.",
    saveChanges: "Zapisz zmiany",
    saving: "Zapisywanie...",
    deleteProject: "Usuń projekt",
    deleteProjectDesc:
      "Wprowadź nazwę projektu dokładnie, aby potwierdzić usunięcie.",
    deleting: "Usuwanie...",
    projectUid: "UID Projektu",

    // Send callback form
    sendCallback: "Wyślij Callback",
    transactionIds: "ID Transakcji",
    transactionIdsPlaceholder:
      "ID transakcji (oddzielone spacją, przecinkiem lub nową linią)",
    sending: "Wysyłanie...",
    send: "Wyślij",

    // Transaction form
    addTransaction: "Dodaj Transakcję",
    title: "Tytuł (opcjonalny)",
    titlePlaceholder: "Tytuł transakcji (opcjonalny)",
    language: "Język",
    selectLanguage: "Wybierz język",
    amount: "Kwota",
    amountPlaceholder: "0.1",
    destinationWallet: "Adres portfela docelowego",
    destinationWalletPlaceholder: "0Q...",
    advancedSettings: "Ustawienia Zaawansowane",
    successUrl: "URL sukcesu",
    successUrlPlaceholder: "https://example.com/success",
    failedUrl: "URL porażki",
    failedUrlPlaceholder: "https://example.com/failed",
    callbackUrl: "URL callback",
    callbackUrlPlaceholder: "https://example.com/callback",
    creatingTransaction: "Tworzenie...",
    createTransaction: "Utwórz Transakcję",
  },

  // Validation errors
  errors: {
    walletRequired: "Adres portfela jest wymagany",
    projectNameRequired: "Nazwa projektu jest wymagana",
    networkRequired: "Sieć jest wymagana",
    currencyRequired: "Waluta jest wymagana",
    maxAmountGreater:
      "Maksymalna kwota musi być większa lub równa minimalnej kwocie",
  },
};
