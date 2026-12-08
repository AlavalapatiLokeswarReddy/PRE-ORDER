import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  Alert,
  CircularProgress,
  InputAdornment,
  IconButton,
} from '@mui/material';
import { Link as RouterLink, useNavigate, useLocation } from 'react-router-dom';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import RestaurantMenuIcon from '@mui/icons-material/RestaurantMenu';
import KitchenIcon from '@mui/icons-material/Kitchen';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useAuth } from '../context/AuthContext';

type LoginRole = 'student' | 'staff';

export const LoginPage: React.FC = () => {
  const { login, isStudentAuthenticated, isStaffAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = location.state as { from?: { pathname: string }; role?: LoginRole } | undefined;

  const [selectedRole, setSelectedRole] = useState<LoginRole>(
    locationState?.role === 'staff' ? 'staff' : 'student'
  );
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Redirect if the currently selected role already has a valid session
  useEffect(() => {
    if (selectedRole === 'student' && isStudentAuthenticated) {
      navigate('/', { replace: true });
    } else if (selectedRole === 'staff' && isStaffAuthenticated) {
      navigate('/kitchen', { replace: true });
    }
  }, [selectedRole, isStudentAuthenticated, isStaffAuthenticated, navigate]);

  const handleRoleChange = (role: LoginRole) => {
    setSelectedRole(role);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanUsername = username.trim();
    const cleanPassword = password.trim();
    if (!cleanUsername || !cleanPassword) {
      setError('Please enter both username/email and password.');
      return;
    }

    setLoading(true);
    try {
      await login(cleanUsername, cleanPassword, selectedRole);
      if (selectedRole === 'staff') {
        navigate('/kitchen', { replace: true });
      } else {
        const redirectUrl = locationState?.from?.pathname || '/';
        navigate(redirectUrl, { replace: true });
      }
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          'Invalid username or password. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: 'calc(100vh - 70px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        py: 6,
        px: 2,
        background: 'linear-gradient(180deg, #fffaf4 0%, #edf2f7 100%)',
      }}
    >
      <Container maxWidth="sm">
        <Paper
          elevation={4}
          sx={{
            p: { xs: 3, sm: 4.5 },
            borderRadius: 4,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            bgcolor: 'background.paper',
            border: '1px solid rgba(0, 0, 0, 0.05)',
          }}
        >
          {/* Brand Icon Header */}
          <Box
            sx={{
              width: 56,
              height: 56,
              borderRadius: 3,
              background:
                selectedRole === 'staff'
                  ? 'linear-gradient(135deg, #d85c25 0%, #e17832 100%)'
                  : 'linear-gradient(135deg, #78350f 0%, #9a491e 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mb: 2,
              color: 'white',
              boxShadow:
                selectedRole === 'staff'
                  ? '0 8px 16px rgba(255, 111, 0, 0.25)'
                  : '0 8px 16px rgba(30, 60, 114, 0.25)',
            }}
          >
            {selectedRole === 'staff' ? (
              <KitchenIcon sx={{ fontSize: 32 }} />
            ) : (
              <RestaurantMenuIcon sx={{ fontSize: 32 }} />
            )}
          </Box>

          <Typography
            variant="h5"
            sx={{ fontWeight: 800, color: '#78350f', textAlign: 'center', letterSpacing: '-0.5px' }}
          >
            {selectedRole === 'staff' ? 'Restaurant / Kitchen Staff Sign In' : 'Student / User Sign In'}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 3, textAlign: 'center' }}>
            {selectedRole === 'staff'
              ? 'Sign in with your authorized kitchen or restaurant staff credentials to manage live orders.'
              : 'Pre-order your favorite meals, set your arrival time, and track your lunch queue.'}
          </Typography>

          {/* Role Selection Cards */}
          <Box sx={{ width: '100%', mb: 3 }}>
            <Typography
              variant="caption"
              sx={{ display: 'block', fontWeight: 700, color: '#64748b', mb: 1, letterSpacing: 0.5 }}
            >
              SELECT YOUR ROLE
            </Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5 }}>
              <Box
                role="button"
                tabIndex={0}
                onClick={() => handleRoleChange('student')}
                onKeyDown={(e) => e.key === 'Enter' && handleRoleChange('student')}
                sx={{
                  p: 1.75,
                  borderRadius: 2.5,
                  cursor: 'pointer',
                  border: selectedRole === 'student' ? '2px solid #78350f' : '1px solid #cbd5e1',
                  bgcolor: selectedRole === 'student' ? 'rgba(30, 60, 114, 0.06)' : '#ffffff',
                  transition: 'all 0.15s ease',
                  position: 'relative',
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <SchoolOutlinedIcon sx={{ color: selectedRole === 'student' ? '#78350f' : '#64748b' }} />
                    <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#1e293b' }}>
                      Student / User
                    </Typography>
                  </Box>
                  {selectedRole === 'student' && <CheckCircleIcon fontSize="small" sx={{ color: '#78350f' }} />}
                </Box>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                  Browse menu, cart &amp; track orders
                </Typography>
              </Box>

              <Box
                role="button"
                tabIndex={0}
                onClick={() => handleRoleChange('staff')}
                onKeyDown={(e) => e.key === 'Enter' && handleRoleChange('staff')}
                sx={{
                  p: 1.75,
                  borderRadius: 2.5,
                  cursor: 'pointer',
                  border: selectedRole === 'staff' ? '2px solid #d85c25' : '1px solid #cbd5e1',
                  bgcolor: selectedRole === 'staff' ? 'rgba(255, 111, 0, 0.07)' : '#ffffff',
                  transition: 'all 0.15s ease',
                  position: 'relative',
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <KitchenIcon sx={{ color: selectedRole === 'staff' ? '#d85c25' : '#64748b' }} />
                    <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#1e293b' }}>
                      Restaurant / Kitchen Staff
                    </Typography>
                  </Box>
                  {selectedRole === 'staff' && <CheckCircleIcon fontSize="small" sx={{ color: '#d85c25' }} />}
                </Box>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                  Kitchen queue &amp; order management
                </Typography>
              </Box>
            </Box>
          </Box>

          {error && (
            <Alert severity="error" sx={{ width: '100%', mb: 2.5, borderRadius: 2 }}>
              {error}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%' }}>
            <TextField
              margin="normal"
              required
              fullWidth
              id="username"
              label={selectedRole === 'staff' ? 'Staff Username or Email' : 'Username or Email'}
              name="username"
              autoComplete="username"
              autoFocus
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonOutlinedIcon color="action" />
                    </InputAdornment>
                  ),
                },
              }}
            />

            <TextField
              margin="normal"
              required
              fullWidth
              name="password"
              label="Password"
              type={showPassword ? 'text' : 'password'}
              id="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlinedIcon color="action" />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="toggle password visibility"
                        onClick={() => setShowPassword((prev) => !prev)}
                        edge="end"
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />

            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={loading}
              sx={{
                mt: 3,
                mb: 2,
                py: 1.4,
                fontWeight: 700,
                fontSize: '1rem',
                borderRadius: 2.5,
                background:
                  selectedRole === 'staff'
                    ? 'linear-gradient(135deg, #d85c25 0%, #bb4f1d 100%)'
                    : 'linear-gradient(135deg, #78350f 0%, #9a491e 100%)',
                boxShadow:
                  selectedRole === 'staff'
                    ? '0 4px 12px rgba(255, 111, 0, 0.3)'
                    : '0 4px 12px rgba(30, 60, 114, 0.25)',
                '&:hover': {
                  background:
                    selectedRole === 'staff'
                      ? 'linear-gradient(135deg, #9f3d15 0%, #d85c25 100%)'
                      : 'linear-gradient(135deg, #54240a 0%, #78350f 100%)',
                },
              }}
            >
              {loading ? (
                <CircularProgress size={24} color="inherit" />
              ) : selectedRole === 'staff' ? (
                'Access Kitchen Dashboard'
              ) : (
                'Sign In as Student'
              )}
            </Button>

            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1 }}>
              <Typography variant="body2" color="text.secondary">
                New to Eat &amp; Go?{' '}
                <RouterLink
                  to="/register"
                  style={{ color: '#78350f', fontWeight: 700, textDecoration: 'none' }}
                >
                  Create an account
                </RouterLink>
              </Typography>
            </Box>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};
