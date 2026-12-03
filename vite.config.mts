import { defineConfig, mergeConfig } from 'vite';
import { reactConfig } from '@nativescript/vite/react';
import { protect, restore } from './postcss-masonkit.mjs';
import { nativescriptReact } from './react-workarounds.mjs';

export default defineConfig(({ mode }) =>
  mergeConfig(reactConfig({ mode }), {
    plugins: [...nativescriptReact()],
    optimizeDeps: {
      exclude: [
        '@triniwiz/nativescript-masonkit',
        '@triniwiz/nativescript-masonkit/web',
        '@triniwiz/nativescript-masonkit/elements',
      ],
    },
    css: {
      postcss: {
        plugins: [protect(), restore()],
      },
    },
  }),
);
