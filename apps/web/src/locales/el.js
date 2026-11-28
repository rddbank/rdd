export const el = {
  // Sidebar
  sidebar: {
    platform: "Πλατφόρμα",
    payments: "Πληρωμές",
    balance: "Υπόλοιπο",
    statistic: "Στατιστικά",
    products: "Προϊόντα",
    services: "Υπηρεσίες",
    fundraising: "Συγκέντρωση κεφαλαίων",
    donations: "Δωρεές",
    logout: "Αποσύνδεση",
    language: "Γλώσσα",
    theme: "Θέμα",
    light: "Φωτεινό",
    dark: "Σκοτεινό",
    system: "Σύστημα",
    wallet: "Πορτοφόλι",
    notConnected: "Μη συνδεδεμένο",
    settings: "Ρυθμίσεις",
  },

  // Footer
  footer: {
    dev: "Ανάπτυξη",
    live: "Σε σύνδεση",
    down: "Εκτός σύνδεσης",
    documentation: "Τεκμηρίωση",
    terms: "Όροι χρήσης",
    privacy: "Πολιτική απορρήτου",
    support: "Υποστήριξη",
    crypto: "Κρυπτονομίσματα",
    displayCurrency: "Νόμισμα εμφάνισης",
  },
  // Auth page
  auth: {
    title: "Red Diamond Pay",
    subtitle: "Συνδέστε το TON πορτοφόλι σας για πρόσβαση στο dashboard",
    connectButton: "Σύνδεση TON Πορτοφολιού",
    connecting: "Σύνδεση...",
    terms: "Συνδέοντας, συμφωνείτε με τους Όρους Υπηρεσίας μας",
  },

  // Page titles
  pages: {
    payments: "Πληρωμές",
    balance: "Υπόλοιπο",
    statistic: "Στατιστικά",
  },

  // Projects component
  projects: {
    createProject: "Δημιουργία έργου",
    projectSettings: "Ρυθμίσεις έργου",
    noProjects:
      "Δεν υπάρχουν ακόμη έργα. Δημιουργήστε το πρώτο σας έργο για να ξεκινήσετε.",
  },

  // Transactions toolbar
  transactions: {
    search: "Αναζήτηση συναλλαγών...",
    sendCallback: "Αποστολή Callback",
    addTransaction: "Προσθήκη Συναλλαγής",
    empty: "Δεν βρέθηκαν συναλλαγές",
    emptyAdd: "Προσθέστε την πρώτη σας συναλλαγή",
    id: "ID",
    title: "Τίτλος",
    amount: "Ποσό",
    currency: "Νόμισμα",
    network: "Δίκτυο",
    status: "Κατάσταση",
    date: "Ημερομηνία",
    destination: "Προορισμός",
    from: "Από",
    to: "Προς",
    refresh: "Ανανέωση κατάστασης",
    copy: "Αντιγραφή",
    copyLink: "Αντιγραφή συνδέσμου",
    created: "Η συναλλαγή δημιουργήθηκε",
    link: "Σύνδεσμος",
  },

  // Transaction statuses
  status: {
    created: "Δημιουργήθηκε",
    processing: "Επεξεργασία",
    success: "Επιτυχία",
    failed: "Αποτυχία",
    pending: "Εκκρεμεί",
    confirmed: "Επιβεβαιωμένη",
  },

  // Balance page
  balance: {
    project: "Έργο",
    amount: "Ποσό",
    currency: "Νόμισμα",
    network: "Δίκτυο",
    noProjects: "Δεν βρέθηκαν έργα",
    error: "Σφάλμα",
  },

  // Statistic page
  statistic: {
    countOfTransactions: "Αριθμός συναλλαγών",
    transactionAmount: "Ποσό συναλλαγών",
    conversion: "Μετατροπή",
    successful: "Επιτυχείς",
    unsuccessful: "Αποτυχημένες",
    created: "Δημιουργημένες",
    userGeography: "Γεωγραφία Χρηστών",
    geographyNotImplemented: "Η γεωγραφική ανάλυση δεν έχει υλοποιηθεί",
  },

  // Forms
  forms: {
    // Project create form
    createProject: "Δημιουργία Έργου",
    projectName: "Όνομα έργου",
    projectNamePlaceholder: "Το έργο μου",
    description: "Περιγραφή",
    descriptionPlaceholder: "Προαιρετική περιγραφή",
    network: "Δίκτυο",
    selectNetwork: "Επιλογή δικτύου",
    currency: "Νόμισμα",
    selectCurrency: "Επιλογή νομίσματος",
    minAmount: "Ελάχιστο ποσό",
    minAmountPlaceholder: "0.1",
    maxAmount: "Μέγιστο ποσό",
    maxAmountPlaceholder: "10",
    merchantUrl: "URL εμπόρου",
    merchantUrlPlaceholder: "https://example.com/webhook",
    walletAddress: "Διεύθυνση πορτοφολιού",
    selectedNetwork: "Επιλεγμένο δίκτυο",
    creating: "Δημιουργία...",
    create: "Δημιουργία Έργου",

    // Project edit form
    projectSettings: "Ρυθμίσεις Έργου",
    noProjects: "No projects yet. Create your first project to get started.",
    projectSettingsDesc: "Επεξεργασία ονόματος έργου ή διαγραφή έργου.",
    saveChanges: "Αποθήκευση αλλαγών",
    saving: "Αποθήκευση...",
    deleteProject: "Διαγραφή έργου",
    deleteProjectDesc:
      "Εισάγετε το ακριβές όνομα του έργου για επιβεβαίωση διαγραφής.",
    deleting: "Διαγραφή...",
    projectUid: "UID Έργου",

    // Send callback form
    sendCallback: "Αποστολή Callback",
    transactionIds: "ID Συναλλαγών",
    transactionIdsPlaceholder:
      "ID συναλλαγών (διαχωρισμένα με κενό, κόμμα ή νέα γραμμή)",
    sending: "Αποστολή...",
    send: "Αποστολή",

    // Transaction form
    addTransaction: "Προσθήκη Συναλλαγής",
    title: "Τίτλος (προαιρετικό)",
    titlePlaceholder: "Τίτλος συναλλαγής (προαιρετικό)",
    language: "Γλώσσα",
    selectLanguage: "Επιλογή γλώσσας",
    amount: "Ποσό",
    amountPlaceholder: "0.1",
    destinationWallet: "Διεύθυνση πορτοφολιού προορισμού",
    destinationWalletPlaceholder: "0Q...",
    advancedSettings: "Ρυθμίσεις για προχωρημένους",
    successUrl: "URL επιτυχίας",
    successUrlPlaceholder: "https://example.com/success",
    failedUrl: "URL αποτυχίας",
    failedUrlPlaceholder: "https://example.com/failed",
    callbackUrl: "URL callback",
    callbackUrlPlaceholder: "https://example.com/callback",
    creatingTransaction: "Δημιουργία...",
    createTransaction: "Δημιουργία Συναλλαγής",
  },

  // Validation errors
  errors: {
    walletRequired: "Η διεύθυνση πορτοφολιού είναι υποχρεωτική",
    projectNameRequired: "Το όνομα έργου είναι υποχρεωτικό",
    networkRequired: "Το δίκτυο είναι υποχρεωτικό",
    currencyRequired: "Το νόμισμα είναι υποχρεωτικό",
    maxAmountGreater:
      "Το μέγιστο ποσό πρέπει να είναι μεγαλύτερο ή ίσο με το ελάχιστο ποσό",
  },
};
