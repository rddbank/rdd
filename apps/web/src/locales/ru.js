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
    routing: "Роутинг",
    theme: "Тема",
    light: "Светлая",
    dark: "Тёмная",
    system: "Системная",
    wallet: "Кошелёк",
    wallets: "Кошельки",
    notConnected: "Не подключён",
    logout: "Выйти",
    language: "Язык",
    settings: "Настройки",
    admin: "Админ",
    testnet: "Тестнет",
  },

  common: {
    copied: "Скопировано",
    copyFailed: "Не удалось скопировать",
    back: "Назад",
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

  // Routing page
  routing: {
    description:
      "Выберите, какие валюты принимает проект и в какой валюте он получает выплаты.",
    swaps: "Свапы",
    swapsHint:
      "Выберите сеть и отключите свап-площадки (Uniswap и другие DEX), которые не должны использоваться в ней.",
    swapsNone: "Для этой сети свап-площадки неизвестны.",
    payoutCurrencies: "Валюты выплаты",
    payoutHint:
      "Валюты и сети, в которых проект может получать средства. Не более 5.",
    acceptedCurrencies: "Принимаемые валюты",
    acceptedHint:
      "Валюты и сети, в которых плательщики могут отправлять платежи.",
    selectPayout: "Выберите валюту выплаты",
    payoutWallet: "Кошелёк для вывода",
    payoutWalletHint:
      "Для каждой валюты выплаты можно указать свой кошелёк. Выберите сохранённый кошелёк или кошелёк проекта.",
    selectWallet: "Выберите кошелёк",
    save: "Сохранить",
    saved: "Сохранено",
    reset: "Сбросить",
    selectProject: "Выберите проект, чтобы настроить его роутинг.",
    noProjects: "Проектов пока нет.",
    simTitle: "Симуляция транзакции",
    simHint:
      "Оценка комиссий и итоговой выплаты по маршруту. Курсы ориентировочные.",
    simAmount: "Сумма",
    simSource: "Оплачено в",
    simPayout: "Выплата в",
    simCommission: "Комиссия за хоп, %",
    simVia: "Промежуточные валюты",
    simViaHint:
      "Необязательно. Каждая промежуточная валюта добавляет обмен в маршрут.",
    simViaPick: "Выберите валюту",
    simAddHop: "Добавить хоп",
    simRemoveHop: "Убрать хоп",
    simHop: "Хоп",
    simRoute: "Маршрут",
    simRate: "Курс",
    simCommissionCol: "Комиссия",
    simReceived: "Получено",
    simTotal: "Общая комиссия",
    simNoRate: "Курс обмена недоступен для одной из валют.",
    simAmountHint: "Введите сумму, чтобы просимулировать маршрут.",
    simRouteHint:
      "Выберите принимаемую и выплатную валюты, чтобы построить маршрут.",
    treeTitle: "Пути свапов",
    treeHint:
      "Все маршруты от принимаемой валюты к выплатной — кликните по валюте, чтобы увидеть её пути. Подсвеченный путь используется в симуляции; приглушённые пути отключены.",
    treeDirect: "напрямую",
    treeUsed: "используется",
    treeDisabled: "отключён",
    treePan: "Перетаскивайте для панорамы · прокрутка — масштаб",
    treeDex: "DEX",
    treeRouter: "роутер",
    treeCross: "кросс-чейн",
    venueParamsTitle: "Параметры протоколов",
    venueParamsHint: "Комиссия и TVL для каждого свап-протокола",
    venueFee: "Комиссия, %",
    venueTvl: "TVL, $",
    venueCross: "Кросс-чейн",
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
    subtitle: "Подключите ваш кошелёк для доступа к панели управления",
    connectButton: "Подключить TON кошелек",
    connecting: "Подключение...",
    or: "или",
    manualHint: "Или укажите адрес кошелька в любой поддерживаемой сети.",
    addressPlaceholder: "Адрес кошелька",
    manualButton: "Подключить кошелёк",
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
    routing: "Роутинг",
    wallets: "Кошельки",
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
    path: "Путь транзакции",
    step: "Этап",
    rate: "Курс",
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

  // Wallets page
  wallets: {
    add: "Добавить кошелёк",
    addTitle: "Добавить кошелёк",
    network: "Сеть",
    address: "Адрес кошелька",
    addressPlaceholder: "Адрес кошелька для выбранной сети",
    creating: "Добавление...",
    create: "Добавить кошелёк",
    invalidAddress: "Введите корректный адрес кошелька для выбранной сети",
    empty: "Кошельков пока нет",
    noResults: "Подходящих кошельков нет",
    emptyHint:
      "Сохранённые кошельки можно выбрать как адрес назначения при создании платежа.",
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
    savedWallet: "Сохранённый кошелёк",
    selectWallet: "Выберите кошелёк",
    customWallet: "Свой адрес",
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
    platform: {
      title: "Платформа",
      description:
        "Публичный домен сайта, URL платёжного приложения и домен TON proof — используются в платёжных ссылках, виджетах и входе через кошелёк.",
      domainUrl: "Домен сайта (URL)",
      domainUrlHint:
        "Базовый URL дашборда/API, например https://pay.example.com",
      payUrl: "URL платёжного приложения",
      payUrlHint:
        "Необязательный override для checkout, например https://pay.example.com/pay",
      tonProofDomain: "Домен TON proof",
      tonProofDomainHint:
        "Домен из tonconnect-манифеста; должен совпадать с origin платёжного приложения.",
      source: {
        default: "Конфигурация по умолчанию",
        override: "Сохранённые настройки",
      },
      saved: "Настройки платформы сохранены",
      save: "Сохранить",
      saving: "Сохранение…",
    },
    apiKeys: {
      title: "API-ключи",
      description:
        "Ключи для серверного доступа к API. Секрет показывается один раз при создании.",
      add: "Создать ключ",
      addTitle: "Создать API-ключ",
      addHint: "Права можно настроить после создания.",
      name: "Имя",
      namePlaceholder: "Production backend",
      key: "Ключ",
      permissions: "Права",
      permissionsCount: "прав",
      status: "Статус",
      active: "Активен",
      inactive: "Неактивен",
      createdAt: "Создан",
      empty: "API-ключей пока нет",
      edit: "Изменить ключ",
      editTitle: "Редактировать API-ключ",
      created: "API-ключ создан",
      saved: "API-ключ обновлён",
      deleted: "API-ключ удалён",
      delete: "Удалить",
      deleteTitle: "Удалить API-ключ?",
      deleteHint: "Ключ перестанет работать немедленно:",
      secretTitle: "Скопируйте API-ключ",
      secretHint:
        "Сохраните его в надёжном месте — он больше не будет показан.",
      copyKey: "Скопировать ключ",
      done: "Готово",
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
