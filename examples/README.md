# API Examples

This directory contains example requests and API documentation for the Business Analytics API.

## Files

### `api-examples.http`
REST Client format examples that can be used with:
- VS Code REST Client extension
- IntelliJ IDEA HTTP Client
- JetBrains HTTP Client

**Usage:**
1. Install REST Client extension in VS Code
2. Open `api-examples.http`
3. Click "Send Request" above each request

### `postman-collection.json`
Complete Postman collection with all API endpoints.

**Usage:**
1. Open Postman
2. Click Import
3. Select `postman-collection.json`
4. Set the `base_url` variable to your API URL (default: `http://localhost:3000`)

## Quick Start

### Using REST Client (VS Code)

1. Install the [REST Client](https://marketplace.visualstudio.com/items?itemName=humao.rest-client) extension
2. Open `api-examples.http`
3. Update the base URL if needed
4. Click "Send Request" above any request

### Using Postman

1. Import `postman-collection.json` into Postman
2. Set the `base_url` environment variable
3. Start making requests!

### Using cURL

```bash
# Health Check
curl http://localhost:3000/health

# Get Net Sales
curl -X POST http://localhost:3000/api/sales/net-sales \
  -H "Content-Type: application/json" \
  -d '{
    "store_id": "store-123",
    "branch_ids": ["branch-1"],
    "search_periods": [
      {
        "start_date": "2024-01-01T00:00:00Z",
        "end_date": "2024-01-31T23:59:59Z"
      }
    ]
  }'
```

## Interactive API Documentation

For the best experience, use the Swagger UI:

1. Start the application: `npm run start:dev`
2. Open browser: `http://localhost:3000/api-docs`
3. Explore and test all endpoints interactively

## Example Scenarios

### Scenario 1: Get Sales Metrics for Last Month

```http
POST http://localhost:3000/api/sales/net-sales
Content-Type: application/json

{
  "store_id": "store-123",
  "branch_ids": ["branch-1", "branch-2"],
  "search_periods": [
    {
      "start_date": "2024-01-01T00:00:00Z",
      "end_date": "2024-01-31T23:59:59Z"
    }
  ]
}
```

### Scenario 2: Compare Multiple Periods

```http
POST http://localhost:3000/api/orders/total-orders
Content-Type: application/json

{
  "store_id": "store-123",
  "branch_ids": ["branch-1"],
  "search_periods": [
    {
      "start_date": "2024-01-01T00:00:00Z",
      "end_date": "2024-01-31T23:59:59Z"
    },
    {
      "start_date": "2024-02-01T00:00:00Z",
      "end_date": "2024-02-29T23:59:59Z"
    }
  ]
}
```

### Scenario 3: Get Top Performing Branches

```http
POST http://localhost:3000/api/sales/top-branches
Content-Type: application/json

{
  "store_id": "store-123",
  "branch_ids": ["branch-1", "branch-2", "branch-3"],
  "search_period": {
    "start_date": "2024-01-01T00:00:00Z",
    "end_date": "2024-01-31T23:59:59Z"
  }
}
```

## Error Handling

All endpoints return appropriate HTTP status codes:
- `200 OK` - Successful request
- `400 Bad Request` - Invalid input
- `500 Internal Server Error` - Server error

Error responses follow this format:
```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "error": "Bad Request"
}
```

## Notes

- All dates should be in ISO 8601 format (e.g., `2024-01-01T00:00:00Z`)
- `branch_ids` can be an empty array to get data for all branches
- Multiple `search_periods` can be provided for comparison
- All endpoints require `Content-Type: application/json` header

