/// <reference types="@nativescript/types" />

declare module 'dominative' {
  export function makeView(base: unknown, options?: Record<string, unknown>): any;
  export function registerElement(tag: string, element: unknown): void;
  export function aliasTagName(mapper: (tag: string) => string): void;
  export const scope: Record<string, unknown>;
}
