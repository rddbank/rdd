export const sr = {
  // Sidebar
  sidebar: {
    platform: "Платформа",
    payments: "Плаћања",
    balance: "Салдо",
    statistic: "Статистика",
    products: "Производи",
    services: "Услуге",
    fundraising: "Прикупљање средстава",
    donations: "Донације",
    logout: "Одјава",
    language: "Језик",
    theme: "Тема",
    light: "Светла",
    dark: "Тамна",
    system: "Систем",
    wallet: "Новчаник",
    notConnected: "Није повезан",
    settings: "Подешавања",
  },

  // Footer
  footer: {
    dev: "Развој",
    live: "Онлајн",
    down: "Офлајн",
    documentation: "Документација",
    terms: "Услови коришћења",
    privacy: "Политика приватности",
    support: "Подршка",
    crypto: "Крипто",
    displayCurrency: "Валута приказа",
  },
  // Auth page
  auth: {
    title: "Red Diamond Pay",
    subtitle: "Повежите свој TON новчаник за приступ контролној табли",
    connectButton: "Повежите TON Новчаник",
    connecting: "Повезивање...",
    terms: "Повезивањем се слажете са нашим Условима коришћења",
  },

  // Page titles
  pages: {
    payments: "Плаћања",
    balance: "Салдо",
    statistic: "Статистика",
  },

  // Projects component
  projects: {
    createProject: "Креирај пројекат",
    projectSettings: "Подешавања пројекта",
    noProjects:
      "Још нема пројеката. Креирајте свој први пројекат да бисте почели.",
  },

  // Transactions toolbar
  transactions: {
    search: "Претраживање трансакција...",
    sendCallback: "Пошаљи Callback",
    addTransaction: "Додај Трансакцију",
    empty: "Нису пронађене трансакције",
    emptyAdd: "Додајте своју прву трансакцију",
    id: "ID",
    title: "Наслов",
    amount: "Износ",
    currency: "Валута",
    network: "Мрежа",
    status: "Статус",
    date: "Датум",
    destination: "Одредиште",
    from: "Од",
    to: "За",
    refresh: "Освежи статус",
    copy: "Копирај",
    copyLink: "Копирај линк",
    created: "Трансакција креирана",
    link: "Линк",
  },

  // Transaction statuses
  status: {
    created: "Креирана",
    processing: "Обрада",
    success: "Успех",
    failed: "Неуспех",
    pending: "Чекање",
    confirmed: "Потврђена",
  },

  // Balance page
  balance: {
    project: "Пројекат",
    amount: "Износ",
    currency: "Валута",
    network: "Мрежа",
    noProjects: "Нису пронађени пројекти",
    error: "Грешка",
  },

  // Statistic page
  statistic: {
    countOfTransactions: "Број трансакција",
    transactionAmount: "Износ трансакција",
    conversion: "Конверзија",
    successful: "Успешне",
    unsuccessful: "Неуспешне",
    created: "Креиране",
    userGeography: "Географија Корисника",
    geographyNotImplemented: "Географска анализа није имплементирана",
  },

  // Forms
  forms: {
    // Project create form
    createProject: "Креирај Пројекат",
    projectName: "Име пројекта",
    projectNamePlaceholder: "Мој пројекат",
    description: "Опис",
    descriptionPlaceholder: "Опционални опис",
    network: "Мрежа",
    selectNetwork: "Изабери мрежу",
    currency: "Валута",
    selectCurrency: "Изабери валуту",
    minAmount: "Минимални износ",
    minAmountPlaceholder: "0.1",
    maxAmount: "Максимални износ",
    maxAmountPlaceholder: "10",
    merchantUrl: "URL трговца",
    merchantUrlPlaceholder: "https://example.com/webhook",
    walletAddress: "Адреса новчаника",
    selectedNetwork: "Изабрана мрежа",
    creating: "Креирање...",
    create: "Креирај Пројекат",

    // Project edit form
    projectSettings: "Подешавања Пројекта",
    noProjects: "No projects yet. Create your first project to get started.",
    projectSettingsDesc: "Уредите име пројекта или обришите пројекат.",
    saveChanges: "Сачувај промене",
    saving: "Чување...",
    deleteProject: "Обриши пројекат",
    deleteProjectDesc: "Унесите тачно име пројекта за потврду брисања.",
    deleting: "Брисање...",
    projectUid: "UID Пројекта",

    // Send callback form
    sendCallback: "Пошаљи Callback",
    transactionIds: "ID Трансакција",
    transactionIdsPlaceholder:
      "ID трансакција (раздвојени размаком, зарезом или новим редом)",
    sending: "Слање...",
    send: "Пошаљи",

    // Transaction form
    addTransaction: "Додај Трансакцију",
    title: "Наслов (опционално)",
    titlePlaceholder: "Наслов трансакције (опционално)",
    language: "Језик",
    selectLanguage: "Изабери језик",
    amount: "Износ",
    amountPlaceholder: "0.1",
    destinationWallet: "Адреса новчаника одредишта",
    destinationWalletPlaceholder: "0Q...",
    advancedSettings: "Напредна Подешавања",
    successUrl: "URL Успеха",
    successUrlPlaceholder: "https://example.com/success",
    failedUrl: "URL Неуспеха",
    failedUrlPlaceholder: "https://example.com/failed",
    callbackUrl: "URL Callback",
    callbackUrlPlaceholder: "https://example.com/callback",
    creatingTransaction: "Креирање...",
    createTransaction: "Креирај Трансакцију",
  },

  // Validation errors
  errors: {
    walletRequired: "Адреса новчаника је обавезна",
    projectNameRequired: "Име пројекта је обавезно",
    networkRequired: "Мрежа је обавезна",
    currencyRequired: "Валута је обавезна",
    maxAmountGreater:
      "Максимални износ мора бити већи или једнак минималном износу",
  },
};
