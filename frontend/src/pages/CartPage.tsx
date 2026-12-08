import React, { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Divider,
  IconButton,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import RemoveRoundedIcon from '@mui/icons-material/RemoveRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import LunchDiningRoundedIcon from '@mui/icons-material/LunchDiningRounded';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const localDateTimeValue = (date: Date) => {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 16);
};

const dishPhotoFor = (dishName: string) => {
  const name = dishName.toLowerCase();
  if (/biryani|pulao|fried rice|rice/.test(name)) return 'https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?auto=format&fit=crop&w=400&q=80';
  if (/paneer|curry|masala|gravy|butter chicken|chicken|mutton|egg|dal|korma/.test(name)) return 'https://images.unsplash.com/photo-1701579231378-3726490a407b?auto=format&fit=crop&w=400&q=80';
  if (/dosa|idli|vada|uttapam|upma|pongal|poori|paratha|chapati|roti/.test(name)) return 'https://images.unsplash.com/photo-1743517894265-c86ab035adef?auto=format&fit=crop&w=400&q=80';
  if (/samosa|pakora|pakoda|snack|starter|cutlet|bajji|bonda|fries|fry/.test(name)) return 'https://images.unsplash.com/photo-1767469576715-a4eb8bcfa204?auto=format&fit=crop&w=400&q=80';
  return 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80';
};

