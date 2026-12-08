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
  Chip,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import BadgeIcon from '@mui/icons-material/Badge';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import KitchenIcon from '@mui/icons-material/Kitchen';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useAuth } from '../context/AuthContext';

export const StaffLoginPage: React.FC = () => {
  const { login, isStaffAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Only redirect if staff session is already valid — do NOT redirect on student-only session
  useEffect(() => {
    if (isStaffAuthenticated) {
      navigate('/kitchen', { replace: true });
    }
  }, [isStaffAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const cleanUsername = username.trim();
      const cleanPassword = password;
      await login(cleanUsername, cleanPassword, 'staff');
      navigate('/kitchen', { replace: true });
    } catch (err: unknown) {
      const authError = err as { message?: string; response?: { status?: number; data?: { message?: string } } };
      const status = authError.response?.status;
      if (status === 502 || status === 503 || status === 504 || authError.message === 'Network Error') {
        setError('The kitchen sign-in service is not responding yet. Keep both Eat & Go windows open and retry after the backend has finished starting.');
      } else if (status === 403) {
        setError(authError.response?.data?.message || 'The running app server refused the sign-in request. Close both Eat & Go windows, start the updated project with start-dev.ps1, and open the URL it launches.');
      } else if (status === 401) {
        setError('That staff username or password is incorrect.');
      } else {
        setError(authError.response?.data?.message || authError.message || 'Invalid staff username or password.');
      }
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
        <Box sx={{ mb: 1.5 }}>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/choose-role')}
            sx={{ textTransform: 'none', fontWeight: 600, color: 'rgba(255,255,255,0.85)' }}
          >
            Back to Role Selection
          </Button>
        </Box>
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
          <Chip
            icon={<VerifiedUserIcon sx={{ fontSize: 16 }} />}
            label="KITCHEN & STAFF OPERATIONS"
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

          <Box
            sx={{
              width: 56,
              height: 56,
              borderRadius: 3,
              background: 'linear-gradient(135deg, #d85c25 0%, #e17832 100%)',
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
            Staff Sign In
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
              id="staff-username"
              label="Staff Email or Username"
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
              label="Password"
              type={showPassword ? 'text' : 'password'}
              id="staff-password"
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
                mb: 1,
                py: 1.4,
                fontWeight: 700,
                fontSize: '1rem',
                borderRadius: 2.5,
                background: 'linear-gradient(135deg, #d85c25 0%, #bb4f1d 100%)',
                boxShadow: '0 4px 14px rgba(255, 111, 0, 0.35)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #9f3d15 0%, #d85c25 100%)',
                },
              }}
            >
              {loading ? <CircularProgress size={24} color="inherit" /> : 'Access Kitchen Dashboard'}
            </Button>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};
