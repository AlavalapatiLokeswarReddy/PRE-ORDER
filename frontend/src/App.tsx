import React, { Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { createTheme, ThemeProvider, CssBaseline, Box, Snackbar, Alert, CircularProgress } from '@mui/material';
import { AuthProvider, useAuth } from './context/AuthContext';
import { RoleProtectedRoute } from './components/RoleProtectedRoute';
import { CartProvider } from './context/CartContext';
import { CartDrawer } from './components/CartDrawer';
import { Navbar } from './components/Navbar';

const RestaurantListPage = React.lazy(() => import('./pages/RestaurantListPage').then((page) => ({ default: page.RestaurantListPage })));
const RestaurantDetailPage = React.lazy(() => import('./pages/RestaurantDetailPage').then((page) => ({ default: page.RestaurantDetailPage })));
const CustomerOrdersPage = React.lazy(() => import('./pages/CustomerOrdersPage').then((page) => ({ default: page.CustomerOrdersPage })));
const KitchenDashboardPage = React.lazy(() => import('./pages/KitchenDashboardPage').then((page) => ({ default: page.KitchenDashboardPage })));
const RoleSelectionPage = React.lazy(() => import('./pages/RoleSelectionPage').then((page) => ({ default: page.RoleSelectionPage })));
const StudentAuthPage = React.lazy(() => import('./pages/StudentAuthPage').then((page) => ({ default: page.StudentAuthPage })));
const StaffLoginPage = React.lazy(() => import('./pages/StaffLoginPage').then((page) => ({ default: page.StaffLoginPage })));
const AdminLoginPage = React.lazy(() => import('./pages/AdminLoginPage').then((page) => ({ default: page.AdminLoginPage })));
const StaffOrderDetailPage = React.lazy(() => import('./pages/StaffOrderDetailPage').then((page) => ({ default: page.StaffOrderDetailPage })));
const CartPage = React.lazy(() => import('./pages/CartPage').then((page) => ({ default: page.CartPage })));

const theme = createTheme({
  palette: {
    primary: {
      main: '#78350f',
      dark: '#54240a',
      light: '#a34b20',
    },
    secondary: {
      main: '#d85c25',
    },
    background: {
      default: '#fffaf4',
    },
  },
  typography: {
    fontFamily: '"DM Sans", "Segoe UI", "Roboto", "Arial", sans-serif',
    h1: { fontFamily: 'Manrope, "DM Sans", sans-serif', fontWeight: 800, letterSpacing: '-.055em' },
    h2: { fontFamily: 'Manrope, "DM Sans", sans-serif', fontWeight: 800, letterSpacing: '-.045em' },
    h3: { fontFamily: 'Manrope, "DM Sans", sans-serif', fontWeight: 800, letterSpacing: '-.035em' },
    button: {
      textTransform: 'none',
      fontWeight: 700,
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 10, minHeight: 40 },
        contained: { boxShadow: '0 6px 16px rgba(120,53,15,.12)' },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: { borderRadius: 16 },
      },
    },
    MuiPaper: {
      styleOverrides: {
        rounded: { borderRadius: 16 },
      },
    },
  },
  shape: {
    borderRadius: 10,
  },
});

// Inner component so it can use useAuth hook
const AppContent: React.FC = () => {
  const { toast, clearToast } = useAuth();
  const { pathname } = useLocation();
  const isStaffView = ['/kitchen', '/staff', '/admin'].some((route) => pathname.startsWith(route));

  return (
    <>
      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Navbar />
        {!isStaffView && <CartDrawer />}
        <Box sx={{ flexGrow: 1 }}>
          <Suspense fallback={<Box sx={{ minHeight: '50vh', display: 'grid', placeItems: 'center' }}><CircularProgress /></Box>}>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<RestaurantListPage />} />
            <Route path="/restaurants/:id" element={<RestaurantDetailPage />} />
            <Route path="/cart" element={<CartPage />} />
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
          </Suspense>
        </Box>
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
    </>
  );
};

export const App: React.FC = () => {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <CartProvider>
          <BrowserRouter>
            <AppContent />
          </BrowserRouter>
        </CartProvider>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
