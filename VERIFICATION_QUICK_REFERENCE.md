# Quick Reference: Verification Status Endpoints

## Overview
Three complementary endpoints for managing user verification status:

| Endpoint | Method | Purpose | Auth Required |
|----------|--------|---------|---|
| `/v1/verification/status` | GET | Fetch current verification status | ✅ |
| `/v1/verification/submissions` | GET | List all user submissions | ✅ |
| `/v1/verification/status` | PUT | Update verification status | ✅ |

---

## 1. GET /v1/verification/status - Check Status

### Use Case
View the current KYC verification status of the authenticated user.

### cURL
```bash
curl -X GET http://localhost:3000/v1/verification/status \
  -H "Authorization: Bearer $TOKEN"
```

### Response
```json
{
  "status": "IN_PROGRESS",
  "updatedAt": "2024-01-15T10:30:00.000Z",
  "details": {
    "reasons": []
  }
}
```

---

## 2. GET /v1/verification/submissions - View History

### Use Case
Retrieve all KYC submissions made by the user, including details and current status.

### cURL
```bash
curl -X GET http://localhost:3000/v1/verification/submissions \
  -H "Authorization: Bearer $TOKEN"
```

### Response
```json
{
  "userId": "USR-001",
  "userStatus": "IN_PROGRESS",
  "submissions": [
    {
      "id": "2024-01-15T10:30:00.000Z",
      "profile": { "fullName": "Jane Doe", ... },
      "document": { "type": "passport", "number": "AB1234567" },
      "address": { "address": "123 Main St", ... },
      "consents": { "termsAccepted": true },
      "submittedAt": "2024-01-15T10:30:00.000Z",
      "status": "IN_PROGRESS"
    }
  ],
  "submissionCount": 1
}
```

---

## 3. PUT /v1/verification/status - Update Status

### Use Case
Update the verification status (typically by admin/backend system).

### Status Values
| Status | Meaning |
|--------|---------|
| `APPROVED` | Document passes all checks ✅ |
| `REJECTED` | Document fails verification ❌ |
| `MANUAL_REVIEW` | Requires human review 👤 |
| `IN_PROGRESS` | Currently under review ⏳ |
| `NOT_STARTED` | Not yet submitted ⭕ |

### cURL Examples

**Approve**
```bash
curl -X PUT http://localhost:3000/v1/verification/status \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status": "APPROVED", "reasons": []}'
```

**Reject**
```bash
curl -X PUT http://localhost:3000/v1/verification/status \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "REJECTED",
    "reasons": ["Document not clear", "Missing signature"]
  }'
```

**Request Manual Review**
```bash
curl -X PUT http://localhost:3000/v1/verification/status \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "MANUAL_REVIEW",
    "reasons": ["Needs additional verification"]
  }'
```

### Response
```json
{
  "message": "Verification status updated successfully",
  "verification": {
    "status": "APPROVED",
    "updatedAt": "2024-01-15T10:35:00.000Z",
    "details": {
      "reasons": []
    }
  }
}
```

---

## Mobile App Usage

### Get Status
```typescript
import { useVerificationStore } from '@/presentation/stores/verificationStore';

const { status, fetch } = useVerificationStore();
await fetch(); // Fetch status
console.log(status); // "IN_PROGRESS"
```

### Get Submissions
```typescript
const { submissions, fetchSubmissions } = useVerificationStore();
await fetchSubmissions();
console.log(submissions); // Array of submissions
```

### Update Status
```typescript
const { updateStatus } = useVerificationStore();
await updateStatus('APPROVED', []);
```

---

## Error Codes

| Code | Meaning |
|------|---------|
| `401` | Missing/invalid access token |
| `400 INVALID_STATUS` | Invalid status value |
| `400 INVALID_REASONS` | Reasons must be array |

---

## Testing

### API Tests
```bash
cd api && npm run test
# 32 tests passing ✓
```

### Mobile Tests
```bash
cd mobile && npm test
# 65 tests passing ✓
```

---

## Files Reference

| File | Purpose |
|------|---------|
| `api/src/routes/verification.routes.ts` | Route definitions |
| `api/src/controllers/verification.controller.ts` | Request handlers |
| `api/postman_collection.json` | Postman requests |
| `CURL_EXAMPLES.md` | cURL command examples |
| `UPDATE_STATUS_ENDPOINT.md` | Detailed endpoint docs |
| `mobile/src/presentation/stores/verificationStore.ts` | React state management |

---

## Common Workflows

### Workflow 1: Check Status & Get History
```bash
# Get current status
curl -X GET http://localhost:3000/v1/verification/status \
  -H "Authorization: Bearer $TOKEN"

# Get submission history
curl -X GET http://localhost:3000/v1/verification/submissions \
  -H "Authorization: Bearer $TOKEN"
```

### Workflow 2: Process & Approve Submission
```bash
# Check submissions
curl -X GET http://localhost:3000/v1/verification/submissions \
  -H "Authorization: Bearer $TOKEN"

# Approve after review
curl -X PUT http://localhost:3000/v1/verification/status \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status": "APPROVED", "reasons": []}'
```

### Workflow 3: Reject & Request Resubmission
```bash
# Reject with specific reasons
curl -X PUT http://localhost:3000/v1/verification/status \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "REJECTED",
    "reasons": [
      "Document quality too low",
      "Please provide clear photos"
    ]
  }'

# User can then check status & resubmit
```
