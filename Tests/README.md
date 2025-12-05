# MTYS Role-Based Authorization Tests

This directory contains testing resources for the role-based authorization feature.

## Contents

### 1. ROLE_BASED_AUTH_TEST_GUIDE.md
Comprehensive manual testing guide covering:
- Backend API tests (Task 10.1)
- Frontend UI tests (Task 10.2)
- Integration tests (Task 10.3)

This document provides step-by-step testing procedures for all requirements.

### 2. MTYS_Role_Based_Auth.postman_collection.json
Postman collection for API testing with automated test scripts.

**How to use:**
1. Import the collection into Postman
2. Update the `baseUrl` variable to match your API endpoint
3. Run the collection to execute all API tests
4. Tests will automatically save tokens and verify responses

**Test Coverage:**
- Authentication with all three roles (Admin, Personel, Teknisyen)
- Role validation and error handling
- Kasa controller authorization
- Servis controller authorization
- SifirIslem controller authorization
- Tenant controller authorization

## Test Execution

### Manual Testing
Follow the procedures in `ROLE_BASED_AUTH_TEST_GUIDE.md` to manually test:
- Login screen role selection
- Sidebar navigation filtering
- Protected route access
- Dashboard content filtering
- API endpoint authorization

### API Testing with Postman
1. Import `MTYS_Role_Based_Auth.postman_collection.json`
2. Set up test users in your database (see Test Data Requirements below)
3. Run the entire collection or individual folders
4. Review test results in Postman

### Automated Testing (Future)
For future implementation, consider:
- **Backend**: xUnit + Moq for unit tests
- **Frontend**: Vitest + React Testing Library
- **E2E**: Playwright or Cypress

## Test Data Requirements

Create these test users in your database:

```javascript
// Admin User
{
  "email": "admin@test.com",
  "password": "Admin123!", // Will be hashed
  "rol": "Admin",
  "ad": "Test",
  "soyad": "Admin",
  "tenantId": "test-tenant-1"
}

// Personel User
{
  "email": "personel@test.com",
  "password": "Personel123!", // Will be hashed
  "rol": "Personel",
  "ad": "Test",
  "soyad": "Personel",
  "tenantId": "test-tenant-1"
}

// Teknisyen User
{
  "email": "teknisyen@test.com",
  "password": "Teknisyen123!", // Will be hashed
  "rol": "Teknisyen",
  "ad": "Test",
  "soyad": "Teknisyen",
  "tenantId": "test-tenant-1"
}
```

## Requirements Coverage

All tests map to specific requirements from the requirements document:

### Backend Requirements
- 1.3, 1.4: Role validation during login
- 2.2, 5.4: Admin-only controller access
- 3.5: Personel/Admin SifirIslem access
- 4.3, 4.4, 4.5: Servis controller role-based access
- 5.1, 5.2: JWT token role claims

### Frontend Requirements
- 1.1, 1.2: Login screen role selection
- 2.1, 3.1, 4.1: Sidebar navigation filtering
- 2.5, 3.6, 4.7: Permission checking and route protection
- 6.1, 6.2, 6.3: Dashboard role-based content
- 7.1, 7.2: Role badge display

## Test Results

Use the test results template in `ROLE_BASED_AUTH_TEST_GUIDE.md` to document your testing outcomes.

## Notes

- All tests assume a working MongoDB instance with test data
- Backend API must be running on the configured baseUrl
- Frontend must be running for UI tests
- Ensure test tenant is active in the database
