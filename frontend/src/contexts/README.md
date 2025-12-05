# AuthContext Usage Guide

## Overview

The AuthContext provides authentication state and role-based permission control for the MTYS application.

## Setup

Wrap your application with the AuthProvider in your main entry point:

```jsx
import { AuthProvider } from './contexts/AuthContext';

function App() {
  return (
    <AuthProvider>
      {/* Your app components */}
    </AuthProvider>
  );
}
```

## Using the useAuth Hook

Import and use the `useAuth` hook in any component:

```jsx
import { useAuth } from '../contexts/AuthContext';

function MyComponent() {
  const { user, hasPermission, canAccess, logout } = useAuth();

  // Check if user has permission to access a module
  const canViewKasa = hasPermission('kasa');

  // Check if user can access a specific route
  const canAccessSettings = canAccess('/ayarlar');

  // Get user role
  const userRole = user?.rol; // 'Admin', 'Personel', or 'Teknisyen'

  return (
    <div>
      <p>Welcome, {user?.adSoyad} ({userRole})</p>
      {canViewKasa && <button>View Kasa</button>}
      <button onClick={logout}>Logout</button>
    </div>
  );
}
```

## Available Functions

### Authentication Functions

- `login(email, password, role)` - Login with email, password, and selected role
- `logout()` - Logout and clear user data

### Permission Functions

- `hasPermission(module)` - Check if user has permission to access a module
  - Example: `hasPermission('kasa')` returns true if user can access Kasa module

- `canAccess(route)` - Check if user can access a specific route
  - Example: `canAccess('/ayarlar')` returns true if user can access Settings page

- `getAvailableModules()` - Get all modules available to the current user
  - Returns: Array of module identifiers like `['dashboard', 'envanter', 'servis']`

- `getUserRole()` - Get the current user's role
  - Returns: 'Admin', 'Personel', 'Teknisyen', or null

### State Properties

- `user` - Current user object with role information
- `tenant` - Current tenant information
- `token` - JWT authentication token
- `isAuthenticated` - Boolean indicating if user is logged in

## Module Identifiers

Use these module identifiers with `hasPermission()`:

- `'dashboard'` - Dashboard module
- `'envanter'` - Envanter (Inventory) module
- `'ikinciel'` - İkinci El (Second Hand) module
- `'servis'` - Servis (Service) module
- `'sifirislem'` - Sıfır İşlemler (Zero Operations) module
- `'kasa'` - Kasa (Cash Register) module
- `'ayarlar'` - Ayarlar (Settings) module

## Role Permissions

### Admin
- Full access to all modules

### Personel
- Dashboard, Envanter, İkinci El, Sıfır İşlemler

### Teknisyen
- Dashboard, Servis

## Example: Conditional Rendering

```jsx
import { useAuth } from '../contexts/AuthContext';
import { MODULES } from '../config/permissions';

function Sidebar() {
  const { hasPermission, getUserRole } = useAuth();
  const role = getUserRole();

  return (
    <nav>
      <h3>Role: {role}</h3>
      
      {hasPermission(MODULES.DASHBOARD) && (
        <Link to="/dashboard">Dashboard</Link>
      )}
      
      {hasPermission(MODULES.ENVANTER) && (
        <Link to="/envanter">Envanter</Link>
      )}
      
      {hasPermission(MODULES.KASA) && (
        <Link to="/kasa">Kasa</Link>
      )}
      
      {hasPermission(MODULES.AYARLAR) && (
        <Link to="/ayarlar">Settings</Link>
      )}
    </nav>
  );
}
```

## Example: Route Protection

```jsx
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

function ProtectedRoute({ children, requiredModule }) {
  const { isAuthenticated, hasPermission } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requiredModule && !hasPermission(requiredModule)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}
```
