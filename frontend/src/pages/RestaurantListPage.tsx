import React, { useEffect, useState } from 'react';
import {
  Container,
  Typography,
  Card,
  CardContent,
  CardMedia,
  Button,
  Box,
  Chip,
  CircularProgress,
  Alert,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { Restaurant } from '../types';
import { restaurantApi } from '../services/api';

export const RestaurantListPage: React.FC = () => {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const fetchRestaurants = async () => {
    try {
      setLoading(true);
      const data = await restaurantApi.getAll();
      setRestaurants(data);
    } catch (err: any) {
      setError('Could not connect to server or load restaurant details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRestaurants();
  }, []);

  // Use the backend restaurant if available, otherwise use fallback ID
  const targetRestaurant =
    restaurants.find((r) => r.name.toLowerCase().includes('reddy')) ||
    (restaurants.length > 0 ? restaurants[0] : null);

  const restaurantId = targetRestaurant ? targetRestaurant.id : 'default';

  return (
    <Box
      sx={{
        minHeight: 'calc(100vh - 70px)',
        bgcolor: '#f8fafc',
        py: { xs: 5, sm: 8 },
        px: 2,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      <Container maxWidth="md" sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        {/* Hero Section */}
        <Box sx={{ textAlign: 'center', mb: { xs: 4, sm: 5.5 }, maxWidth: 620 }}>
          <Typography
            variant="h2"
            component="h1"
            sx={{
              fontWeight: 900,
              color: '#1e3c72',
              fontSize: { xs: '2.25rem', sm: '3.1rem' },
              lineHeight: 1.15,
              letterSpacing: '-0.75px',
              mb: 2,
            }}
          >
            Pre-Order. Eat Fresh.
            <Box component="span" sx={{ display: 'block', color: '#ff6f00' }}>
              Skip the Wait.
            </Box>
          </Typography>

          <Typography
            variant="body1"
            sx={{
              color: '#64748b',
              fontSize: { xs: '1.05rem', sm: '1.2rem' },
              fontWeight: 500,
              lineHeight: 1.55,
              mx: 'auto',
              maxWidth: 520,
            }}
          >
            Choose your meal, select your arrival time, and have it ready when you arrive.
          </Typography>
        </Box>

        {error && (
          <Alert severity="warning" sx={{ width: '100%', maxWidth: 560, mb: 3, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress size={40} sx={{ color: '#1e3c72' }} />
          </Box>
        ) : (
          /* Single Authentic Restaurant Card: Reddy Gari Vindu */
          <Card
            elevation={0}
            sx={{
              width: '100%',
              maxWidth: 560,
              borderRadius: 4,
              overflow: 'hidden',
              bgcolor: '#ffffff',
              border: '1px solid rgba(0, 0, 0, 0.08)',
              boxShadow: '0 12px 36px rgba(30, 60, 114, 0.1)',
              transition: 'transform 0.25s ease, box-shadow 0.25s ease',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0 20px 45px rgba(30, 60, 114, 0.16)',
              },
            }}
          >
            {/* Restaurant Photo Header (Main Visual Focus) */}
            <Box
              sx={{
                position: 'relative',
                height: { xs: 280, sm: 340 },
                bgcolor: '#1e293b',
                overflow: 'hidden',
              }}
            >
              <CardMedia
                component="img"
                image="/reddy-gari-vindu.jpg"
                alt="Reddy Gari Vindu Restaurant"
                sx={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: 'center 38%',
                }}
              />
            </Box>

            {/* Restaurant Information */}
            <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
              <Typography
                variant="h4"
                component="h2"
                sx={{
                  fontWeight: 900,
                  color: '#1e3c72',
                  fontSize: { xs: '1.75rem', sm: '2rem' },
                  letterSpacing: '-0.5px',
                  mb: 0.75,
                }}
              >
                Reddy Gari Vindu
              </Typography>

              <Typography
                variant="subtitle1"
                sx={{
                  color: '#64748b',
                  fontSize: { xs: '1rem', sm: '1.1rem' },
                  fontWeight: 500,
                  fontStyle: 'italic',
                  mb: 3,
                }}
              >
                “Where tradition meets taste.”
              </Typography>

              {/* Useful Information List */}
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mb: 3.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Box
                    sx={{
                      width: 36,
                      height: 36,
                      borderRadius: '50%',
                      bgcolor: 'rgba(30, 60, 114, 0.08)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#1e3c72',
                      flexShrink: 0,
                    }}
                  >
                    <AccessTimeIcon fontSize="small" />
                  </Box>
                  <Typography variant="body1" sx={{ fontWeight: 600, color: '#1e293b' }}>
                    30 min preparation
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Box
                    sx={{
                      width: 36,
                      height: 36,
                      borderRadius: '50%',
                      bgcolor: 'rgba(255, 111, 0, 0.1)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#ff6f00',
                      flexShrink: 0,
                    }}
                  >
                    <HourglassEmptyIcon fontSize="small" />
                  </Box>
                  <Typography variant="body1" sx={{ fontWeight: 600, color: '#1e293b' }}>
                    15 min arrival grace
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                  <Box
                    sx={{
                      width: 36,
                      height: 36,
                      borderRadius: '50%',
                      bgcolor: 'rgba(100, 116, 139, 0.1)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#64748b',
                      flexShrink: 0,
                      mt: 0.2,
                    }}
                  >
                    <LocationOnIcon fontSize="small" />
                  </Box>
                  <Typography variant="body2" sx={{ fontWeight: 500, color: '#475569', lineHeight: 1.45, mt: 0.7 }}>
                    Near Maruthi Mega City, near Pulla Reddy Engineering College, Kalluru, Andhra Pradesh
                  </Typography>
                </Box>
              </Box>

              {/* Prominent Action Button */}
              <Button
                variant="contained"
                fullWidth
                size="large"
                onClick={() => navigate(`/restaurants/${restaurantId}`)}
                endIcon={<ArrowForwardIcon />}
                sx={{
                  py: 1.7,
                  fontWeight: 800,
                  fontSize: '1.05rem',
                  borderRadius: 3,
                  textTransform: 'none',
                  background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)',
                  boxShadow: '0 6px 20px rgba(30, 60, 114, 0.28)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #14274e 0%, #1e3c72 100%)',
                    boxShadow: '0 8px 26px rgba(30, 60, 114, 0.38)',
                  },
                }}
              >
                View Menu &amp; Pre-Order →
              </Button>
            </CardContent>
          </Card>
        )}
      </Container>
    </Box>
  );
};