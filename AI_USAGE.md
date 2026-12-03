# AI Usage Documentation — Scoreline Mobile App

This document provides transparent disclosure of how Generative AI tools assisted in building, debugging, and refining the Scoreline React Native CLI mobile application.

---

## 1. AI Tools Utilized

- **Antigravity Agentic AI Assistant**: Assisted with codebase architecture scaffolding, TypeScript implementation, UI design-system tokens, Jest unit tests, Android environment troubleshooting, and verification scripting.

---

## 2. Assistance Across Development Phases

### A. Project Planning & Architecture
- **Assistance**: Helped organize the feature-based folder layout (`src/features/auth`, `src/features/sports`, `src/features/favourites`, `src/features/offline`, `src/features/settings`), separating UI primitives (`src/components/*`), navigation (`src/navigation/*`), API services (`src/services/*`), and storage adapters (`src/storage/*`).
- **Verification**: Kept strictly on React Native CLI with TypeScript, Redux Toolkit, RTK Query, React Hook Form, Zod, React Navigation, AsyncStorage, NetInfo, and React Native Keychain without Expo or custom backend frameworks.

### B. UI/UX Design System & Refinement
- **Assistance**: Generated centralized theme tokens (`colors.ts`, `spacing.ts`, `radii.ts`, `typography.ts`, `themes.ts`), reusable Crystal Glass & Marble surface styling, and the floating capsule bottom tab bar.

### C. Implementation & Testing
- **Assistance**: Scaffolded Zod schemas, RTK Query slices (`authApi`, `sportsApi`), AsyncStorage offline caches, Keychain token storage wrappers, and the 19 Jest unit/component tests across 5 suites.

---

## 3. Real Technical Issues Resolved During Build & Testing

1. **React Native 0.88 StatusBar Typing Mismatch**: Passed Android status bar updates imperatively in `ScreenContainer.tsx` via `StatusBar.setBarStyle` / `StatusBar.setBackgroundColor` rather than unsupported JSX props.
2. **React Hook Form & React Native `onPress` Type Mismatch**: Wrapped form submissions as `onPress={() => handleSubmit(onSubmit)()}`.
3. **Jest ESM Compatibility**: Mapped `immer`, `@reduxjs/toolkit`, and `react-redux` to their CommonJS builds in `jest.config.js` so Jest parses Redux Toolkit cleanly.
4. **Babel Export Namespace Transform for Zod v4**: Added `@babel/plugin-transform-export-namespace-from` to `babel.config.js` so Metro bundles `zod/v4/classic/external.js` cleanly for standalone release APKs.

---

## 4. Examples of User-Requested Corrections to AI Output

During device testing on a physical **Samsung Galaxy M04 (Android 14)** and repository review, the student identified concrete issues in the initial AI-generated implementation and directed specific fixes:

### Correction 1: Replacing TheSportsDB Disabled Key & Response Field Mapping
- **Original AI Output**: Configured `API_CONFIG.THE_SPORTS_DB_BASE_URL` with legacy free key `3` (`.../api/v1/json/3`) and mapped only `strTeamBanner` / `strStadiumLocation` / `strAlternate`.
- **Identified Issue**: When tested on the phone after login, every sports screen failed with *"We couldn't connect to TheSportsDB"* because key `3` returns `HTTP 403 Forbidden` (*"The old '3' Free Sports API key is permanently disabled, Please use the new test key '123'"*), and current v1 payloads return `strBanner`, `strFanart1`, `strTeamAlternate`, and `strLocation`.
- **Applied Change**: Updated the centralized base URL to free test key `123` and added `normalizeTeam` in `src/features/sports/api/sportsApi.ts` so both current and legacy payload keys resolve reliably.

### Correction 2: Replacing Geometric DummyJSON Avatars with Circular Feather Icons
- **Original AI Output**: Rendered DummyJSON's `user.image` URL (`Avatar`) on both the Home header and Profile card.
- **Identified Issue**: On the physical phone, the remote image rendered as an abstract geometric graphic that clashed with the minimal Crystal Glass & Marble aesthetic.
- **Applied Change**: Replaced the avatar on both `HomeScreen.tsx` and `ProfileScreen.tsx` with a consistent circular Feather `user` icon inside a marble-styled circular container matching Light and Dark themes.

### Correction 3: Fixing Android Keyboard Overlap & Floating Navbar Bottom Clearance
- **Original AI Output**: Set `behavior={undefined}` on Android inside `ScreenContainer.tsx` assuming `adjustResize` in `AndroidManifest.xml` would handle scrolling, and used fixed `112 dp` list bottom padding.
- **Identified Issue**: Because `edgeToEdgeEnabled=true` disables native `adjustResize`, the Android soft keyboard covered the Password input and Sign In button on the Samsung Galaxy M04, while 3-button system navigation (`insets.bottom`) pushed the floating capsule navbar over the last scrolled item.
- **Applied Change**: Added dynamic Android `Keyboard` height listener padding plus focused-field auto-scroll (`scrollRef.scrollToEnd`) in `ScreenContainer.tsx`, `LoginScreen.tsx`, and `RegisterScreen.tsx`, and safe-area-computed `paddingBottom` (`Math.max(insets.bottom, 10) + 98`) across all scrollable tab screens.

### Correction 4: Strict ID-Only Route Params on Details & Portfolio README Cleanup
- **Original AI Output**: Passed an optional `initialTeam` object inside `TeamDetails` navigation parameters and included university module/index metadata in the public `README.md`.
- **Identified Issue**: Violated the strict ID-only navigation pattern for the Details screen and exposed academic assignment metadata in a public GitHub portfolio.
- **Applied Change**: Restricted `TeamDetails` route parameters strictly to `{ teamId: string }` (resolving cached offline records directly from `AsyncStorage` / Redux when offline), and removed academic index, module code, and assignment rubric text from `README.md`.

---

## 5. Summary Statement

AI was used as an engineering productivity assistant throughout development, while all builds, unit tests, offline-first flows, API responses, and UI polish adjustments were iteratively tested and verified against the physical Samsung Galaxy M04 hardware.
