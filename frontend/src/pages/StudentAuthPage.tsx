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
  Tabs,
  Tab,
} from '@mui/material';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import { useAuth } from '../context/AuthContext';

export const StudentAuthPage: React.FC = () => {
  const { login, register, isStudentAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const locationState = location.state as { from?: { pathname: string } } | undefined;

  const initialMode = searchParams.get('mode') === 'signup' ? 'signup' : 'signin';
  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);

  // Sign In fields
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Sign Up fields
  const [studentName, setStudentName] = useState('');
  const [email, setEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showSignupPassword, setShowSignupPassword] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (searchParams.get('mode') === 'signup') {
      setMode('signup');
    }
  }, [searchParams]);

  useEffect(() => {
    if (isStudentAuthenticated) {
      const target = locationState?.from?.pathname || '/';
      navigate(target, { replace: true });
    }
  }, [isStudentAuthenticated, locationState, navigate]);

  const switchMode = (next: 'signin' | 'signup') => {
    setMode(next);
    setError(null);
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanId = loginIdentifier.trim();
    const cleanPass = loginPassword.trim();
    if (!cleanId || !cleanPass) {
      setError('Please enter your email or username and password.');
      return;
    }
    setLoading(true);
    try {
      await login(cleanId, cleanPass, 'student');
      const target = locationState?.from?.pathname || '/';
      navigate(target, { replace: true });
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          'Invalid email/username or password. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanName = studentName.trim();
    const cleanEmail = email.trim();
    const cleanPass = signupPassword.trim();
    const cleanConfirm = confirmPassword.trim();

    if (cleanName.length < 3 || cleanName.length > 20) {
      setError('Student name / username must be between 3 and 20 characters.');
      return;
    }
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (cleanPass.length < 6 || cleanPass.length > 40) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (cleanPass !== cleanConfirm) {
      setError('Passwords do not match. Please re-enter your password.');
      return;
    }

    setLoading(true);
    try {
      await register(cleanName, cleanEmail, cleanPass);
      const target = locationState?.from?.pathname || '/';
      navigate(target, { replace: true });
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          'Registration failed. Try another username or email.'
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
        py: 5,
        px: 2,
        background: 'linear-gradient(180deg, #f8fafc 0%, #edf2f7 100%)',
      }}
    >
      <Container maxWidth="xs">
        <Box sx={{ mb: 1.5 }}>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/choose-role')}
            sx={{ textTransform: 'none', fontWeight: 600, color: '#475569' }}
          >
            Back to Role Selection
          </Button>
        </Box>

        <Paper
          elevation={4}
          sx={{
            p: { xs: 3, sm: 4 },
            borderRadius: 4,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            bgcolor: 'background.paper',
            border: '1px solid rgba(0, 0, 0, 0.05)',
          }}
        >
          <Box
            sx={{
              width: 54,
              height: 54,
              borderRadius: 3,
              background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mb: 2,
              color: 'white',
              boxShadow: '0 8px 16px rgba(30, 60, 114, 0.25)',
            }}
          >
            <SchoolOutlinedIcon sx={{ fontSize: 30 }} />
          </Box>

          <Typography variant="h5" sx={{ fontWeight: 800, color: '#1e3c72', textAlign: 'center' }}>
            Student Portal
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 2.5, textAlign: 'center' }}>
            {mode === 'signin'
              ? 'Sign in to browse menus, pre-order meals, and track orders.'
              : 'Create your student account to start pre-ordering.'}
          </Typography>

          <Tabs
            value={mode}
            onChange={(_, val) => switchMode(val)}
            variant="fullWidth"
            sx={{ width: '100%', mb: 2.5, borderBottom: '1px solid #e2e8f0' }}
          >
            <Tab label="Sign In" value="signin" sx={{ fontWeight: 700, textTransform: 'none' }} />
            <Tab label="Sign Up" value="signup" sx={{ fontWeight: 700, textTransform: 'none' }} />
          </Tabs>

          {error && (
            <Alert severity="error" sx={{ width: '100%', mb: 2, borderRadius: 2 }}>
              {error}
            </Alert>
          )}

          {mode === 'signin' ? (
            <Box component="form" onSubmit={handleSignIn} sx={{ width: '100%' }}>
              <TextField
                margin="normal"
                required
                fullWidth
                id="student-email"
                label="Email or Username"
                autoComplete="username"
                autoFocus
                value={loginIdentifier}
                onChange={(e) => setLoginIdentifier(e.target.value)}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <EmailOutlinedIcon color="action" />
                      </InputAdornment>
                    ),
                  },
                }}
              />
              <TextField
                margin="normal"
                required
                fullWidth
                label="Password"
                type={showLoginPassword ? 'text' : 'password'}
                id="student-password"
                autoComplete="current-password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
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
                          onClick={() => setShowLoginPassword((prev) => !prev)}
                          edge="end"
                        >
                          {showLoginPassword ? <VisibilityOff /> : <Visibility />}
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
                  py: 1.35,
                  fontWeight: 700,
                  fontSize: '1rem',
                  borderRadius: 2.5,
                  background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #14274e 0%, #1e3c72 100%)',
                  },
                }}
              >
                {loading ? <CircularProgress size={24} color="inherit" /> : 'Login'}
              </Button>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                  Don&apos;t have a student account?{' '}
                  <Button
                    size="small"
                    onClick={() => switchMode('signup')}
                    sx={{ textTransform: 'none', fontWeight: 700, p: 0, minWidth: 0 }}
                  >
                    Sign Up
                  </Button>
                </Typography>
              </Box>
            </Box>
          ) : (
            <Box component="form" onSubmit={handleSignUp} sx={{ width: '100%' }}>
              <TextField
                margin="normal"
                required
                fullWidth
                id="signup-name"
                label="Student Name / Username"
                autoFocus
                helperText="3 to 20 characters"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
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
                id="signup-email"
                label="Email Address"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <EmailOutlinedIcon color="action" />
                      </InputAdornment>
                    ),
                  },
                }}
              />
              <TextField
                margin="normal"
                required
                fullWidth
                label="Password"
                type={showSignupPassword ? 'text' : 'password'}
                id="signup-password"
                helperText="Minimum 6 characters"
                value={signupPassword}
                onChange={(e) => setSignupPassword(e.target.value)}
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
                          onClick={() => setShowSignupPassword((prev) => !prev)}
                          edge="end"
                        >
                          {showSignupPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
              />
              <TextField
                margin="normal"
                required
                fullWidth
                label="Confirm Password"
                type={showSignupPassword ? 'text' : 'password'}
                id="signup-confirm-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockOutlinedIcon color="action" />
                      </InputAdornment>
                    ),
                  },
                }}
              />
              <Button
                type="submit"
                fullWidth
                variant="contained"
                color="secondary"
                disabled={loading}
                sx={{
                  mt: 3,
                  mb: 2,
                  py: 1.35,
                  fontWeight: 700,
                  fontSize: '1rem',
                  borderRadius: 2.5,
                  textTransform: 'none',
                }}
              >
                {loading ? <CircularProgress size={24} color="inherit" /> : 'Create Account'}
              </Button>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                  Already have an account?{' '}
                  <Button
                    size="small"
                    onClick={() => switchMode('signin')}
                    sx={{ textTransform: 'none', fontWeight: 700, p: 0, minWidth: 0 }}
                  >
                    Sign In
                  </Button>
                </Typography>
              </Box>
            </Box>
          )}
        </Paper>
      </Container>
    </Box>
  );
};
