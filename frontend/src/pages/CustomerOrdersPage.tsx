import React, { useEffect, useState } from 'react';
import {
  Container,
  Typography,
  Paper,
  Box,
  Stepper,
  Step,
  StepLabel,
  Button,
  Chip,
  Alert,
  CircularProgress,
  Divider,
  Card,
  CardContent,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControlLabel,
  Radio,
  RadioGroup,
  FormControl,
  Rating,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import PaymentIcon from '@mui/icons-material/Payment';
import PlaceIcon from '@mui/icons-material/Place';
import CancelIcon from '@mui/icons-material/Cancel';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import RestaurantIcon from '@mui/icons-material/Restaurant';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import LockIcon from '@mui/icons-material/Lock';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import PhoneAndroidIcon from '@mui/icons-material/PhoneAndroid';
import StarIcon from '@mui/icons-material/Star';
import { Order, OrderStatus } from '../types';
import { orderApi } from '../services/api';
import { useAuth } from '../context/AuthContext';

const STATUS_STEPS = [
  { key: 'REQUESTED', label: 'Requested' },
  { key: 'AWAITING_COMMITMENT', label: 'Accepted by Kitchen' },
  { key: 'CONFIRMED', label: 'Paid & Scheduled' },
  { key: 'PREPARATION_STARTED', label: 'Cooking in Kitchen' },
  { key: 'READY', label: 'Ready for You!' },
  { key: 'CUSTOMER_ARRIVED', label: 'Arrived at Table' },
  { key: 'COMPLETED', label: 'Completed' },
];

export const CustomerOrdersPage: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Payment Dialog state
  const [payingOrder, setPayingOrder] = useState<Order | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'upi' | 'netbanking'>('card');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  // Rating state
  const [ratings, setRatings] = useState<{ [orderId: string]: number }>({});

  const fetchOrders = async (showLoading = false) => {
    if (!user) return;
    try {
      if (showLoading) setLoading(true);
      const customerId = user.id || '00000000-0000-0000-0000-000000000000';
      try {
        const data = await orderApi.getByCustomer(customerId);
        setOrders(data.reverse()); // latest first
      } catch {
        setOrders([]);
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders(true);
    const interval = setInterval(() => fetchOrders(false), 2500);
    return () => clearInterval(interval);
  }, [user]);

  const handleOpenPayDialog = (order: Order) => {
    setPayingOrder(order);
  };

  const handleConfirmPayment = async () => {
    if (!payingOrder) return;
    try {
      setIsProcessingPayment(true);
      setMessage(null);
      await orderApi.payOrder(payingOrder.id);
      setMessage({
        type: 'success',
        text: `✅ Commitment deposit of ₹${((payingOrder.commitmentAmountCents || 0) / 100).toFixed(0)} paid successfully! Kitchen has been notified.`,
      });
      setPayingOrder(null);
      await fetchOrders();
    } catch (err: any) {
      setMessage({ type: 'error', text: err?.response?.data?.message || 'Payment confirmation failed.' });
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const handleArrive = async (orderId: string) => {
    try {
      setActionLoading(orderId);
      setMessage(null);
      await orderApi.customerArrived(orderId);
      setMessage({ type: 'success', text: 'Kitchen notified that you have arrived!' });
      await fetchOrders();
    } catch (err: any) {
      setMessage({ type: 'error', text: err?.response?.data?.message || 'Could not update arrival status.' });
    } finally {
      setActionLoading(null);
    }
  };

  const handleCancel = async (orderId: string, refundable: boolean) => {
    const warningText = refundable
      ? 'Are you sure you want to cancel this order? Your commitment deposit will be refunded.'
      : 'Are you sure you want to cancel this order?';
    if (!window.confirm(warningText)) return;
    try {
      setActionLoading(orderId);
      setMessage(null);
      await orderApi.cancelOrder(orderId);
      if (refundable) {
        setMessage({ type: 'success', text: 'Order cancelled. Your commitment deposit refund has been initiated.' });
      } else {
        setMessage({ type: 'success', text: 'Order has been cancelled.' });
      }
      await fetchOrders();
    } catch (err: any) {
      setMessage({ type: 'error', text: err?.response?.data?.message || 'Failed to cancel order.' });
    } finally {
      setActionLoading(null);
    }
  };

  const getActiveStep = (status: OrderStatus): number => {
    switch (status) {
      case 'REQUESTED': return 0;
      case 'AWAITING_COMMITMENT':
      case 'ACCEPTED': return 1;
      case 'CONFIRMED':
      case 'PREPARATION_SCHEDULED': return 2;
      case 'PREPARATION_STARTED': return 3;
      case 'READY': return 4;
      case 'CUSTOMER_ARRIVED': return 5;
      case 'COMPLETED': return 6;
      default: return -1;
    }
  };

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case 'COMPLETED': return 'success';
      case 'READY': return 'primary';
      case 'PREPARATION_STARTED': return 'warning';
      case 'AWAITING_COMMITMENT':
      case 'ACCEPTED': return 'info';
      case 'CONFIRMED':
      case 'PREPARATION_SCHEDULED': return 'secondary';
      case 'REQUESTED': return 'warning';
      case 'REJECTED':
      case 'CANCELLED_BEFORE_PREPARATION':
      case 'CANCELLED_AFTER_PREPARATION':
      case 'NO_SHOW': return 'error';
      default: return 'default';
    }
  };

  const calculateMinutesUntilArrival = (arrivalIso: string): string => {
    try {
      const diffMs = new Date(arrivalIso).getTime() - Date.now();
      const diffMins = Math.round(diffMs / 60000);
      if (diffMins > 60) {
        const hours = Math.floor(diffMins / 60);
        const mins = diffMins % 60;
        return `in ~${hours}h ${mins}m`;
      } else if (diffMins > 0) {
        return `in ~${diffMins} mins`;
      } else if (diffMins > -15) {
        return 'Arrival window active now';
      } else {
        return 'Past scheduled time';
      }
    } catch {
      return '';
    }
  };

  if (!isAuthenticated) {
    return (
      <Container maxWidth="md" sx={{ py: 8, textAlign: 'center' }}>
        <Typography variant="h5" gutterBottom>
          Please log in to view your pre-orders.
        </Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <div>
          <Typography variant="h4" sx={{ fontWeight: 800, color: 'primary.main' }} gutterBottom>
            My Pre-Orders
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Live ticket tracker &amp; status updates for your dine-in meals
          </Typography>
        </div>
        <Button
          startIcon={<RefreshIcon />}
          onClick={() => fetchOrders(true)}
          variant="outlined"
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          Refresh
        </Button>
      </Box>

      {message && (
        <Alert severity={message.type} sx={{ mb: 3 }} onClose={() => setMessage(null)}>
          {message.text}
        </Alert>
      )}

      {loading && orders.length === 0 ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      ) : orders.length === 0 ? (
        <Paper sx={{ p: 5, textAlign: 'center', borderRadius: 3 }}>
          <RestaurantIcon sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            You have no active or past pre-orders yet.
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Browse our curated restaurants to pre-order and dine without waiting!
          </Typography>
        </Paper>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {orders.map((order) => {
            const step = getActiveStep(order.status);
            const isTerminal = ['REJECTED', 'CANCELLED_BEFORE_PREPARATION', 'CANCELLED_AFTER_PREPARATION', 'NO_SHOW'].includes(order.status);
            const isCompleted = order.status === 'COMPLETED';
            const timingText = calculateMinutesUntilArrival(order.expectedArrivalTime);
            const isPaid = order.paymentStatus === 'PAID';
            const isRefunded = order.paymentStatus === 'REFUNDED';
            const isNonRefundable = order.refundStatus === 'NON_REFUNDABLE';
            const isRefundable = order.paymentStatus === 'PAID' && order.refundStatus === 'REFUNDABLE_BEFORE_PREPARATION';
            const canCancel = !['COMPLETED', 'NO_SHOW', 'REJECTED', 'CANCELLED_BEFORE_PREPARATION', 'CANCELLED_AFTER_PREPARATION',
              'PREPARATION_STARTED', 'READY', 'CUSTOMER_ARRIVED'].includes(order.status);

            return (
              <Card
                key={order.id}
                elevation={3}
                sx={{
                  borderRadius: 3,
                  overflow: 'hidden',
                  borderLeft: order.status === 'READY' ? '6px solid #1e3c72' :
                    order.status === 'CONFIRMED' ? '6px solid #2e7d32' : undefined,
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2, flexWrap: 'wrap', gap: 1 }}>
                    <div>
                      <Typography variant="h6" sx={{ fontWeight: 800 }}>
                        {order.restaurantName || 'Restaurant Pre-Order'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                        Ticket #{order.id.slice(0, 8)} • {order.groupSize} Guests
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.primary', mt: 0.5 }}>
                        <AccessTimeIcon fontSize="small" color="action" />
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          Expected: {new Date(order.expectedArrivalTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ({timingText})
                        </Typography>
                      </Box>
                    </div>
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 0.5 }}>
                      <Chip
                        label={order.status.replace(/_/g, ' ')}
                        color={getStatusColor(order.status)}
                        sx={{ fontWeight: 700 }}
                      />
                      {isPaid && (
                        <Chip
                          icon={<CheckCircleIcon sx={{ fontSize: '16px !important' }} />}
                          label="Payment: PAID"
                          color="success"
                          size="small"
                          sx={{ fontWeight: 700 }}
                        />
                      )}
                      {isRefunded && (
                        <Chip label="Refund: Completed" color="info" size="small" sx={{ fontWeight: 700 }} />
                      )}
                    </Box>
                  </Box>

                  {/* Stepper for active orders */}
                  {!isTerminal && (
                    <Box sx={{ my: 3, overflowX: 'auto' }}>
                      <Stepper activeStep={step} alternativeLabel>
                        {STATUS_STEPS.map((s, index) => (
                          <Step key={s.key} completed={step > index}>
                            <StepLabel>{s.label}</StepLabel>
                          </Step>
                        ))}
                      </Stepper>
                    </Box>
                  )}

                  {/* Status messages */}
                  {order.status === 'REQUESTED' && (
                    <Alert severity="info" sx={{ my: 2 }}>
                      Pre-order submitted! Waiting for kitchen to accept your request.
                    </Alert>
                  )}

                  {(order.status === 'AWAITING_COMMITMENT' || order.status === 'ACCEPTED') && (
                    <Alert severity="success" sx={{ my: 2, fontWeight: 600 }}>
                      🎉 Your order has been accepted by the kitchen. Please proceed with commitment payment.
                    </Alert>
                  )}

                  {order.status === 'CONFIRMED' && (
                    <Alert severity="success" sx={{ my: 2 }}>
                      ✅ Payment confirmed! The kitchen has been notified and your order is scheduled.
                    </Alert>
                  )}

                  {/* Preparation started — non-refundable notice */}
                  {order.status === 'PREPARATION_STARTED' && (
                    <>
                      <Alert severity="warning" sx={{ my: 2, fontWeight: 600 }}>
                        👨‍🍳 Preparation has started! Your food is being cooked.
                      </Alert>
                      <Alert severity="error" icon={<LockIcon />} sx={{ my: 1, fontWeight: 600 }}>
                        <strong>Commitment is non-refundable after preparation starts.</strong><br />
                        {order.customerNotification || 'Your order is now being prepared. Your commitment amount is no longer refundable.'}
                      </Alert>
                    </>
                  )}

                  {/* Customer notification for cancelled / refunded */}
                  {order.status === 'CANCELLED_BEFORE_PREPARATION' && order.customerNotification && (
                    <Alert severity="info" sx={{ my: 2 }}>
                      {order.customerNotification}
                    </Alert>
                  )}

                  {order.status === 'REJECTED' && (
                    <Alert severity="error" sx={{ my: 2 }}>
                      The restaurant rejected the order.
                    </Alert>
                  )}

                  {isTerminal && !['REJECTED', 'CANCELLED_BEFORE_PREPARATION'].includes(order.status) && (
                    <Alert severity="error" sx={{ my: 2 }}>
                      Order status: {order.status.replace(/_/g, ' ')}
                    </Alert>
                  )}

                  {/* Dishes itemized breakdown */}
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, letterSpacing: 0.5 }}>
                    PRE-ORDERED DISHES:
                  </Typography>
                  <Box sx={{ my: 1, display: 'flex', flexDirection: 'column', gap: 0.75 }}>
                    {order.items && order.items.length > 0 ? (
                      order.items.map((it, idx) => (
                        <Box key={idx} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="body2">
                            <strong>{it.quantity}x</strong> {it.menuItemName || it.name || `Dish (${it.menuItemId.slice(0, 8)})`}
                            {it.priceAtOrder && (
                              <Typography component="span" variant="caption" color="text.secondary" sx={{ ml: 0.75 }}>
                                (₹{it.priceAtOrder} each)
                              </Typography>
                            )}
                          </Typography>
                          {it.priceAtOrder && (
                            <Typography variant="body2" sx={{ fontWeight: 700, color: '#1e293b' }}>
                              ₹{(it.priceAtOrder * it.quantity).toFixed(0)}
                            </Typography>
                          )}
                        </Box>
                      ))
                    ) : (
                      <Typography variant="body2" color="text.secondary">
                        Standard Pre-Order Tray
                      </Typography>
                    )}
                  </Box>

                  <Divider sx={{ my: 1.5 }} />
                  {(() => {
                    const orderSubtotal = order.subtotal ?? (order.items?.reduce((acc, it) => acc + (it.priceAtOrder || 0) * (it.quantity || 1), 0) || 0);
                    const depositVal = ((order.commitmentAmountCents || 0) / 100);
                    const remainingVal = order.remainingPayable ?? Math.max(0, orderSubtotal - depositVal);
                    return (
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="body2" color="text.secondary">
                            Dishes Subtotal:
                          </Typography>
                          <Typography variant="body2" sx={{ fontWeight: 700 }}>
                            ₹{orderSubtotal.toFixed(0)}
                          </Typography>
                        </Box>

                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="body2" color="text.secondary">
                            Commitment Deposit (25%, min ₹50):
                          </Typography>
                          <Typography variant="body1" sx={{ fontWeight: 800, color: 'primary.main' }}>
                            ₹{depositVal.toFixed(0)}
                            {isPaid && <CheckCircleIcon sx={{ ml: 0.5, color: 'success.main', fontSize: 18, verticalAlign: 'middle' }} />}
                            {isRefunded && <Chip label="Refunded" color="info" size="small" sx={{ ml: 1 }} />}
                          </Typography>
                        </Box>

                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="caption" color="text.secondary">
                            Remaining Payable at Venue:
                          </Typography>
                          <Typography variant="body2" sx={{ fontWeight: 700, color: '#475569' }}>
                            ₹{remainingVal.toFixed(0)}
                          </Typography>
                        </Box>

                        {order.estimatedPreparationTimeMinutes && (
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 0.5 }}>
                            <Typography variant="caption" color="text.secondary">
                              Estimated Kitchen Prep Time:
                            </Typography>
                            <Chip
                              size="small"
                              label={`~${order.estimatedPreparationTimeMinutes} mins`}
                              sx={{ height: 20, fontSize: '0.7rem', fontWeight: 700, bgcolor: 'rgba(30,60,114,0.08)', color: '#1e3c72' }}
                            />
                          </Box>
                        )}
                      </Box>
                    );
                  })()}

                  {/* Rating for completed order */}
                  {isCompleted && (
                    <Box sx={{ mt: 2, p: 2, bgcolor: 'background.default', borderRadius: 2, textAlign: 'center' }}>
                      <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
                        How was your dining experience?
                      </Typography>
                      <Rating
                        value={ratings[order.id] || 5}
                        onChange={(_, v) => {
                          if (v) setRatings((prev) => ({ ...prev, [order.id]: v }));
                        }}
                        emptyIcon={<StarIcon style={{ opacity: 0.55 }} fontSize="inherit" />}
                      />
                      {ratings[order.id] && (
                        <Typography variant="caption" color="success.main" sx={{ display: 'block', mt: 0.5, fontWeight: 600 }}>
                          Thank you for your rating! ⭐
                        </Typography>
                      )}
                    </Box>
                  )}

                  {/* Action buttons */}
                  <Box sx={{ display: 'flex', gap: 2, mt: 2, flexWrap: 'wrap' }}>
                    {(order.status === 'AWAITING_COMMITMENT' || order.status === 'ACCEPTED') && (
                      <Button
                        variant="contained"
                        color="success"
                        startIcon={<PaymentIcon />}
                        disabled={actionLoading === order.id}
                        onClick={() => handleOpenPayDialog(order)}
                        sx={{ fontWeight: 700, textTransform: 'none' }}
                      >
                        Proceed to Pay ₹{((order.commitmentAmountCents || 0) / 100).toFixed(0)}
                      </Button>
                    )}

                    {order.status === 'READY' && (
                      <Button
                        variant="contained"
                        color="primary"
                        startIcon={<PlaceIcon />}
                        disabled={actionLoading === order.id}
                        onClick={() => handleArrive(order.id)}
                        sx={{ fontWeight: 700, textTransform: 'none' }}
                      >
                        I Have Arrived
                      </Button>
                    )}

                    {canCancel && (
                      <Button
                        variant="outlined"
                        color="error"
                        startIcon={<CancelIcon />}
                        disabled={actionLoading === order.id}
                        onClick={() => handleCancel(order.id, isRefundable)}
                        sx={{ textTransform: 'none' }}
                      >
                        {isRefundable ? 'Cancel & Refund' : 'Cancel Order'}
                      </Button>
                    )}
                  </Box>
                </CardContent>
              </Card>
            );
          })}
        </Box>
      )}

      {/* ─── Payment Gateway Dialog ─────────────────────────────────────── */}
      <Dialog open={!!payingOrder} onClose={() => !isProcessingPayment && setPayingOrder(null)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 800, pb: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <PaymentIcon color="primary" />
            Commitment Payment
          </Box>
        </DialogTitle>
        <DialogContent dividers>
          {payingOrder && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {/* Order summary */}
              <Box sx={{ p: 2, bgcolor: '#f8fafc', borderRadius: 2, border: '1px solid rgba(0,0,0,0.08)' }}>
                <Typography variant="body2" color="text.secondary">
                  Restaurant: <strong>{payingOrder.restaurantName || 'Reddy Gari Vindu'}</strong>
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  Ticket: <strong>#{payingOrder.id.slice(0, 8)}</strong>
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  {payingOrder.groupSize} Guests &bull; Arriving at{' '}
                  {new Date(payingOrder.expectedArrivalTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Typography>
                <Divider sx={{ my: 1.5 }} />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" color="text.secondary">Commitment Deposit:</Typography>
                  <Typography variant="h5" color="primary" sx={{ fontWeight: 800 }}>
                    ₹{((payingOrder.commitmentAmountCents || 0) / 100).toFixed(0)}
                  </Typography>
                </Box>
              </Box>

              {/* Refund policy — clearly displayed */}
              <Alert severity="info" icon={<LockIcon />} sx={{ borderRadius: 2 }}>
                <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}>Refund Policy</Typography>
                <Typography variant="body2">
                  Your commitment amount is <strong>refundable</strong> if you cancel before food preparation starts.
                  Once preparation begins, the commitment amount is <strong>non-refundable</strong>.
                </Typography>
              </Alert>

              {/* Payment method selector */}
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
                  Select Payment Method
                </Typography>
                <FormControl fullWidth>
                  <RadioGroup
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as 'card' | 'upi' | 'netbanking')}
                  >
                    <Paper variant="outlined" sx={{ mb: 1, borderRadius: 2, px: 1, borderColor: paymentMethod === 'card' ? 'primary.main' : 'divider', borderWidth: paymentMethod === 'card' ? 2 : 1 }}>
                      <FormControlLabel
                        value="card"
                        control={<Radio />}
                        label={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <CreditCardIcon fontSize="small" color="action" />
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>Credit / Debit Card</Typography>
                          </Box>
                        }
                      />
                    </Paper>
                    <Paper variant="outlined" sx={{ mb: 1, borderRadius: 2, px: 1, borderColor: paymentMethod === 'upi' ? 'primary.main' : 'divider', borderWidth: paymentMethod === 'upi' ? 2 : 1 }}>
                      <FormControlLabel
                        value="upi"
                        control={<Radio />}
                        label={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <PhoneAndroidIcon fontSize="small" color="action" />
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>UPI (PhonePe / GPay / Paytm)</Typography>
                          </Box>
                        }
                      />
                    </Paper>
                    <Paper variant="outlined" sx={{ borderRadius: 2, px: 1, borderColor: paymentMethod === 'netbanking' ? 'primary.main' : 'divider', borderWidth: paymentMethod === 'netbanking' ? 2 : 1 }}>
                      <FormControlLabel
                        value="netbanking"
                        control={<Radio />}
                        label={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <AccountBalanceIcon fontSize="small" color="action" />
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>Net Banking</Typography>
                          </Box>
                        }
                      />
                    </Paper>
                  </RadioGroup>
                </FormControl>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2, flexDirection: 'column', gap: 1 }}>
          <Button
            variant="contained"
            fullWidth
            size="large"
            disabled={isProcessingPayment}
            startIcon={isProcessingPayment ? <CircularProgress size={18} color="inherit" /> : <PaymentIcon />}
            onClick={handleConfirmPayment}
            sx={{
              fontWeight: 800,
              fontSize: '1rem',
              py: 1.4,
              background: 'linear-gradient(135deg, #2e7d32 0%, #43a047 100%)',
              '&:hover': { background: 'linear-gradient(135deg, #1b5e20 0%, #2e7d32 100%)' },
              textTransform: 'none',
            }}
          >
            {isProcessingPayment ? 'Processing...' : `Pay ₹${((payingOrder?.commitmentAmountCents || 0) / 100).toFixed(0)} Now`}
          </Button>
          <Button
            variant="text"
            fullWidth
            onClick={() => setPayingOrder(null)}
            disabled={isProcessingPayment}
            sx={{ color: 'text.secondary', textTransform: 'none' }}
          >
            Cancel
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};