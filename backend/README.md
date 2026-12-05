# Backend API

Separate Express/TypeScript API for the Expo app. MongoDB credentials and JWT secrets belong only in this backend's environment, never in Expo config or client code.

## Setup

1. Use Node.js 20.19+.
2. From this directory, run `npm install`.
3. Copy `.env.example` to `.env` and fill in `MONGODB_URI` and a unique random `JWT_SECRET` (at least 32 characters).
4. Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and `SMTP_FROM` so the API can send verification codes.
5. In MongoDB Atlas, allow network access from the machine or hosting service running this API.
6. Run `npm run dev`; health check is at `http://localhost:3000/api/health`.

## Account flow

All request and response bodies are JSON except the profile photo upload. Validation errors return HTTP 400. The API never returns password hashes or OTPs.

1. `POST /api/auth/request-code` with `{ "fullName", "dateOfBirth": "YYYY-MM-DD", "email", "password" }`. Password must be at least 8 characters. Sends a six-digit OTP that expires in 10 minutes; wait 60 seconds before requesting another.
2. `POST /api/auth/verify-code` with `{ "email", "code": "123456" }`. Allows at most five attempts. Returns `{ "token", "user" }` after creating the verified account.
3. Send `Authorization: Bearer <token>` to the profile endpoints. `POST /api/profile/photo` accepts multipart form data with an image field named `photo` (JPEG, PNG, or WebP, up to 5 MB). Its response contains a relative `profileImageUrl`; prefix it with the API base URL when displaying it in Expo.
4. `PUT /api/profile/onboarding` with `{ "displayName", "city", "preferredLanguages": [], "interests": [], "sessionPreferences": [], "intro" }`. Saves profile data and sets `onboardingComplete`.
5. `POST /api/auth/login` with `{ "email", "password" }`. Returns `{ "token", "user" }`. `GET /api/profile/me` returns the current user's profile.

## Forgot password

1. `POST /api/auth/forgot-password` with `{ "email" }`. If the account exists, emails a six-digit reset code. The response is intentionally the same for known and unknown email addresses.
2. `POST /api/auth/reset-password` with `{ "email", "code", "newPassword" }`. The code expires in 10 minutes, allows up to five attempts, and the new password must be at least 8 characters. The response confirms the reset; the user can then log in with the new password.

Profile images are stored locally in `backend/uploads` for development, and that directory is git-ignored. For production, replace local storage with a persistent object store. For a physical device, use your computer's LAN IP instead of `localhost` as the API base URL.
