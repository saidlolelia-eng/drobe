import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectInstallGuide,
  getInstallFallbackGuideId,
  hasInstallPrompt,
  normalizeInstallPromptOutcome,
  resolveInstallAction,
  shouldShowInstallButton,
} from '../src/lib/installGuide';

const UAS = {
  iphoneSafari: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
  androidChrome: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36',
  desktopChrome: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
};

test('install button is visible only when not installed and not accepted', () => {
  assert.equal(shouldShowInstallButton({ installed: false, accepted: false }), true);
  assert.equal(shouldShowInstallButton({ installed: true, accepted: false }), false);
  assert.equal(shouldShowInstallButton({ installed: false, accepted: true }), false);
  assert.equal(shouldShowInstallButton({ standalone: true, accepted: false }), false);
  // Dismissing the guide or dialog does not hide the button by itself.
  assert.equal(shouldShowInstallButton({ installed: false, accepted: false }), true);
});

test('install prompt availability and outcome mapping', () => {
  assert.equal(hasInstallPrompt({ hasPrompt: true }), true);
  assert.equal(hasInstallPrompt({}), false);
  assert.equal(normalizeInstallPromptOutcome('accepted'), 'accepted');
  assert.equal(normalizeInstallPromptOutcome('dismissed'), 'dismissed');
  assert.equal(normalizeInstallPromptOutcome({ outcome: 'accepted' }), 'accepted');
});

test('install action uses the browser prompt when available', () => {
  assert.deepEqual(resolveInstallAction({ hasPrompt: true, detectedGuide: 'ios-safari' }), { type: 'prompt' });
});

test('install action falls back to the guide for each device when no prompt exists', () => {
  assert.deepEqual(resolveInstallAction({ hasPrompt: false, detectedGuide: 'ios-safari' }), {
    type: 'guide',
    guideId: 'ios-safari',
  });
  assert.deepEqual(resolveInstallAction({ hasPrompt: false, detectedGuide: 'android-chrome' }), {
    type: 'guide',
    guideId: 'android-chrome',
  });
  assert.deepEqual(resolveInstallAction({ hasPrompt: false, detectedGuide: 'desktop-chrome-edge' }), {
    type: 'guide',
    guideId: 'desktop-chrome-edge',
  });
});

test('fallback guide id follows device detection', () => {
  assert.equal(getInstallFallbackGuideId(UAS.iphoneSafari), detectInstallGuide(UAS.iphoneSafari));
  assert.equal(getInstallFallbackGuideId(UAS.androidChrome), detectInstallGuide(UAS.androidChrome));
  assert.equal(getInstallFallbackGuideId(UAS.desktopChrome), detectInstallGuide(UAS.desktopChrome));
});