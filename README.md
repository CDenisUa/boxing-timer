# Box Timer (Expo, React Native)

Production-ready MVP for interval workouts (boxing/running/custom): reusable sessions, phase timer with rounds, gong before phase start, local persistence, themes, settings, and basic unit tests.

## Init Commands

```bash
# 0) Node version (required for Expo SDK 53)
nvm install 20
nvm use 20

# 1) Create project
npx create-expo-app@latest boxing-timer --template expo-template-blank-typescript
cd boxing-timer

# 2) Install runtime dependencies
npm i @react-navigation/native @react-navigation/native-stack
npm i react-native-screens react-native-safe-area-context
npm i @react-native-async-storage/async-storage
npm i expo-av expo-keep-awake

# 3) Install dev tooling
npm i -D typescript jest jest-expo @types/jest
npm i -D eslint @typescript-eslint/parser @typescript-eslint/eslint-plugin
npm i -D eslint-plugin-react eslint-plugin-react-hooks eslint-config-prettier prettier

# 4) Run
npm run start
npm run ios
npm run android
npm run lint
npm run test
```

## Architecture

- `src/app`: app wiring/providers.
- `src/navigation`: root stack navigator.
- `src/screens`: 4 main screens (`SessionsList`, `SessionEditor`, `SessionRun`, `Settings`).
- `src/components`: reusable UI blocks.
- `src/hooks`: stateful reusable logic (`useSessionsStore`, `useTimerEngine`, `useSound`, `useThemeMode`).
- `src/storage`: AsyncStorage repositories for sessions/settings.
- `src/engine`: pure timer engine logic (testable transitions).
- `src/theme`: lightweight theme system + provider.
- `src/utils`: pure helpers.

Key decisions:
- Timer uses timestamps (`Date.now`) and computes remaining time from elapsed wall-clock time, so it does not drift.
- `useTimerEngine` is a thin React wrapper around pure `engine/timerEngine.ts`.
- Sound playback is preloaded once through `expo-av` and reused across phase transitions.
- Theme mode (`system/light/dark`) is persisted in settings and applied globally with a custom provider.

## Features (MVP)

- Reusable sessions with fields: `name`, `category`, `rounds`, `workSeconds`, `restSeconds`, `soundId`.
- Timer phases: `prep -> work -> rest -> ... -> finished`.
- State machine: `idle -> running -> paused -> finished`.
- Gong/sound before each `work` and `rest` phase start.
- If `rounds=1`, rest phase is skipped.
- Local persistence via AsyncStorage.
- Settings: theme mode, default sound, keep screen awake, prep countdown seconds.

## System Sounds Limitation (Important)

Direct browsing/selecting arbitrary OS alarm/SMS sounds is generally limited on iOS/Android, and especially constrained in Expo managed workflow.

Current production-safe solution:
- default built-in `gong`
- additional built-in sounds (`beep`, `bell`, `tick`, `chime`)
- consistent UX on both platforms

If you need native system ringtone catalogs later, it usually requires custom native modules/plugins with separate iOS/Android implementations.

## Tests

Included unit tests:
- `__tests__/timeFormat.test.ts`
- `__tests__/timerEngine.test.ts`

Run:

```bash
npm run test
```

## Release Checklist

1. App identity
- Final app icon and splash assets (replace placeholders in `assets/`).
- Bundle identifiers/package names for iOS/Android.

2. Permissions/capabilities
- Audio playback behavior verified on silent mode (iOS).
- Keep awake behavior validated on device.

3. Build and signing (EAS)
- Install and login: `npm i -g eas-cli`, `eas login`.
- Configure: `eas build:configure`.
- Set signing credentials for iOS/Android.
- Build: `eas build -p ios`, `eas build -p android`.

4. Versioning
- Bump `version` in `app.json`.
- Update iOS build number / Android version code.
- Keep a changelog entry per release.

5. Store metadata
- App name/subtitle/description.
- Screenshots (light/dark).
- Privacy details and support URL.

## Notes

This repository was prepared in an environment without npm network access, so dependencies could not be installed there. Code/configs are complete; run install commands in a network-enabled environment.
