import React, { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Container,
  Stack,
  Typography,
} from '@mui/material';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import HourglassBottomRoundedIcon from '@mui/icons-material/HourglassBottomRounded';
import LocationOnRoundedIcon from '@mui/icons-material/LocationOnRounded';
import RestaurantRoundedIcon from '@mui/icons-material/RestaurantRounded';
import { useNavigate } from 'react-router-dom';
import { Restaurant } from '../types';
import { restaurantApi } from '../services/api';

const benefits = [
  { icon: <AccessTimeRoundedIcon />, title: 'Order ahead', detail: 'Skip the lunch rush' },
  { icon: <CheckCircleRoundedIcon />, title: 'Made fresh', detail: 'Prepared just for you' },
  { icon: <LocationOnRoundedIcon />, title: 'Easy pickup', detail: 'Near campus in Kalluru' },
];

export const RestaurantListPage: React.FC = () => {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const fetchRestaurants = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await restaurantApi.getAll();
      setRestaurants(data);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'We couldn’t reach the menu right now. Check your connection and try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchRestaurants();
  }, []);

  const targetRestaurant =
    restaurants.find((restaurant) => restaurant.name.toLowerCase().includes('reddy')) ??
    restaurants[0] ??
    null;

  return (
    <Box sx={{ flex: 1, overflow: 'hidden', bgcolor: '#fffaf4' }}>
      <Container maxWidth="xl" sx={{ pt: { xs: 4, md: 7 }, pb: { xs: 5, md: 8 } }}>
        {error && (
          <Alert
            severity="warning"
            action={<Button color="inherit" size="small" onClick={() => void fetchRestaurants()}>Try again</Button>}
            sx={{ mb: 3, borderRadius: 3, alignItems: 'center' }}
          >
            {error}
          </Alert>
        )}

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1.02fr .98fr' },
            alignItems: 'center',
            gap: { xs: 4, md: 7, lg: 10 },
          }}
        >
          <Box sx={{ py: { xs: 0, md: 3 }, maxWidth: 620 }}>
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 1,
                px: 1.5,
                py: 0.8,
                mb: 2.5,
                bgcolor: '#f8eadc',
                color: '#78350f',
                border: '1px solid #f0ddc9',
                borderRadius: 99,
              }}
            >
              <RestaurantRoundedIcon sx={{ fontSize: 17 }} />
              <Typography variant="caption" sx={{ fontWeight: 800, letterSpacing: '.09em', textTransform: 'uppercase' }}>
                Good food, on your time
              </Typography>
            </Box>

            <Typography
              component="h1"
              sx={{
                color: '#28221e',
                fontFamily: 'Manrope, sans-serif',
                fontSize: { xs: '2.7rem', sm: '3.4rem', lg: '4.5rem' },
                fontWeight: 800,
                letterSpacing: { xs: '-.055em', md: '-.065em' },
                lineHeight: 1.03,
                mb: 2.5,
              }}
            >
              Your lunch,
              <Box component="span" sx={{ display: 'block', color: '#c94f20' }}>
                without the wait.
              </Box>
            </Typography>

            <Typography sx={{ maxWidth: 510, color: '#746b63', fontSize: { xs: '1rem', md: '1.12rem' }, lineHeight: 1.8 }}>
              Pick your favourites before the rush. We’ll get your meal freshly prepared and ready when you arrive.
            </Typography>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mt: 3.5, alignItems: { sm: 'center' } }}>
              <Button
                variant="contained"
                size="large"
                endIcon={<ArrowForwardRoundedIcon />}
                disabled={loading || !targetRestaurant}
                onClick={() => targetRestaurant && navigate(`/restaurants/${targetRestaurant.id}`)}
                sx={{
                  px: 3,
                  py: 1.45,
                  borderRadius: 2.5,
                  bgcolor: '#78350f',
                  boxShadow: '0 10px 24px rgba(120,53,15,.2)',
                  '&:hover': { bgcolor: '#54240a', boxShadow: '0 12px 28px rgba(120,53,15,.28)' },
                }}
              >
                {loading ? 'Loading menu' : targetRestaurant ? 'Explore the menu' : 'Menu unavailable'}
              </Button>
              <Typography variant="body2" sx={{ color: '#81766d', pl: { sm: 0.5 } }}>
                Freshly prepared · Easy pickup
              </Typography>
            </Stack>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
                gap: { xs: 1.5, sm: 2 },
                mt: { xs: 4, md: 6 },
              }}
            >
              {benefits.map((benefit) => (
                <Box key={benefit.title} sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
                  <Box sx={{ display: 'grid', placeItems: 'center', width: 38, height: 38, flexShrink: 0, color: '#a5441f', bgcolor: '#f6e9da', borderRadius: 2 }}>
                    {React.cloneElement(benefit.icon, { fontSize: 'small' })}
                  </Box>
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 800, color: '#332820', lineHeight: 1.3 }}>{benefit.title}</Typography>
                    <Typography variant="caption" sx={{ color: '#81766d' }}>{benefit.detail}</Typography>
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>

          <Box sx={{ position: 'relative', minWidth: 0, px: { xs: 0, sm: 2, md: 0 } }}>
            <Box
              sx={{
                position: 'absolute',
                inset: { xs: '10% 3% -3% 12%', md: '8% -4% -5% 12%' },
                bgcolor: '#f2ddc6',
                borderRadius: '36px',
                transform: 'rotate(3deg)',
              }}
            />
            <Box
              component="img"
              src="/reddy-gari-vindu.jpg"
              alt="The entrance to Reddy Gari Vindu restaurant in Kalluru"
              loading="eager"
              sx={{
                position: 'relative',
                display: 'block',
                width: '100%',
                height: { xs: 310, sm: 420, md: 510 },
                objectFit: 'cover',
                objectPosition: 'center 48%',
                borderRadius: { xs: '26px', md: '34px' },
                boxShadow: '0 24px 70px rgba(65,38,18,.2)',
              }}
            />
            <Card
              elevation={0}
              sx={{
                position: 'absolute',
                right: { xs: 12, sm: 24, md: -20 },
                bottom: { xs: 14, sm: 22, md: 26 },
                width: { xs: 'calc(100% - 24px)', sm: 310 },
                border: '1px solid rgba(255,255,255,.72)',
                borderRadius: 3,
                bgcolor: 'rgba(255,250,244,.96)',
                boxShadow: '0 14px 40px rgba(47,32,20,.16)',
                backdropFilter: 'blur(10px)',
              }}
            >
              <CardContent sx={{ p: '18px 20px !important' }}>
                <Stack direction="row" spacing={1} sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Box>
                    <Typography variant="overline" sx={{ color: '#a34b20', fontWeight: 800, letterSpacing: '.1em', lineHeight: 1.6 }}>
                      LOCAL FAVOURITE
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 800, color: '#28221e', lineHeight: 1.35 }}>
                      Reddy Gari Vindu
                    </Typography>
                  </Box>
                  <Box sx={{ width: 38, height: 38, display: 'grid', placeItems: 'center', color: '#8b431e', bgcolor: '#f5e5d4', borderRadius: 2 }}>
                    <RestaurantRoundedIcon />
                  </Box>
                </Stack>
                <Stack direction="row" spacing={2} sx={{ mt: 1.5, color: '#746b63', alignItems: 'center' }}>
                  <Stack direction="row" spacing={0.6} sx={{ alignItems: 'center' }}>
                    <AccessTimeRoundedIcon sx={{ fontSize: 17, color: '#bd5327' }} />
                    <Typography variant="caption" sx={{ fontWeight: 700 }}>~30 min prep</Typography>
                  </Stack>
                  <Stack direction="row" spacing={0.6} sx={{ alignItems: 'center' }}>
                    <HourglassBottomRoundedIcon sx={{ fontSize: 17, color: '#bd5327' }} />
                    <Typography variant="caption" sx={{ fontWeight: 700 }}>15 min pickup window</Typography>
                  </Stack>
                </Stack>
              </CardContent>
            </Card>
          </Box>
        </Box>

        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { sm: 'center' },
            justifyContent: 'space-between',
            gap: 1,
            mt: { xs: 6, md: 9 },
            pt: 2,
            borderTop: '1px solid #eee4d8',
          }}
        >
          <Typography variant="body2" sx={{ color: '#6e6258', fontWeight: 600 }}>
            Reddy Gari Vindu <Box component="span" sx={{ mx: 0.7, color: '#d7c6b3' }}>•</Box> Where tradition meets taste
          </Typography>
          <Typography variant="body2" sx={{ color: '#81766d' }}>
            Near Pulla Reddy Engineering College, Kalluru
          </Typography>
        </Box>

        {loading && (
          <Box sx={{ position: 'fixed', right: 20, bottom: 20, display: 'flex', alignItems: 'center', gap: 1, px: 1.5, py: 1, bgcolor: '#fff', border: '1px solid #eee4d8', borderRadius: 99, boxShadow: '0 4px 16px rgba(0,0,0,.08)' }}>
            <CircularProgress size={16} />
            <Typography variant="caption" sx={{ color: '#746b63', fontWeight: 700 }}>Checking today’s menu</Typography>
          </Box>
        )}
      </Container>
    </Box>
  );
};
