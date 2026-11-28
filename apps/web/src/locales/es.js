export const es = {
  // Sidebar
  sidebar: {
    platform: "Plataforma",
    payments: "Pagos",
    balance: "Saldo",
    statistic: "Estadística",
    products: "Productos",
    services: "Servicios",
    fundraising: "Recaudación de fondos",
    donations: "Donaciones",
    logout: "Cerrar sesión",
    language: "Idioma",
    theme: "Tema",
    light: "Claro",
    dark: "Oscuro",
    system: "Sistema",
    wallet: "Billetera",
    notConnected: "No conectada",
    settings: "Ajustes",
  },

  // Footer
  footer: {
    dev: "Desarrollo",
    live: "En línea",
    down: "Fuera de servicio",
    documentation: "Documentación",
    terms: "Términos de servicio",
    privacy: "Política de privacidad",
    support: "Soporte",
    crypto: "Cripto",
    displayCurrency: "Moneda de visualización",
  },
  // Auth page
  auth: {
    title: "Red Diamond Pay",
    subtitle: "Conecte su billetera TON para acceder al panel",
    connectButton: "Conectar Billetera TON",
    connecting: "Conectando...",
    terms:
      'Al conectarse, acepta nuestros <a href="/terms-of-use.txt" target="_blank" rel="noopener noreferrer">Términos de Servicio</a> y <a href="/privacy-policy.txt" target="_blank" rel="noopener noreferrer">Política de Privacidad</a>',
  },

  // Page titles
  pages: {
    payments: "Pagos",
    balance: "Saldo",
    statistic: "Estadística",
  },

  // Projects component
  projects: {
    createProject: "Crear proyecto",
    projectSettings: "Configuración del proyecto",
    noProjects: "Aún no hay proyectos. Crea tu primer proyecto para comenzar.",
  },

  // Transactions toolbar
  transactions: {
    search: "Buscar transacciones...",
    sendCallback: "Enviar Callback",
    addTransaction: "Agregar Transacción",
    empty: "No se encontraron transacciones",
    emptyAdd: "Agregue su primera transacción",
    id: "ID",
    title: "Título",
    amount: "Monto",
    currency: "Moneda",
    network: "Red",
    status: "Estado",
    date: "Fecha",
    destination: "Destino",
    from: "De",
    to: "Para",
    refresh: "Actualizar estado",
    copy: "Copiar",
    copyLink: "Copiar enlace",
    created: "Transacción creada",
    link: "Enlace",
  },

  // Transaction statuses
  status: {
    created: "Creada",
    processing: "Procesando",
    success: "Éxito",
    failed: "Fallida",
    pending: "Pendiente",
    confirmed: "Confirmada",
  },

  // Balance page
  balance: {
    project: "Proyecto",
    amount: "Monto",
    currency: "Moneda",
    network: "Red",
    noProjects: "No se encontraron proyectos",
    error: "Error",
  },

  // Statistic page
  statistic: {
    countOfTransactions: "Cantidad de transacciones",
    transactionAmount: "Monto de transacciones",
    conversion: "Conversión",
    successful: "Exitosas",
    unsuccessful: "Fallidas",
    created: "Creadas",
    userGeography: "Geografía de Usuarios",
    geographyNotImplemented: "Analítica geográfica no implementada",
  },

  // Forms
  forms: {
    // Project create form
    createProject: "Crear Proyecto",
    projectName: "Nombre del proyecto",
    projectNamePlaceholder: "Mi proyecto",
    description: "Descripción",
    descriptionPlaceholder: "Descripción opcional",
    network: "Red",
    selectNetwork: "Seleccionar red",
    currency: "Moneda",
    selectCurrency: "Seleccionar moneda",
    minAmount: "Monto mínimo",
    minAmountPlaceholder: "0.1",
    maxAmount: "Monto máximo",
    maxAmountPlaceholder: "10",
    merchantUrl: "URL del comerciante",
    merchantUrlPlaceholder: "https://example.com/webhook",
    walletAddress: "Dirección de billetera",
    selectedNetwork: "Red seleccionada",
    creating: "Creando...",
    create: "Crear Proyecto",

    // Project edit form
    projectSettings: "Configuración del Proyecto",
    projectSettingsDesc: "Edite el nombre del proyecto o elimine el proyecto.",
    saveChanges: "Guardar cambios",
    saving: "Guardando...",
    deleteProject: "Eliminar proyecto",
    deleteProjectDesc:
      "Ingrese el nombre del proyecto exactamente para confirmar la eliminación.",
    deleting: "Eliminando...",
    projectUid: "UID del Proyecto",

    // Send callback form
    sendCallback: "Enviar Callback",
    transactionIds: "IDs de Transacciones",
    transactionIdsPlaceholder:
      "IDs de transacciones (separados por espacio, coma o nueva línea)",
    sending: "Enviando...",
    send: "Enviar",

    // Transaction form
    addTransaction: "Agregar Transacción",
    title: "Título (opcional)",
    titlePlaceholder: "Título de la transacción (opcional)",
    language: "Idioma",
    selectLanguage: "Seleccionar idioma",
    amount: "Monto",
    amountPlaceholder: "0.1",
    destinationWallet: "Dirección de billetera de destino",
    destinationWalletPlaceholder: "0Q...",
    advancedSettings: "Configuración Avanzada",
    successUrl: "URL de éxito",
    successUrlPlaceholder: "https://example.com/success",
    failedUrl: "URL de fallo",
    failedUrlPlaceholder: "https://example.com/failed",
    callbackUrl: "URL de callback",
    callbackUrlPlaceholder: "https://example.com/callback",
    creatingTransaction: "Creando...",
    createTransaction: "Crear Transacción",
  },

  // Validation errors
  errors: {
    walletRequired: "La dirección de billetera es requerida",
    projectNameRequired: "El nombre del proyecto es requerido",
    networkRequired: "La red es requerida",
    currencyRequired: "La moneda es requerida",
    maxAmountGreater: "El monto máximo debe ser mayor o igual al monto mínimo",
  },
};
