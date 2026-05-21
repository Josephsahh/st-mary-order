import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.stmary.orderpos",
  appName: "St. Mary Order",
  webDir: "dist",
  server: {
    androidScheme: "https",
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      launchAutoHide: true,
      backgroundColor: "#0f1117",
      androidSplashResourceName: "splash",
      showSpinner: true,
      spinnerColor: "#d97706",
    },
    StatusBar: {
      style: "DARK",
      backgroundColor: "#0f1117",
    },
  },
};

export default config;
