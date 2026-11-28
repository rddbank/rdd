export const az = {
  // Sidebar
  sidebar: {
    platform: "Platform",
    payments: "Ödənişlər",
    balance: "Balans",
    statistic: "Statistika",
    products: "Məhsullar",
    services: "Xidmətlər",
    fundraising: "Vəsait toplama",
    donations: "İanələr",
    logout: "Çıxış",
    language: "Dil",
    theme: "Tema",
    light: "İşıqlı",
    dark: "Qaranlıq",
    system: "Sistem",
    wallet: "Cüzdan",
    notConnected: "Qoşulmayıb",
    settings: "Parametrlər",
  },

  // Footer
  footer: {
    dev: "İnkişaf",
    live: "Onlayn",
    down: "Oflayn",
    documentation: "Sənədləşmə",
    terms: "Xidmət şərtləri",
    privacy: "Məxfilik siyasəti",
    support: "Dəstək",
    crypto: "Kripto",
    displayCurrency: "Göstərilən valyuta",
  },
  // Auth page
  auth: {
    title: "Red Diamond Pay",
    subtitle: "Panelə daxil olmaq üçün TON cüzdanınızı bağlayın",
    connectButton: "TON Cüzdanını Bağla",
    connecting: "Bağlanır...",
    terms: "Bağlanaraq, bizim Xidmət Şərtlərimizlə razı olursunuz",
  },

  // Page titles
  pages: {
    payments: "Ödənişlər",
    balance: "Balans",
    statistic: "Statistika",
  },

  // Projects component
  projects: {
    createProject: "Layihə yarat",
    projectSettings: "Layihə ayarları",
    noProjects: "Hələ layihə yoxdur. Başlamaq üçün ilk layihənizi yaradın.",
  },

  // Transactions toolbar
  transactions: {
    search: "Əməliyyatları axtar...",
    sendCallback: "Callback Göndər",
    addTransaction: "Əməliyyat Əlavə Et",
    empty: "Əməliyyat tapılmadı",
    emptyAdd: "İlk əməliyyatınızı əlavə edin",
    id: "ID",
    title: "Başlıq",
    amount: "Məbləğ",
    currency: "Valyuta",
    network: "Şəbəkə",
    status: "Status",
    date: "Tarix",
    destination: "Təyinat",
    from: "Kimdən",
    to: "Kime",
    refresh: "Statusu yenilə",
    copy: "Kopyala",
    copyLink: "Linki kopyala",
    created: "Əməliyyat yaradıldı",
    link: "Link",
  },

  // Transaction statuses
  status: {
    created: "Yaradıldı",
    processing: "İşlənmə",
    success: "Uğurlu",
    failed: "Uğursuz",
    pending: "Gözləmədə",
    confirmed: "Təsdiqlənib",
  },

  // Balance page
  balance: {
    project: "Layihə",
    amount: "Məbləğ",
    currency: "Valyuta",
    network: "Şəbəkə",
    noProjects: "Layihə tapılmadı",
    error: "Xəta",
  },

  // Statistic page
  statistic: {
    countOfTransactions: "Əməliyyat sayı",
    transactionAmount: "Əməliyyat məbləği",
    conversion: "Konversiya",
    successful: "Uğurlu",
    unsuccessful: "Uğursuz",
    created: "Yaradılmış",
    userGeography: "İstifadəçi Coğrafiyası",
    geographyNotImplemented: "Coğrafi təhlil həyata keçirilməyib",
  },

  // Forms
  forms: {
    // Project create form
    createProject: "Layihə Yarat",
    projectName: "Layihə adı",
    projectNamePlaceholder: "Layihəm",
    description: "Təsvir",
    descriptionPlaceholder: "İstəyə bağlı təsvir",
    network: "Şəbəkə",
    selectNetwork: "Şəbəkə seçin",
    currency: "Valyuta",
    selectCurrency: "Valyuta seçin",
    minAmount: "Minimum məbləğ",
    minAmountPlaceholder: "0.1",
    maxAmount: "Maksimum məbləğ",
    maxAmountPlaceholder: "10",
    merchantUrl: "Satıcı URL",
    merchantUrlPlaceholder: "https://example.com/webhook",
    walletAddress: "Cüzdan ünvanı",
    selectedNetwork: "Seçilmiş şəbəkə",
    creating: "Yaradılır...",
    create: "Layihə Yarat",

    // Project edit form
    projectSettings: "Layihə Ayarları",
    noProjects: "No projects yet. Create your first project to get started.",
    projectSettingsDesc: "Layihə adını redaktə edin və ya layihəni silin.",
    saveChanges: "Dəyişiklikləri yadda saxla",
    saving: "Yadda saxlanır...",
    deleteProject: "Layihəni sil",
    deleteProjectDesc:
      "Silməni təsdiqləmək üçün layihə adını dəqiq daxil edin.",
    deleting: "Silinir...",
    projectUid: "Layihə UID",

    // Send callback form
    sendCallback: "Callback Göndər",
    transactionIds: "Əməliyyat ID-ləri",
    transactionIdsPlaceholder:
      "Əməliyyat ID-ləri (boşluq, vergül və ya yeni sətir ilə ayrılmış)",
    sending: "Göndərilir...",
    send: "Göndər",

    // Transaction form
    addTransaction: "Əməliyyat Əlavə Et",
    title: "Başlıq (istəyə bağlı)",
    titlePlaceholder: "Əməliyyat başlığı (istəyə bağlı)",
    language: "Dil",
    selectLanguage: "Dil seçin",
    amount: "Məbləğ",
    amountPlaceholder: "0.1",
    destinationWallet: "Təyinat cüzdan ünvanı",
    destinationWalletPlaceholder: "0Q...",
    advancedSettings: "Əlavə Ayarlar",
    successUrl: "Uğur URL",
    successUrlPlaceholder: "https://example.com/success",
    failedUrl: "Uğursuzluq URL",
    failedUrlPlaceholder: "https://example.com/failed",
    callbackUrl: "Callback URL",
    callbackUrlPlaceholder: "https://example.com/callback",
    creatingTransaction: "Yaradılır...",
    createTransaction: "Əməliyyat Yarat",
  },

  // Validation errors
  errors: {
    walletRequired: "Cüzdan ünvanı tələb olunur",
    projectNameRequired: "Layihə adı tələb olunur",
    networkRequired: "Şəbəkə tələb olunur",
    currencyRequired: "Valyuta tələb olunur",
    maxAmountGreater:
      "Maksimum məbləğ minimum məbləğdən böyük və ya bərabər olmalıdır",
  },
};
