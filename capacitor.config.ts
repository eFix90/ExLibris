import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.exlibris.bookshelf',
  appName: 'ExLibris',
  webDir: 'dist',
  android: {
    allowMixedContent: false,
    backgroundColor: '#F6EFE6',
  },
  server: {
    androidScheme: 'https',
  },
};

export default config;
