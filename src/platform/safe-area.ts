import { Application, Screen, Utils } from '@nativescript/core';

export interface Insets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

const DEFAULT_INSETS: Insets = { top: 36, right: 0, bottom: 20, left: 0 };

declare const __APPLE__: boolean;
declare const __ANDROID__: boolean;
declare const android: any;

export function safeAreaInsets(): Insets {
  try {
    if (typeof __APPLE__ !== 'undefined' && __APPLE__) {
      const window = (Utils as any).ios?.getWindow?.();
      const i = window?.safeAreaInsets;
      if (i) return { top: i.top, right: i.right, bottom: i.bottom, left: i.left };
    }
    if (typeof __ANDROID__ !== 'undefined' && __ANDROID__) {
      const activity = Application.android.foregroundActivity ?? Application.android.startActivity;
      const insets = activity?.getWindow()?.getDecorView()?.getRootWindowInsets();
      if (!insets) return DEFAULT_INSETS;
      const k = 1 / Screen.mainScreen.scale;
      if (android.os.Build.VERSION.SDK_INT >= 30) {
        const T = android.view.WindowInsets.Type;
        const i = insets.getInsets(T.systemBars() | T.displayCutout());
        return {
          top: Math.max(24, Math.round(i.top * k)),
          right: Math.round(i.right * k),
          bottom: Math.max(16, Math.round(i.bottom * k)),
          left: Math.round(i.left * k),
        };
      }
      return {
        top: Math.max(24, Math.round(insets.getSystemWindowInsetTop() * k)),
        right: Math.round(insets.getSystemWindowInsetRight() * k),
        bottom: Math.max(16, Math.round(insets.getSystemWindowInsetBottom() * k)),
        left: Math.round(insets.getSystemWindowInsetLeft() * k),
      };
    }
  } catch {
    return DEFAULT_INSETS;
  }
  return DEFAULT_INSETS;
}

export function configureAndroidStatusBar(): void {
  try {
    if (typeof __ANDROID__ === 'undefined' || !__ANDROID__) return;
    const activity = Application.android.foregroundActivity ?? Application.android.startActivity;
    const window = activity?.getWindow();
    if (!window) return;
    window.setStatusBarColor(android.graphics.Color.TRANSPARENT);
    window.setNavigationBarColor(android.graphics.Color.TRANSPARENT);
    const decorView = window.getDecorView();
    if (android.os.Build.VERSION.SDK_INT >= 30) {
      const controller = decorView.getWindowInsetsController();
      if (controller) {
        const LIGHT_STATUS = android.view.WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS;
        const LIGHT_NAV = android.view.WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
        controller.setSystemBarsAppearance(LIGHT_STATUS | LIGHT_NAV, LIGHT_STATUS | LIGHT_NAV);
      }
    }
  } catch {
    // Keep platform defaults if status bar customization is unavailable.
  }
}
