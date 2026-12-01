import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box, Chip, Container, IconButton, Badge } from '@mui/material';
import { Link as RouterLink, useNavigate, useLocation } from 'react-router-dom';
import RestaurantMenuIcon from '@mui/icons-material/RestaurantMenu';
import ListAltIcon from '@mui/icons-material/ListAlt';
import KitchenIcon from '@mui/icons-material/Kitchen';
import LogoutIcon from '@mui/icons-material/Logout';
import LoginIcon from '@mui/icons-material/Login';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export const Navbar: React.FC = () => {
  const {
    studentUser,
    isStudentAuthenticated,
    staffUser,
    isStaffAuthenticated,
    logoutStudent,
    logoutStaff,
  } = useAuth();
  const { totalItems, setIsDrawerOpen } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const isStaffRoute =
    location.pathname.startsWith('/kitchen') ||
    location.pathname.startsWith('/staff') ||
    location.pathname.startsWith('/admin');

  const handleStudentLogout = () => {
    logoutStudent();
    navigate('/student/auth');
  };

  const handleStaffLogout = () => {
    logoutStaff();
    navigate('/staff/login');
  };

  const isAdmin = staffUser?.roles?.some((r) => r === 'ROLE_ADMIN' || r === 'ADMIN') ?? false;

  return (
    <AppBar position="sticky" sx={{ background: 'linear-gradient(90deg, #1e3c72 0%, #2a5298 100%)' }}>
      <Container maxWidth="lg">
        <Toolbar disableGutters>
          <RestaurantMenuIcon sx={{ display: 'flex', mr: 1, fontSize: 30 }} />
          <Typography
            variant="h6"
            noWrap
            component={RouterLink}
            to={isStaffRoute ? '/kitchen' : '/'}
            sx={{
              mr: 3,
              fontWeight: 800,
              letterSpacing: '.1rem',
              color: 'inherit',
              textDecoration: 'none',
            }}
          >
            Eat &amp; Go
          </Typography>

          <Box sx={{ flexGrow: 1, display: 'flex', gap: 1, alignItems: 'center' }}>
            {/* Customer Navigation */}
            {!isStaffRoute && (
              <>
                <Button
                  component={RouterLink}
                  to="/"
                  sx={{ my: 2, color: 'white', display: 'block', textTransform: 'none', fontWeight: 600 }}
                >
                  Restaurants
                </Button>

                {isStudentAuthenticated && (
                  <Button
                    component={RouterLink}
                    to="/orders"
                    startIcon={<ListAltIcon />}
                    sx={{ my: 2, color: 'white', display: 'flex', textTransform: 'none', fontWeight: 600 }}
                  >
                    My Orders
                  </Button>
                )}

                {/* Seamless Switch to Kitchen if Staff session is already active */}
                {isStaffAuthenticated && (
                  <Button
                    component={RouterLink}
                    to="/kitchen"
                    startIcon={<SwapHorizIcon />}
                    size="small"
                    sx={{
                      my: 2,
                      ml: 1,
                      color: '#ffcc80',
                      textTransform: 'none',
                      fontWeight: 700,
                      bgcolor: 'rgba(255, 204, 128, 0.15)',
                      border: '1px solid rgba(255, 204, 128, 0.3)',
                      borderRadius: 2,
                      px: 1.5,
                      '&:hover': { bgcolor: 'rgba(255, 204, 128, 0.25)' },
                    }}
                  >
                    Kitchen Portal
                  </Button>
                )}
              </>
            )}

            {/* Staff / Kitchen Navigation */}
            {isStaffRoute && (
              <>
                <Button
                  component={RouterLink}
                  to="/kitchen"
                  startIcon={<KitchenIcon />}
                  sx={{
                    my: 2,
                    color: '#ffcc80',
                    display: 'flex',
                    textTransform: 'none',
                    fontWeight: 700,
                    bgcolor: 'rgba(255, 204, 128, 0.12)',
                    px: 1.5,
                    borderRadius: 2,
                  }}
                >
                  Kitchen Orders
                </Button>

                {/* Seamless Switch back to Student if Student session is already active */}
                {isStudentAuthenticated && (
                  <Button
                    component={RouterLink}
                    to="/orders"
                    startIcon={<SwapHorizIcon />}
                    size="small"
                    sx={{
                      my: 2,
                      ml: 1,
                      color: '#93c5fd',
                      textTransform: 'none',
                      fontWeight: 700,
                      bgcolor: 'rgba(147, 197, 253, 0.15)',
                      border: '1px solid rgba(147, 197, 253, 0.3)',
                      borderRadius: 2,
                      px: 1.5,
                      '&:hover': { bgcolor: 'rgba(147, 197, 253, 0.25)' },
                    }}
                  >
                    Student View ({studentUser?.username})
                  </Button>
                )}
              </>
            )}
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            {/* Customer Right Items */}
            {!isStaffRoute && (
              <>
                {/* Cart Icon (for student sessions or active cart items) */}
                {(isStudentAuthenticated || totalItems > 0) && (
                  <IconButton
                    color="inherit"
                    onClick={() => setIsDrawerOpen(true)}
                    aria-label="cart tray"
                    sx={{
                      bgcolor: 'rgba(255, 255, 255, 0.12)',
                      '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.22)' },
                      p: 1,
                      mr: 0.5,
                    }}
                  >
                    <Badge badgeContent={totalItems} color="secondary">
                      <ShoppingBagOutlinedIcon />
                    </Badge>
                  </IconButton>
                )}

                {/* Student Profile & Logout */}
                {isStudentAuthenticated && studentUser ? (
                  <>
                    <Chip
                      icon={<PersonOutlinedIcon sx={{ color: 'white !important' }} />}
                      label={
                        studentUser.customerCode
                          ? `${studentUser.username} (${studentUser.customerCode})`
                          : studentUser.username
                      }
                      color="primary"
                      variant="outlined"
                      sx={{ color: 'white', borderColor: 'rgba(255,255,255,0.4)', fontWeight: 600 }}
                    />
                    <Button
                      color="inherit"
                      onClick={handleStudentLogout}
                      startIcon={<LogoutIcon />}
                      sx={{ textTransform: 'none', fontWeight: 600 }}
                    >
                      Logout
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      component={RouterLink}
                      to="/choose-role"
                      color="inherit"
                      startIcon={<LoginIcon />}
                      sx={{ textTransform: 'none', fontWeight: 600 }}
                    >
                      Sign In
                    </Button>
                    <Button
                      component={RouterLink}
                      to="/student/auth?mode=signup"
                      variant="contained"
                      sx={{
                        bgcolor: '#ff9800',
                        '&:hover': { bgcolor: '#f57c00' },
                        textTransform: 'none',
                        fontWeight: 700,
                        borderRadius: 2,
                      }}
                    >
                      Sign Up
                    </Button>
                  </>
                )}
              </>
            )}

            {/* Staff Right Items */}
            {isStaffRoute && (
              <>
                {isStaffAuthenticated && staffUser ? (
                  <>
                    {isAdmin ? (
                      <Chip
                        icon={<AdminPanelSettingsIcon sx={{ color: '#fca5a5 !important' }} />}
                        label={`Admin: ${staffUser.username}`}
                        color="error"
                        variant="outlined"
                        sx={{
                          color: '#fca5a5',
                          borderColor: 'rgba(252, 165, 165, 0.5)',
                          fontWeight: 700,
                          bgcolor: 'rgba(252, 165, 165, 0.1)',
                        }}
                      />
                    ) : (
                      <Chip
                        icon={<KitchenIcon sx={{ color: '#ffcc80 !important' }} />}
                        label={`Staff Profile: ${staffUser.username} (${staffUser.customerCode || 'STAFF'})`}
                        color="secondary"
                        variant="outlined"
                        sx={{
                          color: '#ffcc80',
                          borderColor: 'rgba(255, 204, 128, 0.5)',
                          fontWeight: 700,
                          bgcolor: 'rgba(255, 204, 128, 0.1)',
                        }}
                      />
                    )}
                    <Button
                      color="inherit"
                      onClick={handleStaffLogout}
                      startIcon={<LogoutIcon />}
                      sx={{ textTransform: 'none', fontWeight: 600 }}
                    >
                      Logout
                    </Button>
                  </>
                ) : (
                  <Button
                    component={RouterLink}
                    to="/staff/login"
                    color="inherit"
                    startIcon={<LoginIcon />}
                    sx={{ textTransform: 'none', fontWeight: 600 }}
                  >
                    Staff Sign In
                  </Button>
                )}
              </>
            )}
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
};

