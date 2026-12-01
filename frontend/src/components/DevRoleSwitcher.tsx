import React, { useState } from 'react';
import { Box, Paper, Typography, Button, IconButton, Chip, Collapse } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import BoltIcon from '@mui/icons-material/Bolt';
import CloseIcon from '@mui/icons-material/Close';
import PersonIcon from '@mui/icons-material/Person';
import KitchenIcon from '@mui/icons-material/Kitchen';
import SecurityIcon from '@mui/icons-material/Security';
import LogoutIcon from '@mui/icons-material/Logout';
import { useAuth } from '../context/AuthContext';

export const DevRoleSwitcher: React.FC = () => {
  // Only render in development mode
  if (!import.meta.env.DEV) {
    return null;
  }

  const { user, login, logout, isRestaurant, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSwitch = async (username: string, targetPath?: string) => {
    setLoading(true);
    try {
      await login(username, 'password123');
      if (targetPath) {
        navigate(targetPath);
      }
    } catch (err) {
      console.error('Failed to switch role in dev mode:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const currentRoleLabel = () => {
    if (!user) return 'Guest';
    if (isAdmin) return 'Admin';
    if (isRestaurant) return 'Staff';
    return `Customer (${user.customerCode || user.username})`;
  };

  return (
    <Box
      sx={{
        position: 'fixed',
        bottom: 16,
        right: 16,
        zIndex: 9999,
      }}
    >
      {/* Minimized Pill */}
      {!open ? (
        <Paper
          elevation={6}
          onClick={() => setOpen(true)}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            py: 0.75,
            px: 1.5,
            borderRadius: 6,
            bgcolor: '#0f172a',
            color: 'white',
            cursor: 'pointer',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
            transition: 'all 0.2s',
            '&:hover': {
              transform: 'scale(1.04)',
              bgcolor: '#1e293b',
            },
          }}
        >
          <BoltIcon sx={{ color: '#fbbf24', fontSize: 20 }} />
          <Typography variant="caption" sx={{ fontWeight: 700, letterSpacing: '0.3px' }}>
            Dev Role:
          </Typography>
          <Chip
            size="small"
            label={currentRoleLabel()}
            sx={{
              height: 20,
              fontSize: '0.7rem',
              fontWeight: 700,
              bgcolor: isRestaurant ? '#ff6f00' : isAdmin ? '#dc2626' : user ? '#2563eb' : '#475569',
              color: 'white',
            }}
          />
        </Paper>
      ) : (
        /* Expanded Panel */
        <Paper
          elevation={12}
          sx={{
            p: 2,
            width: 280,
            borderRadius: 3,
            bgcolor: '#0f172a',
            color: 'white',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            boxShadow: '0 12px 32px rgba(0,0,0,0.4)',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <BoltIcon sx={{ color: '#fbbf24', fontSize: 20 }} />
              <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                Dev Role Switcher
              </Typography>
            </Box>
            <IconButton size="small" onClick={() => setOpen(false)} sx={{ color: 'rgba(255,255,255,0.7)' }}>
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>

          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)', display: 'block', mb: 1.5 }}>
            Quickly switch accounts in development without manual login/logout:
          </Typography>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Button
              variant="contained"
              size="small"
              fullWidth
              disabled={loading}
              startIcon={<PersonIcon />}
              onClick={() => handleSwitch('Lokes', '/')}
              sx={{
                bgcolor: '#2563eb',
                '&:hover': { bgcolor: '#1d4ed8' },
                justifyContent: 'flex-start',
                textTransform: 'none',
                fontWeight: 700,
              }}
            >
              Customer: Lokes (CUST-1001)
            </Button>

            <Button
              variant="contained"
              size="small"
              fullWidth
              disabled={loading}
              startIcon={<PersonIcon />}
              onClick={() => handleSwitch('Ravi', '/')}
              sx={{
                bgcolor: '#3b82f6',
                '&:hover': { bgcolor: '#2563eb' },
                justifyContent: 'flex-start',
                textTransform: 'none',
                fontWeight: 600,
              }}
            >
              Customer: Ravi (CUST-1002)
            </Button>

            <Button
              variant="contained"
              size="small"
              fullWidth
              disabled={loading}
              startIcon={<KitchenIcon />}
              onClick={() => handleSwitch('chef', '/kitchen')}
              sx={{
                bgcolor: '#ea580c',
                '&:hover': { bgcolor: '#c2410c' },
                justifyContent: 'flex-start',
                textTransform: 'none',
                fontWeight: 700,
              }}
            >
              Staff: Chef (Kitchen)
            </Button>

            <Button
              variant="contained"
              size="small"
              fullWidth
              disabled={loading}
              startIcon={<SecurityIcon />}
              onClick={() => handleSwitch('admin', '/kitchen')}
              sx={{
                bgcolor: '#dc2626',
                '&:hover': { bgcolor: '#b91c1c' },
                justifyContent: 'flex-start',
                textTransform: 'none',
                fontWeight: 700,
              }}
            >
              Admin: System
            </Button>

            {user && (
              <Button
                variant="outlined"
                size="small"
                fullWidth
                startIcon={<LogoutIcon />}
                onClick={handleLogout}
                sx={{
                  mt: 0.5,
                  color: 'rgba(255,255,255,0.8)',
                  borderColor: 'rgba(255,255,255,0.3)',
                  '&:hover': { borderColor: 'white', bgcolor: 'rgba(255,255,255,0.05)' },
                  justifyContent: 'flex-start',
                  textTransform: 'none',
                }}
              >
                Sign Out
              </Button>
            )}
          </Box>
        </Paper>
      )}
    </Box>
  );
};