export const CartPage: React.FC = () => {
  const navigate = useNavigate();
  const { isStudentAuthenticated } = useAuth();
  const {
    cart,
    restaurantId,
    totalItems,
    subtotal,
    commitmentAmountCents,
    remainingPayable,
    updateQuantity,
    clearCart,
    groupSize,
    setGroupSize,
    arrivalTime,
    setArrivalTime,
    placeOrder,
  } = useCart();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const prepMinutes = Math.max(18, ...cart.map(({ item }) => item.preparationTimeMinutes || 0)) + Math.min(Math.max(0, totalItems - 1) * 2, 16);

  const setQuickArrival = (minutesAhead: number) => {
    const time = new Date();
    time.setMinutes(time.getMinutes() + minutesAhead);
    setArrivalTime(localDateTimeValue(time));
  };

  const handleCheckout = async () => {
    setError(null);
    if (!isStudentAuthenticated) {
      navigate('/student/auth', { state: { from: { pathname: '/cart' } } });
      return;
    }
    try {
      setLoading(true);
      const order = await placeOrder();
      navigate('/orders', { state: { newOrderId: order.id } });
    } catch (cause: unknown) {
      const requestError = cause as { message?: string; response?: { data?: { message?: string } } };
      setError(requestError.response?.data?.message || requestError.message || 'Could not place your pre-order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ minHeight: 'calc(100vh - 76px)', py: { xs: 3, md: 5 }, background: 'linear-gradient(180deg,#fffaf4 0%,#f6f4f0 100%)' }}>
      <Container maxWidth="lg">
        <Button onClick={() => navigate(restaurantId ? `/restaurants/${restaurantId}` : '/')} startIcon={<ArrowBackRoundedIcon />} sx={{ mb: 2, color: '#68594d', fontWeight: 700 }}>
          Back to menu
        </Button>

        <Box sx={{ mb: 3.5 }}>
          <Chip icon={<ShoppingBagOutlinedIcon />} label="YOUR PRE-ORDER" sx={{ mb: 1.2, bgcolor: '#f3e4d5', color: '#78350f', fontWeight: 800, letterSpacing: '.04em' }} />
          <Typography variant="h3" sx={{ color: '#302821', fontSize: { xs: '2rem', md: '2.65rem' } }}>Review your tray</Typography>
          <Typography sx={{ mt: .65, color: '#81766d' }}>Adjust your dishes and arrival plan before sending your request to the kitchen.</Typography>
        </Box>

        {error && <Alert severity="error" onClose={() => setError(null)} sx={{ mb: 2.5, borderRadius: 3 }}>{error}</Alert>}

        {cart.length === 0 ? (
          <Paper elevation={0} sx={{ p: { xs: 4, md: 7 }, textAlign: 'center', border: '1px solid #eee4d8', borderRadius: 5 }}>
            <Box sx={{ mx: 'auto', mb: 2, width: 76, height: 76, display: 'grid', placeItems: 'center', borderRadius: '50%', bgcolor: '#f8eee4', color: '#8a3f19' }}>
              <LunchDiningRoundedIcon sx={{ fontSize: 38 }} />
            </Box>
            <Typography variant="h5" sx={{ fontWeight: 850, color: '#302821' }}>Your tray is empty</Typography>
            <Typography sx={{ mt: 1, mb: 3, color: '#81766d' }}>Choose a few dishes from the menu and they’ll appear here.</Typography>
            <Button variant="contained" onClick={() => navigate('/')} sx={{ px: 3, py: 1.2, borderRadius: 3 }}>Browse restaurants</Button>
          </Paper>
        ) : (
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0,1.55fr) minmax(310px,.85fr)' }, gap: { xs: 2, md: 3 }, alignItems: 'start' }}>
            <Stack spacing={2}>
              <Paper elevation={0} sx={{ p: { xs: 2, sm: 2.5 }, border: '1px solid #eee4d8', borderRadius: 4 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 850, color: '#302821' }}>Reddy Gari Vindu</Typography>
                    <Typography variant="body2" sx={{ color: '#81766d' }}>{totalItems} {totalItems === 1 ? 'dish' : 'dishes'} selected</Typography>
                  </Box>
                  <Button color="error" onClick={clearCart} sx={{ fontWeight: 700 }}>Clear tray</Button>
                </Box>
                <Stack spacing={1.25}>
                  {cart.map(({ item, quantity }) => (
                    <Box key={item.id} sx={{ display: 'grid', gridTemplateColumns: { xs: '52px minmax(0,1fr)', sm: '68px minmax(0,1fr) auto' }, gap: 1.5, alignItems: 'center', p: 1.5, borderRadius: 3, bgcolor: '#fffaf5', border: '1px solid #f0e5d9' }}>
                      <Box sx={{ width: { xs: 52, sm: 68 }, height: { xs: 52, sm: 68 }, display: 'grid', placeItems: 'center', overflow: 'hidden', borderRadius: 2.5, bgcolor: '#f3e6d8', color: '#8a3f19' }}>
                        <Box component="img" src={item.imageUrl || dishPhotoFor(item.name)} alt={item.name} sx={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(event: React.SyntheticEvent<HTMLImageElement>) => { event.currentTarget.style.display = 'none'; }} />
                      </Box>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography sx={{ fontWeight: 800, color: '#302821' }}>{item.name}</Typography>
                        <Typography variant="body2" sx={{ color: '#d85c25', fontWeight: 750, mt: .25 }}>₹{(Number(item.price) * quantity).toFixed(2)}</Typography>
                        <Typography variant="caption" sx={{ color: '#81766d' }}>₹{Number(item.price).toFixed(2)} each</Typography>
                      </Box>
                      <Box sx={{ gridColumn: { xs: '2', sm: 'auto' }, justifySelf: { xs: 'start', sm: 'end' }, display: 'flex', alignItems: 'center', border: '1px solid #e7d8c9', borderRadius: 99, bgcolor: '#fff' }}>
                        <IconButton aria-label={`Remove one ${item.name}`} size="small" onClick={() => updateQuantity(item.id, -1)} sx={{ color: quantity === 1 ? '#c2413b' : '#68594d' }}>
                          {quantity === 1 ? <DeleteOutlineRoundedIcon fontSize="small" /> : <RemoveRoundedIcon fontSize="small" />}
                        </IconButton>
                        <Typography sx={{ minWidth: 25, textAlign: 'center', fontWeight: 800 }}>{quantity}</Typography>
                        <IconButton aria-label={`Add one ${item.name}`} size="small" onClick={() => updateQuantity(item.id, 1)} sx={{ color: '#8a3f19' }}><AddRoundedIcon fontSize="small" /></IconButton>
                      </Box>
                    </Box>
                  ))}
                </Stack>
              </Paper>

              <Paper elevation={0} sx={{ p: { xs: 2.25, sm: 2.75 }, border: '1px solid #eee4d8', borderRadius: 4 }}>
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', mb: 1.5, color: '#8a3f19' }}><GroupsRoundedIcon /><Typography variant="subtitle1" sx={{ fontWeight: 850, color: '#302821' }}>Group size</Typography></Box>
                <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
                  {[1, 2, 4, 6, 8].map((size) => <Chip key={size} clickable onClick={() => setGroupSize(size)} label={`${size} ${size === 1 ? 'Guest' : 'Guests'}`} color={groupSize === size ? 'primary' : 'default'} variant={groupSize === size ? 'filled' : 'outlined'} sx={{ fontWeight: 750, borderRadius: 99 }} />)}
                </Stack>
                <Divider sx={{ my: 2.5 }} />
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', mb: 1.5, color: '#d85c25' }}><AccessTimeRoundedIcon /><Typography variant="subtitle1" sx={{ fontWeight: 850, color: '#302821' }}>When will you arrive?</Typography></Box>
                <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', mb: 1.75 }}>
                  {[30, 45, 60, 90].map((minutes) => <Chip key={minutes} clickable onClick={() => setQuickArrival(minutes)} label={minutes === 60 ? 'In 1 hour' : minutes === 90 ? 'In 1.5 hours' : `In ${minutes} mins`} variant="outlined" sx={{ borderRadius: 99, fontWeight: 650 }} />)}
                </Stack>
                <TextField fullWidth type="datetime-local" label="Expected arrival" value={arrivalTime} onChange={(event) => setArrivalTime(event.target.value)} slotProps={{ inputLabel: { shrink: true } }} />
              </Paper>
            </Stack>

            <Paper elevation={0} sx={{ p: { xs: 2.5, sm: 3 }, border: '1px solid #eee4d8', borderRadius: 4, position: { md: 'sticky' }, top: { md: 96 } }}>
              <Typography variant="h6" sx={{ fontWeight: 850, color: '#302821' }}>Order summary</Typography>
              <Typography variant="body2" sx={{ color: '#81766d', mt: .35, mb: 2.5 }}>A quick review before the kitchen gets your request.</Typography>
              <Stack spacing={1.5}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}><Typography color="text.secondary">Dishes subtotal</Typography><Typography sx={{ fontWeight: 800 }}>₹{subtotal.toFixed(2)}</Typography></Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, alignItems: 'start' }}><Box><Typography sx={{ color: '#d85c25', fontWeight: 750 }}>Commitment deposit</Typography><Typography variant="caption" color="text.secondary">25% of subtotal, minimum ₹50</Typography></Box><Typography sx={{ color: '#d85c25', fontWeight: 850 }}>₹{(commitmentAmountCents / 100).toFixed(2)}</Typography></Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, alignItems: 'start' }}><Box><Typography color="text.secondary">Remaining at restaurant</Typography><Typography variant="caption" color="text.secondary">Pay after dining</Typography></Box><Typography sx={{ color: '#475569', fontWeight: 750 }}>₹{remainingPayable.toFixed(2)}</Typography></Box>
              </Stack>
              <Divider sx={{ my: 2.5 }} />
              <Box sx={{ display: 'flex', gap: 1.2, p: 1.5, mb: 2.5, borderRadius: 3, bgcolor: '#f8f2eb' }}>
                <AccessTimeRoundedIcon sx={{ color: '#8a3f19', mt: .1 }} />
                <Box><Typography variant="body2" sx={{ fontWeight: 800, color: '#302821' }}>About {prepMinutes} minutes prep</Typography><Typography variant="caption" sx={{ color: '#81766d' }}>The kitchen confirms your final time after review.</Typography></Box>
              </Box>
              <Button fullWidth variant="contained" size="large" disabled={loading} onClick={handleCheckout} endIcon={!loading && <ArrowForwardRoundedIcon />} sx={{ py: 1.5, borderRadius: 3, fontSize: '1rem', fontWeight: 850, bgcolor: '#8a3f19', '&:hover': { bgcolor: '#642b0d' } }}>
                {loading ? <CircularProgress size={24} color="inherit" /> : isStudentAuthenticated ? 'Send pre-order request' : 'Sign in to continue'}
              </Button>
              <Typography variant="caption" sx={{ display: 'block', mt: 1.5, textAlign: 'center', color: '#81766d' }}>No payment is taken now. The kitchen will review your request.</Typography>
            </Paper>
          </Box>
        )}
      </Container>
    </Box>
  );
};
