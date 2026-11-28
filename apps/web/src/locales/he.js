export const he = {
  // Sidebar
  sidebar: {
    platform: "פלטפורמה",
    payments: "תשלומים",
    balance: "יתרה",
    statistic: "סטטיסטיקה",
    products: "מוצרים",
    services: "שירותים",
    fundraising: "גיוס כספים",
    donations: "תרומות",
    logout: "התנתק",
    language: "שפה",
    theme: "ערכת נושא",
    light: "בהיר",
    dark: "כהה",
    system: "מערכת",
    wallet: "ארנק",
    notConnected: "לא מחובר",
    settings: "הגדרות",
  },

  // Footer
  footer: {
    dev: "פיתוח",
    live: "מקוון",
    down: "לא מקוון",
    documentation: "תיעוד",
    terms: "תנאי שירות",
    privacy: "מדיניות פרטיות",
    support: "תמיכה",
    crypto: "קריפטו",
    displayCurrency: "מטבע תצוגה",
  },
  // Auth page
  auth: {
    title: "Red Diamond Pay",
    subtitle: "חבר את הארנק TON שלך כדי לגשת ללוח המחוונים",
    connectButton: "חבר ארנק TON",
    connecting: "מתחבר...",
    terms: "על ידי התחברות, אתה מסכים לתנאי השירות שלנו",
  },

  // Page titles
  pages: {
    payments: "תשלומים",
    balance: "יתרה",
    statistic: "סטטיסטיקה",
  },

  // Projects component
  projects: {
    createProject: "צור פרויקט",
    projectSettings: "הגדרות פרויקט",
    noProjects: "אין פרויקטים עדיין. צור את הפרויקט הראשון שלך כדי להתחיל.",
  },

  // Transactions toolbar
  transactions: {
    search: "חפש עסקאות...",
    sendCallback: "שלח Callback",
    addTransaction: "הוסף עסקה",
    empty: "לא נמצאו עסקאות",
    emptyAdd: "הוסף את העסקה הראשונה שלך",
    id: "מזהה",
    title: "כותרת",
    amount: "סכום",
    currency: "מטבע",
    network: "רשת",
    status: "סטטוס",
    date: "תאריך",
    destination: "יעד",
    from: "מאת",
    to: "אל",
    refresh: "רענן סטטוס",
    copy: "העתק",
    copyLink: "העתק קישור",
    created: "העסקה נוצרה",
    link: "קישור",
  },

  // Transaction statuses
  status: {
    created: "נוצרה",
    processing: "עיבוד",
    success: "הצלחה",
    failed: "כישלון",
    pending: "ממתין",
    confirmed: "אושר",
  },

  // Balance page
  balance: {
    project: "פרויקט",
    amount: "סכום",
    currency: "מטבע",
    network: "רשת",
    noProjects: "לא נמצאו פרויקטים",
    error: "שגיאה",
  },

  // Statistic page
  statistic: {
    countOfTransactions: "מספר עסקאות",
    transactionAmount: "סכום עסקאות",
    conversion: "המרה",
    successful: "מוצלחות",
    unsuccessful: "כושלות",
    created: "נוצרו",
    userGeography: "גאוגרפיית משתמשים",
    geographyNotImplemented: "ניתוח גאוגרפי לא מיושם",
  },

  // Forms
  forms: {
    // Project create form
    createProject: "צור פרויקט",
    projectName: "שם הפרויקט",
    projectNamePlaceholder: "הפרויקט שלי",
    description: "תיאור",
    descriptionPlaceholder: "תיאור אופציונלי",
    network: "רשת",
    selectNetwork: "בחר רשת",
    currency: "מטבע",
    selectCurrency: "בחר מטבע",
    minAmount: "סכום מינימלי",
    minAmountPlaceholder: "0.1",
    maxAmount: "סכום מקסימלי",
    maxAmountPlaceholder: "10",
    merchantUrl: "כתובת URL של סוחר",
    merchantUrlPlaceholder: "https://example.com/webhook",
    walletAddress: "כתובת הארנק",
    selectedNetwork: "רשת נבחרת",
    creating: "יוצר...",
    create: "צור פרויקט",

    // Project edit form
    projectSettings: "הגדרות פרויקט",
    noProjects: "No projects yet. Create your first project to get started.",
    projectSettingsDesc: "ערוך את שם הפרויקט או מחק את הפרויקט.",
    saveChanges: "שמור שינויים",
    saving: "שומר...",
    deleteProject: "מחק פרויקט",
    deleteProjectDesc: "הזן את שם הפרויקט בדיוק כדי לאשר את המחיקה.",
    deleting: "מוחק...",
    projectUid: "מזהה פרויקט",

    // Send callback form
    sendCallback: "שלח Callback",
    transactionIds: "מזהי עסקאות",
    transactionIdsPlaceholder: "מזהי עסקאות (מופרדים ברווח, פסיק או שורה חדשה)",
    sending: "שולח...",
    send: "שלח",

    // Transaction form
    addTransaction: "הוסף עסקה",
    title: "כותרת (אופציונלי)",
    titlePlaceholder: "כותרת עסקה (אופציונלי)",
    language: "שפה",
    selectLanguage: "בחר שפה",
    amount: "סכום",
    amountPlaceholder: "0.1",
    destinationWallet: "כתובת ארנק יעד",
    destinationWalletPlaceholder: "0Q...",
    advancedSettings: "הגדרות מתקדמות",
    successUrl: "כתובת URL הצלחה",
    successUrlPlaceholder: "https://example.com/success",
    failedUrl: "כתובת URL כישלון",
    failedUrlPlaceholder: "https://example.com/failed",
    callbackUrl: "כתובת URL Callback",
    callbackUrlPlaceholder: "https://example.com/callback",
    creatingTransaction: "יוצר...",
    createTransaction: "צור עסקה",
  },

  // Validation errors
  errors: {
    walletRequired: "כתובת הארנק נדרשת",
    projectNameRequired: "שם הפרויקט נדרש",
    networkRequired: "הרשת נדרשת",
    currencyRequired: "המטבע נדרש",
    maxAmountGreater: "הסכום המקסימלי חייב להיות גדול או שווה לסכום המינימלי",
  },
};
