import { useEffect, useRef } from 'react';
import { Animated, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../store/useAppStore';
import { useTheme } from '../theme';
import { AppText } from './AppText';

export function ToastHost() {
  const toast = useAppStore((s) => s.toast);
  const hideToast = useAppStore((s) => s.hideToast);
  const { colors } = useTheme();
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!toast) return;
    anim.setValue(0);
    const animation = Animated.sequence([
      Animated.spring(anim, { toValue: 1, useNativeDriver: true, damping: 18, stiffness: 180, mass: 0.8 }),
      Animated.delay(3000),
      Animated.timing(anim, { toValue: 0, duration: 200, useNativeDriver: true }),
    ]);
    animation.start(({ finished }) => {
      if (finished) hideToast();
    });
    return () => animation.stop();
  }, [toast, anim, hideToast]);

  if (!toast) return null;

  const icon = toast.tone === 'success' ? 'checkmark-circle' : toast.tone === 'error' ? 'alert-circle' : 'information-circle';
  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [24, 0] });

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.wrap, { opacity: anim, transform: [{ translateY }] }]}
    >
      <Animated.View style={[styles.toast, { backgroundColor: colors.primary, shadowColor: '#000' }]}>
        <Ionicons name={icon} size={19} color={colors.onPrimary} />
        <AppText variant="smallMedium" color={colors.onPrimary} style={{ flex: 1 }}>
          {toast.message}
        </AppText>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 98,
    alignItems: 'center',
    zIndex: 200,
    elevation: 30,
  },
  toast: {
    maxWidth: 440,
    width: '100%',
    borderRadius: 16,
    paddingHorizontal: 15,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    shadowOpacity: 0.25,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
});
