import React, { useState } from 'react';
import {
  Drawer,
  Box,
  Typography,
  IconButton,
  Divider,
  Button,
  TextField,
  Chip,
  Alert,
  CircularProgress,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import DeleteIcon from '@mui/icons-material/Delete';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PeopleIcon from '@mui/icons-material/People';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    totalItems,
    subtotal,
    commitmentAmountCents,
    remainingPayable,
    updateQuantity,
    removeFromCart,
    clearCart,
    groupSize,
    setGroupSize,
    arrivalTime,
    setArrivalTime,
    isDrawerOpen,
    setIsDrawerOpen,
    placeOrder,
  } = useCart();

  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const depositRupees = (commitmentAmountCents / 100);

  // Dynamic explainable prep time calculation based on Phase 1 baseline & item critical path
  const maxItemPrep = Math.max(0, ...cart.map((ci) => ci.item.preparationTimeMinutes || 0));
  const basePrep = maxItemPrep > 0 ? maxItemPrep : 18;
  const qtyIncrement = totalItems > 1 ? Math.min((totalItems - 1) * 2, 16) : 0;
  const estimatedCartPrepMinutes = basePrep + qtyIncrement;

  const setQuickArrival = (minutesAhead: number) => {
    const d = new Date();
    d.setMinutes(d.getMinutes() + minutesAhead);
    setArrivalTime(d.toISOString().slice(0, 16));
  };

  const handleCheckout = async () => {
    if (!isAuthenticated) {
      setIsDrawerOpen(false);
      navigate('/student/auth', { state: { from: { pathname: window.location.pathname } } });
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const created = await placeOrder();
      navigate('/orders', { state: { newOrderId: created.id } });
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Could not place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Drawer
      anchor="right"
      open={isDrawerOpen}
      onClose={() => setIsDrawerOpen(false)}
      slotProps={{
        backdrop: {
          sx: { backdropFilter: 'blur(3px)' },
        },
        paper: {
          sx: {
            width: { xs: '100%', sm: 440 },
            display: 'flex',
            flexDirection: 'column',
            bgcolor: '#ffffff',
            boxShadow: '-8px 0 30px rgba(0,0,0,0.12)',
          },
        },
      }}
    >
      {/* Drawer Header */}
      <Box
        sx={{
          p: 2.5,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid #f1f5f9',
          bgcolor: '#f8fafc',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: 2.5,
              bgcolor: 'rgba(30, 60, 114, 0.1)',
              color: '#1e3c72',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ShoppingBagOutlinedIcon />
          </Box>
          <div>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#1e3c72', lineHeight: 1.2 }}>
              Your Pre-Order Tray
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Reddy Gari Vindu • {totalItems} {totalItems === 1 ? 'item' : 'items'}
            </Typography>
          </div>
        </Box>

        <IconButton size="small" onClick={() => setIsDrawerOpen(false)}>
          <CloseIcon />
        </IconButton>
      </Box>

      {error && (
        <Alert severity="error" onClose={() => setError(null)} sx={{ m: 2, mb: 0 }}>
          {error}
        </Alert>
      )}

      {/* Cart Content */}
      {cart.length === 0 ? (
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            p: 4,
            textAlign: 'center',
          }}
        >
          <Box
            sx={{
              width: 80,
              height: 80,
              borderRadius: '50%',
              bgcolor: '#f1f5f9',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#94a3b8',
              mb: 2,
            }}
          >
            <ShoppingBagOutlinedIcon sx={{ fontSize: 44 }} />
          </Box>
          <Typography variant="h6" sx={{ fontWeight: 700, color: '#334155', mb: 0.5 }}>
            Your tray is empty
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 280, mb: 3 }}>
            Add dishes from Reddy Gari Vindu to configure arrival time and pre-order.
          </Typography>
          <Button
            variant="outlined"
            onClick={() => setIsDrawerOpen(false)}
            sx={{ textTransform: 'none', fontWeight: 700, borderRadius: 2 }}
          >
            Browse Menu
          </Button>
        </Box>
      ) : (
        <Box sx={{ flexGrow: 1, overflowY: 'auto', p: 2.5 }}>
          {/* Items List */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
            <Typography variant="caption" sx={{ fontWeight: 800, color: '#64748b', letterSpacing: 0.5 }}>
              SELECTED DISHES
            </Typography>
            <Button
              size="small"
              color="error"
              onClick={clearCart}
              sx={{ textTransform: 'none', fontSize: '0.75rem', p: 0 }}
            >
              Clear all
            </Button>
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mb: 3 }}>
            {cart.map((ci) => (
              <Box
                key={ci.item.id}
                sx={{
                  p: 1.75,
                  borderRadius: 2.5,
                  bgcolor: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1,
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, flexGrow: 1, minWidth: 0 }}>
                  {ci.item.imageUrl ? (
                    <Box
                      component="img"
                      src={ci.item.imageUrl}
                      alt={ci.item.name}
                      sx={{
                        width: 48,
                        height: 48,
                        borderRadius: 1.5,
                        objectFit: 'cover',
                        flexShrink: 0,
                        border: '1px solid #e2e8f0',
                      }}
                    />
                  ) : (
                    <Box
                      sx={{
                        width: 48,
                        height: 48,
                        borderRadius: 1.5,
                        bgcolor: 'rgba(30, 60, 114, 0.08)',
                        color: '#1e3c72',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <ShoppingBagOutlinedIcon fontSize="small" />
                    </Box>
                  )}
                  <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#1e293b' }} noWrap>
                      {ci.item.name}
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 800, color: '#ff6f00', mt: 0.25 }}>
                      ₹{(ci.item.price * ci.quantity).toFixed(2)}
                      <Typography component="span" variant="caption" color="text.secondary" sx={{ ml: 0.75 }}>
                        (₹{ci.item.price.toFixed(2)} each)
                      </Typography>
                    </Typography>
                  </Box>
                </Box>

                {/* Quantity Controls */}
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    bgcolor: '#ffffff',
                    borderRadius: 2,
                    border: '1px solid #cbd5e1',
                    px: 0.5,
                  }}
                >
                  <IconButton
                    size="small"
                    onClick={() => updateQuantity(ci.item.id, -1)}
                    sx={{ p: 0.5, color: '#475569' }}
                  >
                    {ci.quantity === 1 ? <DeleteIcon fontSize="small" color="error" /> : <RemoveIcon fontSize="small" />}
                  </IconButton>
                  <Typography
                    variant="body2"
                    sx={{ fontWeight: 800, minWidth: 24, textAlign: 'center', color: '#1e293b' }}
                  >
                    {ci.quantity}
                  </Typography>
                  <IconButton
                    size="small"
                    onClick={() => updateQuantity(ci.item.id, 1)}
                    sx={{ p: 0.5, color: '#1e3c72' }}
                  >
                    <AddIcon fontSize="small" />
                  </IconButton>
                </Box>
              </Box>
            ))}
          </Box>

          <Divider sx={{ my: 2.5 }} />

          {/* Group Size Controls */}
          <Box sx={{ mb: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.25 }}>
              <PeopleIcon fontSize="small" sx={{ color: '#1e3c72' }} />
              <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#1e293b' }}>
                Group Size / Guests:
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              {[1, 2, 4, 6, 8].map((size) => (
                <Chip
                  key={size}
                  label={`${size} ${size === 1 ? 'Guest' : 'Guests'}`}
                  clickable
                  onClick={() => setGroupSize(size)}
                  color={groupSize === size ? 'primary' : 'default'}
                  variant={groupSize === size ? 'filled' : 'outlined'}
                  sx={{
                    fontWeight: 700,
                    borderRadius: 2,
                    borderColor: groupSize === size ? '#1e3c72' : '#cbd5e1',
                  }}
                />
              ))}
            </Box>
          </Box>

          {/* Expected Arrival Time Controls */}
          <Box sx={{ mb: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.25 }}>
              <AccessTimeIcon fontSize="small" sx={{ color: '#ff6f00' }} />
              <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#1e293b' }}>
                Expected Arrival Time:
              </Typography>
            </Box>

            {/* Quick time selector pills */}
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 1.5 }}>
              <Chip
                label="In 30 mins"
                size="small"
                onClick={() => setQuickArrival(30)}
                clickable
                variant="outlined"
                sx={{ fontWeight: 600, borderRadius: 1.5 }}
              />
              <Chip
                label="In 45 mins"
                size="small"
                onClick={() => setQuickArrival(45)}
                clickable
                variant="outlined"
                sx={{ fontWeight: 600, borderRadius: 1.5 }}
              />
              <Chip
                label="In 1 hour"
                size="small"
                onClick={() => setQuickArrival(60)}
                clickable
                variant="outlined"
                sx={{ fontWeight: 600, borderRadius: 1.5 }}
              />
              <Chip
                label="In 1.5 hours"
                size="small"
                onClick={() => setQuickArrival(90)}
                clickable
                variant="outlined"
                sx={{ fontWeight: 600, borderRadius: 1.5 }}
              />
            </Box>

            <TextField
              type="datetime-local"
              fullWidth
              size="small"
              value={arrivalTime}
              onChange={(e) => setArrivalTime(e.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
              sx={{
                bgcolor: '#f8fafc',
                borderRadius: 2,
                '& .MuiOutlinedInput-root': { borderRadius: 2 },
              }}
            />
          </Box>

          <Divider sx={{ my: 2.5 }} />

          {/* Reservation Policy Badges */}
          <Box sx={{ display: 'flex', gap: 1.5, mb: 2 }}>
            <Box
              sx={{
                flex: 1,
                p: 1.5,
                borderRadius: 2,
                bgcolor: 'rgba(30, 60, 114, 0.06)',
                border: '1px solid rgba(30, 60, 114, 0.1)',
                textAlign: 'center',
              }}
            >
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontWeight: 600 }}>
                Est. Prep Time
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 800, color: '#1e3c72' }}>
                ~{estimatedCartPrepMinutes} mins
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontSize: '0.65rem' }}>
                + queue load on submit
              </Typography>
            </Box>

            <Box
              sx={{
                flex: 1,
                p: 1.5,
                borderRadius: 2,
                bgcolor: 'rgba(255, 111, 0, 0.08)',
                border: '1px solid rgba(255, 111, 0, 0.15)',
                textAlign: 'center',
              }}
            >
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontWeight: 600 }}>
                Arrival Grace
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 800, color: '#d95d00' }}>
                15 mins
              </Typography>
            </Box>
          </Box>
        </Box>
      )}

      {/* Drawer Footer with Pricing & Order Action */}
      {cart.length > 0 && (
        <Box
          sx={{
            p: 2.5,
            borderTop: '1px solid #f1f5f9',
            bgcolor: '#ffffff',
            boxShadow: '0 -4px 16px rgba(0,0,0,0.05)',
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Dishes Subtotal:
            </Typography>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#1e293b' }}>
              ₹{subtotal.toFixed(2)}
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <div>
              <Typography variant="body2" sx={{ fontWeight: 700, color: '#ff6f00' }}>
                Commitment Deposit:
              </Typography>
              <Typography variant="caption" color="text.secondary">
                25% (min ₹50) — pay after acceptance
              </Typography>
            </div>
            <Typography variant="subtitle1" sx={{ fontWeight: 900, color: '#ff6f00' }}>
              ₹{depositRupees.toFixed(2)}
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <div>
              <Typography variant="body2" color="text.secondary">
                Remaining at Restaurant:
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Payable after dining at venue
              </Typography>
            </div>
            <Typography variant="body1" sx={{ fontWeight: 700, color: '#475569' }}>
              ₹{remainingPayable.toFixed(2)}
            </Typography>
          </Box>

          <Button
            variant="contained"
            fullWidth
            size="large"
            disabled={loading}
            onClick={handleCheckout}
            endIcon={!loading && <ArrowForwardIcon />}
            sx={{
              py: 1.6,
              fontWeight: 800,
              fontSize: '1rem',
              borderRadius: 2.5,
              textTransform: 'none',
              background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)',
              boxShadow: '0 6px 18px rgba(30, 60, 114, 0.28)',
              '&:hover': {
                background: 'linear-gradient(135deg, #14274e 0%, #1e3c72 100%)',
              },
            }}
          >
            {loading ? (
              <CircularProgress size={24} color="inherit" />
            ) : isAuthenticated ? (
              'Send Pre-Order Request'
            ) : (
              'Sign In to Pre-Order'
            )}
          </Button>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: 'center', mt: 1 }}>
            No payment required now. Kitchen will review and accept your order.
          </Typography>
        </Box>
      )}
    </Drawer>
  );
};