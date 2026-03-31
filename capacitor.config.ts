import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.funnation.app',
  appName: 'FunNation',
  webDir: 'out',
  server: {
    // Point to live Vercel deployment — swap with your production URL
    url: process.env.CAPACITOR_SERVER_URL || 'https://fun-nation-app.vercel.app',
    cleartext: false,
  },
  ios: {
    contentInset: 'automatic',
    backgroundColor: '#ffffff',
    preferredContentMode: 'mobile',
  },
};

export default config;
