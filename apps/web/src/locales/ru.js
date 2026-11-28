export const ru = {
  // Sidebar
  sidebar: {
    platform: "Платформа",
    payments: "Платежи",
    balance: "Баланс",
    statistic: "Статистика",
    products: "Продукты",
    services: "Услуги",
    fundraising: "Сборы",
    donations: "Пожертвования",
    widgets: "Виджеты",
    theme: "Тема",
    light: "Светлая",
    dark: "Тёмная",
    system: "Системная",
    wallet: "Кошелёк",
    notConnected: "Не подключён",
    logout: "Выйти",
    language: "Язык",
    settings: "Настройки",
    admin: "Админ",
  },

  common: {
    copied: "Скопировано",
    copyFailed: "Не удалось скопировать",
  },

  settings: {
    title: "Настройки",
    description: "Управление параметрами панели управления.",
    general: "Общие",
    appearance: "Оформление",
    language: "Язык",
    languageHint: "Язык интерфейса",
    theme: "Тема",
    themeHint: "Выберите, как выглядит панель управления.",
  },

  // Footer
  footer: {
    dev: "Разработка",
    live: "Работает",
    down: "Недоступен",
    documentation: "Документация",
    terms: "Условия использования",
    privacy: "Политика конфиденциальности",
    support: "Поддержка",
    crypto: "Крипто",
    displayCurrency: "Валюта отображения",
  },
  // Auth page
  auth: {
    title: "Red Diamond Pay",
    subtitle: "Подключите ваш TON кошелек для доступа к панели управления",
    connectButton: "Подключить TON кошелек",
    connecting: "Подключение...",
    terms:
      'Подключаясь, вы соглашаетесь с нашими <a href="/terms-of-use.txt" target="_blank" rel="noopener noreferrer">Условиями использования</a> и <a href="/privacy-policy.txt" target="_blank" rel="noopener noreferrer">Политикой конфиденциальности</a>',
  },

  // Page titles
  pages: {
    payments: "Платежи",
    balance: "Баланс",
    statistic: "Статистика",
    products: "Продукты",
    services: "Услуги",
    fundraising: "Сборы",
    donations: "Пожертвования",
    widgets: "Виджеты",
    admin: "Администрирование",
  },

  // Projects component
  projects: {
    createProject: "Создать проект",
    projectSettings: "Настройки проекта",
    noProjects: "Проектов пока нет. Создайте свой первый проект, чтобы начать.",
  },

  // Transactions toolbar
  transactions: {
    search: "Поиск транзакций...",
    sendCallback: "Отправить callback",
    addTransaction: "Добавить транзакцию",
    empty: "Транзакции не найдены",
    emptyAdd: "Добавьте вашу первую транзакцию",
    id: "ID",
    title: "Название",
    amount: "Сумма",
    currency: "Валюта",
    network: "Сеть",
    status: "Статус",
    date: "Дата",
    destination: "Назначение",
    from: "От",
    to: "Кому",
    refresh: "Обновить статус",
    copy: "Копировать",
    copyLink: "Копировать ссылку",
    created: "Транзакция создана",
    link: "Ссылка",
    all: "Все",
    filter: "Фильтр",
    filters: "Фильтры",
    addFilter: "Добавить фильтр...",
    reset: "Сбросить",
    showResults: "Показать",
    compact: "Компактные строки",
    total: "Всего",
    normal: "Обычные строки",
    noResults: "Ничего не найдено",
    calc: {
      sum: "СУММА",
      avg: "СРЕДНЕЕ",
      count: "КОЛ-ВО",
      min: "МИН",
      max: "МАКС",
    },
  },

  // Export
  export: {
    title: "Экспорт",
    csv: "CSV",
    json: "JSON",
    xlsx: "XLSX",
    jpg: "JPG",
    png: "PNG",
    empty: "Нечего экспортировать",
  },

  // Sections that are not released yet
  comingSoon: {
    title: "Раздел находится в разработке",
    description:
      "Раздел ещё не готов. Следите за новостями, чтобы узнать о запуске первыми.",
    follow: "Следить за новостями",
    telegram: "Telegram",
    twitter: "X (Twitter)",
  },

  // Transaction statuses
  status: {
    created: "Создана",
    processing: "Обработка",
    success: "Успешно",
    failed: "Ошибка",
    pending: "Ожидание",
    confirmed: "Подтверждено",
  },

  // Balance page
  balance: {
    project: "Проект",
    amount: "Сумма",
    currency: "Валюта",
    network: "Сеть",
    noProjects: "Проекты не найдены",
    error: "Ошибка",
    viewGrid: "Вид сеткой",
    viewSquare: "Квадратные карточки",
  },

  // Statistic page
  statistic: {
    countOfTransactions: "Количество транзакций",
    transactionAmount: "Сумма транзакций",
    conversion: "Конверсия",
    successful: "Успешные",
    unsuccessful: "Неуспешные",
    created: "Созданные",
    userGeography: "География пользователей",
    geographyNotImplemented: "Аналитика географии не реализована",
  },

  // Forms
  forms: {
    // Project create form
    createProject: "Создать проект",
    projectName: "Название проекта",
    projectNamePlaceholder: "Мой проект",
    description: "Описание",
    descriptionPlaceholder: "Необязательное описание",
    network: "Сеть",
    selectNetwork: "Выберите сеть",
    currency: "Валюта",
    selectCurrency: "Выберите валюту",
    minAmount: "Минимальная сумма",
    minAmountPlaceholder: "0.1",
    maxAmount: "Максимальная сумма",
    maxAmountPlaceholder: "10",
    merchantUrl: "URL мерчанта",
    merchantUrlPlaceholder: "https://example.com/webhook",
    walletAddress: "Адрес кошелька",
    selectedNetwork: "Выбранная сеть",
    creating: "Создание...",
    create: "Создать проект",

    // Project edit form
    projectSettings: "Настройки проекта",
    projectSettingsDesc: "Измените название проекта или удалите проект.",
    saveChanges: "Сохранить изменения",
    saving: "Сохранение...",
    deleteProject: "Удалить проект",
    deleteProjectDesc:
      "Введите название проекта точно для подтверждения удаления.",
    deleting: "Удаление...",
    projectUid: "UID проекта",

    // Send callback form
    sendCallback: "Отправить callback",
    transactionIds: "ID транзакций",
    transactionIdsPlaceholder:
      "ID транзакций (разделенные пробелом, запятой или новой строкой)",
    sending: "Отправка...",
    send: "Отправить",

    // Transaction form
    addTransaction: "Добавить транзакцию",
    title: "Название (необязательно)",
    titlePlaceholder: "Название транзакции (необязательно)",
    language: "Язык",
    selectLanguage: "Выберите язык",
    amount: "Сумма",
    amountPlaceholder: "0.1",
    destinationWallet: "Адрес кошелька назначения",
    destinationWalletPlaceholder: "0Q...",
    advancedSettings: "Расширенные настройки",
    successUrl: "URL успеха",
    successUrlPlaceholder: "https://example.com/success",
    failedUrl: "URL ошибки",
    failedUrlPlaceholder: "https://example.com/failed",
    callbackUrl: "URL callback",
    callbackUrlPlaceholder: "https://example.com/callback",
    creatingTransaction: "Создание...",
    createTransaction: "Создать транзакцию",
  },

  // Подписка
  subscription: {
    limitTitle: "Достигнут лимит транзакций",
    limitDescription:
      "Вы достигли 500 транзакций на текущем тарифе. Оформите подписку, чтобы продолжать получать новые транзакции.",
    subscribe: "Оформить подписку",
    later: "Позже",
  },

  // Администрирование
  admin: {
    loading: "Загрузка…",
    save: "Сохранить",
    saving: "Сохранение…",
    noAccess: "Нет доступа",
    noAccessHint: "У вашего кошелька нет прав администратора.",
    fullAccess: "Полный доступ",
    permission: "Право",
    permissionsHint:
      "Права хранятся битовой маской. Полный доступ даёт все права.",
    actions: {
      read: "Просмотр",
      create: "Создание",
      update: "Редактирование",
      delete: "Удаление",
    },
    resources: {
      projects: "Проекты",
      services: "Услуги",
      products: "Продукты",
      transactions: "Транзакции",
      settings: "Настройки",
      users: "Пользователи",
    },
    database: {
      title: "База данных",
      description:
        "Подключение PostgreSQL, используемое бэкендом. Изменения применяются сразу: соединение переподключается и запускаются миграции.",
      hostname: "Хост",
      port: "Порт",
      database: "База данных",
      username: "Пользователь",
      password: "Пароль",
      poolSize: "Размер пула",
      source: {
        default: "Конфигурация по умолчанию",
        override: "Сохранённые настройки",
      },
      saved: "Настройки базы данных сохранены",
      save: "Сохранить и переподключить",
      saving: "Переподключение…",
      restartHint: "Соединение с БД перезапускается при сохранении.",
    },
    users: {
      title: "Пользователи",
      description:
        "Пользователи панели, идентифицируемые по адресу кошелька. Права хранятся битовой маской.",
      add: "Добавить",
      addTitle: "Добавить пользователя",
      addHint: "Права не выдаются, пока вы их не настроите.",
      wallet: "Адрес кошелька",
      name: "Имя",
      permissions: "Права",
      permissionsCount: "прав",
      status: "Статус",
      active: "Активен",
      inactive: "Неактивен",
      empty: "Пользователей пока нет",
      edit: "Изменить права",
      editTitle: "Редактировать пользователя",
      created: "Пользователь добавлен",
      saved: "Пользователь обновлён",
      deleted: "Пользователь удалён",
      delete: "Удалить",
      deleteTitle: "Удалить пользователя?",
      deleteHint: "Все права для этого кошелька будут отозваны:",
    },
  },

  // Validation errors
  errors: {
    walletRequired: "Адрес кошелька обязателен",
    projectNameRequired: "Название проекта обязательно",
    networkRequired: "Сеть обязательна",
    currencyRequired: "Валюта обязательна",
    maxAmountGreater:
      "Максимальная сумма должна быть больше или равна минимальной",
  },
};
