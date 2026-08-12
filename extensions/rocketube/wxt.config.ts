import { readFileSync } from 'fs';
import { defineConfig } from 'wxt';

const pkg = JSON.parse(readFileSync('./package.json', 'utf-8'));
const ver = pkg.version;

export default defineConfig({
  extensionApi: 'chrome',
  modules: [],
  outDir: '../../code/web/extension-build',
  outDirTemplate: '',
  manifest: {
    name: `RocketTube Thumbnail Flow v${ver}`,
    description: 'Gera thumbnails automaticamente via Google Flow',
    version_name: ver,
    permissions: ['storage', 'tabs', 'activeTab', 'sidePanel', 'scripting'],
    host_permissions: [
      'http://localhost:3000/*',
      'http://localhost:3001/*',
      'http://127.0.0.1:3000/*',
      'https://*.vercel.app/*',
      'https://labs.google/*',
    ],
    action: {
      default_title: `RocketTube v${ver}`,
    },
    icons: {
      '128': 'icon-128.png',
    },
  },
});
