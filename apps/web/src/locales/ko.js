export const ko = {
  // Sidebar
  sidebar: {
    platform: "플랫폼",
    payments: "결제",
    balance: "잔액",
    statistic: "통계",
    products: "상품",
    services: "서비스",
    fundraising: "모금",
    donations: "기부",
    logout: "로그아웃",
    language: "언어",
    theme: "테마",
    light: "라이트",
    dark: "다크",
    system: "시스템",
    wallet: "지갑",
    notConnected: "연결되지 않음",
    settings: "설정",
  },

  // Footer
  footer: {
    dev: "개발",
    live: "온라인",
    down: "오프라인",
    documentation: "문서",
    terms: "서비스 약관",
    privacy: "개인정보 처리방침",
    support: "지원",
    crypto: "암호화폐",
    displayCurrency: "표시 통화",
  },
  // Auth page
  auth: {
    title: "Red Diamond Pay",
    subtitle: "대시보드에 액세스하려면 TON 지갑을 연결하세요",
    connectButton: "TON 지갑 연결",
    connecting: "연결 중...",
    terms: "연결하면 서비스 약관에 동의하는 것으로 간주됩니다",
  },

  // Page titles
  pages: {
    payments: "결제",
    balance: "잔액",
    statistic: "통계",
  },

  // Projects component
  projects: {
    createProject: "프로젝트 생성",
    projectSettings: "프로젝트 설정",
    noProjects:
      "아직 프로젝트가 없습니다. 시작하려면 첫 번째 프로젝트를 만드세요.",
  },

  // Transactions toolbar
  transactions: {
    search: "거래 검색...",
    sendCallback: "콜백 보내기",
    addTransaction: "거래 추가",
    empty: "거래를 찾을 수 없습니다",
    emptyAdd: "첫 번째 거래를 추가하세요",
    id: "ID",
    title: "제목",
    amount: "금액",
    currency: "통화",
    network: "네트워크",
    status: "상태",
    date: "날짜",
    destination: "대상",
    from: "보낸 사람",
    to: "받는 사람",
    refresh: "상태 새로고침",
    copy: "복사",
    copyLink: "링크 복사",
    created: "거래가 생성되었습니다",
    link: "링크",
  },

  // Transaction statuses
  status: {
    created: "생성됨",
    processing: "처리 중",
    success: "성공",
    failed: "실패",
    pending: "보류 중",
    confirmed: "확인됨",
  },

  // Balance page
  balance: {
    project: "프로젝트",
    amount: "금액",
    currency: "통화",
    network: "네트워크",
    noProjects: "프로젝트를 찾을 수 없습니다",
    error: "오류",
  },

  // Statistic page
  statistic: {
    countOfTransactions: "거래 수",
    transactionAmount: "거래 금액",
    conversion: "전환율",
    successful: "성공",
    unsuccessful: "실패",
    created: "생성됨",
    userGeography: "사용자 지리",
    geographyNotImplemented: "지리 분석이 구현되지 않았습니다",
  },

  // Forms
  forms: {
    // Project create form
    createProject: "프로젝트 생성",
    projectName: "프로젝트 이름",
    projectNamePlaceholder: "내 프로젝트",
    description: "설명",
    descriptionPlaceholder: "선택적 설명",
    network: "네트워크",
    selectNetwork: "네트워크 선택",
    currency: "통화",
    selectCurrency: "통화 선택",
    minAmount: "최소 금액",
    minAmountPlaceholder: "0.1",
    maxAmount: "최대 금액",
    maxAmountPlaceholder: "10",
    merchantUrl: "상점 URL",
    merchantUrlPlaceholder: "https://example.com/webhook",
    walletAddress: "지갑 주소",
    selectedNetwork: "선택된 네트워크",
    creating: "생성 중...",
    create: "프로젝트 생성",

    // Project edit form
    projectSettings: "프로젝트 설정",
    noProjects: "No projects yet. Create your first project to get started.",
    projectSettingsDesc: "프로젝트 이름을 편집하거나 프로젝트를 삭제합니다.",
    saveChanges: "변경 사항 저장",
    saving: "저장 중...",
    deleteProject: "프로젝트 삭제",
    deleteProjectDesc: "삭제를 확인하려면 프로젝트 이름을 정확히 입력하세요.",
    deleting: "삭제 중...",
    projectUid: "프로젝트 UID",

    // Send callback form
    sendCallback: "콜백 보내기",
    transactionIds: "거래 ID",
    transactionIdsPlaceholder: "거래 ID (공백, 쉼표 또는 줄바꿈으로 구분)",
    sending: "보내는 중...",
    send: "보내기",

    // Transaction form
    addTransaction: "거래 추가",
    title: "제목 (선택 사항)",
    titlePlaceholder: "거래 제목 (선택 사항)",
    language: "언어",
    selectLanguage: "언어 선택",
    amount: "금액",
    amountPlaceholder: "0.1",
    destinationWallet: "대상 지갑 주소",
    destinationWalletPlaceholder: "0Q...",
    advancedSettings: "고급 설정",
    successUrl: "성공 URL",
    successUrlPlaceholder: "https://example.com/success",
    failedUrl: "실패 URL",
    failedUrlPlaceholder: "https://example.com/failed",
    callbackUrl: "콜백 URL",
    callbackUrlPlaceholder: "https://example.com/callback",
    creatingTransaction: "생성 중...",
    createTransaction: "거래 생성",
  },

  // Validation errors
  errors: {
    walletRequired: "지갑 주소가 필요합니다",
    projectNameRequired: "프로젝트 이름이 필요합니다",
    networkRequired: "네트워크가 필요합니다",
    currencyRequired: "통화가 필요합니다",
    maxAmountGreater: "최대 금액은 최소 금액보다 크거나 같아야 합니다",
  },
};
