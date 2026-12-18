import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated } from 'react-native';

export const motion = {
  spring: { damping: 18, stiffness: 220, mass: 0.9, useNativeDriver: true },
  springSoft: { damping: 20, stiffness: 160, mass: 1, useNativeDriver: true },
  springSnappy: { damping: 16, stiffness: 300, mass: 0.8, useNativeDriver: true },
  timing: { duration: 180, useNativeDriver: true },
  timingFast: { duration: 120, useNativeDriver: true },
  timingSlow: { duration: 260, useNativeDriver: true },
  stagger: 36,
};

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled?.().then((value) => {
      if (mounted) setReduced(Boolean(value));
    }).catch(() => undefined);
    const sub = AccessibilityInfo.addEventListener?.('reduceMotionChanged', (value: boolean) => setReduced(Boolean(value)));
    return () => {
      mounted = false;
      sub?.remove?.();
    };
  }, []);
  return reduced;
}

export function animateSpring(value: Animated.Value, toValue: number, config?: Partial<typeof motion.spring>) {
  return Animated.spring(value, { toValue, ...motion.spring, ...config });
}

export function animateTiming(value: Animated.Value, toValue: number, config?: Partial<typeof motion.timing>) {
  return Animated.timing(value, { toValue, ...motion.timing, ...config });
}