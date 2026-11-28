export const zh = {
  // Sidebar
  sidebar: {
    platform: "平台",
    payments: "支付",
    balance: "余额",
    statistic: "统计",
    products: "产品",
    services: "服务",
    fundraising: "募捐",
    donations: "捐赠",
    logout: "退出",
    language: "语言",
    theme: "主题",
    light: "浅色",
    dark: "深色",
    system: "系统",
    wallet: "钱包",
    notConnected: "未连接",
    settings: "设置",
  },

  // Footer
  footer: {
    dev: "开发",
    live: "在线",
    down: "离线",
    documentation: "文档",
    terms: "服务条款",
    privacy: "隐私政策",
    support: "支持",
    crypto: "加密货币",
    displayCurrency: "显示货币",
  },
  // Auth page
  auth: {
    title: "Red Diamond Pay",
    subtitle: "连接您的 TON 钱包以访问仪表板",
    connectButton: "连接 TON 钱包",
    connecting: "连接中...",
    terms:
      '连接即表示您同意我们的<a href="/terms-of-use.txt" target="_blank" rel="noopener noreferrer">服务条款</a>和<a href="/privacy-policy.txt" target="_blank" rel="noopener noreferrer">隐私政策</a>',
  },

  // Page titles
  pages: {
    payments: "支付",
    balance: "余额",
    statistic: "统计",
  },

  // Projects component
  projects: {
    createProject: "创建项目",
    projectSettings: "项目设置",
    noProjects: "还没有项目。创建您的第一个项目以开始。",
  },

  // Transactions toolbar
  transactions: {
    search: "搜索交易...",
    sendCallback: "发送回调",
    addTransaction: "添加交易",
    empty: "未找到交易",
    emptyAdd: "添加您的第一笔交易",
    id: "ID",
    title: "标题",
    amount: "金额",
    currency: "货币",
    network: "网络",
    status: "状态",
    date: "日期",
    destination: "目的地",
    from: "从",
    to: "到",
    refresh: "刷新状态",
    copy: "复制",
    copyLink: "复制链接",
    created: "交易已创建",
    link: "链接",
  },

  // Transaction statuses
  status: {
    created: "已创建",
    processing: "处理中",
    success: "成功",
    failed: "失败",
    pending: "待处理",
    confirmed: "已确认",
  },

  // Balance page
  balance: {
    project: "项目",
    amount: "金额",
    currency: "货币",
    network: "网络",
    noProjects: "未找到项目",
    error: "错误",
  },

  // Statistic page
  statistic: {
    countOfTransactions: "交易数量",
    transactionAmount: "交易金额",
    conversion: "转化率",
    successful: "成功",
    unsuccessful: "失败",
    created: "已创建",
    userGeography: "用户地理分布",
    geographyNotImplemented: "地理分析未实现",
  },

  // Forms
  forms: {
    // Project create form
    createProject: "创建项目",
    projectName: "项目名称",
    projectNamePlaceholder: "我的项目",
    description: "描述",
    descriptionPlaceholder: "可选描述",
    network: "网络",
    selectNetwork: "选择网络",
    currency: "货币",
    selectCurrency: "选择货币",
    minAmount: "最小金额",
    minAmountPlaceholder: "0.1",
    maxAmount: "最大金额",
    maxAmountPlaceholder: "10",
    merchantUrl: "商户 URL",
    merchantUrlPlaceholder: "https://example.com/webhook",
    walletAddress: "钱包地址",
    selectedNetwork: "已选网络",
    creating: "创建中...",
    create: "创建项目",

    // Project edit form
    projectSettings: "项目设置",
    projectSettingsDesc: "编辑项目名称或删除项目。",
    saveChanges: "保存更改",
    saving: "保存中...",
    deleteProject: "删除项目",
    deleteProjectDesc: "准确输入项目名称以确认删除。",
    deleting: "删除中...",
    projectUid: "项目 UID",

    // Send callback form
    sendCallback: "发送回调",
    transactionIds: "交易 ID",
    transactionIdsPlaceholder: "交易 ID（用空格、逗号或换行分隔）",
    sending: "发送中...",
    send: "发送",

    // Transaction form
    addTransaction: "添加交易",
    title: "标题（可选）",
    titlePlaceholder: "交易标题（可选）",
    language: "语言",
    selectLanguage: "选择语言",
    amount: "金额",
    amountPlaceholder: "0.1",
    destinationWallet: "目标钱包地址",
    destinationWalletPlaceholder: "0Q...",
    advancedSettings: "高级设置",
    successUrl: "成功 URL",
    successUrlPlaceholder: "https://example.com/success",
    failedUrl: "失败 URL",
    failedUrlPlaceholder: "https://example.com/failed",
    callbackUrl: "回调 URL",
    callbackUrlPlaceholder: "https://example.com/callback",
    creatingTransaction: "创建中...",
    createTransaction: "创建交易",
  },

  // Validation errors
  errors: {
    walletRequired: "钱包地址是必需的",
    projectNameRequired: "项目名称是必需的",
    networkRequired: "网络是必需的",
    currencyRequired: "货币是必需的",
    maxAmountGreater: "最大金额必须大于或等于最小金额",
  },
};
