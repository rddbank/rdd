export const tr = {
  // Sidebar
  sidebar: {
    platform: "Platform",
    payments: "Ödemeler",
    balance: "Bakiye",
    statistic: "İstatistik",
    products: "Ürünler",
    services: "Hizmetler",
    fundraising: "Bağış toplama",
    donations: "Bağışlar",
    logout: "Çıkış",
    language: "Dil",
    theme: "Tema",
    light: "Açık",
    dark: "Koyu",
    system: "Sistem",
    wallet: "Cüzdan",
    notConnected: "Bağlı değil",
    settings: "Ayarlar",
  },

  // Footer
  footer: {
    dev: "Geliştirme",
    live: "Çevrimiçi",
    down: "Çevrimdışı",
    documentation: "Dokümantasyon",
    terms: "Hizmet Şartları",
    privacy: "Gizlilik Politikası",
    support: "Destek",
    crypto: "Kripto",
    displayCurrency: "Görüntüleme para birimi",
  },
  // Auth page
  auth: {
    title: "Red Diamond Pay",
    subtitle: "Panoya erişmek için TON cüzdanınızı bağlayın",
    connectButton: "TON Cüzdanını Bağla",
    connecting: "Bağlanıyor...",
    terms: "Bağlayarak Hizmet Şartlarımızı kabul etmiş olursunuz",
  },

  // Page titles
  pages: {
    payments: "Ödemeler",
    balance: "Bakiye",
    statistic: "İstatistik",
  },

  // Projects component
  projects: {
    createProject: "Proje oluştur",
    projectSettings: "Proje ayarları",
    noProjects: "Henüz proje yok. Başlamak için ilk projenizi oluşturun.",
  },

  // Transactions toolbar
  transactions: {
    search: "İşlem ara...",
    sendCallback: "Callback Gönder",
    addTransaction: "İşlem Ekle",
    empty: "İşlem bulunamadı",
    emptyAdd: "İlk işleminizi ekleyin",
    id: "ID",
    title: "Başlık",
    amount: "Tutar",
    currency: "Para birimi",
    network: "Ağ",
    status: "Durum",
    date: "Tarih",
    destination: "Hedef",
    from: "Kimden",
    to: "Kime",
    refresh: "Durumu yenile",
    copy: "Kopyala",
    copyLink: "Bağlantıyı kopyala",
    created: "İşlem oluşturuldu",
    link: "Bağlantı",
  },

  // Transaction statuses
  status: {
    created: "Oluşturuldu",
    processing: "İşleniyor",
    success: "Başarılı",
    failed: "Başarısız",
    pending: "Bekliyor",
    confirmed: "Onaylandı",
  },

  // Balance page
  balance: {
    project: "Proje",
    amount: "Tutar",
    currency: "Para birimi",
    network: "Ağ",
    noProjects: "Proje bulunamadı",
    error: "Hata",
  },

  // Statistic page
  statistic: {
    countOfTransactions: "İşlem sayısı",
    transactionAmount: "İşlem tutarı",
    conversion: "Dönüşüm",
    successful: "Başarılı",
    unsuccessful: "Başarısız",
    created: "Oluşturulan",
    userGeography: "Kullanıcı Coğrafyası",
    geographyNotImplemented: "Coğrafi analiz uygulanmadı",
  },

  // Forms
  forms: {
    // Project create form
    createProject: "Proje Oluştur",
    projectName: "Proje adı",
    projectNamePlaceholder: "Projem",
    description: "Açıklama",
    descriptionPlaceholder: "İsteğe bağlı açıklama",
    network: "Ağ",
    selectNetwork: "Ağ seçin",
    currency: "Para birimi",
    selectCurrency: "Para birimi seçin",
    minAmount: "Minimum tutar",
    minAmountPlaceholder: "0.1",
    maxAmount: "Maksimum tutar",
    maxAmountPlaceholder: "10",
    merchantUrl: "Tüccar URL'si",
    merchantUrlPlaceholder: "https://example.com/webhook",
    walletAddress: "Cüzdan adresi",
    selectedNetwork: "Seçilen ağ",
    creating: "Oluşturuluyor...",
    create: "Proje Oluştur",

    // Project edit form
    projectSettings: "Proje Ayarları",
    noProjects: "No projects yet. Create your first project to get started.",
    projectSettingsDesc: "Proje adını düzenleyin veya projeyi silin.",
    saveChanges: "Değişiklikleri kaydet",
    saving: "Kaydediliyor...",
    deleteProject: "Projeyi sil",
    deleteProjectDesc: "Silmeyi onaylamak için proje adını tam olarak girin.",
    deleting: "Siliniyor...",
    projectUid: "Proje UID",

    // Send callback form
    sendCallback: "Callback Gönder",
    transactionIds: "İşlem ID'leri",
    transactionIdsPlaceholder:
      "İşlem ID'leri (boşluk, virgül veya yeni satır ile ayrılmış)",
    sending: "Gönderiliyor...",
    send: "Gönder",

    // Transaction form
    addTransaction: "İşlem Ekle",
    title: "Başlık (isteğe bağlı)",
    titlePlaceholder: "İşlem başlığı (isteğe bağlı)",
    language: "Dil",
    selectLanguage: "Dil seçin",
    amount: "Tutar",
    amountPlaceholder: "0.1",
    destinationWallet: "Hedef cüzdan adresi",
    destinationWalletPlaceholder: "0Q...",
    advancedSettings: "Gelişmiş Ayarlar",
    successUrl: "Başarı URL'si",
    successUrlPlaceholder: "https://example.com/success",
    failedUrl: "Hata URL'si",
    failedUrlPlaceholder: "https://example.com/failed",
    callbackUrl: "Callback URL'si",
    callbackUrlPlaceholder: "https://example.com/callback",
    creatingTransaction: "Oluşturuluyor...",
    createTransaction: "İşlem Oluştur",
  },

  // Validation errors
  errors: {
    walletRequired: "Cüzdan adresi gereklidir",
    projectNameRequired: "Proje adı gereklidir",
    networkRequired: "Ağ gereklidir",
    currencyRequired: "Para birimi gereklidir",
    maxAmountGreater:
      "Maksimum tutar minimum tutardan büyük veya eşit olmalıdır",
  },
};
