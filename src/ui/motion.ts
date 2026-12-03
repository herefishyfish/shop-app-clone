import { useCallback, useEffect, useRef } from 'react';
import type { EventData, View } from '@nativescript/core';
import {
  animate,
  confetti,
  haptic,
  press,
  stop,
  type AnimateOptions,
  type HapticStyle,
  type Keyframes,
} from '@rafaelaugusto/jolt';

export type EnterMotionKind =
  | 'tabFade'
  | 'overlaySlideUp'
  | 'sheetRise'
  | 'backdropFade'
  | 'toastPop'
  | 'cardRise'
  | 'heroReveal';

export type PulseMotionKind = 'badge' | 'status' | 'image';

interface MotionSpec {
  readonly keyframes: Keyframes;
  readonly options: AnimateOptions;
}

const ENTER_SPECS: Readonly<Record<EnterMotionKind, MotionSpec>> = {
  tabFade: {
    keyframes: { opacity: [0, 1], y: [10, 0] },
    options: {
      type: 'spring',
      duration: 280,
      bounce: 0,
      opacity: { duration: 180, ease: 'easeOut' },
    },
  },
  overlaySlideUp: {
    keyframes: { opacity: [0, 1], y: [38, 0] },
    options: {
      type: 'spring',
      duration: 340,
      bounce: 0.04,
      opacity: { duration: 190, ease: 'easeOut' },
    },
  },
  sheetRise: {
    keyframes: { y: [320, 0], opacity: [0.6, 1] },
    options: {
      type: 'spring',
      duration: 400,
      bounce: 0.08,
      opacity: { duration: 160, ease: 'easeOut' },
    },
  },
  backdropFade: {
    keyframes: { opacity: [0, 1] },
    options: {
      type: 'tween',
      duration: 220,
      ease: 'easeOut',
    },
  },
  toastPop: {
    keyframes: { opacity: [0, 1], y: [18, 0], scale: [0.92, 1] },
    options: {
      type: 'spring',
      duration: 360,
      bounce: 0.25,
      opacity: { duration: 160, ease: 'easeOut' },
    },
  },
  cardRise: {
    keyframes: { opacity: [0, 1], y: [16, 0] },
    options: {
      type: 'spring',
      duration: 360,
      bounce: 0.05,
      opacity: { duration: 220, ease: 'easeOut' },
    },
  },
  heroReveal: {
    keyframes: { opacity: [0, 1], scale: [0.97, 1], y: [14, 0] },
    options: {
      type: 'spring',
      duration: 420,
      bounce: 0.08,
      opacity: { duration: 220, ease: 'easeOut' },
    },
  },
};

const PULSE_SPECS: Readonly<Record<PulseMotionKind, MotionSpec>> = {
  badge: {
    keyframes: { scale: [0.75, 1.24, 1] },
    options: { type: 'spring', duration: 380, bounce: 0.38 },
  },
  status: {
    keyframes: { scale: [0.96, 1.03, 1], y: [6, 0] },
    options: { type: 'spring', duration: 360, bounce: 0.22 },
  },
  image: {
    keyframes: { opacity: [0.55, 1], scale: [0.985, 1] },
    options: { type: 'tween', duration: 200, ease: 'easeOut' },
  },
};

const SHOP_CONFETTI_COLORS = [
  '#5433EB',
  '#7C3AED',
  '#A78BFA',
  '#0E9F6E',
  '#F59E0B',
  '#EC4899',
] as const;

export function runMotion(view: View | null, spec: MotionSpec): void {
  if (!view) return;
  try {
    animate(view, spec.keyframes, spec.options);
  } catch {
    // Keep UI responsive if a view detaches before native playback starts.
  }
}

export function triggerHaptic(style: HapticStyle, view?: View | null): void {
  try {
    haptic(style, view ? { view } : undefined);
  } catch {
    // Ignore haptic failures on devices without vibrator support.
  }
}

export function playHeartPop(view: View | null): void {
  if (!view) return;
  runMotion(view, {
    keyframes: { scale: [1, 1.32, 0.92, 1] },
    options: { type: 'spring', duration: 420, bounce: 0.36 },
  });
  triggerHaptic('light', view);
}

export function playTapPop(view: View | null, feedback: HapticStyle = 'light'): void {
  if (!view) return;
  runMotion(view, {
    keyframes: { scale: [0.93, 1.05, 1] },
    options: { type: 'spring', duration: 320, bounce: 0.28 },
  });
  triggerHaptic(feedback, view);
}

export function playOrderCelebration(view: View | null): (() => void) | undefined {
  if (!view) return undefined;
  try {
    triggerHaptic('medium', view);
    const handle = confetti(view, {
      count: 68,
      colors: SHOP_CONFETTI_COLORS,
    });
    return () => handle.dispose();
  } catch {
    return undefined;
  }
}

export function useEnterMotion(
  kind: EnterMotionKind,
  triggerKey?: string | number,
  delayMs = 0,
): (args: EventData & { object: View }) => void {
  const viewRef = useRef<View | null>(null);

  const play = useCallback(
    (target: View | null) => {
      if (!target) return;
      const spec = ENTER_SPECS[kind];
      runMotion(target, {
        keyframes: spec.keyframes,
        options: delayMs > 0 ? { ...spec.options, delay: delayMs } : spec.options,
      });
    },
    [kind, delayMs],
  );

  useEffect(() => {
    if (triggerKey === undefined) return;
    play(viewRef.current);
  }, [triggerKey, play]);

  useEffect(() => {
    return () => {
      if (viewRef.current) {
        try {
          stop(viewRef.current);
        } catch {
          // View already torn down.
        }
      }
    };
  }, []);

  return useCallback(
    ({ object }: EventData & { object: View }) => {
      viewRef.current = object;
      play(object);
    },
    [play],
  );
}

export function usePressMotion(
  scale = 0.96,
  opacity?: number,
): (args: EventData & { object: View }) => void {
  const disposeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      disposeRef.current?.();
      disposeRef.current = null;
    };
  }, []);

  return useCallback(
    ({ object }: EventData & { object: View }) => {
      disposeRef.current?.();
      try {
        const pressed: Keyframes = opacity !== undefined ? { scale, opacity } : { scale };
        disposeRef.current = press(object, pressed);
      } catch {
        disposeRef.current = null;
      }
    },
    [scale, opacity],
  );
}

export function usePulseOnChange(
  value: string | number,
  kind: PulseMotionKind,
  feedback?: HapticStyle,
): (args: EventData & { object: View }) => void {
  const viewRef = useRef<View | null>(null);
  const prevRef = useRef(value);

  useEffect(() => {
    if (Object.is(prevRef.current, value)) return;
    prevRef.current = value;
    runMotion(viewRef.current, PULSE_SPECS[kind]);
    if (feedback) {
      triggerHaptic(feedback, viewRef.current);
    }
  }, [value, kind, feedback]);

  useEffect(() => {
    return () => {
      if (viewRef.current) {
        try {
          stop(viewRef.current);
        } catch {
          // Ignore teardown errors.
        }
      }
    };
  }, []);

  return useCallback(({ object }: EventData & { object: View }) => {
    viewRef.current = object;
  }, []);
}
