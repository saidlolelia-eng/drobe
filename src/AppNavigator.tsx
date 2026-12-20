import { useEffect, useRef } from 'react';
import { Animated, BackHandler, Platform, StyleSheet, View } from 'react-native';
import { useNavigation } from './navigation';
import { useAppStore } from './store/useAppStore';
import { isStandaloneWeb, shouldShowInstallPrompt } from './lib/installGuide';
import { BottomNav } from './components/BottomNav';
import { InstallGuideSheet } from './components/InstallGuideSheet';
import { HomeScreen } from './screens/HomeScreen';
import { ClosetScreen } from './screens/ClosetScreen';
import { OutfitsScreen } from './screens/OutfitsScreen';
import { CalendarScreen } from './screens/CalendarScreen';
import { DrobeyScreen } from './screens/DrobeyScreen';
import { ItemDetailScreen } from './screens/ItemDetailScreen';
import { AddItemScreen } from './screens/AddItemScreen';
import { OutfitDetailScreen } from './screens/OutfitDetailScreen';
import { OutfitBuilderScreen } from './screens/OutfitBuilderScreen';
import { LegalScreen } from './screens/LegalScreen';
import { useTheme } from './theme';
import { unlockAudio } from './lib/sounds';

export function AppNavigator() {
  const { route, tab, stack, navigateTab, back } = useNavigation();
  const tabOpacity = useRef(new Animated.Value(1)).current;
  const tabTranslate = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    tabOpacity.setValue(0);
    tabTranslate.setValue(10);
    Animated.parallel([
      Animated.timing(tabOpacity, { toValue: 1, duration: 180, useNativeDriver: true }),
      Animated.timing(tabTranslate, { toValue: 0, duration: 180, useNativeDriver: true }),
    ]).start();
  }, [tab, tabOpacity, tabTranslate]);
  const { colors } = useTheme();
  const hydrated = useAppStore((s) => s.hydrated);
  const installPromptDismissed = useAppStore((s) => s.installPromptDismissed);
  const openInstallGuide = useAppStore((s) => s.openInstallGuide);
  const autoPromptChecked = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const unlock = () => unlockAudio();
    window.addEventListener('pointerdown', unlock, { once: false });
    window.addEventListener('touchstart', unlock, { once: false });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('touchstart', unlock);
    };
  }, []);

  useEffect(() => {
    if (autoPromptChecked.current || !hydrated || installPromptDismissed) return;
    const standalone = isStandaloneWeb();
    if (!shouldShowInstallPrompt({ platformOS: Platform.OS, dismissed: installPromptDismissed, standalone })) return;
    const timer = setTimeout(() => {
      autoPromptChecked.current = true;
      const state = useAppStore.getState();
      if (state.installPromptDismissed || state.installGuideVisible || isStandaloneWeb()) return;
      openInstallGuide(true);
    }, 900);
    return () => clearTimeout(timer);
  }, [hydrated, installPromptDismissed, openInstallGuide]);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (stack.length > 1) {
        back();
        return true;
      }
      if (tab !== 'home') {
        navigateTab('home');
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [stack.length, tab, back, navigateTab]);

  if (route.name !== 'tabs') {
    let content = null;
    if (route.name === 'item-detail') content = <ItemDetailScreen itemId={route.itemId} />;
    else if (route.name === 'add-item') content = <AddItemScreen />;
    else if (route.name === 'edit-item') content = <AddItemScreen editItemId={route.itemId} />;
    else if (route.name === 'outfit-detail') content = <OutfitDetailScreen outfitId={route.outfitId} />;
    else     if (route.name === 'outfit-builder') content = <OutfitBuilderScreen outfitId={route.outfitId} />;
    if (route.name === 'legal') content = <LegalScreen kind={route.kind} />;
    return (
      <View style={[styles.flex, { backgroundColor: colors.background }]}>
        {content}
        <InstallGuideSheet />
      </View>
    );
  }

  let tabContent = null;
  if (tab === 'home') tabContent = <HomeScreen />;
  else if (tab === 'closet') tabContent = <ClosetScreen />;
  else if (tab === 'outfits') tabContent = <OutfitsScreen />;
  else if (tab === 'calendar') tabContent = <CalendarScreen />;
  else tabContent = <DrobeyScreen />;

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <Animated.View style={[styles.flex, { opacity: tabOpacity, transform: [{ translateX: tabTranslate }] }]}>
        {tabContent}
      </Animated.View>
      <BottomNav active={tab} onChange={(next) => navigateTab(next)} />
      <InstallGuideSheet />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
});
