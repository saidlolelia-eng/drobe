export type InstallGuideId =
  | 'ios-safari'
  | 'android-chrome'
  | 'android-samsung'
  | 'desktop-chrome-edge'
  | 'desktop-safari'
  | 'other';

export interface InstallGuide {
  id: InstallGuideId;
  /** Short label for the device tab. */
  tabLabel: string;
  /** Plain heading with the device and browser name. */
  title: string;
  icon: string;
  steps: string[];
  note?: string;
}

export interface DeviceInfo {
  userAgent: string;
  maxTouchPoints?: number;
  platform?: string;
}

export const INSTALL_GUIDES: InstallGuide[] = [
  {
    id: 'ios-safari',
    tabLabel: 'iPhone & iPad',
    title: 'iPhone and iPad: Safari',
    icon: 'logo-apple',
    steps: [
      'Tap the Share button in Safari. It is the square with an arrow pointing up.',
      'Scroll down and tap Add to Home Screen.',
      'Tap Add in the top right corner.',
    ],
  },
  {
    id: 'android-chrome',
    tabLabel: 'Android',
    title: 'Android: Chrome',
    icon: 'logo-android',
    steps: [
      'Tap the menu button with three dots in the top right corner.',
      'Tap Add to Home screen or Install app.',
      'Tap Install to confirm.',
    ],
  },
  {
    id: 'android-samsung',
    tabLabel: 'Samsung',
    title: 'Android: Samsung Internet',
    icon: 'phone-portrait-outline',
    steps: [
      'Tap the menu button with three lines in the bottom right corner.',
      'Tap Add page to.',
      'Tap Home screen, then tap Add.',
    ],
  },
  {
    id: 'desktop-chrome-edge',
    tabLabel: 'Chrome & Edge',
    title: 'Desktop: Chrome and Edge',
    icon: 'logo-chrome',
    steps: [
      'Look for the install icon in the address bar. It looks like a screen with a down arrow. Click it.',
      'Or open the browser menu and click Install Drobe.',
      'Click Install in the pop-up window.',
    ],
  },
  {
    id: 'desktop-safari',
    tabLabel: 'Mac',
    title: 'Mac: Safari',
    icon: 'compass-outline',
    steps: [
      'Click the Share button in the Safari toolbar.',
      'Click Add to Dock.',
      'Click Add.',
    ],
  },
  {
    id: 'other',
    tabLabel: 'Other',
    title: 'Other browsers: Firefox and more',
    icon: 'globe-outline',
    steps: [],
    note: 'Firefox on Android and Firefox on desktop do not support Add to Home screen. Open https://drobe.freebuff.site in Chrome (Android or desktop) or Safari (iPhone, iPad or Mac), then follow the steps for that browser.',
  },
];

export function detectInstallGuide(input: string | DeviceInfo): InstallGuideId {
  const info: DeviceInfo = typeof input === 'string' ? { userAgent: input } : input;
  const ua = info.userAgent || '';
  const touchPoints = info.maxTouchPoints || 0;
  const platform = info.platform || '';

  const isIPadDesktopMode = /Macintosh/i.test(ua) && touchPoints > 1;
  const isIOS = /iPhone|iPad|iPod/i.test(ua) || isIPadDesktopMode || (/Mac/i.test(platform) && touchPoints > 1);
  const isAndroid = /Android/i.test(ua);
  const isFirefox = /Firefox|FxiOS|Focus\//i.test(ua);
  const isOpera = /OPR\/|Opera/i.test(ua);
  const isSamsung = /SamsungBrowser/i.test(ua);
  const isChromeIOS = /CriOS/i.test(ua);
  const isEdgeIOS = /EdgiOS/i.test(ua);

  if (isIOS) {
    // Only Safari on iOS and iPadOS can add a site to the home screen.
    if (isFirefox || isChromeIOS || isEdgeIOS || isOpera) return 'other';
    return 'ios-safari';
  }

  if (isAndroid) {
    if (isSamsung) return 'android-samsung';
    if (isFirefox || isOpera) return 'other';
    if (/Chrome/i.test(ua)) return 'android-chrome';
    return 'other';
  }

  if (isFirefox) return 'other';

  const isMac = /Macintosh|Mac OS X/i.test(ua) || /Mac/i.test(platform);
  const isChromiumDesktop = /Edg\//i.test(ua) || /Chrome|Chromium/i.test(ua);
  const isSafari = /Safari/i.test(ua) && !isChromiumDesktop && !isOpera;

  if (isMac) {
    if (isChromiumDesktop) return 'desktop-chrome-edge';
    if (isSafari) return 'desktop-safari';
    return 'other';
  }

  if (isChromiumDesktop) return 'desktop-chrome-edge';
  return 'other';
}

export function isStandaloneMode(input: {
  displayStandalone?: boolean;
  displayMinimalUi?: boolean;
  displayWindowControlsOverlay?: boolean;
  navigatorStandalone?: boolean;
}): boolean {
  return Boolean(
    input.displayStandalone ||
      input.displayMinimalUi ||
      input.displayWindowControlsOverlay ||
      input.navigatorStandalone,
  );
}

