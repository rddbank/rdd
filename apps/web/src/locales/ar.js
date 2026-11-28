export const ar = {
  // Sidebar
  sidebar: {
    platform: "المنصة",
    payments: "المدفوعات",
    balance: "الرصيد",
    statistic: "الإحصائيات",
    products: "المنتجات",
    services: "الخدمات",
    fundraising: "جمع التبرعات",
    donations: "التبرعات",
    logout: "تسجيل الخروج",
    language: "اللغة",
    theme: "المظهر",
    light: "فاتح",
    dark: "داكن",
    system: "النظام",
    wallet: "المحفظة",
    notConnected: "غير متصل",
    settings: "الإعدادات",
  },

  // Footer
  footer: {
    dev: "تطوير",
    live: "متصل",
    down: "غير متصل",
    documentation: "الوثائق",
    terms: "شروط الخدمة",
    privacy: "سياسة الخصوصية",
    support: "الدعم",
    crypto: "عملات رقمية",
    displayCurrency: "عملة العرض",
  },
  // Auth page
  auth: {
    title: "Red Diamond Pay",
    subtitle: "قم بتوصيل محفظة TON الخاصة بك للوصول إلى لوحة التحكم",
    connectButton: "توصيل محفظة TON",
    connecting: "جاري التوصيل...",
    terms: "بالتوصيل، أنت توافق على شروط الخدمة الخاصة بنا",
  },

  // Page titles
  pages: {
    payments: "المدفوعات",
    balance: "الرصيد",
    statistic: "الإحصائيات",
  },

  // Projects component
  projects: {
    createProject: "إنشاء مشروع",
    projectSettings: "إعدادات المشروع",
    noProjects: "لا توجد مشاريع بعد. أنشئ مشروعك الأول للبدء.",
  },

  // Transactions toolbar
  transactions: {
    search: "البحث في المعاملات...",
    sendCallback: "إرسال رد الاتصال",
    addTransaction: "إضافة معاملة",
    empty: "لم يتم العثور على معاملات",
    emptyAdd: "أضف معاملتك الأولى",
    id: "المعرف",
    title: "العنوان",
    amount: "المبلغ",
    currency: "العملة",
    network: "الشبكة",
    status: "الحالة",
    date: "التاريخ",
    destination: "الوجهة",
    from: "من",
    to: "إلى",
    refresh: "تحديث الحالة",
    copy: "نسخ",
    copyLink: "نسخ الرابط",
    created: "تم إنشاء المعاملة",
    link: "الرابط",
  },

  // Transaction statuses
  status: {
    created: "تم الإنشاء",
    processing: "جاري المعالجة",
    success: "نجح",
    failed: "فشل",
    pending: "معلق",
    confirmed: "مؤكد",
  },

  // Balance page
  balance: {
    project: "المشروع",
    amount: "المبلغ",
    currency: "العملة",
    network: "الشبكة",
    noProjects: "لم يتم العثور على مشاريع",
    error: "خطأ",
  },

  // Statistic page
  statistic: {
    countOfTransactions: "عدد المعاملات",
    transactionAmount: "مبلغ المعاملات",
    conversion: "التحويل",
    successful: "ناجحة",
    unsuccessful: "فاشلة",
    created: "تم الإنشاء",
    userGeography: "جغرافيا المستخدمين",
    geographyNotImplemented: "تحليل الجغرافيا غير مطبق",
  },

  // Forms
  forms: {
    // Project create form
    createProject: "إنشاء مشروع",
    projectName: "اسم المشروع",
    projectNamePlaceholder: "مشروعي",
    description: "الوصف",
    descriptionPlaceholder: "وصف اختياري",
    network: "الشبكة",
    selectNetwork: "اختر الشبكة",
    currency: "العملة",
    selectCurrency: "اختر العملة",
    minAmount: "الحد الأدنى للمبلغ",
    minAmountPlaceholder: "0.1",
    maxAmount: "الحد الأقصى للمبلغ",
    maxAmountPlaceholder: "10",
    merchantUrl: "رابط التاجر",
    merchantUrlPlaceholder: "https://example.com/webhook",
    walletAddress: "عنوان المحفظة",
    selectedNetwork: "الشبكة المحددة",
    creating: "جاري الإنشاء...",
    create: "إنشاء المشروع",

    // Project edit form
    projectSettings: "إعدادات المشروع",
    noProjects: "No projects yet. Create your first project to get started.",
    projectSettingsDesc: "عدل اسم المشروع أو احذف المشروع.",
    saveChanges: "حفظ التغييرات",
    saving: "جاري الحفظ...",
    deleteProject: "حذف المشروع",
    deleteProjectDesc: "أدخل اسم المشروع بالضبط لتأكيد الحذف.",
    deleting: "جاري الحذف...",
    projectUid: "معرف المشروع",

    // Send callback form
    sendCallback: "إرسال رد الاتصال",
    transactionIds: "معرفات المعاملات",
    transactionIdsPlaceholder:
      "معرفات المعاملات (مفصولة بمسافة أو فاصلة أو سطر جديد)",
    sending: "جاري الإرسال...",
    send: "إرسال",

    // Transaction form
    addTransaction: "إضافة معاملة",
    title: "العنوان (اختياري)",
    titlePlaceholder: "عنوان المعاملة (اختياري)",
    language: "اللغة",
    selectLanguage: "اختر اللغة",
    amount: "المبلغ",
    amountPlaceholder: "0.1",
    destinationWallet: "عنوان محفظة الوجهة",
    destinationWalletPlaceholder: "0Q...",
    advancedSettings: "إعدادات متقدمة",
    successUrl: "رابط النجاح",
    successUrlPlaceholder: "https://example.com/success",
    failedUrl: "رابط الفشل",
    failedUrlPlaceholder: "https://example.com/failed",
    callbackUrl: "رابط رد الاتصال",
    callbackUrlPlaceholder: "https://example.com/callback",
    creatingTransaction: "جاري الإنشاء...",
    createTransaction: "إنشاء المعاملة",
  },

  // Validation errors
  errors: {
    walletRequired: "عنوان المحفظة مطلوب",
    projectNameRequired: "اسم المشروع مطلوب",
    networkRequired: "الشبكة مطلوبة",
    currencyRequired: "العملة مطلوبة",
    maxAmountGreater:
      "يجب أن يكون الحد الأقصى للمبلغ أكبر من أو يساوي الحد الأدنى",
  },
};
