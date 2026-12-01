import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { createTheme, ThemeProvider, CssBaseline, Box, Snackbar, Alert } from '@mui/material';
import { AuthProvider, useAuth } from './context/AuthContext';
import { RoleProtectedRoute } from './components/RoleProtectedRoute';
import { CartProvider } from './context/CartContext';
import { CartDrawer } from './components/CartDrawer';
import { Navbar } from './components/Navbar';
import { RestaurantListPage } from './pages/RestaurantListPage';
import { RestaurantDetailPage } from './pages/RestaurantDetailPage';
import { CustomerOrdersPage } from './pages/CustomerOrdersPage';
import { KitchenDashboardPage } from './pages/KitchenDashboardPage';
import { RoleSelectionPage } from './pages/RoleSelectionPage';
import { StudentAuthPage } from './pages/StudentAuthPage';
import { StaffLoginPage } from './pages/StaffLoginPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { DevRoleSwitcher } from './components/DevRoleSwitcher';
import { StaffOrderDetailPage } from './pages/StaffOrderDetailPage';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1e3c72',
      dark: '#14274e',
      light: '#3a6073',
    },
    secondary: {
      main: '#ff6f00',
    },
    background: {
      default: '#f8fafc',
    },
  },
  typography: {
    fontFamily: '"Plus Jakarta Sans", "Roboto", "Helvetica", "Arial", sans-serif',
    button: {
      textTransform: 'none',
      fontWeight: 600,
    },
  },
  shape: {
    borderRadius: 10,
  },
});

// Inner component so it can use useAuth hook
const AppContent: React.FC = () => {
  const { toast, clearToast, isStudentAuthenticated } = useAuth();
  const isStaffView =
    typeof window !== 'undefined' &&
    (window.location.pathname.startsWith('/kitchen') ||
      window.location.pathname.startsWith('/staff') ||
      window.location.pathname.startsWith('/admin'));

  return (
    <BrowserRouter>
      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Navbar />
        {!isStaffView && <CartDrawer />}
        <Box sx={{ flexGrow: 1 }}>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<RestaurantListPage />} />
            <Route path="/restaurants/:id" element={<RestaurantDetailPage />} />
            <Route path="/choose-role" element={<RoleSelectionPage />} />
            <Route path="/student/auth" element={<StudentAuthPage />} />
            <Route path="/login" element={<RoleSelectionPage />} />
            <Route path="/staff/login" element={<StaffLoginPage />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/restaurant/login" element={<Navigate to="/staff/login" replace />} />
            <Route path="/register" element={<Navigate to="/student/auth?mode=signup" replace />} />

            {/* Student-protected routes */}
            <Route
              path="/orders"
              element={
                <RoleProtectedRoute requiredRole="student">
                  <CustomerOrdersPage />
                </RoleProtectedRoute>
              }
            />

            {/* Staff-protected routes */}
            <Route
              path="/kitchen"
              element={
                <RoleProtectedRoute requiredRole="staff">
                  <KitchenDashboardPage />
                </RoleProtectedRoute>
              }
            />
            <Route
              path="/staff/orders/:orderId"
              element={
                <RoleProtectedRoute requiredRole="staff">
                  <StaffOrderDetailPage />
                </RoleProtectedRoute>
              }
            />

            {/* Catch-all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Box>
        {/* Development-only quick role switcher */}
        <DevRoleSwitcher />
      </Box>

      {/* Global toast notifications */}
      <Snackbar
        open={!!toast}
        autoHideDuration={4000}
        onClose={clearToast}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          onClose={clearToast}
          severity={toast?.severity || 'info'}
          variant="filled"
          sx={{ width: '100%', fontWeight: 600 }}
        >
          {toast?.message}
        </Alert>
      </Snackbar>
    </BrowserRouter>
  );
};

export const App: React.FC = () => {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <CartProvider>
          <AppContent />
        </CartProvider>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
