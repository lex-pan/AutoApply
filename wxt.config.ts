import { defineConfig } from 'wxt';

export default defineConfig({
  srcDir: 'app',
  publicDir: 'app/public',
  browser: 'edge',
  modules: ['@wxt-dev/module-react'],
  manifest: {
    name: 'AutoApply',
    version: '0.0.0',
    description: 'Fill in your information on job applications.',
    permissions: ['unlimitedStorage'],
  },
});
