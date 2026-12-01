import React, { useEffect, useState } from 'react';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Box,
  Chip,
  IconButton,
  TextField,
  Alert,
  CircularProgress,
  InputAdornment,
  Divider,
  Snackbar,
} from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import TimerIcon from '@mui/icons-material/Timer';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import { MenuCategory, MenuItem, Restaurant } from '../types';
import { menuCategoryApi, menuItemApi, restaurantApi } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export const RestaurantDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated, isRestaurant, isAdmin } = useAuth();
  const { addToCart, updateQuantity, getItemQuantity, totalItems, setRestaurantId, setIsDrawerOpen } = useCart();

  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [itemsByCategory, setItemsByCategory] = useState<{ [catId: string]: MenuItem[] }>({});
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [addedMessage, setAddedMessage] = useState<string | null>(null);

  const handleAddToCart = (item: MenuItem) => {
    addToCart(item);
    setAddedMessage(`Added "${item.name}" to your cart`);
  };

  useEffect(() => {
    if (!id) return;
    const fetchData = async () => {
      try {
        setLoading(true);
        const rest = await restaurantApi.getById(id);
        setRestaurant(rest);
        setRestaurantId(id);

        const cats = await menuCategoryApi.getByRestaurant(id);
        setCategories(cats);

        const itemsMap: { [catId: string]: MenuItem[] } = {};
        for (const cat of cats) {
          const items = await menuItemApi.getByCategory(id, cat.id);
          itemsMap[cat.id] = items;
        }
        setItemsByCategory(itemsMap);
      } catch (err: any) {
        setError('Could not load restaurant menu.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const allItems: MenuItem[] = Object.values(itemsByCategory).flat();

  const baseItems =
    selectedCategory === 'all'
      ? allItems
      : itemsByCategory[selectedCategory] || [];

  const displayedItems = searchQuery.trim()
    ? allItems.filter(
        (i) =>
          i.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (i.description && i.description.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : baseItems;

  if (loading) {
    return (
      <Container sx={{ py: 8, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  if (!restaurant) {
    return (
      <Container sx={{ py: 6, textAlign: 'center' }}>
        <Typography variant="h5" color="error">
          Restaurant not found.
        </Typography>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/')} sx={{ mt: 2 }}>
          Back
        </Button>
      </Container>
    );
  }

  return (
    <Box sx={{ bgcolor: '#f8fafc', minHeight: '100vh' }}>
      {/* Header Banner */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)',
          color: '#fff',
          pt: { xs: 3, md: 4 },
          pb: { xs: 3, md: 4 },
          px: { xs: 2, md: 4 },
        }}
      >
        <Container maxWidth="lg">
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/')}
            sx={{ color: 'rgba(255,255,255,0.8)', mb: 2, textTransform: 'none', fontWeight: 600, '&:hover': { color: '#fff' } }}
          >
            Back to Home
          </Button>

          <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5 }}>
            {restaurant.name}
          </Typography>
          <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.75)', fontStyle: 'italic', mb: 2.5 }}>
            "Where tradition meets taste."
          </Typography>

          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <AccessTimeIcon sx={{ fontSize: 16, color: '#ff9800' }} />
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.9)', fontWeight: 500 }}>
                30 min preparation
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <TimerIcon sx={{ fontSize: 16, color: '#ff9800' }} />
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.9)', fontWeight: 500 }}>
                15 min arrival grace
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <LocationOnIcon sx={{ fontSize: 16, color: '#ff9800' }} />
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.9)', fontWeight: 500 }}>
                Near Maruthi Mega City, Kalluru, Andhra Pradesh
              </Typography>
            </Box>
          </Box>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 4 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {/* Search + Cart Button Row */}
        <Box sx={{ display: 'flex', gap: 2, mb: 3, alignItems: 'center' }}>
          <TextField
            placeholder="Search dishes..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setSelectedCategory('all'); }}
            size="small"
            sx={{ flex: 1, maxWidth: 420, bgcolor: '#fff', borderRadius: 2 }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: 'text.secondary' }} />
                  </InputAdornment>
                ),
                endAdornment: searchQuery ? (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={() => setSearchQuery('')}>
                      <ClearIcon fontSize="small" />
                    </IconButton>
                  </InputAdornment>
                ) : null,
              },
            }}
          />
          {totalItems > 0 && !isRestaurant && !isAdmin && (
            <Button
              variant="contained"
              startIcon={<ShoppingCartIcon />}
              onClick={() => setIsDrawerOpen(true)}
              sx={{
                bgcolor: '#ff6f00',
                '&:hover': { bgcolor: '#e65100' },
                fontWeight: 700,
                borderRadius: 2,
                px: 2.5,
                whiteSpace: 'nowrap',
              }}
            >
              View Cart ({totalItems})
            </Button>
          )}
        </Box>

        {/* Category Tabs */}
        {!searchQuery && (
          <Box sx={{ display: 'flex', gap: 1, overflowX: 'auto', pb: 1, mb: 3, scrollbarWidth: 'none' }}>
            <Chip
              label="All Dishes"
              clickable
              color={selectedCategory === 'all' ? 'primary' : 'default'}
              onClick={() => setSelectedCategory('all')}
              sx={{ fontWeight: 600, flexShrink: 0 }}
            />
            {categories.map((cat) => (
              <Chip
                key={cat.id}
                label={cat.name}
                clickable
                color={selectedCategory === cat.id ? 'primary' : 'default'}
                onClick={() => setSelectedCategory(cat.id)}
                sx={{ fontWeight: 600, flexShrink: 0 }}
              />
            ))}
          </Box>
        )}

        {searchQuery && (
          <Box sx={{ mb: 2.5 }}>
            <Typography variant="body2" color="text.secondary">
              {displayedItems.length} result{displayedItems.length !== 1 ? 's' : ''} for{' '}
              <strong>"{searchQuery}"</strong>
            </Typography>
          </Box>
        )}

        {/* Menu Items Grid */}
        {displayedItems.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="h6" color="text.secondary">
              {searchQuery ? `No dishes matching "${searchQuery}"` : 'No dishes in this category.'}
            </Typography>
          </Box>
        ) : (
          <Grid container spacing={2}>
            {displayedItems.map((item) => {
              const qty = getItemQuantity(item.id);
              return (
                <Grid key={item.id} size={{ xs: 12, sm: 6, md: 4 }}>
                  <Card
                    elevation={0}
                    sx={{
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      borderRadius: 3,
                      border: '1px solid rgba(0,0,0,0.08)',
                      bgcolor: '#fff',
                      transition: 'box-shadow 0.2s, transform 0.2s',
                      '&:hover': {
                        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                        transform: 'translateY(-2px)',
                      },
                    }}
                  >
                    {item.imageUrl && (
                      <Box
                        component="img"
                        src={item.imageUrl}
                        alt={item.name}
                        sx={{
                          width: '100%',
                          height: 150,
                          objectFit: 'cover',
                          borderTopLeftRadius: 12,
                          borderTopRightRadius: 12,
                        }}
                      />
                    )}
                    <CardContent sx={{ flexGrow: 1, pb: 1 }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.5, lineHeight: 1.3 }}>
                        {item.name}
                      </Typography>
                      {item.description && (
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.75 }}>
                          {item.description}
                        </Typography>
                      )}
                      <Divider sx={{ my: 1 }} />
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography
                          variant="h6"
                          sx={{ fontWeight: 800, color: '#1e3c72' }}
                        >
                          ₹{Number(item.price).toFixed(0)}
                        </Typography>
                        {item.preparationTimeMinutes && (
                          <Chip
                            size="small"
                            label={`~${item.preparationTimeMinutes} min`}
                            sx={{ fontSize: '0.7rem', fontWeight: 600, bgcolor: '#f1f5f9' }}
                          />
                        )}
                      </Box>
                    </CardContent>
                    {!isRestaurant && !isAdmin && (
                      <CardActions sx={{ px: 2, pb: 2, pt: 0 }}>
                        {qty === 0 ? (
                          <Button
                            fullWidth
                            variant="contained"
                            startIcon={<AddIcon />}
                            onClick={() => handleAddToCart(item)}
                            sx={{
                              textTransform: 'none',
                              fontWeight: 700,
                              borderRadius: 2,
                              bgcolor: '#1e3c72',
                              '&:hover': { bgcolor: '#14274e' },
                              py: 1,
                            }}
                          >
                            Add to Cart
                          </Button>
                        ) : (
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              width: '100%',
                              bgcolor: '#f0f4ff',
                              borderRadius: 2,
                              px: 1,
                              py: 0.5,
                              border: '1px solid rgba(30,60,114,0.2)',
                            }}
                          >
                            <IconButton
                              size="small"
                              onClick={() => updateQuantity(item.id, -1)}
                              sx={{ color: '#1e3c72', fontWeight: 800 }}
                            >
                              <RemoveIcon fontSize="small" />
                            </IconButton>
                            <Typography sx={{ fontWeight: 800, fontSize: '1rem', color: '#1e3c72', minWidth: 24, textAlign: 'center' }}>
                              {qty}
                            </Typography>
                            <IconButton
                              size="small"
                              onClick={() => updateQuantity(item.id, 1)}
                              sx={{ color: '#1e3c72' }}
                            >
                              <AddIcon fontSize="small" />
                            </IconButton>
                          </Box>
                        )}
                      </CardActions>
                    )}
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        )}
      </Container>

      <Snackbar
        open={!!addedMessage}
        autoHideDuration={2200}
        onClose={() => setAddedMessage(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setAddedMessage(null)}
          severity="success"
          variant="filled"
          sx={{ fontWeight: 600 }}
        >
          {addedMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
};