import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'dev.shopboost.gatsaengtodo',
  appName: '갓생투두',
  webDir: 'dist',
  plugins: {
    SplashScreen: {
      launchAutoHide: false,
      backgroundColor: '#7e14ff',
      showSpinner: false
    }
  }
};

export default config;
