export const uk = {
  // Sidebar
  sidebar: {
    platform: "Платформа",
    payments: "Платежі",
    balance: "Баланс",
    statistic: "Статистика",
    products: "Продукти",
    services: "Послуги",
    fundraising: "Збір коштів",
    donations: "Пожертви",
    logout: "Вийти",
    language: "Мова",
    theme: "Тема",
    light: "Світла",
    dark: "Темна",
    system: "Системна",
    wallet: "Гаманець",
    notConnected: "Не підключено",
    settings: "Налаштування",
  },

  // Footer
  footer: {
    dev: "Розробка",
    live: "Працює",
    down: "Недоступний",
    documentation: "Документація",
    terms: "Умови використання",
    privacy: "Політика конфіденційності",
    support: "Підтримка",
    crypto: "Крипто",
    displayCurrency: "Валюта відображення",
  },
  // Auth page
  auth: {
    title: "Red Diamond Pay",
    subtitle: "Підключіть ваш TON гаманець для доступу до панелі керування",
    connectButton: "Підключити TON гаманець",
    connecting: "Підключення...",
    terms: "Підключаючись, ви погоджуєтесь з нашими Умовами використання",
  },

  // Page titles
  pages: {
    payments: "Платежі",
    balance: "Баланс",
    statistic: "Статистика",
  },

  // Projects component
  projects: {
    createProject: "Створити проект",
    projectSettings: "Налаштування проекту",
    noProjects: "Проектів ще немає. Створіть свій перший проект, щоб почати.",
  },

  // Transactions toolbar
  transactions: {
    search: "Пошук транзакцій...",
    sendCallback: "Надіслати callback",
    addTransaction: "Додати транзакцію",
    empty: "Транзакції не знайдено",
    emptyAdd: "Додайте вашу першу транзакцію",
    id: "ID",
    title: "Назва",
    amount: "Сума",
    currency: "Валюта",
    network: "Мережа",
    status: "Статус",
    date: "Дата",
    destination: "Призначення",
    from: "Від",
    to: "Кому",
    refresh: "Оновити статус",
    copy: "Копіювати",
    copyLink: "Копіювати посилання",
    created: "Транзакцію створено",
    link: "Посилання",
  },

  // Transaction statuses
  status: {
    created: "Створено",
    processing: "Обробка",
    success: "Успішно",
    failed: "Помилка",
    pending: "Очікування",
    confirmed: "Підтверджено",
  },

  // Balance page
  balance: {
    project: "Проект",
    amount: "Сума",
    currency: "Валюта",
    network: "Мережа",
    noProjects: "Проекти не знайдено",
    error: "Помилка",
  },

  // Statistic page
  statistic: {
    countOfTransactions: "Кількість транзакцій",
    transactionAmount: "Сума транзакцій",
    conversion: "Конверсія",
    successful: "Успішні",
    unsuccessful: "Невдалі",
    created: "Створені",
    userGeography: "Географія користувачів",
    geographyNotImplemented: "Аналітика географії не реалізована",
  },

  // Forms
  forms: {
    // Project create form
    createProject: "Створити проект",
    projectName: "Назва проекту",
    projectNamePlaceholder: "Мій проект",
    description: "Опис",
    descriptionPlaceholder: "Необов'язковий опис",
    network: "Мережа",
    selectNetwork: "Виберіть мережу",
    currency: "Валюта",
    selectCurrency: "Виберіть валюту",
    minAmount: "Мінімальна сума",
    minAmountPlaceholder: "0.1",
    maxAmount: "Максимальна сума",
    maxAmountPlaceholder: "10",
    merchantUrl: "URL мерчанта",
    merchantUrlPlaceholder: "https://example.com/webhook",
    walletAddress: "Адреса гаманця",
    selectedNetwork: "Вибрана мережа",
    creating: "Створення...",
    create: "Створити проект",

    // Project edit form
    projectSettings: "Налаштування проекту",
    noProjects: "No projects yet. Create your first project to get started.",
    projectSettingsDesc: "Змініть назву проекту або видаліть проект.",
    saveChanges: "Зберегти зміни",
    saving: "Збереження...",
    deleteProject: "Видалити проект",
    deleteProjectDesc:
      "Введіть назву проекту точно для підтвердження видалення.",
    deleting: "Видалення...",
    projectUid: "UID проекту",

    // Send callback form
    sendCallback: "Надіслати callback",
    transactionIds: "ID транзакцій",
    transactionIdsPlaceholder:
      "ID транзакцій (розділені пробілом, комою або новим рядком)",
    sending: "Надсилання...",
    send: "Надіслати",

    // Transaction form
    addTransaction: "Додати транзакцію",
    title: "Назва (необов'язково)",
    titlePlaceholder: "Назва транзакції (необов'язково)",
    language: "Мова",
    selectLanguage: "Виберіть мову",
    amount: "Сума",
    amountPlaceholder: "0.1",
    destinationWallet: "Адреса гаманця призначення",
    destinationWalletPlaceholder: "0Q...",
    advancedSettings: "Розширені налаштування",
    successUrl: "URL успіху",
    successUrlPlaceholder: "https://example.com/success",
    failedUrl: "URL помилки",
    failedUrlPlaceholder: "https://example.com/failed",
    callbackUrl: "URL callback",
    callbackUrlPlaceholder: "https://example.com/callback",
    creatingTransaction: "Створення...",
    createTransaction: "Створити транзакцію",
  },

  // Validation errors
  errors: {
    walletRequired: "Адреса гаманця обов'язкова",
    projectNameRequired: "Назва проекту обов'язкова",
    networkRequired: "Мережа обов'язкова",
    currencyRequired: "Валюта обов'язкова",
    maxAmountGreater:
      "Максимальна сума повинна бути більше або рівна мінімальній",
  },
};
