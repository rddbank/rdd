export const bg = {
  // Sidebar
  sidebar: {
    platform: "Платформа",
    payments: "Плащания",
    balance: "Баланс",
    statistic: "Статистика",
    products: "Продукти",
    services: "Услуги",
    fundraising: "Набиране на средства",
    donations: "Дарения",
    logout: "Изход",
    language: "Език",
    theme: "Тема",
    light: "Светла",
    dark: "Тъмна",
    system: "Системна",
    wallet: "Портфейл",
    notConnected: "Не е свързан",
    settings: "Настройки",
  },

  // Footer
  footer: {
    dev: "Разработка",
    live: "Работи",
    down: "Недостъпен",
    documentation: "Документация",
    terms: "Условия за ползване",
    privacy: "Политика за поверителност",
    support: "Поддръжка",
    crypto: "Крипто",
    displayCurrency: "Валута за показване",
  },

  // Auth page
  auth: {
    title: "Red Diamond Pay",
    subtitle: "Свържете TON портфейла си за достъп до таблото",
    connectButton: "Свързване на TON Портфейл",
    connecting: "Свързване...",
    terms: "Свързвайки се, вие се съгласявате с нашите Условия за ползване",
  },

  // Page titles
  pages: {
    payments: "Плащания",
    balance: "Баланс",
    statistic: "Статистика",
  },

  // Projects component
  projects: {
    createProject: "Създаване на проект",
    projectSettings: "Настройки на проекта",
    noProjects:
      "Все още няма проекти. Създайте първия си проект, за да започнете.",
  },

  // Transactions toolbar
  transactions: {
    search: "Търсене на транзакции...",
    sendCallback: "Изпращане на Callback",
    addTransaction: "Добавяне на Транзакция",
    empty: "Не са намерени транзакции",
    emptyAdd: "Добавете първата си транзакция",
    id: "ID",
    title: "Заглавие",
    amount: "Сума",
    currency: "Валута",
    network: "Мрежа",
    status: "Статус",
    date: "Дата",
    destination: "Назначение",
    from: "От",
    to: "До",
    refresh: "Обновяване на статуса",
    copy: "Копиране",
    copyLink: "Копиране на връзка",
    created: "Транзакцията е създадена",
    link: "Връзка",
  },

  // Transaction statuses
  status: {
    created: "Създадена",
    processing: "Обработка",
    success: "Успех",
    failed: "Неуспех",
    pending: "Чакаща",
    confirmed: "Потвърдена",
  },

  // Balance page
  balance: {
    project: "Проект",
    amount: "Сума",
    currency: "Валута",
    network: "Мрежа",
    noProjects: "Не са намерени проекти",
    error: "Грешка",
  },

  // Statistic page
  statistic: {
    countOfTransactions: "Брой транзакции",
    transactionAmount: "Сума на транзакциите",
    conversion: "Конверсия",
    successful: "Успешни",
    unsuccessful: "Неуспешни",
    created: "Създадени",
    userGeography: "География на потребителите",
    geographyNotImplemented: "Географският анализ не е внедрен",
  },

  // Forms
  forms: {
    // Project create form
    createProject: "Създаване на Проект",
    projectName: "Име на проекта",
    projectNamePlaceholder: "Моят проект",
    description: "Описание",
    descriptionPlaceholder: "Опционално описание",
    network: "Мрежа",
    selectNetwork: "Изберете мрежа",
    currency: "Валута",
    selectCurrency: "Изберете валута",
    minAmount: "Минимална сума",
    minAmountPlaceholder: "0.1",
    maxAmount: "Максимална сума",
    maxAmountPlaceholder: "10",
    merchantUrl: "URL на търговеца",
    merchantUrlPlaceholder: "https://example.com/webhook",
    walletAddress: "Адрес на портфейла",
    selectedNetwork: "Избрана мрежа",
    creating: "Създаване...",
    create: "Създаване на Проект",

    // Project edit form
    projectSettings: "Настройки на Проекта",
    noProjects: "No projects yet. Create your first project to get started.",
    projectSettingsDesc:
      "Редактиране на името на проекта или изтриване на проекта.",
    saveChanges: "Запазване на промените",
    saving: "Запазване...",
    deleteProject: "Изтриване на проект",
    deleteProjectDesc:
      "Въведете точно името на проекта за потвърждаване на изтриването.",
    deleting: "Изтриване...",
    projectUid: "UID на Проекта",

    // Send callback form
    sendCallback: "Изпращане на Callback",
    transactionIds: "ID на транзакциите",
    transactionIdsPlaceholder:
      "ID на транзакциите (разделени с интервал, запетая или нов ред)",
    sending: "Изпращане...",
    send: "Изпращане",

    // Transaction form
    addTransaction: "Добавяне на Транзакция",
    title: "Заглавие (опционално)",
    titlePlaceholder: "Заглавие на транзакцията (опционално)",
    language: "Език",
    selectLanguage: "Изберете език",
    amount: "Сума",
    amountPlaceholder: "0.1",
    destinationWallet: "Адрес на портфейла за назначение",
    destinationWalletPlaceholder: "0Q...",
    advancedSettings: "Разширени настройки",
    successUrl: "URL за успех",
    successUrlPlaceholder: "https://example.com/success",
    failedUrl: "URL за неуспех",
    failedUrlPlaceholder: "https://example.com/failed",
    callbackUrl: "URL за callback",
    callbackUrlPlaceholder: "https://example.com/callback",
    creatingTransaction: "Създаване...",
    createTransaction: "Създаване на Транзакция",
  },

  // Validation errors
  errors: {
    walletRequired: "Адресът на портфейла е задължителен",
    projectNameRequired: "Името на проекта е задължително",
    networkRequired: "Мрежата е задължителна",
    currencyRequired: "Валутата е задължителна",
    maxAmountGreater:
      "Максималната сума трябва да бъде по-голяма или равна на минималната сума",
  },
};
