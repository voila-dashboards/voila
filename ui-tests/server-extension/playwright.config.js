const baseConfig = require('@jupyterlab/galata/lib/playwright-config');

const PORT = 8867;
const SERVER_URL = `http://localhost:${PORT}`;
const PROGRESSIVE_RENDERING = process.env.PROGRESSIVE_RENDERING === 'true';

module.exports = {
  ...baseConfig,
  timeout: 60000,
  // The default output folders are the ones of the standalone tests.
  reporter: [
    [process.env.CI ? 'dot' : 'list'],
    ['html', { outputFolder: 'playwright-report' }]
  ],
  outputDir: 'test-results',
  use: {
    ...baseConfig.use,
    baseURL: SERVER_URL
  },
  webServer: {
    command: [
      'jupyter server',
      '--no-browser',
      `--port=${PORT}`,
      '--ServerApp.port_retries=0',
      '--ServerApp.token=',
      '--ServerApp.root_dir=notebooks',
      `--VoilaConfiguration.progressive_rendering=${PROGRESSIVE_RENDERING}`
    ].join(' '),
    url: `${SERVER_URL}/api`,
    timeout: 120000,
    reuseExistingServer: !process.env.CI
  }
};
