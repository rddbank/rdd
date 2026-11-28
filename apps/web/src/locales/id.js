export const id = {
  // Sidebar
  sidebar: {
    platform: "Platform",
    payments: "Pembayaran",
    balance: "Saldo",
    statistic: "Statistik",
    products: "Produk",
    services: "Layanan",
    fundraising: "Penggalangan dana",
    donations: "Donasi",
    logout: "Keluar",
    language: "Bahasa",
    theme: "Tema",
    light: "Terang",
    dark: "Gelap",
    system: "Sistem",
    wallet: "Dompet",
    notConnected: "Tidak terhubung",
    settings: "Pengaturan",
  },

  // Footer
  footer: {
    dev: "Pengembangan",
    live: "Online",
    down: "Offline",
    documentation: "Dokumentasi",
    terms: "Ketentuan Layanan",
    privacy: "Kebijakan Privasi",
    support: "Dukungan",
    crypto: "Kripto",
    displayCurrency: "Mata uang tampilan",
  },
  // Auth page
  auth: {
    title: "Red Diamond Pay",
    subtitle: "Hubungkan dompet TON Anda untuk mengakses dasbor",
    connectButton: "Hubungkan Dompet TON",
    connecting: "Menghubungkan...",
    terms: "Dengan menghubungkan, Anda menyetujui Syarat Layanan kami",
  },

  // Page titles
  pages: {
    payments: "Pembayaran",
    balance: "Saldo",
    statistic: "Statistik",
  },

  // Projects component
  projects: {
    createProject: "Buat proyek",
    projectSettings: "Pengaturan proyek",
    noProjects: "Belum ada proyek. Buat proyek pertama Anda untuk memulai.",
  },

  // Transactions toolbar
  transactions: {
    search: "Cari transaksi...",
    sendCallback: "Kirim Callback",
    addTransaction: "Tambah Transaksi",
    empty: "Tidak ada transaksi ditemukan",
    emptyAdd: "Tambahkan transaksi pertama Anda",
    id: "ID",
    title: "Judul",
    amount: "Jumlah",
    currency: "Mata uang",
    network: "Jaringan",
    status: "Status",
    date: "Tanggal",
    destination: "Tujuan",
    from: "Dari",
    to: "Ke",
    refresh: "Perbarui status",
    copy: "Salin",
    copyLink: "Salin tautan",
    created: "Transaksi dibuat",
    link: "Tautan",
  },

  // Transaction statuses
  status: {
    created: "Dibuat",
    processing: "Memproses",
    success: "Berhasil",
    failed: "Gagal",
    pending: "Tertunda",
    confirmed: "Dikonfirmasi",
  },

  // Balance page
  balance: {
    project: "Proyek",
    amount: "Jumlah",
    currency: "Mata uang",
    network: "Jaringan",
    noProjects: "Tidak ada proyek ditemukan",
    error: "Error",
  },

  // Statistic page
  statistic: {
    countOfTransactions: "Jumlah transaksi",
    transactionAmount: "Jumlah transaksi",
    conversion: "Konversi",
    successful: "Berhasil",
    unsuccessful: "Gagal",
    created: "Dibuat",
    userGeography: "Geografi Pengguna",
    geographyNotImplemented: "Analisis geografi tidak diimplementasikan",
  },

  // Forms
  forms: {
    // Project create form
    createProject: "Buat Proyek",
    projectName: "Nama proyek",
    projectNamePlaceholder: "Proyek saya",
    description: "Deskripsi",
    descriptionPlaceholder: "Deskripsi opsional",
    network: "Jaringan",
    selectNetwork: "Pilih jaringan",
    currency: "Mata uang",
    selectCurrency: "Pilih mata uang",
    minAmount: "Jumlah minimum",
    minAmountPlaceholder: "0.1",
    maxAmount: "Jumlah maksimum",
    maxAmountPlaceholder: "10",
    merchantUrl: "URL Pedagang",
    merchantUrlPlaceholder: "https://example.com/webhook",
    walletAddress: "Alamat dompet",
    selectedNetwork: "Jaringan yang dipilih",
    creating: "Membuat...",
    create: "Buat Proyek",

    // Project edit form
    projectSettings: "Pengaturan Proyek",
    noProjects: "No projects yet. Create your first project to get started.",
    projectSettingsDesc: "Edit nama proyek atau hapus proyek.",
    saveChanges: "Simpan perubahan",
    saving: "Menyimpan...",
    deleteProject: "Hapus proyek",
    deleteProjectDesc:
      "Masukkan nama proyek persis untuk mengonfirmasi penghapusan.",
    deleting: "Menghapus...",
    projectUid: "UID Proyek",

    // Send callback form
    sendCallback: "Kirim Callback",
    transactionIds: "ID Transaksi",
    transactionIdsPlaceholder:
      "ID transaksi (dipisahkan oleh spasi, koma, atau baris baru)",
    sending: "Mengirim...",
    send: "Kirim",

    // Transaction form
    addTransaction: "Tambah Transaksi",
    title: "Judul (opsional)",
    titlePlaceholder: "Judul transaksi (opsional)",
    language: "Bahasa",
    selectLanguage: "Pilih bahasa",
    amount: "Jumlah",
    amountPlaceholder: "0.1",
    destinationWallet: "Alamat dompet tujuan",
    destinationWalletPlaceholder: "0Q...",
    advancedSettings: "Pengaturan Lanjutan",
    successUrl: "URL Sukses",
    successUrlPlaceholder: "https://example.com/success",
    failedUrl: "URL Gagal",
    failedUrlPlaceholder: "https://example.com/failed",
    callbackUrl: "URL Callback",
    callbackUrlPlaceholder: "https://example.com/callback",
    creatingTransaction: "Membuat...",
    createTransaction: "Buat Transaksi",
  },

  // Validation errors
  errors: {
    walletRequired: "Alamat dompet diperlukan",
    projectNameRequired: "Nama proyek diperlukan",
    networkRequired: "Jaringan diperlukan",
    currencyRequired: "Mata uang diperlukan",
    maxAmountGreater:
      "Jumlah maksimum harus lebih besar atau sama dengan jumlah minimum",
  },
};
