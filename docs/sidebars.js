/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
const sidebars = {
  tutorialSidebar: [
    'intro',
    {
      type: 'category',
      label: 'API Reference',
      items: [
        'api/authentication',
        'api/projects',
        'api/transactions',
        'api/products',
        'api/services',
        'api/wallets',
        'api/widgets',
        'api/admin',
        'api/ai',
      ],
    },
    {
      type: 'category',
      label: 'MCP Server',
      items: [
        'mcp/overview',
        'mcp/authentication',
        'mcp/tools',
        'mcp/examples',
      ],
    },
  ],
};

module.exports = sidebars;
