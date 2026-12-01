import React from 'react';
import {
  Container,
  Paper,
  Typography,
  Button,
  Box,
  Chip,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import KitchenIcon from '@mui/icons-material/Kitchen';
import RestaurantMenuIcon from '@mui/icons-material/RestaurantMenu';
import { useAuth } from '../context/AuthContext';

export const RoleSelectionPage: React.FC = () => {
  const navigate = useNavigate();
  const { isStudentAuthenticated, isStaffAuthenticated } = useAuth();

  return (
    <Box
      sx={{
        minHeight: 'calc(100vh - 70px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        py: 6,
        px: 2,
        background: 'linear-gradient(180deg, #f8fafc 0%, #edf2f7 100%)',
      }}
    >
      <Container maxWidth="md">
        <Box sx={{ mb: 2 }}>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/')}
            sx={{ textTransform: 'none', fontWeight: 600, color: '#475569' }}
          >
            Back to Home
          </Button>
        </Box>

        <Paper
          elevation={4}
          sx={{
            p: { xs: 3, sm: 5 },
            borderRadius: 4,
            bgcolor: 'background.paper',
            border: '1px solid rgba(0, 0, 0, 0.05)',
          }}
        >
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Box
              sx={{
                width: 56,
                height: 56,
                borderRadius: 3,
                background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                mb: 2,
                color: 'white',
                boxShadow: '0 8px 16px rgba(30, 60, 114, 0.2)',
              }}
            >
              <RestaurantMenuIcon sx={{ fontSize: 30 }} />
            </Box>
            <Typography variant="h4" sx={{ fontWeight: 800, color: '#1e3c72', letterSpacing: '-0.5px' }}>
              Choose Your Role
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mt: 0.75 }}>
              Select how you want to access Eat &amp; Go Smart Lunch Queue
            </Typography>
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
              gap: 3,
            }}
          >
            {/* Option A: Student / User */}
            <Paper
              elevation={0}
              sx={{
                p: 3.5,
                borderRadius: 3.5,
                border: '2px solid rgba(30, 60, 114, 0.18)',
                bgcolor: 'rgba(30, 60, 114, 0.03)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                '&:hover': {
                  transform: 'translateY(-3px)',
                  boxShadow: '0 12px 28px rgba(30, 60, 114, 0.12)',
                  borderColor: '#1e3c72',
                },
              }}
            >
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: 2.5,
                      bgcolor: '#1e3c72',
                      color: 'white',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <SchoolOutlinedIcon sx={{ fontSize: 28 }} />
                  </Box>
                  <Chip
                    label={isStudentAuthenticated ? 'Active Session' : 'Sign In & Sign Up'}
                    size="small"
                    color={isStudentAuthenticated ? 'success' : 'primary'}
                    variant="outlined"
                    sx={{ fontWeight: 700 }}
                  />
                </Box>

                <Typography variant="h6" sx={{ fontWeight: 800, color: '#1e3c72', mb: 1 }}>
                  Student / User
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3, lineHeight: 1.6 }}>
                  Browse restaurant menus, add meals to your cart, place pre-orders, and track live preparation status.
                </Typography>
              </Box>

              <Button
                fullWidth
                variant="contained"
                endIcon={<ArrowForwardIcon />}
                onClick={() => navigate(isStudentAuthenticated ? '/' : '/student/auth')}
                sx={{
                  py: 1.35,
                  fontWeight: 700,
                  borderRadius: 2.5,
                  textTransform: 'none',
                  background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #14274e 0%, #1e3c72 100%)',
                  },
                }}
              >
                {isStudentAuthenticated ? 'Continue to Student Menu' : 'Continue as Student'}
              </Button>
            </Paper>

            {/* Option B: Kitchen Staff (Login Only) */}
            <Paper
              elevation={0}
              sx={{
                p: 3.5,
                borderRadius: 3.5,
                border: '2px solid rgba(255, 111, 0, 0.25)',
                bgcolor: 'rgba(255, 111, 0, 0.04)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                '&:hover': {
                  transform: 'translateY(-3px)',
                  boxShadow: '0 12px 28px rgba(255, 111, 0, 0.14)',
                  borderColor: '#ff6f00',
                },
              }}
            >
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: 2.5,
                      bgcolor: '#ff6f00',
                      color: 'white',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <KitchenIcon sx={{ fontSize: 28 }} />
                  </Box>
                  <Chip
                    label={isStaffAuthenticated ? 'Active Session' : 'Authorized Login Only'}
                    size="small"
                    color={isStaffAuthenticated ? 'success' : 'warning'}
                    variant="outlined"
                    sx={{ fontWeight: 700 }}
                  />
                </Box>

                <Typography variant="h6" sx={{ fontWeight: 800, color: '#0f172a', mb: 1 }}>
                  Kitchen Staff
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3, lineHeight: 1.6 }}>
                  Access the live kitchen queue, accept incoming pre-orders, start cooking, and mark orders ready for pickup.
                </Typography>
              </Box>

              <Button
                fullWidth
                variant="contained"
                endIcon={<ArrowForwardIcon />}
                onClick={() => navigate(isStaffAuthenticated ? '/kitchen' : '/staff/login')}
                sx={{
                  py: 1.35,
                  fontWeight: 700,
                  borderRadius: 2.5,
                  textTransform: 'none',
                  background: 'linear-gradient(135deg, #ff6f00 0%, #f57c00 100%)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #e65100 0%, #ff6f00 100%)',
                  },
                }}
              >
                {isStaffAuthenticated ? 'Go to Kitchen Dashboard' : 'Kitchen Staff Login'}
              </Button>
            </Paper>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};
