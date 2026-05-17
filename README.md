# Mini LMS — React Native Expo Assignment

A Mini Learning Management System built with **React Native Expo SDK 54** and **TypeScript (strict)**. The app integrates [FreeAPI](https://api.freeapi.app/) for authentication and public data, demonstrates native features (notifications, secure storage), WebView bidirectional communication, performant list rendering, and production-style error handling.

---

## Table of Contents

- [Features](#features)
- [Setup Instructions](#setup-instructions)
- [Environment Variables](#environment-variables)
- [Project Structure](#project-structure)
- [Key Architectural Decisions](#key-architectural-decisions)
- [Screenshots](#screenshots)
- [APK Build](#apk-build)
- [Testing](#testing)
- [Known Issues & Limitations](#known-issues--limitations)
- [Demo Video Checklist](#demo-video-checklist)
- [Tech Stack](#tech-stack)

---

## Features

| Area | Implementation |
|------|----------------|
| **Authentication** | Register, login, logout, auto-login, token refresh (`SecureStore`) |
| **Profile** | User info, stats (enrolled / bookmarks / progress), avatar picker |
| **Course catalog** | Products + instructors mapped to courses, search with clear button, bookmarks |
| **Course detail** | Enroll, bookmark, open WebView content |
| **WebView** | Local HTML template + native header injection via `window.__NATIVE_HEADERS__` |
| **Notifications** | Milestone at 5+ bookmarks, 24h inactivity reminder |
| **State** | Zustand + SecureStore (tokens) + AsyncStorage (bookmarks, enrollments, prefs) |
| **Performance** | LegendList with `recycleItems`, memoized cards, pull-to-refresh |
| **Resilience** | API retry/timeout, offline banner, error boundary, WebView error UI |
| **Orientation** | Portrait & landscape layouts (responsive course grid, split profile/detail) |

---

## Setup Instructions

### Prerequisites

| Requirement | Version / Notes |
|-------------|-----------------|
| Node.js | 18 or higher |
| npm | 9+ (or yarn) |
| Expo Go | [Install from Play Store / App Store](https://expo.dev/go) for quick testing |
| Android Studio | Optional — for emulator and APK builds |
| EAS CLI | Optional — for cloud APK builds: `npm install -g eas-cli` |

### 1. Clone and install

```bash
cd mini-lms
npm install --legacy-peer-deps
```

> Use `--legacy-peer-deps` if you encounter peer dependency conflicts with Jest or React versions.

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env` if you need a different API base URL or timeout (see [Environment Variables](#environment-variables)).

### 3. Start the development server

```bash
npx expo start --clear
```

| Action | Command / step |
|--------|----------------|
| Open on Android emulator | Press `a` in the terminal |
| Open on physical device | Scan the QR code with Expo Go |
| Open on iOS (macOS only) | Press `i` |

### 4. First run

1. **Register** a new account or **login** with existing credentials.
2. Grant **notification permission** when prompted (required for bookmark milestone alerts).
3. Grant **photo library permission** on Profile if updating the avatar.

### Available scripts

```bash
npm start          # Start Expo dev server
npm run android    # Start and open Android
npm run ios        # Start and open iOS (macOS only)
npm run web        # Run in web browser (limited native features)
npm test           # Run Jest unit tests
npm run lint       # TypeScript check (tsc --noEmit)
npm run build:android   # EAS preview APK (requires eas-cli + login)
```

---

## Environment Variables

Create a `.env` file in the project root (see `.env.example`).

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `EXPO_PUBLIC_API_BASE_URL` | No | `https://api.freeapi.app/api/v1` | Base URL for all API requests |
| `EXPO_PUBLIC_API_TIMEOUT_MS` | No | `15000` | Per-request timeout in milliseconds |
| `EXPO_PUBLIC_API_MAX_RETRIES` | No | `3` | Retry count for transient/network/5xx errors |

### Example `.env`

```env
EXPO_PUBLIC_API_BASE_URL=https://api.freeapi.app/api/v1
EXPO_PUBLIC_API_TIMEOUT_MS=15000
EXPO_PUBLIC_API_MAX_RETRIES=3
```

**Notes:**

- Variables must be prefixed with `EXPO_PUBLIC_` to be available in the app bundle.
- Restart the dev server after changing `.env` (`npx expo start --clear`).

---

## Project Structure

```
mini-lms/
├── app/                          # Expo Router (file-based routes)
│   ├── (auth)/                   # Login, Register
│   ├── (tabs)/                   # Courses list, Profile
│   ├── course/[id].tsx           # Course detail
│   ├── webview/[id].tsx          # WebView content viewer
│   └── _layout.tsx               # Root layout, app init
├── src/
│   ├── api/                      # HTTP client, auth & course APIs
│   ├── stores/                   # Zustand (auth, courses, preferences)
│   ├── services/                 # SecureStore, AsyncStorage, notifications
│   ├── components/               # CourseCard, CourseImage, ProfileAvatar, etc.
│   ├── hooks/                    # useNetwork, useOrientation
│   └── utils/                    # Course mapping, image URLs, validation
├── docs/screenshots/             # Place app screenshots here for submission
├── app.json                      # Expo config (orientation, plugins)
├── eas.json                      # EAS build profiles (APK)
└── .env.example
```

---

## Key Architectural Decisions

### 1. Expo Router for navigation

File-based routing separates **auth**, **tabs**, and **stack** flows. The index route (`app/index.tsx`) gates the app on auth initialization and redirects to login or main tabs.

### 2. Zustand for global state

Zustand provides lightweight stores for **auth**, **courses**, and **preferences** without Redux boilerplate. Side effects (API calls, persistence) live inside store actions; UI components subscribe to specific slices (e.g. `bookmarks`) to avoid unnecessary re-renders.

### 3. Split persistence: SecureStore vs AsyncStorage

| Data | Storage | Rationale |
|------|---------|-----------|
| Access & refresh tokens | `expo-secure-store` | Encrypted, OS-level protection |
| Bookmarks, enrollments, prefs | `@react-native-async-storage/async-storage` | Non-sensitive, larger JSON blobs |
| Avatar local path | AsyncStorage + file copy | Survives restarts when API avatar unavailable |

### 4. API client with refresh and retry

A single `apiRequest` wrapper handles:

- Configurable **timeout** and **exponential backoff** retries
- **401** → refresh token → retry once
- Typed **`ApiError`** for user-friendly messages

### 5. Course data mapping

FreeAPI exposes `randomproducts` and `randomusers`; the app maps them to a unified **`Course`** model (instructor name/avatar + product title/description/price). Thumbnails use **picsum.photos** with per-course seeds because the dummyjson CDN URLs from the API currently return 404.

### 6. LegendList for the course catalog

`@legendapp/list` replaces FlatList for virtualization with `recycleItems`, `keyExtractor`, `numColumns` (2 in landscape, 3 on tablets), and `extraData={bookmarks}` so bookmark toggles update recycled cells immediately.

### 7. WebView native → web communication

Course content is rendered from a **local HTML template**. Native injects headers before load:

```javascript
window.__NATIVE_HEADERS__ = { "X-Course-Id": "...", "X-User-Id": "..." };
```

The page posts a `READY` message back via `postMessage` for load coordination.

### 8. Notifications architecture

- **Milestone channel** (Android, high importance) for 5+ bookmark alert
- **Non-blocking setup** on launch — notifications never block auth init
- Milestone fires when bookmark count **crosses 5** (not on every bookmark after)

### 9. Orientation-aware UI

`useWindowDimensions` drives landscape layouts: multi-column course grid, split profile header/body, side-by-side course detail hero.

### 10. Forms and validation

Login/register use **React Hook Form** + **Zod** for client-side validation with accessible error messages.

---

## Screenshots

Add PNG or JPG captures to `docs/screenshots/` before submission. Suggested filenames:

| Screen | File | Description |
|--------|------|-------------|
| Login | `docs/screenshots/01-login.png` | Email/password login form |
| Register | `docs/screenshots/02-register.png` | Registration form |
| Course list | `docs/screenshots/03-courses.png` | Course catalog with search bar and thumbnails |
| Course detail | `docs/screenshots/04-course-detail.png` | Enroll, bookmark, View Content buttons |
| WebView | `docs/screenshots/05-webview.png` | Embedded HTML course viewer |
| Profile | `docs/screenshots/06-profile.png` | Avatar, stats, preferences |
| Landscape | `docs/screenshots/07-landscape.png` | Optional — rotated course grid or profile |
| Offline banner | `docs/screenshots/08-offline.png` | Optional — airplane mode banner |
| Notification | `docs/screenshots/09-notification.png` | Optional — 5+ bookmarks milestone |

### Preview in README (after adding files)

```markdown
### Login
![Login](./docs/screenshots/01-login.png)

### Courses
![Courses](./docs/screenshots/03-courses.png)

### Course Detail
![Course Detail](./docs/screenshots/04-course-detail.png)

### WebView
![WebView](./docs/screenshots/05-webview.png)

### Profile
![Profile](./docs/screenshots/06-profile.png)
```

### How to capture

1. Run the app on an emulator or device.
2. Navigate to each screen.
3. Use the device screenshot shortcut or Android Studio **Camera** icon.
4. Save files using the names above.

---

## APK Build

### Cloud build (recommended)

```bash
npm install -g eas-cli
eas login
eas build:configure
eas build --platform android --profile preview
```

The `preview` profile in `eas.json` produces a downloadable **APK** (`buildType: "apk"`).

### Build profiles

| Profile | Output | Use case |
|---------|--------|----------|
| `preview` | APK | Sharing / assignment submission |
| `development` | Dev client APK | Native modules debugging |
| `production` | APK | Release-style build |

---

## Testing

```bash
npm test
```

Unit tests cover `courseMapper` (product → course mapping and search filtering).

```bash
npm run lint
```

Runs TypeScript in strict mode with no emit.

---

## Known Issues & Limitations

| Issue | Impact | Workaround |
|-------|--------|------------|
| **dummyjson CDN 404** | API `thumbnail` URLs on `cdn.dummyjson.com` often return 404 | App uses `picsum.photos` / `robohash.org` fallbacks per course |
| **Expo Go notifications** | Local notifications may behave differently than a dev/production build | Use EAS development build for full notification testing |
| **Avatar API** | `PATCH /users/avatar` may not persist on all FreeAPI deployments | Avatar saved locally and shown from device storage |
| **Email verification** | FreeAPI supports verification; app does not enforce verified email | Login works immediately after register |
| **24h reminder timing** | OS battery optimization can delay scheduled notifications | Expected on Android; not exact real-time |
| **Certificate pinning** | Not implemented | Out of scope for this assignment |
| **Web platform** | Notifications, SecureStore, some native APIs limited | Target platform is iOS/Android |

---

## Demo Video Checklist

Record a 3–5 minute walkthrough covering:

1. Register or login → close app → reopen (auto-login)
2. Browse courses, search, clear search, pull-to-refresh
3. Bookmark courses until 5+ (show notification permission + alert)
4. Open course detail → Enroll → View Course Content (WebView)
5. Profile: stats, toggle notifications, update avatar
6. Enable airplane mode → show offline banner
7. Optional: rotate device to show landscape layout

---

## API Endpoints Used

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/users/register` | Create account |
| POST | `/users/login` | Authenticate |
| POST | `/users/logout` | End session |
| GET | `/users/current-user` | Auto-login / profile |
| POST | `/users/refresh-token` | Refresh access token |
| PATCH | `/users/avatar` | Profile picture upload (multipart) |
| GET | `/public/randomproducts` | Course catalog data |
| GET | `/public/randomusers` | Instructor data |

---

## Tech Stack

- **Framework:** Expo SDK 54, React Native 0.81, TypeScript (strict)
- **Navigation:** Expo Router 6
- **Styling:** NativeWind v4 (Tailwind)
- **State:** Zustand 5
- **Forms:** React Hook Form + Zod
- **Lists:** @legendapp/list
- **Storage:** expo-secure-store, AsyncStorage
- **Native:** expo-notifications, expo-network, expo-image-picker, react-native-webview
- **Testing:** Jest, jest-expo

---

## License

This project was created as a developer assignment submission.
