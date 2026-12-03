# Scoreline

> **Discover. Follow. Stay Connected.**

[![React Native](https://img.shields.io/badge/React%20Native-0.88.1-61DAFB?style=flat-square&logo=react&logoColor=101418)](https://reactnative.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0.3-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Redux Toolkit](https://img.shields.io/badge/Redux%20Toolkit-2.15.0-764ABC?style=flat-square&logo=redux&logoColor=white)](https://redux-toolkit.js.org/)
[![Platform](https://img.shields.io/badge/Platform-Android%20%7C%20iOS-182820?style=flat-square)](https://github.com/kirusigan03/Scoreline)
[![Tests](https://img.shields.io/badge/Jest-19%2F19%20Passing-1E7A4D?style=flat-square&logo=jest&logoColor=white)](#13-testing--verified-results)

**Download Standalone Android APK (v1.0.0):**
**[Download Scoreline-v1.0.0.apk](https://github.com/kirusigan03/Scoreline/releases/download/v1.0.0/Scoreline-v1.0.0.apk)** · **[View GitHub Release](https://github.com/kirusigan03/Scoreline/releases/tag/v1.0.0)**

---

## 1. Project Overview

**Scoreline** is an offline-first React Native CLI mobile application built in TypeScript for **IN3210 Mobile Applications Development (Assignment 2 – Build Your Own Discovery App)**.

It allows users to authenticate securely via DummyJSON, browse sports categories and leagues powered by TheSportsDB, search clubs globally, inspect rich team and stadium profiles, manage user-scoped favourites, and switch persistently between Light and Dark themes — while keeping the last loaded teams, club details, and favourites fully accessible without an active internet connection.

### Assignment Metadata

| Field | Details |
| :--- | :--- |
| **Module** | IN3210 Mobile Applications Development |
| **Assignment** | Assignment 2 – Build Your Own Discovery App |
| **Student Index** | `234109F` |
| **Domain** | Sports |
| **Mandatory Twist** | Offline-First Persistence & Auto Reconnection |
| **Bonus Feature** | Persistent Light / Dark Mode |

---

## 2. Main Features

- **Authentication & Hardware Token Storage**: Login and simulated registration against DummyJSON with Zod schema validation, React Hook Form, and hardware-backed token storage via `react-native-keychain`.
- **Sports Discovery**: Browse Soccer, Basketball, Motorsport, American Football, and Ice Hockey categories, switch across popular leagues, inspect real sports photography banners, and search teams with debounced queries.
- **Detailed Club Profiles**: Independent `lookupteam.php` lookup displaying hero banners, team badges, competition, venue location, founding year, club history, and external website linking.
- **Offline-First Caching & Auto Reconnect**: Persists the last successfully loaded team list and viewed club profiles in `AsyncStorage`, detects network state via `NetInfo`, displays offline indicators, and automatically invalidates RTK Query tags to refresh data with a floating toast when connectivity returns.
- **User-Scoped Favourites**: Isolated per username (`@scoreline_user_favourites_v1_{username}`), persisted locally, and accessible offline anytime.
- **Persistent Light & Dark Mode**: Animated segmented pill toggle saving theme preference across app restarts.
- **Crystal Glass & Marble UI**: Translucent marble cards, floating capsule bottom navigation, circular glass icon controls, and 48 dp+ touch targets optimized for Android physical hardware.

---

## 3. Application Screenshots

Captured directly from a physical **Samsung Galaxy M04 (Android 14)** running the standalone release build:

| Sign In | Sports Discovery (Home) | Club Details | Saved Clubs | Profile & Theme |
| :---: | :---: | :---: | :---: | :---: |
| ![Login Screen](docs/screenshots/login.png) | ![Home Screen](docs/screenshots/home.png) | ![Team Details Screen](docs/screenshots/team-details.png) | ![Favourites Screen](docs/screenshots/favourites.png) | ![Profile Screen](docs/screenshots/profile.png) |

---

## 4. Technology Stack

| Technology | Version | Role |
| :--- | :--- | :--- |
| **React Native CLI** | `0.88.1` | Native Android/iOS runtime (`New Architecture` + Hermes) |
| **React** | `19.3.0` | UI component framework |
| **TypeScript** | `6.0.3` | Strict static typing |
| **React Navigation** | `^7.x` | Native Stack & Custom Floating Capsule Bottom Tab Navigators |
| **Redux Toolkit & RTK Query** | `^2.15.0` | Centralized state, normalized API caching, tag invalidation |
| **React Hook Form & Zod** | `^7.92.0` / `^4.6.7` | Uncontrolled form handling & schema validation |
| **React Native Keychain** | `^11.0.0` | Encrypted Keystore/Keychain storage for access & refresh tokens |
| **AsyncStorage** | `^3.1.1` | Offline sports cache, favourites, and user preferences |
| **React Native NetInfo** | `^12.0.1` | Real-time connectivity and reachability listener |
| **React Native Vector Icons** | `^10.3.0` | Feather icon system |
| **React Native Safe Area Context** | `^5.11.1` | Edge-to-edge system bar and gesture inset handling |
| **Jest, ESLint, Prettier** | `29.6.3` / `8.x` | Unit testing and code formatting |

---

## 5. Application Architecture & Folder Structure

Scoreline follows a **vertical feature-sliced architecture**, separating shared UI primitives, navigation, storage adapters, and Redux state slices:

```text
Scoreline/
├── android/                        # Android Gradle project, manifest, and signing config
├── docs/screenshots/               # Real device screenshots captured via ADB
├── __tests__/                      # Jest unit & component test suites
├── src/
│   ├── app/
│   │   ├── hooks.ts                # Typed useAppDispatch / useAppSelector hooks
│   │   └── store.ts                # Redux Toolkit store + RTK Query middleware
│   ├── components/
│   │   ├── common/                 # AppButton, AppTextInput, SearchBar, ThemeToggle, ScreenContainer, etc.
│   │   ├── feedback/               # OfflineBanner, LoadingSkeleton, ErrorState, EmptyState, Snackbar
│   │   └── sports/                 # TeamCard, CategoryChip, FavouriteButton
│   ├── features/
│   │   ├── auth/                   # authApi, authSlice, Zod schemas, Splash/Login/Register screens
│   │   ├── favourites/             # favouritesSlice & FavouritesScreen
│   │   ├── offline/                # offlineSlice & useNetworkStatus hook
│   │   ├── settings/               # settingsSlice & ProfileScreen
│   │   └── sports/                 # sportsApi, normalizers, HomeScreen, TeamDetailsScreen
│   ├── navigation/                 # RootNavigator, AuthNavigator, MainTabNavigator, Stacks
│   ├── services/
│   │   ├── api/apiConfig.ts        # Centralized API URLs and league definitions
│   │   └── network/networkService.ts
│   ├── storage/                    # secureStorage, cacheStorage, favouritesStorage, preferencesStorage
│   └── theme/                      # Light/Dark palettes, radii, spacing, typography, ThemeContext
├── App.tsx                         # Root provider, theme hydration, network listener, Snackbar host
├── babel.config.js                 # Metro Babel preset + export-namespace plugin
└── jest.config.js                  # Jest CJS module mappings & RN mocks
```

---

## 6. API Integration & Endpoints

Centralized in [`src/services/api/apiConfig.ts`](src/services/api/apiConfig.ts).

### DummyJSON Authentication API
Base URL: `https://dummyjson.com`

| Endpoint | Method | Usage |
| :--- | :--- | :--- |
| `/auth/login` | `POST` | Authenticates user and returns `accessToken`, `refreshToken`, and profile |
| `/users/add` | `POST` | Simulated account registration on DummyJSON |
| `/auth/me` | `GET` | Verified authenticated user endpoint (with Bearer token header) |
| `/auth/refresh` | `POST` | Token refresh endpoint |

### TheSportsDB API (v1 Free Test Key `123`)
Base URL: `https://www.thesportsdb.com/api/v1/json/123`

| Endpoint | Usage |
| :--- | :--- |
| `/all_sports.php` | Fetches real sport categories and category imagery (`strSportThumb`) |
| `/all_leagues.php` | Retrieves global leagues catalog |
| `/lookupleague.php?id={idLeague}` | Retrieves individual league metadata |
| `/search_all_teams.php?l={league}` | Fetches club rosters for selected leagues |
| `/searchteams.php?t={query}` | Debounced global team search |
| `/lookupteam.php?id={idTeam}` | Fetches full club profile, stadium, badge, banner, and description |

`normalizeTeam` in [`src/features/sports/api/sportsApi.ts`](src/features/sports/api/sportsApi.ts) harmonizes current v1 payload fields (`strBadge`, `strLogo`, `strBanner`, `strFanart1`, `strTeamAlternate`, `strLocation`) with legacy equivalents (`strTeamBadge`, `strTeamLogo`, `strTeamBanner`, `strAlternate`, `strStadiumLocation`).

---

## 7. Authentication Workflow & Demo Credentials

1. **Startup Hydration (`SplashScreen`)**: Reads encrypted credentials from `react-native-keychain` and profile metadata from `AsyncStorage`. If present, restores the authenticated session immediately without blocking on the network.
2. **Sign In (`LoginScreen`)**: Validates inputs with Zod, calls `POST /auth/login`, saves tokens in Android Keystore / iOS Keychain, caches non-sensitive profile data for offline display, and navigates into the Main tab navigator.
3. **Registration (`RegisterScreen`)**: Validates fields locally via Zod and submits to `POST /users/add`, displaying a confirmation modal explaining DummyJSON's simulated mock registration before guiding the user to Sign In.
4. **Sign Out (`ProfileScreen`)**: Prompts via a rounded confirmation dialog, clears Keychain tokens, removes cached user profile, and resets in-memory session state.

### Demo Login Credentials

Tap **Quick Demo Access** on the Sign In screen or enter:

| Username | Password | Account |
| :--- | :--- | :--- |
| `emilys` | `emilyspass` | Emily Johnson |

---

## 8. State Management, Offline-First & Persistence

### Redux Toolkit & RTK Query
- `auth`, `favourites`, `offline`, and `settings` slices manage synchronous application state in [`src/app/store.ts`](src/app/store.ts).
- `authApi` and `sportsApi` manage caching (`keepUnusedDataFor: 300`), request deduplication, and tag invalidation (`['Sports', 'Teams', 'TeamDetails']`).

### Offline-First Architecture
- **Automatic Caching**: Every successful `getTeamsByLeague` and `getTeamDetails` response is stored in `AsyncStorage` (`@scoreline_sports_list_cache_v1`, `@scoreline_team_details_cache_v1`).
- **Offline Fallback**: When `NetInfo` detects loss of internet connectivity (`!isOnline`), `OfflineBanner` appears, `HomeScreen` serves the last cached list with a `CachedDataIndicator` timestamp, local search filters cached teams seamlessly, and `TeamDetailsScreen` falls back to cached or passed team data.
- **Auto Reconnection**: Upon returning online, [`networkService.ts`](src/services/network/networkService.ts) invalidates RTK Query tags (`Sports`, `Teams`, `TeamDetails`) to refresh live data and triggers a confirmation `Snackbar`.

### Favourites & Theme Persistence
- **User-Scoped Favourites**: Saved in `AsyncStorage` under `@scoreline_user_favourites_v1_{username}` so favourites remain isolated across different users and accessible offline.
- **Light / Dark Mode**: Persisted under `@scoreline_theme_mode_v1` and restored in [`App.tsx`](App.tsx) before render.

---

## 9. Crystal Glass & Marble UI Design

Inspired by translucent layered glass and polished stone surfaces without heavy real-time blur overhead (smooth 60 fps performance on budget Android hardware):

| Token | Light Mode | Dark Mode |
| :--- | :--- | :--- |
| **Background** | `#F5F6F8` | `#101418` |
| **Surface** | `#FFFFFF` | `#20262B` |
| **Primary Text** | `#15191E` | `#F5F7FA` |
| **Secondary Text** | `#737C87` | `#A4ADB6` |
| **Accent** | `#182820` | `#D9F4C7` |

- **Measurements**: `20 dp` screen padding, `24–28 dp` marble card corners, `55 dp` fully rounded primary buttons, `68 dp` floating capsule navigation (`34 dp` radius) with safe-area bottom clearance, minimum `48 dp` touch targets, and `150–220 ms` native-driver animations.

---

## 10. Installation & Development Commands

### Prerequisites
- Node.js `>= 22.x` & npm `>= 10.x`
- Java JDK `21` (`JAVA_HOME` configured)
- Android SDK Platform `34+` / `37`, Build-Tools, NDK `27.1.12297006`, CMake, and ADB (`ANDROID_HOME` configured)

### Setup
```bash
git clone https://github.com/kirusigan03/Scoreline.git
cd Scoreline
npm install --legacy-peer-deps
```

### Development Commands
```bash
npm run start       # Start Metro bundler
npm run android     # Build & run debug APK on connected device
npm run typecheck   # Run TypeScript check (tsc --noEmit)
npm run lint        # Run ESLint across project
npm test            # Run Jest test suite
```

---

## 11. Android Standalone Release Build

To package an offline standalone APK containing the embedded Hermes JS bundle (`assets/index.android.bundle`):

```bash
cd android
./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a
```

Output APK path: `android/app/build/outputs/apk/release/app-release.apk`

Install onto a USB-connected Android device while preserving user data:
```bash
adb install -r android/app/build/outputs/apk/release/app-release.apk
```

---

## 12. Key Technical Decisions

1. **RTK Query + AsyncStorage Hydration**: Combines automatic request deduplication and tag invalidation online with deterministic local JSON snapshots offline.
2. **Hardware Keystore vs AsyncStorage Separation**: Access and refresh tokens stay encrypted in Android Keystore / iOS Keychain via `react-native-keychain`, while non-sensitive UI caches and preferences remain in `AsyncStorage`.
3. **Edge-to-Edge Safe Area & Keyboard Handling**: Custom `ScreenContainer` tracks Android keyboard height directly via `Keyboard` events alongside `useSafeAreaInsets` so focused password fields, primary CTAs, and scrolled list items stay clear of both the soft keyboard and the floating capsule navigation bar.
4. **Lightweight Glass Surfaces**: Uses alpha-blended translucent fills and hairline borders instead of heavy GPU blur filters to keep scrolling responsive on entry-level devices such as the Samsung Galaxy M04.

---

## 13. Testing & Verified Results

All automated checks pass cleanly:

```text
> tsc --noEmit     -> 0 errors
> eslint .         -> 0 errors
> jest --watchAll=false

PASS __tests__/themePreferences.test.ts
PASS __tests__/authValidation.test.ts
PASS __tests__/favouritesReducer.test.ts
PASS __tests__/offlineCache.test.ts
PASS __tests__/App.test.tsx

Test Suites: 5 passed, 5 total
Tests:       19 passed, 19 total
```

---

## 14. Known Limitations

- **TheSportsDB Free Test Key (`123`)**: Limits league queries to 10 clubs per league and applies Cloudflare IP rate limiting (`1015`) when bursts of rapid queries occur.
- **DummyJSON Registration**: `POST /users/add` simulates user creation without persisting new accounts remotely; login verification uses DummyJSON's public accounts (such as `emilys` / `emilyspass`).
- **Offline Search Scope**: Searching while offline filters teams present in the last cached league list (`SportsListCache`), while all saved favourites remain viewable offline.

---

**Author**: Kirusigan (`234109F`) · **Module**: IN3210 Mobile Applications Development
