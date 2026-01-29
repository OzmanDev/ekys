# eKYC Mobile Onboarding

End-to-end eKYC onboarding flow with a React Native (Expo) mobile app and a Node.js/Express API. Users can log in, complete a multi-step onboarding form, submit data, and track verification status.

## Repo layout
- `api/`: Express + TypeScript backend
- `mobile/`: Expo React Native app
- `requirements.md`: Product and technical requirements

## Prerequisites
- Node.js 18+ (or newer)
- npm
- Expo Go app for running on a physical device (optional)

## Quick start

### 1) API
```bash
cd api
npm install
npm run dev
```

By default the API runs on port `3000`. You can override with:
- `PORT` (default: 3000)
- `JWT_SECRET` (default: `ekyc-dev-secret-key`)

#### Demo credentials
The in-memory store seeds two users:
- `jane.doe@example.com` / `password123`
- `john.smith@example.com` / `password123`

#### API tests
```bash
cd api
npm test
```

### 2) Mobile app
```bash
cd mobile
npm install
npm start
```

Run on a simulator or device:
```bash
npm run ios
# or
npm run android
```

The mobile app uses `http://localhost:3000` in development. If you run the app on a physical device, update the base URL to your machine’s LAN IP in:
- `mobile/src/core/constants/index.ts`

#### Mobile tests
```bash
cd mobile
npm test
```

## Notes
- The backend uses an in-memory store; data resets on restart.
- A Postman collection is available at `api/postman_collection.json`.

