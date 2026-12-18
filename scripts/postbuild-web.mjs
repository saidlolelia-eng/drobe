import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const dist = path.join(root, 'dist');
const indexFile = path.join(dist, 'index.html');

async function walk(dir, base = '') {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const rel = base ? `${base}/${entry.name}` : entry.name;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walk(full, rel)));
    } else {
      files.push(rel);
    }
  }
  return files;
}

async function relocateVendorAssets() {
  const nodeModulesAssets = path.join(dist, 'assets', 'node_modules');
  const vendorAssets = path.join(dist, 'assets', 'vendor');
  try {
    await fs.access(nodeModulesAssets);
  } catch {
    return;
  }
  await fs.rename(nodeModulesAssets, vendorAssets);
  const textFiles = (await walk(dist)).filter((f) => /\.(js|html|css|json|webmanifest)$/i.test(f));
  for (const rel of textFiles) {
    const full = path.join(dist, rel);
    const content = await fs.readFile(full, 'utf8');
    if (content.includes('/assets/node_modules/')) {
      await fs.writeFile(full, content.split('/assets/node_modules/').join('/assets/vendor/'), 'utf8');
    }
  }
  console.log('Moved assets/node_modules to assets/vendor.');
}

async function main() {
  await relocateVendorAssets();
  const rawIndex = await fs.readFile(indexFile, 'utf8');

  // Clean mobile viewport. Keep the rest of Expo's markup intact.
  let html = rawIndex.replace(
    /<meta name="viewport" content="[^"]*"\s*\/?>/i,
    '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover" />',
  );

  // Remove anything from a previous run of this script.
  html = html.replace(/\n\s*<!-- drobe-pwa-start -->[\s\S]*?<!-- drobe-pwa-end -->/g, '');

  const tags = `
    <!-- drobe-pwa-start -->
    <meta name="description" content="Drobe — Your wardrobe. Reimagined. A digital closet, outfit builder, planner and Drobey, your style helper." />
    <meta name="theme-color" content="#111111" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
    <meta name="apple-mobile-web-app-title" content="Drobe" />
    <style id="drobe-mobile-fixes">
      /* Fill the full iOS standalone screen and stop white flashes or gaps. */
      html,
      body,
      #root {
        background-color: #111111;
        height: 100%;
        min-height: 100%;
      }
      @media (prefers-color-scheme: light) {
        html,
        body,
        #root {
          background-color: #FFFFFF;
        }
      }
      html {
        -webkit-text-size-adjust: 100%;
        touch-action: manipulation;
        overscroll-behavior: none;
      }
      body {
        margin: 0;
        padding: 0;
        min-height: 100vh;
        min-height: 100dvh;
        overflow: hidden;
        overscroll-behavior: none;
        touch-action: manipulation;
        -webkit-tap-highlight-color: transparent;
      }
      #root {
        display: flex;
        flex: 1;
        height: 100%;
        min-height: 100%;
        min-height: 100dvh;
      }
      /* Remove iOS Safari default text box styling. Colors and borders come from the app theme. */
      input,
      textarea,
      select {
        -webkit-appearance: none;
        appearance: none;
        background-color: transparent;
        background-image: none;
        color: inherit;
        border: 0;
        border-radius: 0;
        box-shadow: none;
        -webkit-box-shadow: none;
        outline: none;
        margin: 0;
        resize: none;
        touch-action: manipulation;
        -webkit-tap-highlight-color: transparent;
      }
      input:focus,
      textarea:focus,
      select:focus {
        outline: none;
        box-shadow: none;
        -webkit-box-shadow: none;
      }
      button,
      [role="button"],
      [role="tab"],
      a {
        touch-action: manipulation;
      }
      /* iOS Safari zooms a focused field when its text is under 16px. */
      @media (max-width: 820px), (pointer: coarse) {
        input,
        textarea,
        select {
          font-size: 16px !important;
          line-height: 22px !important;
        }
      }
    </style>
    <link rel="manifest" href="manifest.webmanifest" />
    <link rel="apple-touch-icon" href="icons/apple-touch-icon.png" />
    <link rel="icon" type="image/png" href="icons/icon-192.png" />
    <script src="config.js"></script>
    <script>
      if ('serviceWorker' in navigator) {
        window.addEventListener('load', function () {
          navigator.serviceWorker.register('sw.js').catch(function () {});
        });
      }
    </script>
    <!-- drobe-pwa-end -->`;

  html = html.replace('</head>', `${tags}\n  </head>`);
  await fs.writeFile(indexFile, html, 'utf8');

  // Optional runtime API URL for hosts where the API lives on another origin.
  const apiUrl = (process.env.DROBE_PUBLIC_API_URL || '').trim().replace(/\/+$/, '');
  if (apiUrl) {
    await fs.writeFile(
      path.join(dist, 'config.js'),
      `// Filled in by the build for this host.\nwindow.__DROBE_API_URL__ = ${JSON.stringify(apiUrl)};\n`,
      'utf8',
    );
  }

  // Build the list of files to cache offline.
  const files = (await walk(dist))
    .filter((f) => f !== 'sw.js' && !f.endsWith('.map'))
    .sort();
  const hash = crypto.createHash('sha1');
  for (const f of files) {
    hash.update(f);
    hash.update(await fs.readFile(path.join(dist, f)));
  }
  const version = hash.digest('hex').slice(0, 12);
  const precache = ['./', ...files.map((f) => `./${f}`)];

  const sw = `/* Drobe service worker. Generated by scripts/postbuild-web.mjs. */
const CACHE = 'drobe-${version}';
const PRECACHE = ${JSON.stringify(precache, null, 2)};

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith('drobe-') && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.includes('/api/')) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put('./index.html', copy));
          }
          return response;
        })
        .catch(() => caches.match('./index.html').then((hit) => hit || caches.match('./'))),
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request)
        .then((response) => {
          if (response && response.ok && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match('./index.html'));
    }),
  );
});
`;

  await fs.writeFile(path.join(dist, 'sw.js'), sw, 'utf8');
  console.log(`PWA ready: injected head tags, sw.js cache drobe-${version} with ${precache.length} entries${apiUrl ? `, API ${apiUrl}` : ''}.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
