export const fr = {
  // Sidebar
  sidebar: {
    platform: "Plateforme",
    payments: "Paiements",
    balance: "Solde",
    statistic: "Statistique",
    products: "Produits",
    services: "Services",
    fundraising: "Collecte de fonds",
    donations: "Dons",
    logout: "Déconnexion",
    language: "Langue",
    theme: "Thème",
    light: "Clair",
    dark: "Sombre",
    system: "Système",
    wallet: "Portefeuille",
    notConnected: "Non connecté",
    settings: "Paramètres",
  },

  // Footer
  footer: {
    dev: "Développement",
    live: "En ligne",
    down: "Hors service",
    documentation: "Documentation",
    terms: "Conditions d'utilisation",
    privacy: "Politique de confidentialité",
    support: "Assistance",
    crypto: "Crypto",
    displayCurrency: "Devise d'affichage",
  },
  // Auth page
  auth: {
    title: "Red Diamond Pay",
    subtitle:
      "Connectez votre portefeuille TON pour accéder au tableau de bord",
    connectButton: "Connecter Portefeuille TON",
    connecting: "Connexion...",
    terms:
      'En vous connectant, vous acceptez nos <a href="/terms-of-use.txt" target="_blank" rel="noopener noreferrer">Conditions d\'utilisation</a> et notre <a href="/privacy-policy.txt" target="_blank" rel="noopener noreferrer">Politique de confidentialité</a>',
  },

  // Page titles
  pages: {
    payments: "Paiements",
    balance: "Solde",
    statistic: "Statistique",
  },

  // Projects component
  projects: {
    createProject: "Créer un projet",
    projectSettings: "Paramètres du projet",
    noProjects:
      "Aucun projet pour le moment. Créez votre premier projet pour commencer.",
  },

  // Transactions toolbar
  transactions: {
    search: "Rechercher des transactions...",
    sendCallback: "Envoyer Callback",
    addTransaction: "Ajouter Transaction",
    empty: "Aucune transaction trouvée",
    emptyAdd: "Ajoutez votre première transaction",
    id: "ID",
    title: "Titre",
    amount: "Montant",
    currency: "Devise",
    network: "Réseau",
    status: "Statut",
    date: "Date",
    destination: "Destination",
    from: "De",
    to: "À",
    refresh: "Actualiser le statut",
    copy: "Copier",
    copyLink: "Copier le lien",
    created: "Transaction créée",
    link: "Lien",
  },

  // Transaction statuses
  status: {
    created: "Créée",
    processing: "Traitement",
    success: "Succès",
    failed: "Échec",
    pending: "En attente",
    confirmed: "Confirmée",
  },

  // Balance page
  balance: {
    project: "Projet",
    amount: "Montant",
    currency: "Devise",
    network: "Réseau",
    noProjects: "Aucun projet trouvé",
    error: "Erreur",
  },

  // Statistic page
  statistic: {
    countOfTransactions: "Nombre de transactions",
    transactionAmount: "Montant des transactions",
    conversion: "Conversion",
    successful: "Réussies",
    unsuccessful: "Échouées",
    created: "Créées",
    userGeography: "Géographie des Utilisateurs",
    geographyNotImplemented: "Analyse géographique non implémentée",
  },

  // Forms
  forms: {
    // Project create form
    createProject: "Créer un Projet",
    projectName: "Nom du projet",
    projectNamePlaceholder: "Mon projet",
    description: "Description",
    descriptionPlaceholder: "Description facultative",
    network: "Réseau",
    selectNetwork: "Sélectionner le réseau",
    currency: "Devise",
    selectCurrency: "Sélectionner la devise",
    minAmount: "Montant minimum",
    minAmountPlaceholder: "0.1",
    maxAmount: "Montant maximum",
    maxAmountPlaceholder: "10",
    merchantUrl: "URL du marchand",
    merchantUrlPlaceholder: "https://example.com/webhook",
    walletAddress: "Adresse du portefeuille",
    selectedNetwork: "Réseau sélectionné",
    creating: "Création...",
    create: "Créer le Projet",

    // Project edit form
    projectSettings: "Paramètres du Projet",
    projectSettingsDesc: "Modifiez le nom du projet ou supprimez le projet.",
    saveChanges: "Enregistrer les modifications",
    saving: "Enregistrement...",
    deleteProject: "Supprimer le projet",
    deleteProjectDesc:
      "Entrez le nom du projet exactement pour confirmer la suppression.",
    deleting: "Suppression...",
    projectUid: "UID du Projet",

    // Send callback form
    sendCallback: "Envoyer Callback",
    transactionIds: "IDs de Transactions",
    transactionIdsPlaceholder:
      "IDs de transactions (séparés par espace, virgule ou nouvelle ligne)",
    sending: "Envoi...",
    send: "Envoyer",

    // Transaction form
    addTransaction: "Ajouter Transaction",
    title: "Titre (facultatif)",
    titlePlaceholder: "Titre de la transaction (facultatif)",
    language: "Langue",
    selectLanguage: "Sélectionner la langue",
    amount: "Montant",
    amountPlaceholder: "0.1",
    destinationWallet: "Adresse du portefeuille de destination",
    destinationWalletPlaceholder: "0Q...",
    advancedSettings: "Paramètres Avancés",
    successUrl: "URL de succès",
    successUrlPlaceholder: "https://example.com/success",
    failedUrl: "URL d'échec",
    failedUrlPlaceholder: "https://example.com/failed",
    callbackUrl: "URL de callback",
    callbackUrlPlaceholder: "https://example.com/callback",
    creatingTransaction: "Création...",
    createTransaction: "Créer Transaction",
  },

  // Validation errors
  errors: {
    walletRequired: "L'adresse du portefeuille est requise",
    projectNameRequired: "Le nom du projet est requis",
    networkRequired: "Le réseau est requis",
    currencyRequired: "La devise est requise",
    maxAmountGreater:
      "Le montant maximum doit être supérieur ou égal au montant minimum",
  },
};
