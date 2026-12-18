# Drobe 1.0.0

**Your wardrobe. Reimagined.**

Drobe is a mobile wardrobe app made with Expo and React Native. It has a digital closet, outfit tools, a planning calendar and Drobey, your style helper.

- **Drobe**: the app and your wardrobe
- **Drobey**: the assistant inside Drobe
- **Drobey AI**: the optional connected AI (photo recognition, chat, AI outfit picks)
- **Local matching**: built-in outfit rules that run on the device without AI

## What works

- Onboarding with your name, theme choice (light, dark, system) and an optional demo closet (10 pieces and 4 outfits).
- **Closet**: add clothing from the camera or gallery, edit details, search, filter by category, color, season, style and favorites, view piece details, log wear, favorite and delete.
- **Photo recognition**: when Drobey AI is connected, a photo is filled in for you. When AI is off, the app says so and you fill in the fields yourself. It never makes up a result.
- **Outfits**: save, favorite, edit and delete outfits. Build an outfit by hand, or use Drobey Generate. Drobey Generate uses real AI when connected and local matching rules when not; it always says which one it used. Every pick uses only pieces in your closet.
- **Calendar**: month view, plan an outfit for any day with an optional note, change or remove a plan, see upcoming plans, and get a reminder for tomorrow.
- **Drobey chat**: messages are saved on the device. Chat is off when Drobey AI is not connected, with clear setup steps. It does not fake replies.
- **Settings**: edit your name, switch theme, check AI status and reset the app.
- **Storage**: all data stays on the device. Native uses SQLite (`drobe.db`); web uses IndexedDB.

There are no social feeds, followers or messaging.

## Run Drobe on this computer

You need Node.js 20 or newer.

```bash
npm install
npm run dev
```

`npm run dev` starts two things:

1. The Drobe styling server at `http://127.0.0.1:8787`.
2. The Expo web app at `http://localhost:8081`.

Open `http://localhost:8081` in a browser. The app shows in a phone-size frame.

If you want two terminals instead:

```bash
npm run server     # terminal 1
npm run web        # terminal 2
```

On a phone, run `npm start` and scan the QR code with Expo Go. Android emulator uses `http://10.0.2.2:8787` by default. For a real phone, set `EXPO_PUBLIC_API_URL` to your computer's LAN URL, for example `http://192.168.1.20:8787`.

## Turn on Drobey AI with Google Gemini (optional, free key)

Drobey AI uses Google Gemini through the `generateContent` endpoint. AI is off by default. Without a key, photo recognition and chat stay off and the app tells you so. Closet tools, manual outfits, local matching and the calendar work without AI.

The default model is `gemini-3.8-flash`. It is on the Gemini free tier and accepts both text and images. `gemini-3.5-flash-lite` is another free option. You can change the model with `GEMINI_TEXT_MODEL` and `GEMINI_VISION_MODEL`.

1. Make a free API key at Google AI Studio: <https://aistudio.google.com/apikey>. No card is needed.
2. Copy the template:

   ```bash
   cp server/.env.example server/.env
   ```

3. Open `server/.env` and paste your key:

   ```env
   GEMINI_API_KEY=your_key_here
   GEMINI_TEXT_MODEL=gemini-3.8-flash
   GEMINI_VISION_MODEL=gemini-3.8-flash
   ```

4. Restart the server with `npm run server`.
5. In the app, open Drobey or Settings, open the AI setup sheet and tap **Check connection**.

The key stays in `server/.env`. It is never sent to the app or bundled in the client.

If Gemini returns HTTP 429 or a quota error, Drobey shows a clear message that the Gemini free limit was reached. It does not make up an answer.

## Checks and tests

```bash
npm run typecheck   # app and server TypeScript
npm test            # logic tests: dates, local outfit matching, outfit checks
npm run build:web   # production web build
```

`server/tsconfig.json` must use `module` and `moduleResolution` set to `Node16`. TypeScript 6 rejects the old `Node` setting.

## Use the app

1. On the welcome screen, tap **Get started**. Enter your name if you like and pick a theme. On the last step, pick **Explore with a demo closet** to try every feature at once, or add your own pieces.
2. **Closet** tab: search and filter your pieces. Tap a piece to see details, edit, favorite, log wear or delete it. Tap `+` to add a piece.
3. **Outfits** tab: **My Outfits** lists saved looks. Tap one to view, favorite, edit, plan or delete it. **Drobey Generate** builds a look from your brief; save it or favorite it. **Build an outfit** lets you pick pieces by hand.
4. **Calendar** tab: tap a day, then **Plan** to pick a saved outfit and add a note. The card near the top reminds you about tomorrow. **Jump to today** returns to the current day.
5. **Drobey** tab: without AI, read the setup steps. With AI on, type a message or tap a suggestion. The trash icon clears the chat; the gear opens Settings.
6. Reload the page or reopen the app. Your closet, outfits, plans, chat and settings should still be there.

## Project layout

```text
App.tsx                     App root, fonts, theme frame, toast
src/
  AppNavigator.tsx          Tabs and full-screen routes
  navigation.tsx            Simple stack and tab navigation
  store/useAppStore.ts      All app state and save queue
  lib/                      AI client, local matching, storage, dates, demo data
  components/               Shared UI pieces
  screens/                  Onboarding, Home, Closet, AddItem, ItemDetail,
                            Outfits, OutfitDetail, OutfitBuilder, Calendar, Drobey
server/
  src/index.ts              Express AI proxy (key stays here)
  .env.example              Server settings template
tests/smoke.test.ts         Logic tests
scripts/generate-assets.mjs Rebuilds icons, mascot and demo garment art
assets/                     App icons, mascot and demo garment images
```

## Notes

- Live AI calls need a `GEMINI_API_KEY`. This build was checked without a key: the status endpoint reports `configured: false`, `provider: "Google Gemini"`, and the AI routes return HTTP 503 with a clear message.
- Photos are compressed and saved in app storage as data URLs. Very large photo libraries can slow down saving.
- Reset the app from **Settings → Reset Drobe** to erase all data on the device.
