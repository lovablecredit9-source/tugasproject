import type { CapacitorConfig } from "@capacitor/cli";
const config: CapacitorConfig = {
  appId: "com.petualanganbangundatar.game",
  appName: "Petualangan Bangun Datar",
  webDir: "dist",
  plugins: {
    SplashScreen: { launchShowDuration: 1500, launchAutoHide: true },
    StatusBar: { overlaysWebView: false },
  },
};
export default config;
