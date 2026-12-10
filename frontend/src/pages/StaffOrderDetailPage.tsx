import React, { useCallback, useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Box,
  Typography,
  Paper,
  Chip,
  Button,
  Divider,
  CircularProgress,
  Alert,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import OutdoorGrillIcon from '@mui/icons-material/OutdoorGrill';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PersonIcon from '@mui/icons-material/Person';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PeopleIcon from '@mui/icons-material/People';
import PaymentIcon from '@mui/icons-material/Payment';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import { Order, OrderStatus } from '../types';
import { orderApi } from '../services/api';

const statusColor = (s: OrderStatus) => {
  switch (s) {
    case 'CONFIRMED': return 'secondary';
    case 'PREPARATION_STARTED': return 'warning';
    case 'READY': return 'primary';
    case 'CUSTOMER_ARRIVED':
    case 'COMPLETED': return 'success';
    case 'REQUESTED': return 'error';
    case 'AWAITING_COMMITMENT': return 'info';
    default: return 'default';
  }
};

const statusLabel: Partial<Record<OrderStatus, string>> = {
  REQUESTED: 'Incoming — Awaiting Acceptance',
  AWAITING_COMMITMENT: 'Accepted — Awaiting Customer Payment',
  CONFIRMED: 'Paid & Scheduled — Ready to Cook',
  PREPARATION_STARTED: 'Cooking in Progress',
  READY: 'Ready for Customer',
  CUSTOMER_ARRIVED: 'Customer Arrived',
  COMPLETED: 'Completed',
  REJECTED: 'Rejected',
  CANCELLED_BEFORE_PREPARATION: 'Cancelled',
};

export const StaffOrderDetailPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fetchOrder = useCallback(async () => {
    if (!orderId) return;
    try {
      const data = await orderApi.getOrder(orderId);
      setOrder(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    void fetchOrder();
  }, [fetchOrder]);

  const handleAction = async (action: () => Promise<Order>, successMsg: string) => {
    try {
      setActionLoading(true);
      setMessage(null);
      const updated = await action();
      setOrder(updated);
      setMessage({ type: 'success', text: successMsg });
    } catch (err: any) {
      setMessage({ type: 'error', text: err?.response?.data?.message || 'Operation failed' });
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 12 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!order) {
    return (
      <Container maxWidth="sm" sx={{ py: 8 }}>
        <Alert severity="error">Order not found.</Alert>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/kitchen')} sx={{ mt: 2 }}>
          Back to Kitchen
        </Button>
      </Container>
    );
  }

  const orderSubtotal = order.subtotal
    ?? (order.items ? order.items.reduce((sum, it) => sum + (it.priceAtOrder || 0) * (it.quantity || 1), 0) : 0);
  const deposit = ((order.commitmentAmountCents || 0) / 100);
  const remaining = order.remainingPayable ?? Math.max(0, orderSubtotal - deposit);

  return (
    <Container maxWidth="sm" sx={{ py: 4 }}>
      {/* Back button */}
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate('/kitchen')}
        sx={{ mb: 3, fontWeight: 700, textTransform: 'none' }}
        variant="outlined"
      >
        Back to Kitchen Orders
      </Button>

      {message && (
        <Alert severity={message.type} sx={{ mb: 3 }} onClose={() => setMessage(null)}>
          {message.text}
        </Alert>
      )}

      <Paper elevation={4} sx={{ borderRadius: 3, overflow: 'hidden' }}>
        {/* Header bar */}
        <Box
          sx={{
            background: 'linear-gradient(135deg, #78350f 0%, #9a491e 100%)',
            color: 'white',
            p: 3,
          }}
        >
          <Typography variant="h5" sx={{ fontWeight: 800, mb: 0.5 }}>
            Order Details
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.85 }}>
            Ticket #{order.id.slice(0, 8).toUpperCase()} &bull; {order.restaurantName || 'Reddy Gari Vindu'}
          </Typography>
        </Box>

        <Box sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          {/* Status */}
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography variant="subtitle2" color="text.secondary" sx={{ fontWeight: 700 }}>
              ORDER STATUS
            </Typography>
            <Chip
              label={statusLabel[order.status] || order.status.replace(/_/g, ' ')}
              color={statusColor(order.status)}
              sx={{ fontWeight: 700 }}
            />
          </Box>

          <Divider />

          {/* Customer info */}
          <Box>
            <Typography variant="subtitle2" color="text.secondary" sx={{ fontWeight: 700, mb: 1.5 }}>
              CUSTOMER
            </Typography>
            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', mb: 1 }}>
              <PersonIcon color="primary" />
              <Box>
                <Typography variant="body1" sx={{ fontWeight: 800 }}>
                  {order.customerName || 'Customer'}
                </Typography>
                <Typography variant="body2" sx={{ color: '#d85c25', fontWeight: 700 }}>
                  {order.customerCode || 'CUST-XXXX'}
                </Typography>
              </Box>
            </Box>
            <Box sx={{ display: 'flex', gap: 3, mt: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                <PeopleIcon fontSize="small" color="action" />
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {order.groupSize} Guests
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                <AccessTimeIcon fontSize="small" color="action" />
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  Arriving at{' '}
                  {new Date(order.expectedArrivalTime).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </Typography>
              </Box>
            </Box>
          </Box>

          <Divider />

          {/* Items */}
          <Box>
            <Typography variant="subtitle2" color="text.secondary" sx={{ fontWeight: 700, mb: 1.5 }}>
              ITEMS ORDERED
            </Typography>
            {order.items && order.items.length > 0 ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {order.items.map((it, idx) => (
                  <Box
                    key={idx}
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      py: 0.75,
                      px: 1.5,
                      bgcolor: '#fffaf4',
                      borderRadius: 2,
                    }}
                  >
                    <Box>
                      <Typography variant="body1" sx={{ fontWeight: 700 }}>
                        {it.quantity}× {it.menuItemName || it.name || `Item`}
                      </Typography>
                      {it.priceAtOrder != null && (
                        <Typography variant="caption" color="text.secondary">
                          ₹{it.priceAtOrder} each
                        </Typography>
                      )}
                    </Box>
                    {it.priceAtOrder != null && (
                      <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
                        ₹{(it.priceAtOrder * it.quantity).toFixed(0)}
                      </Typography>
                    )}
                  </Box>
                ))}
              </Box>
            ) : (
              <Typography variant="body2" color="text.secondary">
                No items listed.
              </Typography>
            )}
          </Box>

          <Divider />

          {/* Financials */}
          <Box>
            <Typography variant="subtitle2" color="text.secondary" sx={{ fontWeight: 700, mb: 1.5 }}>
              PAYMENT SUMMARY
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.75 }}>
              <Typography variant="body2" color="text.secondary">Dishes Subtotal</Typography>
              <Typography variant="body2" sx={{ fontWeight: 700 }}>₹{orderSubtotal.toFixed(0)}</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.75 }}>
              <Typography variant="body2" color="text.secondary">Commitment Deposit (25%, min ₹50)</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#d85c25' }}>
                  ₹{deposit.toFixed(0)}
                </Typography>
                {order.paymentStatus === 'PAID' && (
                  <Chip
                    icon={<PaymentIcon sx={{ fontSize: '15px !important' }} />}
                    label="DEMO PAID"
                    color="success"
                    size="small"
                    sx={{ fontWeight: 800 }}
                  />
                )}
                {order.paymentStatus === 'REFUNDED' && (
                  <Chip label="REFUNDED" color="info" size="small" sx={{ fontWeight: 800 }} />
                )}
              </Box>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.75 }}>
              <Typography variant="body2" color="text.secondary">Remaining Payable at Venue</Typography>
              <Typography variant="body2" sx={{ fontWeight: 700, color: '#475569' }}>₹{remaining.toFixed(0)}</Typography>
            </Box>
            {order.estimatedPreparationTimeMinutes && (
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                <Typography variant="caption" color="text.secondary">Est. Kitchen Prep Time</Typography>
                <Chip
                  size="small"
                  label={`~${order.estimatedPreparationTimeMinutes} mins`}
                  sx={{ height: 20, fontSize: '0.7rem', fontWeight: 700, bgcolor: 'rgba(120,53,15,.08)', color: '#78350f' }}
                />
              </Box>
            )}
          </Box>

          {/* Kitchen notification banner */}
          {order.kitchenNotification && (
            <Alert severity="success" sx={{ fontWeight: 600 }}>
              {order.kitchenNotification}
            </Alert>
          )}

          <Divider />

          {/* Action buttons */}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {order.status === 'REQUESTED' && (
              <Box sx={{ display: 'flex', gap: 1.5 }}>
                <Button
                  variant="contained"
                  color="success"
                  fullWidth
                  startIcon={<CheckCircleIcon />}
                  disabled={actionLoading}
                  onClick={() => handleAction(() => orderApi.acceptOrder(order.id), 'Order accepted! Customer notified to proceed with payment.')}
                  sx={{ fontWeight: 700, py: 1.2 }}
                >
                  Accept Order
                </Button>
                <Button
                  variant="outlined"
                  color="error"
                  fullWidth
                  disabled={actionLoading}
                  onClick={() => handleAction(() => orderApi.rejectOrder(order.id), 'Order rejected.')}
                  sx={{ fontWeight: 700, py: 1.2 }}
                >
                  Reject
                </Button>
              </Box>
            )}

            {(order.status === 'CONFIRMED' || order.status === 'PREPARATION_SCHEDULED') && (
              <Button
                variant="contained"
                color="warning"
                fullWidth
                size="large"
                startIcon={<OutdoorGrillIcon />}
                disabled={actionLoading}
                onClick={() =>
                  handleAction(
                    () => orderApi.startPreparation(order.id),
                    '🔥 Preparation started! Customer notified.'
                  )
                }
                sx={{
                  fontWeight: 800,
                  py: 1.5,
                  fontSize: '1.05rem',
                  background: 'linear-gradient(135deg, #9f3d15 0%, #e17832 100%)',
                  color: 'white',
                  '&:hover': { background: 'linear-gradient(135deg, #bf360c 0%, #9f3d15 100%)' },
                }}
              >
                {actionLoading ? 'Starting Preparation...' : '🔥 Start Cooking'}
              </Button>
            )}

            {order.status === 'PREPARATION_STARTED' && (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                <Button
                  variant="outlined"
                  color="warning"
                  fullWidth
                  size="large"
                  disabled
                  startIcon={<OutdoorGrillIcon />}
                  sx={{
                    fontWeight: 800,
                    py: 1.5,
                    fontSize: '1.05rem',
                    textTransform: 'none',
                    borderColor: 'warning.main',
                    color: 'warning.main !important',
                  }}
                >
                  Preparation Started
                </Button>
                <Button
                  variant="contained"
                  color="primary"
                  fullWidth
                  size="large"
                  startIcon={<CheckCircleIcon />}
                  disabled={actionLoading}
                  onClick={() => handleAction(() => orderApi.markReady(order.id), 'Order marked Ready for customer!')}
                  sx={{ fontWeight: 800, py: 1.5 }}
                >
                  Mark Ready for Table
                </Button>
              </Box>
            )}

            {(order.status === 'READY' || order.status === 'CUSTOMER_ARRIVED') && (
              <Button
                variant="contained"
                color="success"
                fullWidth
                size="large"
                startIcon={<DoneAllIcon />}
                disabled={actionLoading}
                onClick={() => handleAction(() => orderApi.completeOrder(order.id), 'Order completed!')}
                sx={{ fontWeight: 800, py: 1.5 }}
              >
                Complete & Close Ticket
              </Button>
            )}

            {actionLoading && (
              <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                <CircularProgress size={28} />
              </Box>
            )}
          </Box>
        </Box>
      </Paper>
    </Container>
  );
};
