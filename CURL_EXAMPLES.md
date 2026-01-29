# cURL Examples for eKYC API Verification Submissions

## Get Verification Submissions

### Basic Request (with placeholder token)
```bash
curl -X GET http://localhost:3000/v1/verification/submissions \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json"
```

### With Pretty JSON Output
```bash
curl -X GET http://localhost:3000/v1/verification/submissions \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  | jq .
```

### Complete Workflow (Login → Get Submissions)
```bash
# 1. Login and store the access token
ACCESS_TOKEN=$(curl -s -X POST http://localhost:3000/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "jane.doe@example.com", "password": "password123"}' \
  | jq -r '.accessToken')

echo "Access Token: $ACCESS_TOKEN"

# 2. Get verification submissions
curl -X GET http://localhost:3000/v1/verification/submissions \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  | jq .
```

### Store Response to File
```bash
curl -X GET http://localhost:3000/v1/verification/submissions \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -o submissions_response.json

# View the file
cat submissions_response.json | jq .
```

### Verbose Output (for debugging)
```bash
curl -v -X GET http://localhost:3000/v1/verification/submissions \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json"
```

## Update Verification Status

### Approve a User
```bash
curl -X PUT http://localhost:3000/v1/verification/status \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status": "APPROVED", "reasons": []}'
```

### Reject with Reasons
```bash
curl -X PUT http://localhost:3000/v1/verification/status \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "REJECTED",
    "reasons": ["Document not clear", "Missing signature"]
  }'
```

### Request Manual Review
```bash
curl -X PUT http://localhost:3000/v1/verification/status \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status": "MANUAL_REVIEW", "reasons": ["Additional verification needed"]}'
```

### Complete Workflow (Login → Update Status)
```bash
# 1. Login and store the access token
ACCESS_TOKEN=$(curl -s -X POST http://localhost:3000/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "jane.doe@example.com", "password": "password123"}' \
  | jq -r '.accessToken')

echo "Access Token: $ACCESS_TOKEN"

# 2. Update verification status
curl -X PUT http://localhost:3000/v1/verification/status \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status": "APPROVED", "reasons": []}' \
  | jq .
```

## Response Examples

### Get Submissions Response

```json
{
  "userId": "USR-001",
  "userStatus": "IN_PROGRESS",
  "submissions": [
    {
      "id": "2024-01-15T10:30:00.000Z",
      "profile": {
        "fullName": "Jane Doe",
        "dateOfBirth": "1990-01-15",
        "nationality": "US"
      },
      "document": {
        "type": "passport",
        "number": "AB1234567"
      },
      "address": {
        "address": "123 Main St",
        "city": "New York",
        "country": "US"
      },
      "consents": {
        "termsAccepted": true
      },
      "submittedAt": "2024-01-15T10:30:00.000Z",
      "status": "IN_PROGRESS"
    }
  ],
  "submissionCount": 1
}
```

### Update Status Response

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

## Error Responses

### 401 Unauthorized (Missing Token)
```bash
curl -X GET http://localhost:3000/v1/verification/submissions
# Response: 401 Unauthorized
```

### 401 Unauthorized (Invalid Token)
```bash
curl -X GET http://localhost:3000/v1/verification/submissions \
  -H "Authorization: Bearer invalid_token"
# Response: 401 Unauthorized
```

### 400 Invalid Status
```bash
curl -X PUT http://localhost:3000/v1/verification/status \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status": "INVALID_STATUS"}'
# Response: 400 Bad Request
# Error: "Status must be one of: NOT_STARTED, IN_PROGRESS, APPROVED, REJECTED, MANUAL_REVIEW"
```

### 400 Invalid Reasons Format
```bash
curl -X PUT http://localhost:3000/v1/verification/status \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status": "REJECTED", "reasons": "not an array"}'
# Response: 400 Bad Request
# Error: "Reasons must be an array"
```
