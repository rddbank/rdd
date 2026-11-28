export const hi = {
  // Sidebar
  sidebar: {
    platform: "प्लेटफ़ॉर्म",
    payments: "भुगतान",
    balance: "बैलेंस",
    statistic: "आंकड़े",
    products: "उत्पाद",
    services: "सेवाएँ",
    fundraising: "धन संग्रह",
    donations: "दान",
    logout: "लॉग आउट",
    language: "भाषा",
    theme: "थीम",
    light: "हल्का",
    dark: "गहरा",
    system: "सिस्टम",
    wallet: "वॉलेट",
    notConnected: "कनेक्ट नहीं है",
    settings: "सेटिंग्स",
  },

  // Footer
  footer: {
    dev: "डेवलपमेंट",
    live: "ऑनलाइन",
    down: "ऑफ़लाइन",
    documentation: "दस्तावेज़",
    terms: "सेवा की शर्तें",
    privacy: "गोपनीयता नीति",
    support: "सहायता",
    crypto: "क्रिप्टो",
    displayCurrency: "प्रदर्शन मुद्रा",
  },
  // Auth page
  auth: {
    title: "Red Diamond Pay",
    subtitle: "डैशबोर्ड तक पहुँचने के लिए अपना TON वॉलेट कनेक्ट करें",
    connectButton: "TON वॉलेट कनेक्ट करें",
    connecting: "कनेक्ट हो रहा है...",
    terms: "कनेक्ट करके, आप हमारी सेवा की शर्तों से सहमत होते हैं",
  },

  // Page titles
  pages: {
    payments: "भुगतान",
    balance: "बैलेंस",
    statistic: "आंकड़े",
  },

  // Projects component
  projects: {
    createProject: "प्रोजेक्ट बनाएं",
    projectSettings: "प्रोजेक्ट सेटिंग्स",
    noProjects: "अभी तक कोई प्रोजेक्ट नहीं है। शुरू करने के लिए अपना पहला प्रोजेक्ट बनाएं।",
  },

  // Transactions toolbar
  transactions: {
    search: "लेनदेन खोजें...",
    sendCallback: "कॉलबैक भेजें",
    addTransaction: "लेनदेन जोड़ें",
    empty: "कोई लेनदेन नहीं मिला",
    emptyAdd: "अपना पहला लेनदेन जोड़ें",
    id: "आईडी",
    title: "शीर्षक",
    amount: "राशि",
    currency: "मुद्रा",
    network: "नेटवर्क",
    status: "स्थिति",
    date: "दिनांक",
    destination: "गंतव्य",
    from: "से",
    to: "को",
    refresh: "स्थिति रिफ्रेश करें",
    copy: "कॉपी करें",
    copyLink: "लिंक कॉपी करें",
    created: "लेनदेन बनाया गया",
    link: "लिंक",
  },

  // Transaction statuses
  status: {
    created: "बनाया गया",
    processing: "प्रोसेसिंग",
    success: "सफल",
    failed: "विफल",
    pending: "लंबित",
    confirmed: "पुष्टि की गई",
  },

  // Balance page
  balance: {
    project: "प्रोजेक्ट",
    amount: "राशि",
    currency: "मुद्रा",
    network: "नेटवर्क",
    noProjects: "कोई प्रोजेक्ट नहीं मिला",
    error: "त्रुटि",
  },

  // Statistic page
  statistic: {
    countOfTransactions: "लेनदेन की संख्या",
    transactionAmount: "लेनदेन राशि",
    conversion: "रूपांतरण",
    successful: "सफल",
    unsuccessful: "असफल",
    created: "बनाए गए",
    userGeography: "उपयोगकर्ता भूगोल",
    geographyNotImplemented: "भौगोलिक विश्लेषण लागू नहीं किया गया",
  },

  // Forms
  forms: {
    // Project create form
    createProject: "प्रोजेक्ट बनाएं",
    projectName: "प्रोजेक्ट का नाम",
    projectNamePlaceholder: "मेरा प्रोजेक्ट",
    description: "विवरण",
    descriptionPlaceholder: "वैकल्पिक विवरण",
    network: "नेटवर्क",
    selectNetwork: "नेटवर्क चुनें",
    currency: "मुद्रा",
    selectCurrency: "मुद्रा चुनें",
    minAmount: "न्यूनतम राशि",
    minAmountPlaceholder: "0.1",
    maxAmount: "अधिकतम राशि",
    maxAmountPlaceholder: "10",
    merchantUrl: "मर्चेंट URL",
    merchantUrlPlaceholder: "https://example.com/webhook",
    walletAddress: "वॉलेट पता",
    selectedNetwork: "चयनित नेटवर्क",
    creating: "बना रहा है...",
    create: "प्रोजेक्ट बनाएं",

    // Project edit form
    projectSettings: "प्रोजेक्ट सेटिंग्स",
    noProjects: "No projects yet. Create your first project to get started.",
    projectSettingsDesc: "प्रोजेक्ट का नाम संपादित करें या प्रोजेक्ट हटाएं।",
    saveChanges: "परिवर्तन सहेजें",
    saving: "सहेज रहा है...",
    deleteProject: "प्रोजेक्ट हटाएं",
    deleteProjectDesc: "हटाने की पुष्टि के लिए प्रोजेक्ट का नाम सटीक रूप से दर्ज करें।",
    deleting: "हटा रहा है...",
    projectUid: "प्रोजेक्ट UID",

    // Send callback form
    sendCallback: "कॉलबैक भेजें",
    transactionIds: "लेनदेन आईडी",
    transactionIdsPlaceholder:
      "लेनदेन आईडी (रिक्त स्थान, अल्पविराम या नई पंक्ति से अलग)",
    sending: "भेज रहा है...",
    send: "भेजें",

    // Transaction form
    addTransaction: "लेनदेन जोड़ें",
    title: "शीर्षक (वैकल्पिक)",
    titlePlaceholder: "लेनदेन शीर्षक (वैकल्पिक)",
    language: "भाषा",
    selectLanguage: "भाषा चुनें",
    amount: "राशि",
    amountPlaceholder: "0.1",
    destinationWallet: "गंतव्य वॉलेट पता",
    destinationWalletPlaceholder: "0Q...",
    advancedSettings: "उन्नत सेटिंग्स",
    successUrl: "सफलता URL",
    successUrlPlaceholder: "https://example.com/success",
    failedUrl: "विफलता URL",
    failedUrlPlaceholder: "https://example.com/failed",
    callbackUrl: "कॉलबैक URL",
    callbackUrlPlaceholder: "https://example.com/callback",
    creatingTransaction: "बना रहा है...",
    createTransaction: "लेनदेन बनाएं",
  },

  // Validation errors
  errors: {
    walletRequired: "वॉलेट पता आवश्यक है",
    projectNameRequired: "प्रोजेक्ट का नाम आवश्यक है",
    networkRequired: "नेटवर्क आवश्यक है",
    currencyRequired: "मुद्रा आवश्यक है",
    maxAmountGreater: "अधिकतम राशि न्यूनतम राशि से अधिक या बराबर होनी चाहिए",
  },
};
