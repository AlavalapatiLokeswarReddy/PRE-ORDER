import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Paper,
  Box,
  Tabs,
  Tab,
  Button,
  Chip,
  Grid,
  Card,
  CardContent,
  CardActions,
  Alert,
  CircularProgress,
  Divider,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Badge,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import OutdoorGrillIcon from '@mui/icons-material/OutdoorGrill';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PeopleIcon from '@mui/icons-material/People';
import RefreshIcon from '@mui/icons-material/Refresh';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import { Order, OrderStatus, Restaurant } from '../types';
import { orderApi, restaurantApi } from '../services/api';

const getRequestError = (error: unknown, fallback: string) => {
  const requestError = error as { response?: { data?: { message?: string } }; message?: string };
  return requestError.response?.data?.message || requestError.message || fallback;
};

export const KitchenDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [selectedRestaurantId, setSelectedRestaurantId] = useState<string>('');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState<string>('ALL');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fetchRestaurants = useCallback(async () => {
    try {
      const data = await restaurantApi.getAll();
      setRestaurants(data);
      if (data.length > 0) setSelectedRestaurantId((current) => current || data[0].id);
    } catch (err: unknown) {
      setMessage({ type: 'error', text: getRequestError(err, 'Could not load the kitchen list. Refresh to try again.') });
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchOrders = useCallback(async (silent = false) => {
    if (!selectedRestaurantId) return;
    try {
      // Only show full-page loading on first fetch; subsequent polls are silent
      if (!silent) setLoading(true);
      const data = await orderApi.getByRestaurant(selectedRestaurantId);
      setOrders(data);
    } catch (err: unknown) {
      setMessage({ type: 'error', text: getRequestError(err, 'Could not load orders. Check the kitchen connection and refresh.') });
    } finally {
      if (!silent) setLoading(false);
    }
  }, [selectedRestaurantId]);

  useEffect(() => {
    void fetchRestaurants();
  }, [fetchRestaurants]);

  useEffect(() => {
    if (selectedRestaurantId) {
      void fetchOrders(false); // first load — show spinner
      const interval = setInterval(() => void fetchOrders(true), 6000); // silent 6s poll
      return () => clearInterval(interval);
    }
  }, [selectedRestaurantId, fetchOrders]);

  const handleAction = async (action: () => Promise<any>, successText: string) => {
    try {
      setMessage(null);
      await action();
      setMessage({ type: 'success', text: successText });
      await fetchOrders(true);
    } catch (err: any) {
      setMessage({ type: 'error', text: err?.response?.data?.message || 'Operation failed' });
    }
  };

  const pendingRequestsCount = orders.filter((o) => o.status === 'REQUESTED').length;
  const awaitingPaymentCount = orders.filter((o) => o.status === 'AWAITING_COMMITMENT').length;

  const filteredOrders = orders.filter((o) => {
    if (selectedTab === 'ALL') return true;
    if (selectedTab === 'REQUESTED') return o.status === 'REQUESTED';
    if (selectedTab === 'AWAITING_COMMITMENT') return o.status === 'AWAITING_COMMITMENT';
    if (selectedTab === 'CONFIRMED') return o.status === 'CONFIRMED' || o.status === 'PREPARATION_SCHEDULED';
    if (selectedTab === 'COOKING') return o.status === 'PREPARATION_STARTED';
    if (selectedTab === 'READY') return o.status === 'READY' || o.status === 'CUSTOMER_ARRIVED';
    if (selectedTab === 'COMPLETED') return o.status === 'COMPLETED';
    return true;
  });

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case 'COMPLETED': return 'success';
      case 'READY': return 'primary';
      case 'PREPARATION_STARTED': return 'warning';
      case 'AWAITING_COMMITMENT':
      case 'ACCEPTED': return 'info';
      case 'CONFIRMED':
      case 'PREPARATION_SCHEDULED': return 'secondary';
      case 'CUSTOMER_ARRIVED': return 'success';
      case 'REQUESTED': return 'error';
      case 'REJECTED': return 'default';
      default: return 'default';
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <div>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Typography variant="h4" sx={{ fontWeight: 800, color: 'primary.main' }}>
              Kitchen Live Operations
            </Typography>
            {pendingRequestsCount > 0 && (
              <Chip
                icon={<NotificationsActiveIcon />}
                label={`${pendingRequestsCount} Incoming`}
                color="error"
                sx={{ fontWeight: 700, animation: 'pulse 2s infinite' }}
              />
            )}
          </Box>
          <Typography variant="body2" color="text.secondary">
            Manage live tickets, kitchen preparation schedule, and order completion
          </Typography>
        </div>

        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
          {restaurants.length > 0 && (
            <FormControl size="small" sx={{ minWidth: 230 }}>
              <InputLabel id="restaurant-select-label">Select Kitchen</InputLabel>
              <Select
                labelId="restaurant-select-label"
                value={selectedRestaurantId}
                label="Select Kitchen"
                onChange={(e) => setSelectedRestaurantId(e.target.value)}
              >
                {restaurants.map((r) => (
                  <MenuItem key={r.id} value={r.id}>
                    {r.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}

          <Button
            startIcon={<RefreshIcon />}
            variant="outlined"
            onClick={() => fetchOrders(false)}
            sx={{ textTransform: 'none', fontWeight: 600 }}
          >
            Refresh
          </Button>
        </Box>
      </Box>

      {message && (
        <Alert severity={message.type} sx={{ mb: 3 }} onClose={() => setMessage(null)}>
          {message.text}
        </Alert>
      )}

      {/* Filter Tabs with Badges */}
      <Paper sx={{ mb: 4, borderRadius: 2 }}>
        <Tabs
          value={selectedTab}
          onChange={(_, v) => setSelectedTab(v)}
          variant="scrollable"
          scrollButtons="auto"
        >
          <Tab label={`All (${orders.length})`} value="ALL" />
          <Tab
            label={
              <Badge badgeContent={pendingRequestsCount} color="error" sx={{ pr: 1 }}>
                Incoming
              </Badge>
            }
            value="REQUESTED"
          />
          <Tab
            label={`Awaiting Payment (${awaitingPaymentCount})`}
            value="AWAITING_COMMITMENT"
          />
          <Tab
            label={`Scheduled (${orders.filter((o) => o.status === 'CONFIRMED' || o.status === 'PREPARATION_SCHEDULED').length})`}
            value="CONFIRMED"
          />
          <Tab
            label={`Cooking (${orders.filter((o) => o.status === 'PREPARATION_STARTED').length})`}
            value="COOKING"
          />
          <Tab
            label={`Ready / Arrived (${orders.filter((o) => o.status === 'READY' || o.status === 'CUSTOMER_ARRIVED').length})`}
            value="READY"
          />
          <Tab
            label={`Completed (${orders.filter((o) => o.status === 'COMPLETED').length})`}
            value="COMPLETED"
          />
        </Tabs>
      </Paper>

      {loading && orders.length === 0 ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      ) : filteredOrders.length === 0 ? (
        <Paper sx={{ p: 5, textAlign: 'center', borderRadius: 3 }}>
          <Typography variant="h6" color="text.secondary">
            No tickets currently in this category.
          </Typography>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {filteredOrders.map((order) => {
            const subtotal = order.items
              ? order.items.reduce((sum, it) => sum + ((it.priceAtOrder || 0) * it.quantity), 0)
              : 0;
            const deposit = ((order.commitmentAmountCents || 0) / 100);

            return (
              <Grid key={order.id} size={{ xs: 12, sm: 6, md: 4 }}>
                <Card
                  elevation={3}
                  onClick={() => navigate(`/staff/orders/${order.id}`)}
                  sx={{
                    borderRadius: 3,
                    cursor: 'pointer',
                    transition: 'box-shadow 0.2s, transform 0.15s',
                    '&:hover': { boxShadow: 8, transform: 'translateY(-2px)' },
                    borderTop:
                      order.status === 'PREPARATION_STARTED'
                        ? '5px solid #e17832'
                        : order.status === 'CUSTOMER_ARRIVED'
                        ? '5px solid #4caf50'
                        : order.status === 'REQUESTED'
                        ? '5px solid #f44336'
                        : order.status === 'AWAITING_COMMITMENT'
                        ? '5px solid #0288d1'
                        : '5px solid #78350f',
                  }}
                >
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
                      <Box>
                        <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#78350f', fontSize: '1.05rem', lineHeight: 1.2 }}>
                          Customer Name: {order.customerName || 'Customer'}
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 700, color: '#d85c25', mt: 0.25 }}>
                          Customer ID: {order.customerCode || 'CUST-1001'}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.25 }}>
                          Order ID: #{order.id.slice(0, 8)}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 0.5 }}>
                        <Chip
                          label={order.status.replace(/_/g, ' ')}
                          color={getStatusColor(order.status)}
                          size="small"
                          sx={{ fontWeight: 700 }}
                        />
                        <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 600, opacity: 0.7 }}>
                          Tap to view →
                        </Typography>
                      </Box>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1, color: 'text.secondary' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <PeopleIcon fontSize="small" />
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>{order.groupSize} guests</Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <AccessTimeIcon fontSize="small" />
                        <Typography variant="body2">
                          {new Date(order.expectedArrivalTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </Typography>
                      </Box>
                    </Box>

                    {order.createdAt && (
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                        Placed: {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </Typography>
                    )}

                    {order.estimatedPreparationTimeMinutes && (
                      <Typography variant="caption" sx={{ display: 'block', mb: 0.5, fontWeight: 700, color: '#78350f' }}>
                        Est. Prep Time: ~{order.estimatedPreparationTimeMinutes} mins
                      </Typography>
                    )}

                    {order.preparationStartTime && (
                      <Typography variant="caption" color="primary" sx={{ display: 'block', mb: 1, fontWeight: 700 }}>
                        Start Prep at: {new Date(order.preparationStartTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </Typography>
                    )}

                    <Divider sx={{ my: 1.5 }} />

                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 800, letterSpacing: 0.5 }}>
                      ORDER ITEMS:
                    </Typography>
                    <Box sx={{ my: 1, display: 'flex', flexDirection: 'column', gap: 0.75 }}>
                      {order.items && order.items.length > 0 ? (
                        order.items.map((it, idx) => (
                          <Box key={idx} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              • {it.quantity}x {it.menuItemName || it.name || `Dish (${it.menuItemId.slice(0, 8)})`}
                            </Typography>
                            {it.priceAtOrder && (
                              <Typography variant="body2" color="text.secondary">
                                ₹{(it.priceAtOrder * it.quantity).toFixed(0)}
                              </Typography>
                            )}
                          </Box>
                        ))
                      ) : (
                        <Typography variant="body2" color="text.secondary">
                          Standard Pre-Order Package
                        </Typography>
                      )}
                    </Box>

                    <Divider sx={{ my: 1.5 }} />

                    {/* Subtotal and Commitment Amount */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                      <Typography variant="body2" color="text.secondary">Subtotal:</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>
                        ₹{subtotal.toFixed(0)}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: '#d85c25' }}>
                        Commitment Deposit:
                      </Typography>
                      <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#d85c25' }}>
                        ₹{deposit.toFixed(0)}
                      </Typography>
                    </Box>

                    {/* Payment status + kitchen notification for CONFIRMED orders */}
                    {(order.status === 'CONFIRMED' || order.status === 'PREPARATION_SCHEDULED') && (
                      <>
                        {order.paymentStatus === 'PAID' && (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1.5, mb: 0.5 }}>
                            <Chip
                              label="Payment: PAID ✓"
                              color="success"
                              size="small"
                              sx={{ fontWeight: 700 }}
                            />
                          </Box>
                        )}
                        {order.kitchenNotification && (
                          <Alert severity="success" sx={{ mt: 1, py: 0.5, px: 1, fontSize: '0.78rem', fontWeight: 600 }}>
                            {order.kitchenNotification}
                          </Alert>
                        )}
                      </>
                    )}

                    {order.status === 'AWAITING_COMMITMENT' && (
                      <Alert severity="info" sx={{ mt: 1.5, py: 0.5, px: 1, fontSize: '0.8rem' }}>
                        Accepted! Awaiting customer deposit payment.
                      </Alert>
                    )}

                    {order.status === 'PREPARATION_STARTED' && (
                      <Alert severity="warning" sx={{ mt: 1.5, py: 0.5, px: 1, fontSize: '0.8rem', fontWeight: 600 }}>
                        🔥 Cooking in progress — commitment is now non-refundable.
                      </Alert>
                    )}
                  </CardContent>

                  <CardActions sx={{ p: 2, pt: 0, display: 'flex', flexDirection: 'column', gap: 1 }} onClick={(e) => e.stopPropagation()}>
                    {order.status === 'REQUESTED' && (
                      <Box sx={{ display: 'flex', gap: 1, width: '100%' }}>
                        <Button
                          variant="contained"
                          color="success"
                          fullWidth
                          startIcon={<CheckCircleIcon />}
                          onClick={() => handleAction(() => orderApi.acceptOrder(order.id), 'Order accepted! Customer notified to pay deposit.')}
                          sx={{ textTransform: 'none', fontWeight: 700 }}
                        >
                          Accept
                        </Button>
                        <Button
                          variant="outlined"
                          color="error"
                          fullWidth
                          startIcon={<CancelIcon />}
                          onClick={() => handleAction(() => orderApi.rejectOrder(order.id), 'Order rejected')}
                          sx={{ textTransform: 'none' }}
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
                      startIcon={<OutdoorGrillIcon />}
                      onClick={() => handleAction(() => orderApi.startPreparation(order.id), 'Preparation started!')}
                      sx={{ textTransform: 'none', fontWeight: 700 }}
                    >
                      Start Cooking
                    </Button>
                  )}

                  {order.status === 'PREPARATION_STARTED' && (
                    <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 1 }}>
                      <Button
                        variant="outlined"
                        color="warning"
                        fullWidth
                        disabled
                        startIcon={<OutdoorGrillIcon />}
                        sx={{
                          textTransform: 'none',
                          fontWeight: 700,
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
                        startIcon={<CheckCircleIcon />}
                        onClick={() => handleAction(() => orderApi.markReady(order.id), 'Order marked ready!')}
                        sx={{ textTransform: 'none', fontWeight: 700 }}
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
                      startIcon={<DoneAllIcon />}
                      onClick={() => handleAction(() => orderApi.completeOrder(order.id), 'Order completed & closed!')}
                      sx={{ textTransform: 'none', fontWeight: 700 }}
                    >
                      Complete &amp; Close Ticket
                    </Button>
                  )}
                </CardActions>
              </Card>
            </Grid>
          );
        })}
      </Grid>
      )}
    </Container>
  );
};
