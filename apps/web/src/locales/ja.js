export const ja = {
  // Sidebar
  sidebar: {
    platform: "プラットフォーム",
    payments: "支払い",
    balance: "残高",
    statistic: "統計",
    products: "商品",
    services: "サービス",
    fundraising: "資金調達",
    donations: "寄付",
    logout: "ログアウト",
    language: "言語",
    theme: "テーマ",
    light: "ライト",
    dark: "ダーク",
    system: "システム",
    wallet: "ウォレット",
    notConnected: "未接続",
    settings: "設定",
  },

  // Footer
  footer: {
    dev: "開発",
    live: "オンライン",
    down: "オフライン",
    documentation: "ドキュメント",
    terms: "利用規約",
    privacy: "プライバシーポリシー",
    support: "サポート",
    crypto: "暗号資産",
    displayCurrency: "表示通貨",
  },
  // Auth page
  auth: {
    title: "Red Diamond Pay",
    subtitle:
      "ダッシュボードにアクセスするためにTONウォレットを接続してください",
    connectButton: "TONウォレットを接続",
    connecting: "接続中...",
    terms: "接続することで、当社の利用規約に同意したものとみなされます",
  },

  // Page titles
  pages: {
    payments: "支払い",
    balance: "残高",
    statistic: "統計",
  },

  // Projects component
  projects: {
    createProject: "プロジェクトを作成",
    projectSettings: "プロジェクト設定",
    noProjects:
      "まだプロジェクトがありません。最初のプロジェクトを作成して始めましょう。",
  },

  // Transactions toolbar
  transactions: {
    search: "取引を検索...",
    sendCallback: "コールバックを送信",
    addTransaction: "取引を追加",
    empty: "取引が見つかりません",
    emptyAdd: "最初の取引を追加してください",
    id: "ID",
    title: "タイトル",
    amount: "金額",
    currency: "通貨",
    network: "ネットワーク",
    status: "ステータス",
    date: "日付",
    destination: "宛先",
    from: "送信元",
    to: "送信先",
    refresh: "ステータスを更新",
    copy: "コピー",
    copyLink: "リンクをコピー",
    created: "取引が作成されました",
    link: "リンク",
  },

  // Transaction statuses
  status: {
    created: "作成済み",
    processing: "処理中",
    success: "成功",
    failed: "失敗",
    pending: "保留中",
    confirmed: "確認済み",
  },

  // Balance page
  balance: {
    project: "プロジェクト",
    amount: "金額",
    currency: "通貨",
    network: "ネットワーク",
    noProjects: "プロジェクトが見つかりません",
    error: "エラー",
  },

  // Statistic page
  statistic: {
    countOfTransactions: "取引数",
    transactionAmount: "取引金額",
    conversion: "コンバージョン",
    successful: "成功",
    unsuccessful: "失敗",
    created: "作成済み",
    userGeography: "ユーザー地理",
    geographyNotImplemented: "地理分析は実装されていません",
  },

  // Forms
  forms: {
    // Project create form
    createProject: "プロジェクトを作成",
    projectName: "プロジェクト名",
    projectNamePlaceholder: "マイプロジェクト",
    description: "説明",
    descriptionPlaceholder: "オプションの説明",
    network: "ネットワーク",
    selectNetwork: "ネットワークを選択",
    currency: "通貨",
    selectCurrency: "通貨を選択",
    minAmount: "最小金額",
    minAmountPlaceholder: "0.1",
    maxAmount: "最大金額",
    maxAmountPlaceholder: "10",
    merchantUrl: "マーチャントURL",
    merchantUrlPlaceholder: "https://example.com/webhook",
    walletAddress: "ウォレットアドレス",
    selectedNetwork: "選択されたネットワーク",
    creating: "作成中...",
    create: "プロジェクトを作成",

    // Project edit form
    projectSettings: "プロジェクト設定",
    noProjects: "No projects yet. Create your first project to get started.",
    projectSettingsDesc:
      "プロジェクト名を編集するか、プロジェクトを削除します。",
    saveChanges: "変更を保存",
    saving: "保存中...",
    deleteProject: "プロジェクトを削除",
    deleteProjectDesc:
      "削除を確認するためにプロジェクト名を正確に入力してください。",
    deleting: "削除中...",
    projectUid: "プロジェクトUID",

    // Send callback form
    sendCallback: "コールバックを送信",
    transactionIds: "取引ID",
    transactionIdsPlaceholder: "取引ID（スペース、カンマ、または改行で区切）",
    sending: "送信中...",
    send: "送信",

    // Transaction form
    addTransaction: "取引を追加",
    title: "タイトル（オプション）",
    titlePlaceholder: "取引タイトル（オプション）",
    language: "言語",
    selectLanguage: "言語を選択",
    amount: "金額",
    amountPlaceholder: "0.1",
    destinationWallet: "宛先ウォレットアドレス",
    destinationWalletPlaceholder: "0Q...",
    advancedSettings: "詳細設定",
    successUrl: "成功URL",
    successUrlPlaceholder: "https://example.com/success",
    failedUrl: "失敗URL",
    failedUrlPlaceholder: "https://example.com/failed",
    callbackUrl: "コールバックURL",
    callbackUrlPlaceholder: "https://example.com/callback",
    creatingTransaction: "作成中...",
    createTransaction: "取引を作成",
  },

  // Validation errors
  errors: {
    walletRequired: "ウォレットアドレスは必須です",
    projectNameRequired: "プロジェクト名は必須です",
    networkRequired: "ネットワークは必須です",
    currencyRequired: "通貨は必須です",
    maxAmountGreater: "最大金額は最小金額以上である必要があります",
  },
};
