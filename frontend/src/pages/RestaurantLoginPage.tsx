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
  Divider,
  InputAdornment,
  IconButton,
  Card,
  CardContent,
  Chip,
} from '@mui/material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import BadgeIcon from '@mui/icons-material/Badge';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import KitchenIcon from '@mui/icons-material/Kitchen';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import { useAuth } from '../context/AuthContext';

export const RestaurantLoginPage: React.FC = () => {
  const { login, logout, isAuthenticated, isRestaurant } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // If already authenticated with restaurant credentials, go straight to /kitchen
  useEffect(() => {
    if (isAuthenticated && isRestaurant) {
      navigate('/kitchen', { replace: true });
    }
  }, [isAuthenticated, isRestaurant, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const loggedInUser = await login(username, password);
      const isStaffOrAdmin = loggedInUser.roles.some((r) =>
        ['ROLE_RESTAURANT', 'RESTAURANT', 'ROLE_CHEF', 'CHEF', 'ROLE_STAFF', 'STAFF', 'ROLE_ADMIN', 'ADMIN'].includes(r)
      );

      if (!isStaffOrAdmin) {
        logout();
        setError(
          'Access restricted: This portal is reserved for restaurant kitchen & staff accounts. Please use the Customer Sign-In page.'
        );
        return;
      }

      navigate('/kitchen', { replace: true });
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Invalid credentials. Please verify your staff username and password.');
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
        background: 'linear-gradient(180deg, #0f172a 0%, #1e293b 100%)',
      }}
    >
      <Container maxWidth="xs">
        <Paper
          elevation={8}
          sx={{
            p: { xs: 3, sm: 4.5 },
            borderRadius: 4,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            bgcolor: '#ffffff',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.35)',
          }}
        >
          {/* Staff Badge Pill */}
          <Chip
            icon={<VerifiedUserIcon sx={{ fontSize: 16 }} />}
            label="PARTNER & KITCHEN OPERATIONS"
            size="small"
            sx={{
              mb: 2.5,
              fontWeight: 800,
              fontSize: '0.7rem',
              letterSpacing: '0.5px',
              bgcolor: 'rgba(255, 111, 0, 0.12)',
              color: '#d95d00',
            }}
          />

          {/* Kitchen Icon */}
          <Box
            sx={{
              width: 56,
              height: 56,
              borderRadius: 3,
              background: 'linear-gradient(135deg, #ff6f00 0%, #ff9800 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mb: 2,
              color: 'white',
              boxShadow: '0 8px 16px rgba(255, 111, 0, 0.3)',
            }}
          >
            <KitchenIcon sx={{ fontSize: 32 }} />
          </Box>

          <Typography variant="h5" sx={{ fontWeight: 800, color: '#0f172a', textAlign: 'center', letterSpacing: '-0.5px' }}>
            Restaurant Staff Portal
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 3.5, textAlign: 'center' }}>
            Authorized portal for kitchen staff, chefs, and restaurant managers to manage live orders and prep times.
          </Typography>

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
              label="Staff Username / ID"
              name="username"
              autoComplete="username"
              autoFocus
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <BadgeIcon color="action" />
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
              label="Staff Password"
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
                background: 'linear-gradient(135deg, #ff6f00 0%, #f57c00 100%)',
                boxShadow: '0 4px 14px rgba(255, 111, 0, 0.35)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #e65100 0%, #ff6f00 100%)',
                },
              }}
            >
              {loading ? <CircularProgress size={24} color="inherit" /> : 'Access Kitchen Dashboard'}
            </Button>
          </Box>
        </Paper>

        {/* Switch to Customer Login */}
        <Card
          elevation={0}
          sx={{
            mt: 3,
            borderRadius: 3,
            bgcolor: 'rgba(255, 255, 255, 0.07)',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            backdropFilter: 'blur(8px)',
          }}
        >
          <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box
                  sx={{
                    width: 36,
                    height: 36,
                    borderRadius: 2,
                    bgcolor: 'rgba(255, 255, 255, 0.1)',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <PersonOutlinedIcon fontSize="small" />
                </Box>
                <div>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'white' }}>
                    Customer Sign In
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                    Looking to pre-order food &amp; dine?
                  </Typography>
                </div>
              </Box>

              <Button
                component={RouterLink}
                to="/login"
                size="small"
                variant="contained"
                startIcon={<ArrowBackIcon />}
                sx={{
                  textTransform: 'none',
                  fontWeight: 700,
                  borderRadius: 2,
                  bgcolor: 'white',
                  color: '#0f172a',
                  '&:hover': { bgcolor: '#f1f5f9' },
                }}
              >
                Customer Login
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
};