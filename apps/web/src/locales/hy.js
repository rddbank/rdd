export const hy = {
  // Sidebar
  sidebar: {
    platform: "Հարթակ",
    payments: "Վճարումներ",
    balance: "Դրույք",
    statistic: "Վիճակագրություն",
    products: "Ապրանքներ",
    services: "Ծառայություններ",
    fundraising: "Միջոցների հավաքագրում",
    donations: "Նվիրատվություններ",
    logout: "Դուրս գալ",
    language: "Լեզու",
    theme: "Թեմա",
    light: "Բաց",
    dark: "Մուգ",
    system: "Համակարգ",
    wallet: "Դրամապանակ",
    notConnected: "Միացված չէ",
    settings: "Կարգավորումներ",
  },

  // Footer
  footer: {
    dev: "Մշակում",
    live: "Առցանց",
    down: "Անցանց",
    documentation: "Փաստաթղթեր",
    terms: "Ծառայության պայմաններ",
    privacy: "Գաղտնիության քաղաքականություն",
    support: "Աջակցություն",
    crypto: "Կրիպտո",
    displayCurrency: "Ցուցադրման արժույթ",
  },
  // Auth page
  auth: {
    title: "Red Diamond Pay",
    subtitle: "Միացրեք ձեր TON դրամապանակը վահանակին մուտք գործելու համար",
    connectButton: "Միանալ TON Դրամապանակին",
    connecting: "Միանում է...",
    terms: "Միանալով՝ դուք համաձայնվում եք մեր Ծառայության պայմաններին",
  },

  // Page titles
  pages: {
    payments: "Վճարումներ",
    balance: "Դրույք",
    statistic: "Վիճակագրություն",
  },

  // Projects component
  projects: {
    createProject: "Ստեղծել նախագիծ",
    projectSettings: "Նախագծի կարգավորումներ",
    noProjects:
      "Դեռևս նախագծեր չկան. Ստեղծեք ձեր առաջին նախագիծը՝ սկսելու համար:",
  },

  // Transactions toolbar
  transactions: {
    search: "Որոնել գործարքներ...",
    sendCallback: "Ուղարկել Callback",
    addTransaction: "Ավելացնել Գործարկ",
    empty: "Գործարքներ չեն գտնվել",
    emptyAdd: "Ավելացրեք ձեր առաջին գործարքը",
    id: "ID",
    title: "Անվանում",
    amount: "Գումար",
    currency: "Արժույթ",
    network: "Ցանց",
    status: "Կարգավիճակ",
    date: "Ամսաթիվ",
    destination: "Նշանակություն",
    from: "Ումից",
    to: "Ում",
    refresh: "Թարմացնել կարգավիճակը",
    copy: "Պատճենել",
    copyLink: "Պատճենել հղումը",
    created: "Գործարքը ստեղծվել է",
    link: "Հղում",
  },

  // Transaction statuses
  status: {
    created: "Ստեղծված",
    processing: "Մշակում",
    success: "Հաջողություն",
    failed: "Անհաջողություն",
    pending: "Սպասման մեջ",
  },

  // Balance page
  balance: {
    project: "Նախագիծ",
    amount: "Գումար",
    currency: "Արժույթ",
    network: "Ցանց",
    noProjects: "Նախագծեր չեն գտնվել",
    error: "Սխալ",
  },

  // Statistic page
  statistic: {
    countOfTransactions: "Գործարքների քանակ",
    transactionAmount: "Գործարքների գումար",
    conversion: "Փոխարկում",
    successful: "Հաջողակ",
    unsuccessful: "Անհաջող",
    created: "Ստեղծված",
    userGeography: "Օգտագործողների Աշխարհագրություն",
    geographyNotImplemented: "Աշխարհագրական վերլուծությունը իրականացված չէ",
  },

  // Forms
  forms: {
    // Project create form
    createProject: "Ստեղծել Նախագիծ",
    projectName: "Նախագծի անուն",
    projectNamePlaceholder: "Իմ նախագիծը",
    description: "Նկարագրություն",
    descriptionPlaceholder: "Ընտրովի նկարագրություն",
    network: "Ցանց",
    selectNetwork: "Ընտրել ցանց",
    currency: "Արժույթ",
    selectCurrency: "Ընտրել արժույթ",
    minAmount: "Նվազագույն գումար",
    minAmountPlaceholder: "0.1",
    maxAmount: "Առավելագույն գումար",
    maxAmountPlaceholder: "10",
    merchantUrl: "Վաճառողի URL",
    merchantUrlPlaceholder: "https://example.com/webhook",
    walletAddress: "Դրամապանակի հասցե",
    selectedNetwork: "Ընտրված ցանց",
    creating: "Ստեղծում է...",
    create: "Ստեղծել Նախագիծ",

    // Project edit form
    projectSettings: "Նախագծի Կարգավորումներ",
    noProjects: "No projects yet. Create your first project to get started.",
    projectSettingsDesc: "Խմբագրել նախագծի անունը կամ ջնջել նախագիծը:",
    saveChanges: "Պահպանել փոփոխությունները",
    saving: "Պահպանում է...",
    deleteProject: "Ջնջել նախագիծը",
    deleteProjectDesc:
      "Մուտքագրեք նախագծի անունը ճշգրիտ ջնջելու հաստատման համար:",
    deleting: "Ջնջում է...",
    projectUid: "Նախագծի UID",

    // Send callback form
    sendCallback: "Ուղարկել Callback",
    transactionIds: "Գործարքների ID",
    transactionIdsPlaceholder:
      "Գործարքների ID (բաժանված բացատով, ստորակետով կամ նոր տողով)",
    sending: "Ուղարկում է...",
    send: "Ուղարկել",

    // Transaction form
    addTransaction: "Ավելացնել Գործարկ",
    title: "Անվանում (ընտրովի)",
    titlePlaceholder: "Գործարքի անվանում (ընտրովի)",
    language: "Լեզու",
    selectLanguage: "Ընտրել լեզու",
    amount: "Գումար",
    amountPlaceholder: "0.1",
    destinationWallet: "Նշանակության դրամապանակի հասցե",
    destinationWalletPlaceholder: "0Q...",
    advancedSettings: "Ընդլայնված Կարգավորումներ",
    successUrl: "Հաջողության URL",
    successUrlPlaceholder: "https://example.com/success",
    failedUrl: "Անհաջողության URL",
    failedUrlPlaceholder: "https://example.com/failed",
    callbackUrl: "Callback URL",
    callbackUrlPlaceholder: "https://example.com/callback",
    creatingTransaction: "Ստեղծում է...",
    createTransaction: "Ստեղծել Գործարկ",
  },

  // Validation errors
  errors: {
    walletRequired: "Դրամապանակի հասցեն պարտադիր է",
    projectNameRequired: "Նախագծի անունը պարտադիր է",
    networkRequired: "Ցանցը պարտադիր է",
    currencyRequired: "Արժույթը պարտադիր է",
    maxAmountGreater:
      "Առավելագույն գումարը պետք է լինի մեծ կամ հավասար նվազագույն գումարին",
  },
};
