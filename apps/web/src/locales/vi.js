export const vi = {
  // Sidebar
  sidebar: {
    platform: "Nền tảng",
    payments: "Thanh toán",
    balance: "Số dư",
    statistic: "Thống kê",
    products: "Sản phẩm",
    services: "Dịch vụ",
    fundraising: "Gây quỹ",
    donations: "Quyên góp",
    logout: "Đăng xuất",
    language: "Ngôn ngữ",
    theme: "Chủ đề",
    light: "Sáng",
    dark: "Tối",
    system: "Hệ thống",
    wallet: "Ví",
    notConnected: "Chưa kết nối",
    settings: "Cài đặt",
  },

  // Footer
  footer: {
    dev: "Phát triển",
    live: "Trực tuyến",
    down: "Ngoại tuyến",
    documentation: "Tài liệu",
    terms: "Điều khoản dịch vụ",
    privacy: "Chính sách bảo mật",
    support: "Hỗ trợ",
    crypto: "Tiền mã hóa",
    displayCurrency: "Tiền tệ hiển thị",
  },
  // Auth page
  auth: {
    title: "Red Diamond Pay",
    subtitle: "Kết nối ví TON của bạn để truy cập bảng điều khiển",
    connectButton: "Kết nối Ví TON",
    connecting: "Đang kết nối...",
    terms: "Bằng cách kết nối, bạn đồng ý với Điều khoản Dịch vụ của chúng tôi",
  },

  // Page titles
  pages: {
    payments: "Thanh toán",
    balance: "Số dư",
    statistic: "Thống kê",
  },

  // Projects component
  projects: {
    createProject: "Tạo dự án",
    projectSettings: "Cài đặt dự án",
    noProjects: "Chưa có dự án nào. Tạo dự án đầu tiên của bạn để bắt đầu.",
  },

  // Transactions toolbar
  transactions: {
    search: "Tìm kiếm giao dịch...",
    sendCallback: "Gửi Callback",
    addTransaction: "Thêm Giao dịch",
    empty: "Không tìm thấy giao dịch",
    emptyAdd: "Thêm giao dịch đầu tiên của bạn",
    id: "ID",
    title: "Tiêu đề",
    amount: "Số tiền",
    currency: "Tiền tệ",
    network: "Mạng",
    status: "Trạng thái",
    date: "Ngày",
    destination: "Đích đến",
    from: "Từ",
    to: "Đến",
    refresh: "Làm mới trạng thái",
    copy: "Sao chép",
    copyLink: "Sao chép liên kết",
    created: "Giao dịch đã được tạo",
    link: "Liên kết",
  },

  // Transaction statuses
  status: {
    created: "Đã tạo",
    processing: "Đang xử lý",
    success: "Thành công",
    failed: "Thất bại",
    pending: "Đang chờ",
    confirmed: "Đã xác nhận",
  },

  // Balance page
  balance: {
    project: "Dự án",
    amount: "Số tiền",
    currency: "Tiền tệ",
    network: "Mạng",
    noProjects: "Không tìm thấy dự án",
    error: "Lỗi",
  },

  // Statistic page
  statistic: {
    countOfTransactions: "Số lượng giao dịch",
    transactionAmount: "Số tiền giao dịch",
    conversion: "Tỷ lệ chuyển đổi",
    successful: "Thành công",
    unsuccessful: "Thất bại",
    created: "Đã tạo",
    userGeography: "Địa lý Người dùng",
    geographyNotImplemented: "Phân tích địa lý chưa được triển khai",
  },

  // Forms
  forms: {
    // Project create form
    createProject: "Tạo Dự án",
    projectName: "Tên dự án",
    projectNamePlaceholder: "Dự án của tôi",
    description: "Mô tả",
    descriptionPlaceholder: "Mô tả tùy chọn",
    network: "Mạng",
    selectNetwork: "Chọn mạng",
    currency: "Tiền tệ",
    selectCurrency: "Chọn tiền tệ",
    minAmount: "Số tiền tối thiểu",
    minAmountPlaceholder: "0.1",
    maxAmount: "Số tiền tối đa",
    maxAmountPlaceholder: "10",
    merchantUrl: "URL Nhà bán hàng",
    merchantUrlPlaceholder: "https://example.com/webhook",
    walletAddress: "Địa chỉ ví",
    selectedNetwork: "Mạng đã chọn",
    creating: "Đang tạo...",
    create: "Tạo Dự án",

    // Project edit form
    projectSettings: "Cài đặt Dự án",
    noProjects: "No projects yet. Create your first project to get started.",
    projectSettingsDesc: "Chỉnh sửa tên dự án hoặc xóa dự án.",
    saveChanges: "Lưu thay đổi",
    saving: "Đang lưu...",
    deleteProject: "Xóa dự án",
    deleteProjectDesc: "Nhập tên dự án chính xác để xác nhận xóa.",
    deleting: "Đang xóa...",
    projectUid: "UID Dự án",

    // Send callback form
    sendCallback: "Gửi Callback",
    transactionIds: "ID Giao dịch",
    transactionIdsPlaceholder:
      "ID giao dịch (cách nhau bằng dấu cách, dấu phẩy hoặc dòng mới)",
    sending: "Đang gửi...",
    send: "Gửi",

    // Transaction form
    addTransaction: "Thêm Giao dịch",
    title: "Tiêu đề (tùy chọn)",
    titlePlaceholder: "Tiêu đề giao dịch (tùy chọn)",
    language: "Ngôn ngữ",
    selectLanguage: "Chọn ngôn ngữ",
    amount: "Số tiền",
    amountPlaceholder: "0.1",
    destinationWallet: "Địa chỉ ví đích",
    destinationWalletPlaceholder: "0Q...",
    advancedSettings: "Cài đặt Nâng cao",
    successUrl: "URL Thành công",
    successUrlPlaceholder: "https://example.com/success",
    failedUrl: "URL Thất bại",
    failedUrlPlaceholder: "https://example.com/failed",
    callbackUrl: "URL Callback",
    callbackUrlPlaceholder: "https://example.com/callback",
    creatingTransaction: "Đang tạo...",
    createTransaction: "Tạo Giao dịch",
  },

  // Validation errors
  errors: {
    walletRequired: "Địa chỉ ví là bắt buộc",
    projectNameRequired: "Tên dự án là bắt buộc",
    networkRequired: "Mạng là bắt buộc",
    currencyRequired: "Tiền tệ là bắt buộc",
    maxAmountGreater: "Số tiền tối đa phải lớn hơn hoặc bằng số tiền tối thiểu",
  },
};