export function shouldShowInstallPrompt(input: {
  platformOS: string;
  dismissed: boolean;
  standalone: boolean;
}): boolean {
  return input.platformOS === 'web' && !input.dismissed && !input.standalone;
}

export function getDeviceInfo(): DeviceInfo {
  if (typeof navigator === 'undefined') return { userAgent: '' };
  return {
    userAgent: navigator.userAgent || '',
    maxTouchPoints: navigator.maxTouchPoints || 0,
    platform: (navigator as Navigator & { platform?: string }).platform || '',
  };
}

export function isStandaloneWeb(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  const media = (query: string) => typeof window.matchMedia === 'function' && window.matchMedia(query).matches;
  return isStandaloneMode({
    navigatorStandalone: nav.standalone,
    displayStandalone: media('(display-mode: standalone)'),
    displayMinimalUi: media('(display-mode: minimal-ui)'),
    displayWindowControlsOverlay: media('(display-mode: window-controls-overlay)'),
  });
}

export function orderedGuides(detectedId: InstallGuideId): InstallGuide[] {
  const detected = INSTALL_GUIDES.find((guide) => guide.id === detectedId) ?? INSTALL_GUIDES[INSTALL_GUIDES.length - 1];
  return [detected, ...INSTALL_GUIDES.filter((guide) => guide.id !== detected.id)];
}

export interface InstallButtonVisibilityInput {
  installed?: boolean;
  standalone?: boolean;
  isStandalone?: boolean;
  isInstalled?: boolean;
  accepted?: boolean;
  installAccepted?: boolean;
}

export function shouldShowInstallButton(input: InstallButtonVisibilityInput = {}): boolean {
  const installed = Boolean(
    input.installed || input.standalone || input.isStandalone || input.isInstalled,
  );
  const accepted = Boolean(input.accepted || input.installAccepted);
  return !installed && !accepted;
}

export const isInstallButtonVisible = shouldShowInstallButton;
export const canShowInstallButton = shouldShowInstallButton;

export interface InstallPromptAvailabilityInput {
  hasPrompt?: boolean;
  promptAvailable?: boolean;
  hasPromptEvent?: boolean;
  beforeInstallPrompt?: boolean;
}

export function hasInstallPrompt(input: InstallPromptAvailabilityInput = {}): boolean {
  return Boolean(
    input.hasPrompt || input.promptAvailable || input.hasPromptEvent || input.beforeInstallPrompt,
  );
}

export const isInstallPromptAvailable = hasInstallPrompt;

export type InstallPromptOutcome = 'accepted' | 'dismissed';

export function normalizeInstallPromptOutcome(
  outcome: string | { outcome?: string } | null | undefined,
): InstallPromptOutcome {
  const raw = typeof outcome === 'string' ? outcome : outcome?.outcome;
  return raw === 'accepted' ? 'accepted' : 'dismissed';
}

export const mapInstallPromptOutcome = normalizeInstallPromptOutcome;
export const mapUserChoice = normalizeInstallPromptOutcome;

export type InstallAction = { type: 'prompt' } | { type: 'guide'; guideId: InstallGuideId };

export interface InstallActionInput extends InstallPromptAvailabilityInput {
  detectedGuide?: InstallGuideId;
  guideId?: InstallGuideId;
  detected?: InstallGuideId;
  userAgent?: string;
  deviceInfo?: DeviceInfo;
  maxTouchPoints?: number;
  platform?: string;
}

export function getInstallFallbackGuideId(input: unknown = ''): InstallGuideId {
  if (typeof input === 'string') return detectInstallGuide(input);
  if (input && typeof input === 'object') {
    const value = input as {
      detectedGuide?: InstallGuideId;
      guideId?: InstallGuideId;
      detected?: InstallGuideId;
      userAgent?: string;
      deviceInfo?: DeviceInfo;
      maxTouchPoints?: number;
      platform?: string;
    };
    if (value.detectedGuide) return value.detectedGuide;
    if (value.guideId) return value.guideId;
    if (value.detected) return value.detected;
    if (value.deviceInfo) return detectInstallGuide(value.deviceInfo);
    if (value.userAgent) {
      return detectInstallGuide({
        userAgent: value.userAgent,
        maxTouchPoints: value.maxTouchPoints,
        platform: value.platform,
      });
    }
  }
  return 'other';
}

export function resolveInstallAction(input: InstallActionInput = {}): InstallAction {
  if (hasInstallPrompt(input)) return { type: 'prompt' };
  return { type: 'guide', guideId: getInstallFallbackGuideId(input) };
}

export function getInstallAction(input: InstallActionInput = {}): 'prompt' | 'guide' {
  return resolveInstallAction(input).type;
}

export function getInstallGuideForDevice(input: unknown = ''): InstallGuideId {
  return getInstallFallbackGuideId(input);
}

export const getInstallGuideIdForDevice = getInstallGuideForDevice;
