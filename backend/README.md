# Backend API

Separate Express/TypeScript API for the Expo app. MongoDB credentials and JWT secrets belong only in this backend's environment, never in Expo config or client code.

## Setup

1. Use Node.js 20.19+.
2. From this directory, run `npm install`.
3. Copy `.env.example` to `.env` and fill in `MONGODB_URI` and a unique random `JWT_SECRET` (at least 32 characters).
4. In MongoDB Atlas, allow network access from the machine or hosting service running this API.
5. Run `npm run dev`; health check is at `http://localhost:3000/api/health`.

The Expo app will later call this API using its HTTP URL. For a physical device, use your computer's LAN IP instead of `localhost`. Only the health route exists so far; application APIs can be added next.
