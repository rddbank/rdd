export const ka = {
  // Sidebar
  sidebar: {
    platform: "პლატფორმა",
    payments: "გადახდები",
    balance: "ბალანსი",
    statistic: "სტატისტიკა",
    products: "პროდუქტები",
    services: "სერვისები",
    fundraising: "თანხის შეგროვება",
    donations: "შემოწირულობები",
    logout: "გასვლა",
    language: "ენა",
    theme: "თემა",
    light: "ღია",
    dark: "მუქი",
    system: "სისტემა",
    wallet: "საფულე",
    notConnected: "არ არის დაკავშირებული",
    settings: "პარამეტრები",
  },

  // Footer
  footer: {
    dev: "განვითარება",
    live: "ონლაინ",
    down: "ოფლაინ",
    documentation: "დოკუმენტაცია",
    terms: "მომსახურების პირობები",
    privacy: "კონფიდენციალურობის პოლიტიკა",
    support: "მხარდაჭერა",
    crypto: "კრიპტო",
    displayCurrency: "ჩვენების ვალუტა",
  },
  // Auth page
  auth: {
    title: "Red Diamond Pay",
    subtitle: "დაუკავშირდით თქვენს TON საფულეს დაშვალს წვდომისთვის",
    connectButton: "დაკავშირება TON საფულესთან",
    connecting: "დაკავშირება...",
    terms: "დაკავშირებით, თქვენ ეთანხმებით ჩვენს მომსახურების პირობებს",
  },

  // Page titles
  pages: {
    payments: "გადახდები",
    balance: "ბალანსი",
    statistic: "სტატისტიკა",
  },

  // Projects component
  projects: {
    createProject: "პროექტის შექმნა",
    projectSettings: "პროექტის პარამეტრები",
    noProjects:
      "ჯერ პროექტები არ არის. დაწყებისთვის შექმენით თქვენი პირველი პროექტი.",
  },

  // Transactions toolbar
  transactions: {
    search: "ტრანზაქციების ძიება...",
    sendCallback: "Callback-ის გაგზავნა",
    addTransaction: "ტრანზაქციის დამატება",
    empty: "ტრანზაქციები არ მოიძებნა",
    emptyAdd: "დაამატეთ თქვენი პირველი ტრანზაქცია",
    id: "ID",
    title: "სათაური",
    amount: "თანხა",
    currency: "ვალუტა",
    network: "ქსელი",
    status: "სტატუსი",
    date: "თარიღი",
    destination: "დანიშნულება",
    from: "ვისგან",
    to: "ვის",
    refresh: "სტატუსის განახლება",
    copy: "კოპირება",
    copyLink: "ბმულის კოპირება",
    created: "ტრანზაქცია შექმნილია",
    link: "ბმული",
  },

  // Transaction statuses
  status: {
    created: "შექმნილი",
    processing: "დამუშავება",
    success: "წარმატება",
    failed: "წარუმატებელი",
    pending: "მოლოდინში",
    confirmed: "დადასტურებული",
  },

  // Balance page
  balance: {
    project: "პროექტი",
    amount: "თანხა",
    currency: "ვალუტა",
    network: "ქსელი",
    noProjects: "პროექტები არ მოიძებნა",
    error: "შეცდომა",
  },

  // Statistic page
  statistic: {
    countOfTransactions: "ტრანზაქციების რაოდენობა",
    transactionAmount: "ტრანზაქციების თანხა",
    conversion: "კონვერსია",
    successful: "წარმატებული",
    unsuccessful: "წარუმატებელი",
    created: "შექმნილი",
    userGeography: "მომხმარებელთა გეოგრაფია",
    geographyNotImplemented: "გეოგრაფიული ანალიზი არ არის რეალიზებული",
  },

  // Forms
  forms: {
    // Project create form
    createProject: "პროექტის შექმნა",
    projectName: "პროექტის სახელი",
    projectNamePlaceholder: "ჩემი პროექტი",
    description: "აღწერა",
    descriptionPlaceholder: "არასავალდებულო აღწერა",
    network: "ქსელი",
    selectNetwork: "აირჩიეთ ქსელი",
    currency: "ვალუტა",
    selectCurrency: "აირჩიეთ ვალუტა",
    minAmount: "მინიმალური თანხა",
    minAmountPlaceholder: "0.1",
    maxAmount: "მაქსიმალური თანხა",
    maxAmountPlaceholder: "10",
    merchantUrl: "გამყიდველის URL",
    merchantUrlPlaceholder: "https://example.com/webhook",
    walletAddress: "საფულის მისამართი",
    selectedNetwork: "არჩეული ქსელი",
    creating: "შექმნა...",
    create: "პროექტის შექმნა",

    // Project edit form
    projectSettings: "პროექტის პარამეტრები",
    noProjects: "No projects yet. Create your first project to get started.",
    projectSettingsDesc: "შეცვალეთ პროექტის სახელი ან წაშალეთ პროექტი.",
    saveChanges: "ცვლილებების შენახვა",
    saving: "შენახვა...",
    deleteProject: "პროექტის წაშლა",
    deleteProjectDesc:
      "შეიყვანეთ პროექტის სახელი ზუსტად წაშლის დასადასტურებლად.",
    deleting: "წაშლა...",
    projectUid: "პროექტის UID",

    // Send callback form
    sendCallback: "Callback-ის გაგზავნა",
    transactionIds: "ტრანზაქციების ID",
    transactionIdsPlaceholder:
      "ტრანზაქციების ID (გამოყოფილი სივრცით, მძიმეთი ან ახალი ხაზით)",
    sending: "გაგზავნა...",
    send: "გაგზავნა",

    // Transaction form
    addTransaction: "ტრანზაქციის დამატება",
    title: "სათაური (არასავალდებულო)",
    titlePlaceholder: "ტრანზაქციის სათაური (არასავალდებულო)",
    language: "ენა",
    selectLanguage: "აირჩიეთ ენა",
    amount: "თანხა",
    amountPlaceholder: "0.1",
    destinationWallet: "დანიშნულების საფულის მისამართი",
    destinationWalletPlaceholder: "0Q...",
    advancedSettings: "დამატებითი პარამეტრები",
    successUrl: "წარმატების URL",
    successUrlPlaceholder: "https://example.com/success",
    failedUrl: "წარუმატებელობის URL",
    failedUrlPlaceholder: "https://example.com/failed",
    callbackUrl: "Callback URL",
    callbackUrlPlaceholder: "https://example.com/callback",
    creatingTransaction: "შექმნა...",
    createTransaction: "ტრანზაქციის შექმნა",
  },

  // Validation errors
  errors: {
    walletRequired: "საფულის მისამართი აუცილებელია",
    projectNameRequired: "პროექტის სახელი აუცილებელია",
    networkRequired: "ქსელი აუცილებელია",
    currencyRequired: "ვალუტა აუცილებელია",
    maxAmountGreater:
      "მაქსიმალური თანხა უნდა იყოს მეტი ან ტოლი მინიმალურ თანხას",
  },
};
