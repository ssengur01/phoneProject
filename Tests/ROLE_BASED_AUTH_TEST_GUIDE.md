# Role-Based Authorization Testing Guide

This document provides comprehensive testing procedures for the role-based authorization feature in MTYS.

## Test Coverage

### Backend API Tests (Task 10.1)
Requirements: 1.3, 1.4, 2.2, 3.5, 4.3, 4.4, 4.5, 5.1, 5.2, 5.4

### Frontend UI Tests (Task 10.2)
Requirements: 1.1, 1.2, 1.5, 2.1, 2.5, 3.1, 3.6, 4.1, 4.7, 6.1, 6.2, 6.3, 7.1, 7.2

### Integration Tests (Task 10.3)
Requirements: All requirements

---

## 1. Backend API Tests

### 1.1 Authentication & Role Validation Tests

#### Test 1.1.1: Login with Valid Role Match
**Requirement**: 1.3, 5.1
**Steps**:
1. POST to `/api/auth/login` with:
   ```json
   {
     "email": "admin@test.com",
     "password": "validpassword",
     "role": "Admin"
   }
   ```
2. Verify response status: 200 OK
3. Verify response contains JWT token
4. Decode JWT and verify role claim equals "Admin"

**Expected**: Successful login with valid token containing correct role

#### Test 1.1.2: Login with Invalid Role Match
**Requirement**: 1.4, 5.2
**Steps**:
1. POST to `/api/auth/login` with:
   ```json
   {
     "email": "personel@test.com",
     "password": "validpassword",
     "role": "Admin"
   }
   ```
   (User's actual role is "Personel")
2. Verify response status: 401 Unauthorized
3. Verify error message contains "seçilen rol geçerli değil"

**Expected**: Login rejected with appropriate error message

#### Test 1.1.3: Login without Role Selection
**Requirement**: 1.3
**Steps**:
1. POST to `/api/auth/login` with:
   ```json
   {
     "email": "admin@test.com",
     "password": "validpassword",
     "role": ""
   }
   ```
2. Verify response status: 400 Bad Request
3. Verify validation error for role field

**Expected**: Validation error indicating role is required

### 1.2 Controller Authorization Tests

#### Test 1.2.1: Admin Access to Kasa Controller
**Requirement**: 2.2, 5.4
**Steps**:
1. Login as Admin user
2. GET `/api/kasa` with Admin JWT token
3. Verify response status: 200 OK

**Expected**: Admin can access Kasa endpoints

#### Test 1.2.2: Personel Denied Access to Kasa Controller
**Requirement**: 2.2, 5.4
**Steps**:
1. Login as Personel user
2. GET `/api/kasa` with Personel JWT token
3. Verify response status: 403 Forbidden

**Expected**: Personel cannot access Kasa endpoints

#### Test 1.2.3: Teknisyen Denied Access to Kasa Controller
**Requirement**: 2.2, 5.4
**Steps**:
1. Login as Teknisyen user
2. GET `/api/kasa` with Teknisyen JWT token
3. Verify response status: 403 Forbidden

**Expected**: Teknisyen cannot access Kasa endpoints

#### Test 1.2.4: Admin Access to Tenant Controller
**Requirement**: 2.2, 5.4
**Steps**:
1. Login as Admin user
2. PUT `/api/tenant/{id}` with Admin JWT token
3. Verify response status: 200 OK

**Expected**: Admin can update tenant information

#### Test 1.2.5: Personel Denied Access to Tenant Controller
**Requirement**: 2.2, 5.4
**Steps**:
1. Login as Personel user
2. PUT `/api/tenant/{id}` with Personel JWT token
3. Verify response status: 403 Forbidden

**Expected**: Personel cannot update tenant information

#### Test 1.2.6: Servis Controller - Admin and Personel Create Access
**Requirement**: 4.3
**Steps**:
1. Login as Admin user
2. POST `/api/servis` with Admin JWT token
3. Verify response status: 200 OK
4. Login as Personel user
5. POST `/api/servis` with Personel JWT token
6. Verify response status: 200 OK

**Expected**: Both Admin and Personel can create servis records

#### Test 1.2.7: Servis Controller - Admin and Teknisyen Update Access
**Requirement**: 4.4
**Steps**:
1. Login as Admin user
2. PUT `/api/servis/{id}` with Admin JWT token
3. Verify response status: 200 OK
4. Login as Teknisyen user
5. PUT `/api/servis/{id}` with Teknisyen JWT token
6. Verify response status: 200 OK

**Expected**: Both Admin and Teknisyen can update servis records

#### Test 1.2.8: Servis Controller - All Roles Read Access
**Requirement**: 4.5
**Steps**:
1. Test GET `/api/servis` with Admin JWT token → 200 OK
2. Test GET `/api/servis` with Personel JWT token → 200 OK
3. Test GET `/api/servis` with Teknisyen JWT token → 200 OK

**Expected**: All roles can read servis records

#### Test 1.2.9: SifirIslem Controller - Admin and Personel Access
**Requirement**: 3.5
**Steps**:
1. Login as Admin user
2. POST `/api/sifirislem` with Admin JWT token → 200 OK
3. Login as Personel user
4. POST `/api/sifirislem` with Personel JWT token → 200 OK
5. Login as Teknisyen user
6. POST `/api/sifirislem` with Teknisyen JWT token → 403 Forbidden

**Expected**: Only Admin and Personel can access SifirIslem endpoints

### 1.3 JWT Token Tests

#### Test 1.3.1: Token Contains Role Claim
**Requirement**: 5.1
**Steps**:
1. Login with each role (Admin, Personel, Teknisyen)
2. Decode JWT token
3. Verify "role" claim exists
4. Verify role value matches selected role

**Expected**: JWT token contains correct role claim

#### Test 1.3.2: Token Validation
**Requirement**: 5.1
**Steps**:
1. Generate valid token
2. Validate token using JwtService.ValidateToken()
3. Verify returns true
4. Test with invalid token
5. Verify returns false

**Expected**: Token validation works correctly

---

## 2. Frontend UI Tests

### 2.1 Login Screen Tests

#### Test 2.1.1: Role Dropdown Renders
**Requirement**: 1.1
**Steps**:
1. Navigate to `/login`
2. Verify role dropdown is visible
3. Verify dropdown contains: Admin, Personel, Teknisyen

**Expected**: Role selection dropdown displays all three roles

#### Test 2.1.2: Role Selection Required
**Requirement**: 1.2
**Steps**:
1. Navigate to `/login`
2. Enter email and password
3. Leave role unselected
4. Click "Giriş Yap"
5. Verify error message: "Lütfen bir rol seçin"

**Expected**: Form validation prevents submission without role

#### Test 2.1.3: Role Validation Error Display
**Requirement**: 1.4
**Steps**:
1. Navigate to `/login`
2. Enter valid credentials with wrong role
3. Submit form
4. Verify error message displays: "Bu kullanıcı için seçilen rol geçerli değil"

**Expected**: Backend validation error is displayed to user

### 2.2 Sidebar Navigation Tests

#### Test 2.2.1: Admin Sidebar Shows All Modules
**Requirement**: 2.1
**Steps**:
1. Login as Admin
2. Verify sidebar shows:
   - Dashboard
   - Envanter
   - İkinci El
   - Servis Takip
   - Sıfır İşlemler
   - Kasa
   - Ayarlar

**Expected**: Admin sees all 7 modules in sidebar

#### Test 2.2.2: Personel Sidebar Shows Limited Modules
**Requirement**: 3.1
**Steps**:
1. Login as Personel
2. Verify sidebar shows:
   - Dashboard
   - Envanter
   - İkinci El
   - Sıfır İşlemler
3. Verify sidebar does NOT show:
   - Servis Takip
   - Kasa
   - Ayarlar

**Expected**: Personel sees only 4 authorized modules

#### Test 2.2.3: Teknisyen Sidebar Shows Minimal Modules
**Requirement**: 4.1
**Steps**:
1. Login as Teknisyen
2. Verify sidebar shows:
   - Dashboard
   - Servis Takip
3. Verify sidebar does NOT show:
   - Envanter
   - İkinci El
   - Sıfır İşlemler
   - Kasa
   - Ayarlar

**Expected**: Teknisyen sees only 2 authorized modules

#### Test 2.2.4: Role Badge Display
**Requirement**: 7.1, 7.2
**Steps**:
1. Login as Admin
2. Verify role badge shows "Admin" with appropriate color
3. Logout and login as Personel
4. Verify role badge shows "Personel" with appropriate color
5. Logout and login as Teknisyen
6. Verify role badge shows "Teknisyen" with appropriate color

**Expected**: Role badge displays correctly for each role

### 2.3 Protected Route Tests

#### Test 2.3.1: Unauthorized Route Access Redirects
**Requirement**: 3.6, 4.7
**Steps**:
1. Login as Personel
2. Manually navigate to `/kasa` via URL
3. Verify redirect to `/unauthorized`
4. Verify unauthorized page displays appropriate message

**Expected**: Unauthorized access is blocked and redirected

#### Test 2.3.2: Authorized Route Access Succeeds
**Requirement**: 3.6, 4.7
**Steps**:
1. Login as Admin
2. Navigate to `/kasa`
3. Verify page loads successfully

**Expected**: Authorized users can access their permitted routes

#### Test 2.3.3: Unauthenticated Access Redirects to Login
**Requirement**: 3.6
**Steps**:
1. Clear authentication (logout)
2. Navigate to `/dashboard`
3. Verify redirect to `/login`

**Expected**: Unauthenticated users are redirected to login

### 2.4 Dashboard Content Tests

#### Test 2.4.1: Admin Dashboard Shows All Cards
**Requirement**: 6.1
**Steps**:
1. Login as Admin
2. Navigate to `/dashboard`
3. Verify all stat cards are visible:
   - Envanter statistics
   - Satış statistics
   - Servis statistics
   - Kasa statistics

**Expected**: Admin sees all dashboard cards

#### Test 2.4.2: Personel Dashboard Shows Limited Cards
**Requirement**: 6.2
**Steps**:
1. Login as Personel
2. Navigate to `/dashboard`
3. Verify visible cards:
   - Envanter statistics
   - Satış statistics
4. Verify hidden cards:
   - Servis statistics
   - Kasa statistics

**Expected**: Personel sees only envanter and satış cards

#### Test 2.4.3: Teknisyen Dashboard Shows Servis Only
**Requirement**: 6.3
**Steps**:
1. Login as Teknisyen
2. Navigate to `/dashboard`
3. Verify visible cards:
   - Servis statistics
4. Verify hidden cards:
   - Envanter statistics
   - Satış statistics
   - Kasa statistics

**Expected**: Teknisyen sees only servis card

### 2.5 Auth Context Tests

#### Test 2.5.1: hasPermission Function
**Requirement**: 2.5
**Steps**:
1. Login as each role
2. Test hasPermission() for various modules
3. Verify returns true for authorized modules
4. Verify returns false for unauthorized modules

**Expected**: Permission checking works correctly

#### Test 2.5.2: Role Persistence
**Requirement**: 1.5, 7.2
**Steps**:
1. Login as Admin
2. Refresh page
3. Verify role is still "Admin"
4. Verify user remains authenticated

**Expected**: Role persists across page refreshes

---

## 3. Integration Tests (End-to-End)

### 3.1 Admin User Complete Flow

**Requirements**: All Admin requirements

**Steps**:
1. Navigate to login page
2. Select "Admin" role
3. Enter admin credentials
4. Submit login form
5. Verify redirect to dashboard
6. Verify all dashboard cards visible
7. Verify all sidebar menu items visible
8. Navigate to each module:
   - Dashboard → Success
   - Envanter → Success
   - İkinci El → Success
   - Servis Takip → Success
   - Sıfır İşlemler → Success
   - Kasa → Success
   - Ayarlar → Success
9. Test API calls from each module
10. Verify all operations succeed
11. Logout
12. Verify redirect to login

**Expected**: Admin has full system access

### 3.2 Personel User Complete Flow

**Requirements**: All Personel requirements

**Steps**:
1. Navigate to login page
2. Select "Personel" role
3. Enter personel credentials
4. Submit login form
5. Verify redirect to dashboard
6. Verify only envanter and satış cards visible
7. Verify only authorized sidebar items visible
8. Navigate to authorized modules:
   - Dashboard → Success
   - Envanter → Success
   - İkinci El → Success
   - Sıfır İşlemler → Success
9. Attempt to access unauthorized modules via URL:
   - /servis → Redirect to /unauthorized
   - /kasa → Redirect to /unauthorized
   - /ayarlar → Redirect to /unauthorized
10. Test API calls from authorized modules
11. Verify operations succeed
12. Logout

**Expected**: Personel has limited access as defined

### 3.3 Teknisyen User Complete Flow

**Requirements**: All Teknisyen requirements

**Steps**:
1. Navigate to login page
2. Select "Teknisyen" role
3. Enter teknisyen credentials
4. Submit login form
5. Verify redirect to dashboard
6. Verify only servis card visible
7. Verify only Dashboard and Servis Takip in sidebar
8. Navigate to authorized modules:
   - Dashboard → Success
   - Servis Takip → Success
9. Attempt to access unauthorized modules via URL:
   - /envanter → Redirect to /unauthorized
   - /ikinciel → Redirect to /unauthorized
   - /sifirislem → Redirect to /unauthorized
   - /kasa → Redirect to /unauthorized
   - /ayarlar → Redirect to /unauthorized
10. Test servis operations:
    - View servis records → Success
    - Update servis status → Success
    - Add servis işlem → Success
    - Create new servis → Should fail (403)
11. Logout

**Expected**: Teknisyen has minimal access (dashboard + servis only)

### 3.4 Role Switching Test

**Steps**:
1. Login as Admin
2. Verify full access
3. Logout
4. Login as same user but select "Personel" role
5. Verify login fails with role mismatch error
6. Login with correct role for user
7. Verify appropriate access level

**Expected**: Users cannot switch roles arbitrarily

### 3.5 Edge Cases

#### Test 3.5.1: Expired Token
**Steps**:
1. Login successfully
2. Wait for token expiration (or manually expire)
3. Attempt API call
4. Verify 401 Unauthorized
5. Verify redirect to login

**Expected**: Expired tokens are rejected

#### Test 3.5.2: Tampered Token
**Steps**:
1. Login successfully
2. Modify JWT token role claim manually
3. Attempt API call
4. Verify 401 Unauthorized

**Expected**: Tampered tokens are rejected

#### Test 3.5.3: Missing Role in Token
**Steps**:
1. Create token without role claim
2. Attempt API call
3. Verify 401 Unauthorized

**Expected**: Tokens without role are rejected

---

## Test Execution Checklist

### Backend Tests
- [ ] All authentication tests pass
- [ ] All controller authorization tests pass
- [ ] All JWT token tests pass
- [ ] All role validation tests pass

### Frontend Tests
- [ ] Login screen tests pass
- [ ] Sidebar navigation tests pass
- [ ] Protected route tests pass
- [ ] Dashboard content tests pass
- [ ] Auth context tests pass

### Integration Tests
- [ ] Admin complete flow passes
- [ ] Personel complete flow passes
- [ ] Teknisyen complete flow passes
- [ ] Role switching test passes
- [ ] All edge cases pass

---

## Test Data Requirements

### Test Users

```json
{
  "admin": {
    "email": "admin@test.com",
    "password": "Admin123!",
    "role": "Admin",
    "tenantId": "test-tenant-1"
  },
  "personel": {
    "email": "personel@test.com",
    "password": "Personel123!",
    "role": "Personel",
    "tenantId": "test-tenant-1"
  },
  "teknisyen": {
    "email": "teknisyen@test.com",
    "password": "Teknisyen123!",
    "role": "Teknisyen",
    "tenantId": "test-tenant-1"
  }
}
```

### Test Tenant

```json
{
  "id": "test-tenant-1",
  "firmaAdı": "Test Company",
  "aktifMi": true,
  "abonelikTipi": "Premium"
}
```

---

## Automated Testing Recommendations

For future automated testing implementation:

1. **Backend**: Use xUnit with Moq for unit tests
2. **Frontend**: Use Vitest + React Testing Library
3. **E2E**: Use Playwright or Cypress
4. **API Testing**: Use Postman collections or REST Client

---

## Test Results Template

```
Test Date: ___________
Tester: ___________
Environment: ___________

Backend API Tests: PASS / FAIL
- Authentication Tests: ___/___
- Authorization Tests: ___/___
- JWT Tests: ___/___

Frontend UI Tests: PASS / FAIL
- Login Tests: ___/___
- Navigation Tests: ___/___
- Route Protection Tests: ___/___
- Dashboard Tests: ___/___

Integration Tests: PASS / FAIL
- Admin Flow: PASS / FAIL
- Personel Flow: PASS / FAIL
- Teknisyen Flow: PASS / FAIL
- Edge Cases: ___/___

Overall Status: PASS / FAIL

Notes:
_________________________________
_________________________________
```
