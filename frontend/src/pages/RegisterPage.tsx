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
} from '@mui/material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import PersonAddOutlinedIcon from '@mui/icons-material/PersonAddOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import KitchenIcon from '@mui/icons-material/Kitchen';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import { useAuth } from '../context/AuthContext';

type RegisterRole = 'student' | 'staff';

export const RegisterPage: React.FC = () => {
  const { register, isStudentAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [selectedRole, setSelectedRole] = useState<RegisterRole>('student');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (selectedRole === 'student' && isStudentAuthenticated) {
      navigate('/', { replace: true });
    }
  }, [selectedRole, isStudentAuthenticated, navigate]);

  const handleRoleChange = (role: RegisterRole) => {
    setSelectedRole(role);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedRole === 'staff') {
      navigate('/login', { state: { role: 'staff' } });
      return;
    }

    setError(null);
    const cleanUsername = username.trim();
    const cleanEmail = email.trim();
    const cleanPassword = password.trim();

    if (cleanUsername.length < 3 || cleanUsername.length > 20) {
      setError('Username must be between 3 and 20 characters.');
      return;
    }
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (cleanPassword.length < 6 || cleanPassword.length > 40) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      await register(cleanUsername, cleanEmail, cleanPassword);
      navigate('/', { replace: true });
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Registration failed. Try another username/email.');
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
        background: 'linear-gradient(180deg, #f8fafc 0%, #edf2f7 100%)',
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
          }}
        >
          <Box
            sx={{
              width: 52,
              height: 52,
              borderRadius: 3,
              bgcolor: selectedRole === 'staff' ? '#ff6f00' : 'secondary.main',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mb: 2,
              color: 'white',
            }}
          >
            {selectedRole === 'staff' ? <KitchenIcon /> : <PersonAddOutlinedIcon />}
          </Box>
          <Typography variant="h5" sx={{ fontWeight: 800, color: '#1e3c72', textAlign: 'center' }} gutterBottom>
            {selectedRole === 'staff' ? 'Restaurant / Kitchen Staff Access' : 'Create Student Account'}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3, textAlign: 'center' }}>
            {selectedRole === 'staff'
              ? 'Staff and kitchen accounts require authorized provisioning by your restaurant administrator.'
              : 'Join Eat & Go for smart lunch pre-orders and live queue tracking.'}
          </Typography>

          {/* Role Selection Cards */}
          <Box sx={{ width: '100%', mb: 3 }}>
            <Typography
              variant="caption"
              sx={{ display: 'block', fontWeight: 700, color: '#64748b', mb: 1, letterSpacing: 0.5 }}
            >
              ACCOUNT TYPE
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
                  border: selectedRole === 'student' ? '2px solid #1e3c72' : '1px solid #cbd5e1',
                  bgcolor: selectedRole === 'student' ? 'rgba(30, 60, 114, 0.06)' : '#ffffff',
                  transition: 'all 0.15s ease',
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <SchoolOutlinedIcon sx={{ color: selectedRole === 'student' ? '#1e3c72' : '#64748b' }} />
                    <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#1e293b' }}>
                      Student / User
                    </Typography>
                  </Box>
                  {selectedRole === 'student' && <CheckCircleIcon fontSize="small" sx={{ color: '#1e3c72' }} />}
                </Box>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                  Register to pre-order meals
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
                  border: selectedRole === 'staff' ? '2px solid #ff6f00' : '1px solid #cbd5e1',
                  bgcolor: selectedRole === 'staff' ? 'rgba(255, 111, 0, 0.07)' : '#ffffff',
                  transition: 'all 0.15s ease',
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <KitchenIcon sx={{ color: selectedRole === 'staff' ? '#ff6f00' : '#64748b' }} />
                    <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#1e293b' }}>
                      Restaurant / Kitchen Staff
                    </Typography>
                  </Box>
                  {selectedRole === 'staff' && <CheckCircleIcon fontSize="small" sx={{ color: '#ff6f00' }} />}
                </Box>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                  Authorized kitchen credentials
                </Typography>
              </Box>
            </Box>
          </Box>

          {error && (
            <Alert severity="error" sx={{ width: '100%', mb: 2 }}>
              {error}
            </Alert>
          )}

          {selectedRole === 'staff' ? (
            <Box sx={{ width: '100%' }}>
              <Alert
                severity="info"
                icon={<AdminPanelSettingsOutlinedIcon />}
                sx={{ mb: 3, borderRadius: 2 }}
              >
                For security, Restaurant / Kitchen Staff roles cannot be self-assigned via public sign-up.
                Please use the staff credentials provisioned by your restaurant administrator to sign in.
              </Alert>

              <Button
                fullWidth
                variant="contained"
                onClick={() => navigate('/login', { state: { role: 'staff' } })}
                sx={{
                  py: 1.4,
                  mb: 2,
                  fontWeight: 700,
                  textTransform: 'none',
                  fontSize: '1rem',
                  borderRadius: 2.5,
                  background: 'linear-gradient(135deg, #ff6f00 0%, #f57c00 100%)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #e65100 0%, #ff6f00 100%)',
                  },
                }}
              >
                Go to Staff Sign In
              </Button>

              <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                  Looking for a student account?{' '}
                  <Button
                    size="small"
                    onClick={() => handleRoleChange('student')}
                    sx={{ textTransform: 'none', fontWeight: 700, p: 0, minWidth: 0 }}
                  >
                    Switch to Student Sign Up
                  </Button>
                </Typography>
              </Box>
            </Box>
          ) : (
            <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%' }}>
              <TextField
                margin="normal"
                required
                fullWidth
                id="username"
                label="Username"
                name="username"
                autoFocus
                helperText="3 to 20 characters"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
              <TextField
                margin="normal"
                required
                fullWidth
                id="email"
                label="Email Address"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <TextField
                margin="normal"
                required
                fullWidth
                name="password"
                label="Password"
                type="password"
                id="password"
                helperText="Minimum 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <Button
                type="submit"
                fullWidth
                variant="contained"
                color="secondary"
                disabled={loading}
                sx={{ mt: 3, mb: 2, py: 1.3, fontWeight: 700, textTransform: 'none', fontSize: '1rem', borderRadius: 2.5 }}
              >
                {loading ? <CircularProgress size={24} color="inherit" /> : 'Register as Student'}
              </Button>
              <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                <Typography variant="body2">
                  Already have an account?{' '}
                  <RouterLink to="/login" style={{ color: '#ff6f00', fontWeight: 600, textDecoration: 'none' }}>
                    Sign In
                  </RouterLink>
                </Typography>
              </Box>
            </Box>
          )}
        </Paper>
      </Container>
    </Box>
  );
};
