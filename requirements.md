# eKYC Mobile Onboarding – Requirements

## Overview
- **Platform**:
  - Mobile: Expo React Native
  - Backend: Node.js + Express
- **Language**: TypeScript (mobile + backend)
- **Approach**: TDD preferred
- **Goal**: Mobile eKYC onboarding with server-backed verification status

---

## architecture
### API
- model, route, controller, middleware

### Mobile
- clean architecture

---

## packages
### API
- jsonwebtoken
- uuid
- helmet
- cros

### Mobile
- zustand
- storage: asyncStorage + secure-store
- react-navigation/native + react-navigation/native-stack

---

## Product Scope
Build an end-to-end eKYC onboarding flow where users:
- Login
- Complete a multi-step onboarding
- Submit data to backend
- Track verification status

---

## Mobile Requirements

### Screens
- **Login**
  - Email + password
  - Calls `/v1/auth/login`
- **Home**
  - User info (`/v1/me`)
  - Verification status (`/v1/verification/status`)
  - Entry point to onboarding
- **Onboarding (Multi-step)**
  1. Profile (name, DOB, nationality)
  2. Document (type, number)
  3. Address (address, city, country)
  4. Consents (terms)
  5. Review & Submit
- **Settings**
  - Theme toggle (light / dark)

### Navigation Rules
- Unauthenticated → Login only
- Authenticated → Home / Onboarding / Settings
- Session expired → force logout + clear UX message

---

## Mobile State Management
- **Auth State**
  - `logged_out | logging_in | logged_in | refreshing | expired`
- **Theme State**
  - `light | dark` (token-based)
- **Onboarding State**
  - draft + currentStep
  - `idle | submitting | success | error`
- **Verification State**
  - cached backend status

### Persistence
- Persist:
  - Theme
  - Onboarding draft + step
- Session persistence optional (secure storage if used)

---
## Testing Expectations
## test cases
	•	API tests for login + submit validation
	•	Mobile tests for onboarding draft sync or session refresh logic

## API
- vitest
- supertest

## Mobile
- jest
- react native testing library

---

## Backend Requirements

### API Endpoints
- `POST /v1/auth/login`
- `POST /v1/auth/refresh`
- `GET /v1/me`
- `POST /v1/onboarding/submit`
- `GET /v1/verification/status`

### Data Models
```json
User {
  "id": "USR-001",
  "email": "jane.doe@example.com",
  "fullName": "Jane Doe"
}

Session {
  "accessToken": "...",
  "refreshToken": "...",
  "expiresAt": "ISO_DATE"
}

VerificationStatus {
  "status": "NOT_STARTED | IN_PROGRESS | APPROVED | REJECTED | MANUAL_REVIEW",
  "updatedAt": "ISO_DATE",
  "details": { "reasons": [] }
}

Error Format (mandatory)

{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input",
    "details": {
      "fieldErrors": {
        "profile.fullName": "Required"
      }
    }
  }
}

Rules:
	•	No stack traces
	•	No PII
	•	Stable error codes

⸻

Milestones

Milestone 1 – Core Flow
	•	API runs locally
	•	In-memory persistence
	•	Login → onboarding → submit → status
	•	Theme support
	•	Basic validation
	•	No crashes on happy path

Milestone 2 – Production Essentials
	•	Auth middleware + token expiry
	•	Refresh-then-retry (once)
	•	Strong validation + stable errors
	•	Route guards
	•	Tests for risky logic

Milestone 3 – Bonus
	•	Idempotent submit

⸻