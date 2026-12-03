import { useCallback, useEffect, useRef } from 'react';
import type { EventData, View } from '@nativescript/core';
import {
  animate,
  confetti,
  drag,
  gradient,
  haptic,
  press,
  stop,
  type AnimateOptions,
  type Drag,
  type Gradient,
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
  | 'heroReveal'
  | 'popIn'
  | 'slideFromRight'
  | 'slideFromLeft'
  | 'zoomSettle';

export type PulseMotionKind = 'badge' | 'status' | 'image' | 'price';

interface MotionSpec {
  readonly keyframes: Keyframes;
  readonly options: AnimateOptions;
}

const ENTER_SPECS: Readonly<Record<EnterMotionKind, MotionSpec>> = {
  tabFade: {
    keyframes: { opacity: [0, 1], y: [12, 0] },
    options: {
      type: 'spring',
      duration: 300,
      bounce: 0.04,
      opacity: { duration: 180, ease: 'easeOut' },
    },
  },
  overlaySlideUp: {
    keyframes: { opacity: [0, 1], y: [46, 0] },
    options: {
      type: 'spring',
      duration: 360,
      bounce: 0.06,
      opacity: { duration: 190, ease: 'easeOut' },
    },
  },
  sheetRise: {
    keyframes: { y: [360, 0], opacity: [0.65, 1] },
    options: {
      type: 'spring',
      duration: 420,
      bounce: 0.1,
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
    keyframes: { opacity: [0, 1], y: [22, 0], scale: [0.88, 1] },
    options: {
      type: 'spring',
      duration: 380,
      bounce: 0.3,
      opacity: { duration: 150, ease: 'easeOut' },
    },
  },
  cardRise: {
    keyframes: { opacity: [0, 1], y: [22, 0], scale: [0.96, 1] },
    options: {
      type: 'spring',
      duration: 380,
      bounce: 0.08,
      opacity: { duration: 210, ease: 'easeOut' },
    },
  },
  heroReveal: {
    keyframes: { opacity: [0, 1], scale: [0.95, 1], y: [18, 0] },
    options: {
      type: 'spring',
      duration: 440,
      bounce: 0.12,
      opacity: { duration: 220, ease: 'easeOut' },
    },
  },
  popIn: {
    keyframes: { opacity: [0, 1], scale: [0.76, 1] },
    options: {
      type: 'spring',
      duration: 420,
      bounce: 0.32,
      opacity: { duration: 170, ease: 'easeOut' },
    },
  },
  slideFromRight: {
    keyframes: { opacity: [0, 1], x: [34, 0] },
    options: {
      type: 'spring',
      duration: 400,
      bounce: 0.1,
      opacity: { duration: 200, ease: 'easeOut' },
    },
  },
  slideFromLeft: {
    keyframes: { opacity: [0, 1], x: [-24, 0] },
    options: {
      type: 'spring',
      duration: 380,
      bounce: 0.08,
      opacity: { duration: 190, ease: 'easeOut' },
    },
  },
  zoomSettle: {
    keyframes: { opacity: [0.6, 1], scale: [1.08, 1] },
    options: {
      type: 'spring',
      duration: 520,
      bounce: 0,
      opacity: { duration: 240, ease: 'easeOut' },
    },
  },
};

const PULSE_SPECS: Readonly<Record<PulseMotionKind, MotionSpec>> = {
  badge: {
    keyframes: { scale: [0.72, 1.28, 1] },
    options: { type: 'spring', duration: 400, bounce: 0.42 },
  },
  status: {
    keyframes: { scale: [0.94, 1.04, 1], y: [8, 0] },
    options: { type: 'spring', duration: 380, bounce: 0.26 },
  },
  image: {
    keyframes: { opacity: [0.45, 1], scale: [0.96, 1] },
    options: { type: 'spring', duration: 320, bounce: 0.06, opacity: { duration: 180, ease: 'easeOut' } },
  },
  price: {
    keyframes: { scale: [0.94, 1.06, 1] },
    options: { type: 'spring', duration: 340, bounce: 0.32 },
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

const SPARKLE_COLORS = ['#5433EB', '#A78BFA', '#F59E0B', '#EC4899', '#FFFFFF'] as const;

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
    keyframes: { scale: [1, 1.38, 0.88, 1.08, 1] },
    options: { type: 'spring', duration: 460, bounce: 0.42 },
  });
  triggerHaptic('light', view);
}

export function playTapPop(view: View | null, feedback: HapticStyle = 'light'): void {
  if (!view) return;
  runMotion(view, {
    keyframes: { scale: [0.91, 1.07, 1] },
    options: { type: 'spring', duration: 340, bounce: 0.32 },
  });
  triggerHaptic(feedback, view);
}

export function playJellyPop(view: View | null, feedback: HapticStyle = 'light'): void {
  if (!view) return;
  try {
    animate(view, 'jelly');
  } catch {
    playTapPop(view, feedback);
    return;
  }
  triggerHaptic(feedback, view);
}

export function playIconHop(view: View | null): void {
  if (!view) return;
  runMotion(view, {
    keyframes: { y: [0, -6, 0], scale: [0.88, 1.18, 1] },
    options: { type: 'spring', duration: 420, bounce: 0.42 },
  });
  triggerHaptic('light', view);
}

export function playMiniSparkle(view: View | null): void {
  if (!view) return;
  try {
    triggerHaptic('medium', view);
    animate(view, 'tada');
    const handle = confetti(view, {
      count: 28,
      colors: SPARKLE_COLORS,
    });
    setTimeout(() => {
      try {
        handle.dispose();
      } catch {
        // Already ended.
      }
    }, 2400);
  } catch {
    playTapPop(view, 'medium');
  }
}

export function playDismissSlideOut(view: View | null, onDone: () => void): void {
  if (!view) {
    onDone();
    return;
  }
  try {
    triggerHaptic('light', view);
    const playback = animate(
      view,
      { x: -160, opacity: 0, scale: 0.94 },
      { type: 'tween', duration: 190, ease: 'easeIn' },
    );
    void playback.finished.then(onDone, onDone);
  } catch {
    onDone();
  }
}

export function playOrderCelebration(view: View | null): (() => void) | undefined {
  if (!view) return undefined;
  try {
    triggerHaptic('medium', view);
    const handle = confetti(view, {
      count: 78,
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

export function useStaggerEnter(
  index: number,
  kind: EnterMotionKind = 'cardRise',
  triggerKey?: string | number,
  stepMs = 45,
  maxIndex = 7,
): (args: EventData & { object: View }) => void {
  const clamped = Math.max(0, Math.min(index, maxIndex));
  return useEnterMotion(kind, triggerKey, clamped * stepMs);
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

export function useAmbientPulse(
  active = true,
  scaleMax = 1.32,
): (args: EventData & { object: View }) => void {
  const viewRef = useRef<View | null>(null);

  const sync = useCallback(
    (view: View | null) => {
      if (!view) return;
      try {
        stop(view);
        if (!active) return;
        animate(
          view,
          { scale: [1, scaleMax], opacity: [1, 0.52] },
          {
            type: 'tween',
            duration: 1100,
            ease: 'easeInOut',
            repeat: Infinity,
            repeatType: 'reverse',
          },
        );
      } catch {
        // View detached.
      }
    },
    [active, scaleMax],
  );

  useEffect(() => {
    sync(viewRef.current);
  }, [sync]);

  useEffect(() => {
    return () => {
      if (viewRef.current) {
        try {
          stop(viewRef.current);
        } catch {
          // View detached.
        }
      }
    };
  }, []);

  return useCallback(
    ({ object }: EventData & { object: View }) => {
      viewRef.current = object;
      sync(object);
    },
    [sync],
  );
}

export function useSpringSlideX(
  targetX: number,
): (args: EventData & { object: View }) => void {
  const viewRef = useRef<View | null>(null);
  const mountedRef = useRef(false);

  useEffect(() => {
    const view = viewRef.current;
    if (!view || !mountedRef.current) return;
    try {
      animate(view, { x: targetX }, { type: 'spring', duration: 280, bounce: 0.24 });
    } catch {
      // Ignore if detached.
    }
  }, [targetX]);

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

  return useCallback(
    ({ object }: EventData & { object: View }) => {
      viewRef.current = object;
      object.translateX = targetX;
      mountedRef.current = true;
    },
    [targetX],
  );
}

export function useAnimatedGradient(
  colorsA: readonly string[],
  colorsB: readonly string[],
  angleA = 128,
  angleB = 308,
  durationMs = 4600,
): (args: EventData & { object: View }) => void {
  const gradRef = useRef<Gradient | null>(null);

  useEffect(() => {
    return () => {
      try {
        gradRef.current?.remove();
      } catch {
        // Ignore teardown errors.
      }
      gradRef.current = null;
    };
  }, []);

  return useCallback(
    ({ object }: EventData & { object: View }) => {
      try {
        gradRef.current?.remove();
      } catch {
        // Ignore cleanup errors.
      }
      try {
        const layer = gradient(object, {
          type: 'linear',
          colors: colorsA,
          angle: angleA,
        });
        layer.animate(
          { colors: colorsB, angle: angleB },
          {
            type: 'tween',
            duration: durationMs,
            ease: 'easeInOut',
            repeat: Infinity,
            repeatType: 'reverse',
          },
        );
        gradRef.current = layer;
      } catch {
        gradRef.current = null;
      }
    },
    [colorsA, colorsB, angleA, angleB, durationMs],
  );
}

export function useSheetDragDismiss({
  onDismiss,
}: {
  readonly onDismiss: () => void;
}): {
  readonly onSheetLoaded: (args: EventData & { object: View }) => void;
  readonly onHandleLoaded: (args: EventData & { object: View }) => void;
  readonly onBackdropLoaded: (args: EventData & { object: View }) => void;
} {
  const sheetRef = useRef<View | null>(null);
  const handleRef = useRef<View | null>(null);
  const backdropRef = useRef<View | null>(null);
  const dragRef = useRef<Drag | null>(null);
  const dismissRef = useRef(onDismiss);
  dismissRef.current = onDismiss;

  const attachDrag = useCallback(() => {
    const sheet = sheetRef.current;
    const handle = handleRef.current;
    if (!sheet || !handle) return;
    dragRef.current?.dispose();
    try {
      dragRef.current = drag(sheet, {
        axis: 'y',
        bounds: { top: 0 },
        rubberband: true,
        handle,
        onMove: ({ y }) => {
          const backdrop = backdropRef.current;
          if (backdrop) {
            backdrop.opacity = Math.max(0.15, 1 - Math.max(0, y) / 420);
          }
        },
        onRelease: ({ y, velocityY }) => {
          const shouldDismiss = y > 110 || velocityY > 650;
          if (shouldDismiss) {
            triggerHaptic('light', sheet);
            const backdrop = backdropRef.current;
            if (backdrop) {
              try {
                animate(backdrop, { opacity: 0 }, { type: 'tween', duration: 180, ease: 'easeIn' });
              } catch {
                // Ignore.
              }
            }
            try {
              const out = animate(
                sheet,
                { y: 520, opacity: 0.4 },
                { type: 'tween', duration: 190, ease: 'easeIn' },
              );
              void out.finished.then(
                () => dismissRef.current(),
                () => dismissRef.current(),
              );
            } catch {
              dismissRef.current();
            }
          } else {
            const backdrop = backdropRef.current;
            if (backdrop) {
              try {
                animate(backdrop, { opacity: 1 }, { type: 'tween', duration: 200, ease: 'easeOut' });
              } catch {
                // Ignore.
              }
            }
            try {
              animate(sheet, { y: 0 }, { type: 'spring', duration: 360, bounce: 0.14 });
            } catch {
              // Ignore.
            }
          }
        },
      });
    } catch {
      dragRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      dragRef.current?.dispose();
      dragRef.current = null;
    };
  }, []);

  const onSheetLoaded = useCallback(
    ({ object }: EventData & { object: View }) => {
      sheetRef.current = object;
      runMotion(object, ENTER_SPECS.sheetRise);
      attachDrag();
    },
    [attachDrag],
  );

  const onHandleLoaded = useCallback(
    ({ object }: EventData & { object: View }) => {
      handleRef.current = object;
      attachDrag();
    },
    [attachDrag],
  );

  const onBackdropLoaded = useCallback(({ object }: EventData & { object: View }) => {
    backdropRef.current = object;
    runMotion(object, ENTER_SPECS.backdropFade);
  }, []);

  return { onSheetLoaded, onHandleLoaded, onBackdropLoaded };
}
