import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INSTALL_GUIDES,
  detectInstallGuide,
  isStandaloneMode,
  orderedGuides,
  shouldShowInstallPrompt,
} from '../src/lib/installGuide';

const UAS = {
  iphoneSafari:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
  ipadDesktopMode:
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15',
  androidChrome:
    'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36',
  androidSamsung:
    'Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/25.0 Chrome/121.0.0.0 Mobile Safari/537.36',
  androidFirefox:
    'Mozilla/5.0 (Android 14; Mobile; rv:127.0) Gecko/127.0 Firefox/127.0',
  desktopChrome:
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
  desktopEdge:
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36 Edg/126.0.0.0',
  desktopFirefox:
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:127.0) Gecko/20100101 Firefox/127.0',
  macSafari:
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15',
};

test('device and browser detection picks the right guide', () => {
  assert.equal(detectInstallGuide(UAS.iphoneSafari), 'ios-safari');
  assert.equal(detectInstallGuide({ userAgent: UAS.ipadDesktopMode, maxTouchPoints: 5 }), 'ios-safari');
  assert.equal(detectInstallGuide(UAS.androidChrome), 'android-chrome');
  assert.equal(detectInstallGuide(UAS.androidSamsung), 'android-samsung');
  assert.equal(detectInstallGuide(UAS.desktopChrome), 'desktop-chrome-edge');
  assert.equal(detectInstallGuide(UAS.desktopEdge), 'desktop-chrome-edge');
  assert.equal(detectInstallGuide(UAS.desktopFirefox), 'other');
  assert.equal(detectInstallGuide(UAS.androidFirefox), 'other');
  assert.equal(detectInstallGuide(UAS.macSafari), 'desktop-safari');
});

test('iOS browsers other than Safari point to the browser note', () => {
  const chromeIOS =
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/126.0.0.0 Mobile/15E148 Safari/604.1';
  assert.equal(detectInstallGuide(chromeIOS), 'other');
});

test('every guide has a plain heading and the expected steps', () => {
  assert.equal(INSTALL_GUIDES.length, 6);
  for (const guide of INSTALL_GUIDES) {
    assert.ok(guide.title.length > 0);
    assert.ok(guide.tabLabel.length > 0);
    assert.ok(guide.steps.length > 0 || Boolean(guide.note));
  }
  const byId = Object.fromEntries(INSTALL_GUIDES.map((guide) => [guide.id, guide]));
  assert.match(byId['ios-safari'].steps.join(' '), /Share/);
  assert.match(byId['ios-safari'].steps.join(' '), /Add to Home Screen/);
  assert.match(byId['android-chrome'].steps.join(' '), /Install app/);
  assert.match(byId['android-samsung'].steps.join(' '), /Add page to/);
  assert.match(byId['desktop-chrome-edge'].steps.join(' '), /Install Drobe/);
  assert.match(byId['desktop-safari'].steps.join(' '), /Add to Dock/);
  assert.match(byId.other.note ?? '', /Chrome/);
  assert.match(byId.other.note ?? '', /Safari/);
});

test('the detected guide is listed first', () => {
  assert.equal(orderedGuides('desktop-chrome-edge')[0].id, 'desktop-chrome-edge');
  assert.equal(orderedGuides('ios-safari')[0].id, 'ios-safari');
  assert.equal(orderedGuides('ios-safari').length, INSTALL_GUIDES.length);
});

test('standalone mode and the auto prompt rules work', () => {
  assert.equal(isStandaloneMode({ displayStandalone: true }), true);
  assert.equal(isStandaloneMode({ displayMinimalUi: true }), true);
  assert.equal(isStandaloneMode({ navigatorStandalone: true }), true);
  assert.equal(isStandaloneMode({ displayStandalone: false }), false);

  assert.equal(shouldShowInstallPrompt({ platformOS: 'web', dismissed: false, standalone: false }), true);
  assert.equal(shouldShowInstallPrompt({ platformOS: 'web', dismissed: true, standalone: false }), false);
  assert.equal(shouldShowInstallPrompt({ platformOS: 'web', dismissed: false, standalone: true }), false);
  assert.equal(shouldShowInstallPrompt({ platformOS: 'ios', dismissed: false, standalone: false }), false);
});
