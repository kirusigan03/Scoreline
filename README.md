# Scoreline

> **Discover. Follow. Stay Connected.**

[![React Native](https://img.shields.io/badge/React%20Native-0.88.1-61DAFB?style=flat-square&logo=react&logoColor=101418)](https://reactnative.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0.3-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Redux Toolkit](https://img.shields.io/badge/Redux%20Toolkit-2.15.0-764ABC?style=flat-square&logo=redux&logoColor=white)](https://redux-toolkit.js.org/)
[![Platform](https://img.shields.io/badge/Platform-Android%20%7C%20iOS-182820?style=flat-square)](https://github.com/kirusigan03/Scoreline)
[![Tests](https://img.shields.io/badge/Jest-19%2F19%20Passing-1E7A4D?style=flat-square&logo=jest&logoColor=white)](#13-testing-instructions--verified-results)

**Download Standalone Android APK (v1.0.1):**
**[Download Scoreline-v1.0.1.apk](https://github.com/kirusigan03/Scoreline/releases/download/v1.0.1/Scoreline-v1.0.1.apk)** · **[View GitHub Release](https://github.com/kirusigan03/Scoreline/releases/tag/v1.0.1)**

---

## 1. Project Overview

**Scoreline** is an offline-first sports discovery mobile application built with **React Native CLI** and **TypeScript**. Scoreline is a university mobile application development project.

Users can authenticate securely, explore sports categories and major leagues powered by **TheSportsDB**, search clubs across sports, inspect club and venue profiles, save user-scoped favourites, and toggle persistently between Light and Dark themes — while keeping the last loaded teams, club details, and favourites accessible without an internet connection.

---

## 2. Main Features

- **Authentication & Secure Token Storage**: Zod-validated Sign In and Registration powered by React Hook Form and DummyJSON, with `accessToken` and `refreshToken` stored in platform hardware Keychain / Keystore via `react-native-keychain`.
- **Sports Discovery**: Filter across Soccer, Basketball, Motorsport, American Football, and Ice Hockey categories, switch popular leagues, view real category imagery (`strSportThumb`), and search clubs globally with debounced queries.
- **Club Details**: Navigates using `{ teamId }` only and fetches independent team details (`lookupteam.php`), displaying banners, club badges, competition, home venue location, founding year, club history, and external website links.
- **Offline-First Caching & Auto Reconnection**: Persists the last loaded sports list and viewed club profiles in `AsyncStorage`, listens for real-time connectivity transitions via `NetInfo`, shows an offline banner with cache timestamps, and automatically refreshes RTK Query caches on reconnection.
- **Persistent User-Scoped Favourites**: Isolated per authenticated username (`@scoreline_user_favourites_v1_{username}`), editable online or offline, and preserved across app restarts.
- **Crystal Glass & Marble UI + Light / Dark Mode**: Translucent marble cards, floating capsule bottom navigation, circular Feather icon controls, and persistent Light / Dark theme switching.

---

## 3. Application Screenshots

Captured directly from a physical **Samsung Galaxy M04 (Android 14)** running the standalone release build:

| Sign In | Home (Discover) | Offline Mode |
| :---: | :---: | :---: |
| ![Login Screen](docs/screenshots/login.png) | ![Home Screen](docs/screenshots/home.png) | ![Offline Mode Screen](docs/screenshots/offline.png) |

| Club Details | Saved Clubs (Favourites) | Profile & Theme |
| :---: | :---: | :---: |
| ![Team Details Screen](docs/screenshots/team-details.png) | ![Favourites Screen](docs/screenshots/favourites.png) | ![Profile Screen](docs/screenshots/profile.png) |

---

## 4. Technology Stack

| Technology | Version | Purpose |
| :--- | :--- | :--- |
| **React Native CLI** | `0.88.1` | Native mobile runtime (`New Architecture` + Hermes) |
| **React** | `19.3.0` | Declarative UI layer |
| **TypeScript** | `6.0.3` | End-to-end static type checking |
| **React Navigation** | `^7.x` | Native Stack & Floating Capsule Bottom Tab navigation |
| **Redux Toolkit & RTK Query** | `^2.15.0` | Predictable global state, request caching & tag invalidation |
| **React Hook Form & Zod** | `^7.92.0` / `^4.6.7` | Form state management & declarative validation |
| **React Native Keychain** | `^11.0.0` | Hardware-encrypted Keystore / Keychain token storage |
| **AsyncStorage** | `^3.1.1` | Local offline sports cache, favourites & theme persistence |
| **React Native NetInfo** | `^12.0.1` | Network connectivity & reachability monitoring |
| **React Native Vector Icons** | `^10.3.0` | Consistent Feather icon library |
| **React Native Safe Area Context** | `^5.11.1` | Edge-to-edge inset and bottom navigation clearance |
| **Jest, ESLint, Prettier** | `29.6.3` / `8.x` | Automated unit testing & code linting |

---

## 5. Architecture Overview & Project Structure

Scoreline uses a **vertical feature-sliced architecture**, separating UI components, navigation stacks, API clients, Redux slices, and persistence adapters:

```text
Scoreline/
├── android/                        # Android Gradle project, manifest, signing config
├── docs/screenshots/               # Real screenshots captured on physical Android hardware
├── __tests__/                      # Automated Jest test suites
├── src/
│   ├── app/
│   │   ├── hooks.ts                # Typed Redux hooks
│   │   └── store.ts                # Store configuration & RTK Query middleware
│   ├── components/
│   │   ├── common/                 # AppButton, AppTextInput, SearchBar, ThemeToggle, ScreenContainer
│   │   ├── feedback/               # OfflineBanner, LoadingSkeleton, ErrorState, EmptyState, Snackbar
│   │   └── sports/                 # TeamCard, CategoryChip, FavouriteButton
│   ├── features/
│   │   ├── auth/                   # DummyJSON auth API, authSlice, Zod schemas, Splash/Login/Register
│   │   ├── favourites/             # favouritesSlice & FavouritesScreen
│   │   ├── offline/                # offlineSlice & NetInfo hook
│   │   ├── settings/               # settingsSlice & ProfileScreen
│   │   └── sports/                 # TheSportsDB API, field normalizer, Home & TeamDetails screens
│   ├── navigation/                 # RootNavigator, AuthNavigator, MainTabNavigator, typed stacks
│   ├── services/
│   │   ├── api/apiConfig.ts        # Centralized API URLs and league configurations
│   │   └── network/networkService.ts
│   ├── storage/                    # secureStorage (Keychain), cacheStorage, favouritesStorage, preferences
│   └── theme/                      # Light/Dark palettes, radii, spacing, typography, ThemeContext
├── App.tsx                         # Provider root, theme hydration, network listener & Snackbar
├── babel.config.js                 # Metro Babel preset & export-namespace plugin
└── jest.config.js                  # Jest CJS mappings & RN setup mocks
```

---

## 6. Authentication & Public Demo Credentials

1. **Startup Hydration (`SplashScreen`)**: Reads encrypted credentials from `react-native-keychain` (`com.scoreline.auth.tokens`) and cached profile metadata from `AsyncStorage`. Authentication tokens are **never** written to `AsyncStorage`.
2. **Sign In (`LoginScreen`)**: Validates fields via Zod, authenticates via `POST https://dummyjson.com/auth/login`, saves `accessToken` and `refreshToken` in Keychain / Keystore, caches user profile info locally for offline greeting, and navigates to the main tabs.
3. **Registration (`RegisterScreen`)**: Validates input fields locally with Zod, submits to `POST https://dummyjson.com/users/add`, and presents a confirmation modal directing the user to Sign In.
4. **Sign Out (`ProfileScreen`)**: Prompts via a confirmation dialog, wipes Keychain credentials (`clearSecureTokens`), clears cached user profile data, resets Redux auth state, and returns to the Auth stack.

### Demo Login Credentials

Tap **Quick Demo Access** on the Sign In screen or enter:

| Username | Password | Display Name |
| :--- | :--- | :--- |
| `emilys` | `emilyspass` | Emily Johnson |

---

## 7. TheSportsDB API Integration & Endpoints

Centralized in [`src/services/api/apiConfig.ts`](src/services/api/apiConfig.ts):

### DummyJSON Auth API
Base URL: `https://dummyjson.com`

| Endpoint | Method | Purpose |
| :--- | :--- | :--- |
| `/auth/login` | `POST` | Authenticates credentials and issues session tokens |
| `/users/add` | `POST` | Simulates user registration |
| `/auth/me` | `GET` | Verified current-user profile endpoint |
| `/auth/refresh` | `POST` | Refreshes active session tokens |

### TheSportsDB API (v1 Free Test Key `123`)
Base URL: `https://www.thesportsdb.com/api/v1/json/123`

| Endpoint | Purpose |
| :--- | :--- |
| `/all_sports.php` | Fetches sports categories and real category hero imagery (`strSportThumb`) |
| `/all_leagues.php` | Retrieves available sports leagues |
| `/lookupleague.php?id={idLeague}` | Retrieves individual league metadata |
| `/search_all_teams.php?l={league}` | Fetches clubs for the selected league |
| `/searchteams.php?t={query}` | Debounced global club search |
| `/lookupteam.php?id={idTeam}` | Fetches full club details by team ID |

[`normalizeTeam`](src/features/sports/api/sportsApi.ts) normalizes current v1 response keys (`strBadge`, `strLogo`, `strBanner`, `strFanart1`, `strTeamAlternate`, `strLocation`) with legacy fields so imagery and venue metadata display consistently.

---

## 8. State Management & RTK Query

- **Redux Toolkit (`src/app/store.ts`)**: Manages synchronous global slices (`auth`, `favourites`, `offline`, `settings`) with strict TypeScript hooks (`useAppDispatch`, `useAppSelector`).
- **RTK Query (`authApi`, `sportsApi`)**: Handles asynchronous API requests, automatic request deduplication, 5-minute cache retention (`keepUnusedDataFor: 300`), and tag-based invalidation (`['Sports', 'Teams', 'TeamDetails']`).

---

## 9. Offline-First Architecture & Favourites Persistence

```text
[UI Screens] ──► [RTK Query / Redux]
                      │
          ┌───────────┴───────────┐
          ▼                       ▼
      (Online)                (Offline)
  Fetch TheSportsDB       Read AsyncStorage Cache
  & Persist Snapshot      & Show Offline Banner
```

- **Sports List & Details Cache**: Successful online responses are persisted to `AsyncStorage` (`@scoreline_sports_list_cache_v1` and `@scoreline_team_details_cache_v1`).
- **Offline Continuity**: When connectivity drops, `OfflineBanner` appears, the last loaded teams list remains browsable with a `CachedDataIndicator` timestamp, local search filters cached teams, and `TeamDetailsScreen` resolves details from local cache by `teamId`.
- **Automatic Reconnection**: When `NetInfo` detects connectivity restoration in [`networkService.ts`](src/services/network/networkService.ts), RTK Query tags are invalidated to refresh data automatically and display a confirmation `Snackbar`.
- **Favourites Persistence**: Stored under user-scoped keys (`@scoreline_user_favourites_v1_{username}`) so favourites persist across restarts and remain isolated per account.

---

## 10. Crystal Glass & Marble UI & Light/Dark Mode

- **Design Tokens**: Centralized in `src/theme/` with Light (`#F5F6F8` background, `#FFFFFF` surface, `#15191E` text, `#737C87` secondary, `#182820` accent) and Dark (`#101418` background, `#20262B` surface, `#F5F7FA` text, `#A4ADB6` secondary, `#D9F4C7` accent) palettes.
- **Persistent Theme Switching**: Animated pill `ThemeToggle` on Profile persists `@scoreline_theme_mode_v1` in `AsyncStorage` and hydrates it on launch in [`App.tsx`](App.tsx).
- **Layout Ergonomics**: `20 dp` screen padding, `24–28 dp` marble card radius, `55 dp` pill buttons, `68 dp` floating capsule navigation (`34 dp` radius) with safe-area bottom clearance, Android edge-to-edge keyboard height adjustment, and `48 dp` minimum touch targets.

---

## 11. Key Decisions

> **Note for Review**: The technical decisions below summarize the architecture actually implemented in Scoreline and are flagged so you can review and adapt the phrasing into your own words before final presentation.

1. **RTK Query + AsyncStorage Snapshot Caching over Complex Local Databases**:
   - *Decision*: Paired RTK Query (`keepUnusedDataFor: 300`, tag invalidation) with lightweight JSON snapshots in `AsyncStorage` instead of introducing SQLite/WatermelonDB.
   - *Rationale*: Keeps bundle size small, eliminates schema-migration boilerplate for public read-mostly APIs, and still guarantees instant offline startup and automatic background refresh upon reconnection.
2. **Hardware Keystore vs AsyncStorage Storage Separation**:
   - *Decision*: Stored `accessToken` and `refreshToken` exclusively in `react-native-keychain` while storing favourites, theme preferences, and team caches in `AsyncStorage`.
   - *Rationale*: Enforces clear security boundaries by protecting credentials with platform encryption without slowing down synchronous UI caches.
3. **Alpha-Blended Marble Surfaces & Edge-to-Edge Keyboard Handling**:
   - *Decision*: Implemented translucent RGBA glass fills (`colors.card`, `colors.glassPill`) rather than native blur shaders, and tracked Android `Keyboard` events directly in `ScreenContainer` alongside `useSafeAreaInsets`.
   - *Rationale*: Delivers smooth scrolling on entry-level Android hardware (`Samsung Galaxy M04`) and prevents Android's `edgeToEdgeEnabled=true` mode from hiding password inputs or overlapping the floating bottom bar.

---

## 12. Setup, Development & Android Build Instructions

### Prerequisites
- Node.js `>= 22.x` & npm `>= 10.x`
- Java JDK `21` (`JAVA_HOME`)
- Android SDK Platform `34+` / `37`, Build-Tools, NDK `27.1.12297006`, CMake & ADB (`ANDROID_HOME`)

### Setup
```bash
git clone https://github.com/kirusigan03/Scoreline.git
cd Scoreline
npm install --legacy-peer-deps
```

### Development Commands
```bash
npm run start       # Start Metro bundler
npm run android     # Build & run debug APK on connected Android device
npm run typecheck   # Run TypeScript check (tsc --noEmit)
npm run lint        # Run ESLint across codebase
npm test            # Run automated Jest tests
```

### Standalone Android Release Build
```bash
cd android
./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a
adb install -r app/build/outputs/apk/release/app-release.apk
```

---

## 13. Testing Instructions & Verified Results

Run all automated verification checks from the project root:

```bash
npm run typecheck
npm run lint
npm test -- --watchAll=false
```

Verified output:
```text
> tsc --noEmit     -> 0 errors
> eslint .         -> 0 errors
> jest --watchAll=false

PASS __tests__/authValidation.test.ts
PASS __tests__/themePreferences.test.ts
PASS __tests__/favouritesReducer.test.ts
PASS __tests__/offlineCache.test.ts
PASS __tests__/App.test.tsx

Test Suites: 5 passed, 5 total
Tests:       19 passed, 19 total
```

---

## 14. Known Limitations

- **TheSportsDB Free Test Key (`123`)**: Caps league team queries at 10 clubs per league and applies Cloudflare rate limiting (`1015`) during bursts of rapid requests.
- **DummyJSON Simulated Registration**: `POST /users/add` returns a simulated registration payload without persisting new accounts remotely; login verification uses DummyJSON test accounts (`emilys` / `emilyspass`).
- **Offline Search Scope**: Global API search requires internet connectivity; while offline, search filters the last cached league team list alongside persisted favourites.
