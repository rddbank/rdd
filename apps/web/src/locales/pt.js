export const pt = {
  // Sidebar
  sidebar: {
    platform: "Plataforma",
    payments: "Pagamentos",
    balance: "Saldo",
    statistic: "Estatística",
    products: "Produtos",
    services: "Serviços",
    fundraising: "Arrecadação de fundos",
    donations: "Doações",
    logout: "Sair",
    language: "Idioma",
    theme: "Tema",
    light: "Claro",
    dark: "Escuro",
    system: "Sistema",
    wallet: "Carteira",
    notConnected: "Não conectada",
    settings: "Configurações",
  },

  // Footer
  footer: {
    dev: "Desenvolvimento",
    live: "Online",
    down: "Offline",
    documentation: "Documentação",
    terms: "Termos de Serviço",
    privacy: "Política de Privacidade",
    support: "Suporte",
    crypto: "Cripto",
    displayCurrency: "Moeda de exibição",
  },
  // Auth page
  auth: {
    title: "Red Diamond Pay",
    subtitle: "Conecte sua carteira TON para acessar o painel",
    connectButton: "Conectar Carteira TON",
    connecting: "Conectando...",
    terms:
      'Ao conectar, você concorda com nossos <a href="/terms-of-use.txt" target="_blank" rel="noopener noreferrer">Termos de Serviço</a> e nossa <a href="/privacy-policy.txt" target="_blank" rel="noopener noreferrer">Política de Privacidade</a>',
  },

  // Page titles
  pages: {
    payments: "Pagamentos",
    balance: "Saldo",
    statistic: "Estatística",
  },

  // Projects component
  projects: {
    createProject: "Criar projeto",
    projectSettings: "Configurações do projeto",
    noProjects: "Nenhum projeto ainda. Crie seu primeiro projeto para começar.",
  },

  // Transactions toolbar
  transactions: {
    search: "Buscar transações...",
    sendCallback: "Enviar Callback",
    addTransaction: "Adicionar Transação",
    empty: "Nenhuma transação encontrada",
    emptyAdd: "Adicione sua primeira transação",
    id: "ID",
    title: "Título",
    amount: "Valor",
    currency: "Moeda",
    network: "Rede",
    status: "Status",
    date: "Data",
    destination: "Destino",
    from: "De",
    to: "Para",
    refresh: "Atualizar status",
    copy: "Copiar",
    copyLink: "Copiar link",
    created: "Transação criada",
    link: "Link",
  },

  // Transaction statuses
  status: {
    created: "Criada",
    processing: "Processando",
    success: "Sucesso",
    failed: "Falhou",
    pending: "Pendente",
    confirmed: "Confirmada",
  },

  // Balance page
  balance: {
    project: "Projeto",
    amount: "Valor",
    currency: "Moeda",
    network: "Rede",
    noProjects: "Nenhum projeto encontrado",
    error: "Erro",
  },

  // Statistic page
  statistic: {
    countOfTransactions: "Quantidade de transações",
    transactionAmount: "Valor das transações",
    conversion: "Conversão",
    successful: "Bem-sucedidas",
    unsuccessful: "Malsucedidas",
    created: "Criadas",
    userGeography: "Geografia dos Usuários",
    geographyNotImplemented: "Análise geográfica não implementada",
  },

  // Forms
  forms: {
    // Project create form
    createProject: "Criar Projeto",
    projectName: "Nome do projeto",
    projectNamePlaceholder: "Meu projeto",
    description: "Descrição",
    descriptionPlaceholder: "Descrição opcional",
    network: "Rede",
    selectNetwork: "Selecionar rede",
    currency: "Moeda",
    selectCurrency: "Selecionar moeda",
    minAmount: "Valor mínimo",
    minAmountPlaceholder: "0.1",
    maxAmount: "Valor máximo",
    maxAmountPlaceholder: "10",
    merchantUrl: "URL do comerciante",
    merchantUrlPlaceholder: "https://example.com/webhook",
    walletAddress: "Endereço da carteira",
    selectedNetwork: "Rede selecionada",
    creating: "Criando...",
    create: "Criar Projeto",

    // Project edit form
    projectSettings: "Configurações do Projeto",
    projectSettingsDesc: "Edite o nome do projeto ou exclua o projeto.",
    saveChanges: "Salvar alterações",
    saving: "Salvando...",
    deleteProject: "Excluir projeto",
    deleteProjectDesc:
      "Digite o nome do projeto exatamente para confirmar a exclusão.",
    deleting: "Excluindo...",
    projectUid: "UID do Projeto",

    // Send callback form
    sendCallback: "Enviar Callback",
    transactionIds: "IDs de Transações",
    transactionIdsPlaceholder:
      "IDs de transações (separados por espaço, vírgula ou nova linha)",
    sending: "Enviando...",
    send: "Enviar",

    // Transaction form
    addTransaction: "Adicionar Transação",
    title: "Título (opcional)",
    titlePlaceholder: "Título da transação (opcional)",
    language: "Idioma",
    selectLanguage: "Selecionar idioma",
    amount: "Valor",
    amountPlaceholder: "0.1",
    destinationWallet: "Endereço da carteira de destino",
    destinationWalletPlaceholder: "0Q...",
    advancedSettings: "Configurações Avançadas",
    successUrl: "URL de sucesso",
    successUrlPlaceholder: "https://example.com/success",
    failedUrl: "URL de falha",
    failedUrlPlaceholder: "https://example.com/failed",
    callbackUrl: "URL de callback",
    callbackUrlPlaceholder: "https://example.com/callback",
    creatingTransaction: "Criando...",
    createTransaction: "Criar Transação",
  },

  // Validation errors
  errors: {
    walletRequired: "Endereço da carteira é obrigatório",
    projectNameRequired: "Nome do projeto é obrigatório",
    networkRequired: "Rede é obrigatória",
    currencyRequired: "Moeda é obrigatória",
    maxAmountGreater: "Valor máximo deve ser maior ou igual ao valor mínimo",
  },
};
