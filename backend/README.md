# Backend API

Separate Express/TypeScript API for the Expo app. MongoDB credentials and JWT secrets belong only in this backend's environment, never in Expo config or client code.

## Setup

1. Use Node.js 20.19+.
2. From this directory, run `npm install`.
3. Copy `.env.example` to `.env` and fill in `MONGODB_URI` and a unique random `JWT_SECRET` (at least 32 characters).
4. Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and `SMTP_FROM` so the API can send verification codes.
5. Set `GEOAPIFY_API_KEY` to enable authenticated city and local-area suggestions in profile onboarding.
6. In MongoDB Atlas, allow network access from the machine or hosting service running this API.
7. Run `npm run dev`; health check is at `http://localhost:3000/api/health`.

## Account flow

All request and response bodies are JSON except the profile photo upload. Validation errors return HTTP 400. The API never returns password hashes, refresh-token hashes, or OTPs.

Access tokens expire after 15 minutes. Refresh tokens rotate on each refresh and last up to 30 days, with a 90-day maximum session lifetime. Reuse of a rotated refresh token revokes that session family. On web, set `X-Client-Platform: web`; the backend sets HttpOnly, SameSite=Lax access and refresh cookies, and the browser sends them with credentialed requests. On iOS/Android, send `X-Client-Platform: native`; the API returns access/refresh tokens, the app keeps the access token in memory and stores only the refresh token in Expo SecureStore. Production cookies are Secure when `NODE_ENV=production`.

1. `POST /api/auth/request-code` with `{ "fullName", "dateOfBirth": "YYYY-MM-DD", "email", "password" }`. Password must be at least 8 characters. Sends a six-digit OTP that expires in 10 minutes; wait 60 seconds before requesting another.
2. `POST /api/auth/verify-code` with `{ "email", "code": "123456" }`. Allows at most five attempts. Creates the account and starts an authenticated session.
3. `POST /api/auth/refresh` rotates the session. Native clients send `{ "refreshToken" }`; web clients send their cookies. `POST /api/auth/logout` revokes the refresh-token family and clears web cookies.
4. Authenticated profile requests use the access token as a native Bearer token, or web cookies. `POST /api/profile/photo` accepts multipart form data with an image field named `photo` (JPEG, PNG, or WebP, up to 5 MB). Its response contains a relative `profileImageUrl`; prefix it with the API base URL when displaying it in Expo.
5. `PUT /api/profile/onboarding` with `{ "displayName", "city", "preferredLanguages": [], "interests": [], "sessionPreferences": [], "intro" }`. Saves profile data and sets `onboardingComplete`.
6. `POST /api/auth/login` with `{ "email", "password" }` starts a session. `GET /api/profile/me` returns the current user's profile.

## City and area search

`GET /api/locations/search?q=<typed text>` returns up to six city or local-area suggestions for an authenticated user. It proxies Geoapify's locality autocomplete so the provider key stays on the backend. The Expo city field waits until two characters are entered and debounces requests. Set `GEOAPIFY_API_KEY` in `.env`; the suggestions include Geoapify and OpenStreetMap attribution.

## Forgot password

1. `POST /api/auth/forgot-password` with `{ "email" }`. If the account exists, emails a reset link with a random one-time token. The response is intentionally the same for known and unknown email addresses.
2. The link opens `PASSWORD_RESET_URL` with `?token=...`. The Expo app should route the `reset-password` path to a screen where the user enters a new password.
3. `POST /api/auth/reset-password` with `{ "token", "newPassword" }`. The token expires in 30 minutes and can be used once; the new password must be at least 8 characters. The response confirms the reset, after which the user can log in with the new password.

The default reset URL is `http://localhost:8081/reset-password` for local Expo web testing. For a deployed app or mobile deep link, set `PASSWORD_RESET_URL` to the matching web or app URL in the backend environment. The reset screen reads the `token` query parameter and submits it to the reset endpoint.

Profile images are stored locally in `backend/uploads` for development, and that directory is git-ignored. For production, replace local storage with a persistent object store. For a physical device, use your computer's LAN IP instead of `localhost` as the API base URL.
