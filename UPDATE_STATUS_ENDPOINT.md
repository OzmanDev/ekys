# PUT /v1/verification/status - Update Document Status

## Overview
Endpoint to update the verification status of a user's KYC submission. Allows admin or system to approve, reject, or request manual review of submitted documents.

## Endpoint Details

### Request
```
PUT /v1/verification/status
Authorization: Bearer <access_token>
Content-Type: application/json
```

### Request Body
```json
{
  "status": "APPROVED" | "REJECTED" | "MANUAL_REVIEW" | "IN_PROGRESS" | "NOT_STARTED",
  "reasons": ["Reason 1", "Reason 2"]  // Optional, required for REJECTED/MANUAL_REVIEW
}
```

### Valid Status Values
- **APPROVED**: Document passes all checks
- **REJECTED**: Document fails verification with specific reasons
- **MANUAL_REVIEW**: Requires human review with notes
- **IN_PROGRESS**: Currently under review
- **NOT_STARTED**: Document not yet submitted

### Response (200 OK)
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

## Examples

### Approve User
```bash
curl -X PUT http://localhost:3000/v1/verification/status \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status": "APPROVED", "reasons": []}'
```

### Reject with Reasons
```bash
curl -X PUT http://localhost:3000/v1/verification/status \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "REJECTED",
    "reasons": [
      "Document not clearly visible",
      "Missing signature",
      "Document expired"
    ]
  }'
```

### Request Manual Review
```bash
curl -X PUT http://localhost:3000/v1/verification/status \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "MANUAL_REVIEW",
    "reasons": ["Additional verification needed for address verification"]
  }'
```

## Error Responses

### 400 - Invalid Status
```json
{
  "error": {
    "code": "INVALID_STATUS",
    "message": "Status must be one of: NOT_STARTED, IN_PROGRESS, APPROVED, REJECTED, MANUAL_REVIEW",
    "details": {}
  }
}
```

### 400 - Invalid Reasons
```json
{
  "error": {
    "code": "INVALID_REASONS",
    "message": "Reasons must be an array",
    "details": {}
  }
}
```

### 401 - Unauthorized
```json
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Missing or invalid access token",
    "details": {}
  }
}
```

## Frontend Integration

### Using React/Zustand
```typescript
import { useVerificationStore } from '@/presentation/stores/verificationStore';

function ApproveUserComponent() {
  const { updateStatus, loading, status } = useVerificationStore();

  const handleApprove = async () => {
    await updateStatus('APPROVED', []);
    console.log('User approved with status:', status);
  };

  const handleReject = async () => {
    await updateStatus('REJECTED', [
      'Document not clear',
      'Missing signature'
    ]);
  };

  return (
    <div>
      <button onClick={handleApprove} disabled={loading}>
        Approve
      </button>
      <button onClick={handleReject} disabled={loading}>
        Reject
      </button>
    </div>
  );
}
```

## Related Endpoints
- `GET /v1/verification/status` - Get current verification status
- `GET /v1/verification/submissions` - Get submission history

## Test Coverage
- ✅ Update to APPROVED status
- ✅ Update to REJECTED status with reasons
- ✅ Update to MANUAL_REVIEW status
- ✅ Invalid status validation
- ✅ Invalid reasons format validation
- ✅ Authentication required (401 without token)
