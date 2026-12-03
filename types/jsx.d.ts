import type { EventData, View } from '@nativescript/core';
import 'react';

declare module 'react' {
  interface HTMLAttributes<T> {
    onLoaded?: (args: EventData & { object: View }) => void;
    onLayoutChanged?: (args: EventData & { object: View }) => void;
    iosOverflowSafeArea?: boolean;
    androidOverflowEdge?: string;
  }

  interface InputHTMLAttributes<T> {
    onReturnPress?: (args: EventData & { object: View }) => void;
  }

  interface SVGAttributes<T> {
    src?: string;
    gpu?: boolean;
    sync?: boolean;
    threaded?: boolean;
  }

  namespace JSX {
    interface IntrinsicElements {
      scroll: DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement>;
    }
  }
}
