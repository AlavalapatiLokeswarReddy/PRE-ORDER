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
import LunchDiningRoundedIcon from '@mui/icons-material/LunchDiningRounded';
import { MenuCategory, MenuItem, Restaurant } from '../types';
import { menuCategoryApi, menuItemApi, restaurantApi } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { dishPhotoFor, needsFoodPhotoCorrection, resolveFoodType } from '../utils/menuPhotos';

export const RestaurantDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isRestaurant, isAdmin } = useAuth();
  const { addToCart, updateQuantity, getItemQuantity, totalItems, setRestaurantId } = useCart();

  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [itemsByCategory, setItemsByCategory] = useState<{ [catId: string]: MenuItem[] }>({});
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [foodFilter, setFoodFilter] = useState<'ALL' | 'VEG' | 'NON_VEG'>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [addedMessage, setAddedMessage] = useState<string | null>(null);

  const handleAddToCart = (item: MenuItem) => {
    addToCart(item);
    setAddedMessage(`Added "${item.name}" to your cart`);
  };

  useEffect(() => {
    if (!id) {
      setError('Restaurant not found.');
      setLoading(false);
      return;
    }

    let cancelled = false;
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      setRestaurant(null);
      setCategories([]);
      setItemsByCategory({});
      try {
        const rest = await restaurantApi.getById(id);
        const cats = await menuCategoryApi.getByRestaurant(id);
        const itemEntries = await Promise.all(
          cats.map(async (category) => [category.id, await menuItemApi.getByCategory(id, category.id)] as const)
        );
        if (cancelled) return;
        setRestaurant(rest);
        setRestaurantId(id);
        setCategories(cats);
        setItemsByCategory(Object.fromEntries(itemEntries));
      } catch {
        if (!cancelled) setError('Could not load restaurant menu. Please try again.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void fetchData();
    return () => { cancelled = true; };
  }, [id, setRestaurantId]);

  const allItems: MenuItem[] = Object.values(itemsByCategory).flat();

  const baseItems =
    selectedCategory === 'all'
      ? allItems
      : itemsByCategory[selectedCategory] || [];

  const matchingItems = searchQuery.trim()
    ? allItems.filter(
        (i) =>
          i.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (i.description && i.description.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : baseItems;
  const getFoodType = (item: MenuItem): 'VEG' | 'NON_VEG' => resolveFoodType(item.name, item.foodType);
  const displayedItems = matchingItems.filter((item) => foodFilter === 'ALL' || getFoodType(item) === foodFilter);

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
        <Typography variant="h5" sx={{ fontWeight: 800, color: '#332820' }}>
          {error ?? 'Restaurant not found.'}
        </Typography>
        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1.5, mt: 2 }}>
          {error && <Button variant="contained" onClick={() => navigate(0)}>Try again</Button>}
          <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/')}>
            Back to restaurants
          </Button>
        </Box>
      </Container>
    );
  }

  return (
    <Box sx={{ bgcolor: '#fffaf4', minHeight: '100vh', pb: { xs: 10, md: 5 } }}>
      <Container maxWidth="xl" sx={{ pt: { xs: 2, md: 4 }, pb: 2 }}>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/')} sx={{ color: '#79695e', mb: 2, px: 0, '&:hover': { bgcolor: 'transparent', color: '#78350f' } }}>
          Back to restaurants
        </Button>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.2fr .8fr' }, gap: { xs: 2.5, md: 5 }, alignItems: 'center', p: { xs: 2, sm: 3, md: 4 }, bgcolor: '#fff', border: '1px solid #eee4d8', borderRadius: { xs: 4, md: 6 }, boxShadow: '0 16px 40px rgba(70,43,24,.06)' }}>
          <Box>
            <Chip label="LOCAL FAVOURITE · KALLURU" size="small" sx={{ mb: 1.5, fontWeight: 800, letterSpacing: '.06em', color: '#81401e', bgcolor: '#f8eee4' }} />
            <Typography component="h1" sx={{ fontFamily: 'Manrope,sans-serif', fontSize: { xs: '2rem', md: '2.8rem' }, fontWeight: 900, letterSpacing: '-.055em', color: '#28221e', lineHeight: 1.08 }}>{restaurant.name}</Typography>
            <Typography sx={{ mt: 1.2, mb: 2.5, color: '#746b63', lineHeight: 1.7 }}>{restaurant.description || 'Where tradition meets taste. Freshly prepared meals, ready when you arrive.'}</Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              <Chip icon={<AccessTimeIcon />} label="About 30 min prep" sx={{ bgcolor: '#fffaf4', color: '#554a43', '& .MuiChip-icon': { color: '#a34b20' } }} />
              <Chip icon={<TimerIcon />} label="15 min pickup window" sx={{ bgcolor: '#fffaf4', color: '#554a43', '& .MuiChip-icon': { color: '#a34b20' } }} />
              <Chip icon={<LocationOnIcon />} label="Kalluru, Andhra Pradesh" sx={{ bgcolor: '#fffaf4', color: '#554a43', '& .MuiChip-icon': { color: '#a34b20' } }} />
            </Box>
          </Box>
          <Box component="img" src="/reddy-gari-vindu.jpg" alt={`${restaurant.name} storefront`} sx={{ width: '100%', height: { xs: 190, sm: 240, md: 250 }, objectFit: 'cover', objectPosition: 'center 47%', borderRadius: 4 }} />
        </Box>
      </Container>

      <Container maxWidth="xl" sx={{ py: { xs: 2, md: 3 } }}>
        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { sm: 'end' }, gap: 1, mb: 2 }}>
          <Box>
            <Typography variant="overline" sx={{ color: '#a34b20', fontWeight: 900, letterSpacing: '.14em' }}>MADE FRESH, JUST FOR YOU</Typography>
            <Typography component="h2" sx={{ fontFamily: 'Manrope,sans-serif', fontSize: { xs: '1.65rem', md: '2rem' }, fontWeight: 900, letterSpacing: '-.05em', color: '#302821' }}>Explore the menu</Typography>
          </Box>
          <Typography variant="body2" sx={{ color: '#81766d' }}>{categories.length} menu categories · {allItems.length} dishes</Typography>
        </Box>

        {/* Search + Cart Button Row */}
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 1.5, mb: 2.5, alignItems: 'center', p: 1, pl: { xs: 1, sm: 2 }, bgcolor: '#fff', border: '1px solid #eee4d8', borderRadius: 3 }}>
          <TextField
            placeholder="Search dishes..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setSelectedCategory('all'); }}
            size="small"
            sx={{ flex: 1, maxWidth: 600, '& .MuiOutlinedInput-root': { borderRadius: 2.5 } }}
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
              onClick={() => navigate('/cart')}
              sx={{
                bgcolor: '#8a3f19',
                '&:hover': { bgcolor: '#642b0d' },
                fontWeight: 700,
                borderRadius: 2.5,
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
          <Box sx={{ position: 'sticky', top: { xs: 66, md: 76 }, zIndex: 5, display: 'flex', gap: 1, overflowX: 'auto', py: 1.25, mb: 2.5, px: 1, bgcolor: 'rgba(255,250,244,.94)', borderBottom: '1px solid #eee4d8', scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' } }}>
            <Chip
              label="All Dishes"
              clickable
              color={selectedCategory === 'all' ? 'primary' : 'default'}
              onClick={() => setSelectedCategory('all')}
              sx={{ fontWeight: 700, flexShrink: 0, borderRadius: 99, ...(selectedCategory !== 'all' ? { bgcolor: '#fff', border: '1px solid #eee4d8' } : {}) }}
            />
            {categories.map((cat) => (
              <Chip
                key={cat.id}
                label={cat.name}
                clickable
                color={selectedCategory === cat.id ? 'primary' : 'default'}
                onClick={() => setSelectedCategory(cat.id)}
                sx={{ fontWeight: 700, flexShrink: 0, borderRadius: 99, ...(selectedCategory !== cat.id ? { bgcolor: '#fff', border: '1px solid #eee4d8' } : {}) }}
              />
            ))}
          </Box>
        )}

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mb: 2.5 }} aria-label="Filter menu by food type">
          <Typography variant="body2" sx={{ color: '#746b63', fontWeight: 750, mr: .25 }}>Food preference</Typography>
          {([
            ['ALL', 'All dishes'], ['VEG', 'Vegetarian'], ['NON_VEG', 'Non-vegetarian'],
          ] as const).map(([value, label]) => (
            <Chip key={value} label={label} clickable onClick={() => setFoodFilter(value)}
              color={foodFilter === value ? 'primary' : 'default'}
              sx={{ fontWeight: 750, borderRadius: 99, ...(foodFilter !== value ? { bgcolor: '#fff', border: '1px solid #eee4d8' } : {}) }} />
          ))}
        </Box>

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
              const foodType = getFoodType(item);
              const photoUrl = item.imageUrl && !needsFoodPhotoCorrection(item.imageUrl, item.name, foodType)
                ? item.imageUrl
                : dishPhotoFor(item.name, foodType);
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
                    <Box sx={{ height: 176, display: 'grid', placeItems: 'center', position: 'relative', overflow: 'hidden', bgcolor: '#f6e8d8', borderTopLeftRadius: 16, borderTopRightRadius: 16, backgroundImage: 'radial-gradient(circle at 78% 18%,rgba(255,255,255,.72) 0 8%,transparent 8.5%),radial-gradient(circle at 20% 90%,rgba(169,94,42,.11) 0 22%,transparent 22.5%),linear-gradient(140deg,#f7eadb,#f1dcc5)' }}>
                      <Box sx={{ width: 74, height: 74, display: 'grid', placeItems: 'center', color: '#91481f', bgcolor: 'rgba(255,255,255,.74)', border: '1px solid rgba(145,72,31,.12)', borderRadius: '50%', boxShadow: '0 8px 22px rgba(99,57,29,.1)' }}><LunchDiningRoundedIcon sx={{ fontSize: 38 }} /></Box>
                      {photoUrl && <Box component="img" src={photoUrl} alt={`${item.name} serving suggestion`} loading="lazy" onError={(event: React.SyntheticEvent<HTMLImageElement>) => { event.currentTarget.style.display = 'none'; }} sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />}
                      <Typography sx={{ position: 'absolute', left: 14, bottom: 12, zIndex: 1, px: 1, py: .35, borderRadius: 99, fontSize: '.63rem', color: '#fff', bgcolor: 'rgba(38,27,19,.58)', fontWeight: 800, letterSpacing: '.08em', textTransform: 'uppercase' }}>Serving suggestion</Typography>
                    </Box>
                    <CardContent sx={{ flexGrow: 1, p: 2.2, pb: 1.5 }}>
                      <Chip size="small" label={foodType === 'VEG' ? 'VEG' : 'NON-VEG'} sx={{ mb: .9, height: 23, fontSize: '.65rem', fontWeight: 850, letterSpacing: '.04em', color: foodType === 'VEG' ? '#237a45' : '#b13b32', bgcolor: foodType === 'VEG' ? '#eaf6ed' : '#fff0ec', border: `1px solid ${foodType === 'VEG' ? '#b9ddc3' : '#f1c2b9'}` }} />
                      <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 0.65, lineHeight: 1.3, color: '#302821' }}>
                        {item.name}
                      </Typography>
                      {item.description && (
                        <Typography variant="body2" sx={{ display: 'block', mb: 1.2, color: '#81766d', lineHeight: 1.55, minHeight: '2.9em' }}>
                          {item.description}
                        </Typography>
                      )}
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: item.description ? 0 : 2 }}>
                        <Typography
                          variant="h5"
                          sx={{ fontWeight: 900, letterSpacing: '-.04em', color: '#78350f' }}
                        >
                          ₹{Number(item.price).toFixed(0)}
                        </Typography>
                        {item.preparationTimeMinutes && (
                          <Chip
                            size="small"
                            icon={<AccessTimeIcon />}
                            label={`${item.preparationTimeMinutes} min`}
                            sx={{ fontSize: '0.7rem', fontWeight: 700, color: '#76695f', bgcolor: '#faf4ed', '& .MuiChip-icon': { color: '#a34b20', fontSize: 16 } }}
                          />
                        )}
                      </Box>
                    </CardContent>
                    {!isRestaurant && !isAdmin && (
                      <CardActions sx={{ px: 2.2, pb: 2.2, pt: 0 }}>
                        {qty === 0 ? (
                          <Button
                            fullWidth
                            variant="contained"
                            startIcon={<AddIcon />}
                            onClick={() => handleAddToCart(item)}
                              sx={{
                              textTransform: 'none',
                              fontWeight: 700,
                                borderRadius: 2.5,
                                bgcolor: '#8a3f19',
                                '&:hover': { bgcolor: '#642b0d' },
                              py: 1.1,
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
                              bgcolor: '#fbf4ed',
                              borderRadius: 2.5,
                              px: 1,
                              py: 0.5,
                              border: '1px solid rgba(120,53,15,.17)',
                            }}
                          >
                            <IconButton
                              size="small"
                              onClick={() => updateQuantity(item.id, -1)}
                              sx={{ color: '#78350f', fontWeight: 800 }}
                            >
                              <RemoveIcon fontSize="small" />
                            </IconButton>
                            <Typography sx={{ fontWeight: 800, fontSize: '1rem', color: '#78350f', minWidth: 24, textAlign: 'center' }}>
                              {qty}
                            </Typography>
                            <IconButton
                              size="small"
                              onClick={() => updateQuantity(item.id, 1)}
                              sx={{ color: '#78350f' }}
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

      {totalItems > 0 && !isRestaurant && !isAdmin && (
        <Box sx={{ display: { xs: 'block', md: 'none' }, position: 'fixed', zIndex: 10, left: 12, right: 12, bottom: 12, p: .8, border: '1px solid rgba(255,255,255,.25)', borderRadius: 3.5, bgcolor: 'rgba(65,32,14,.96)', boxShadow: '0 14px 38px rgba(40,25,14,.28)', backdropFilter: 'blur(14px)' }}>
          <Button fullWidth variant="contained" startIcon={<ShoppingCartIcon />} onClick={() => navigate('/cart')} sx={{ minHeight: 50, borderRadius: 2.7, justifyContent: 'space-between', px: 2, bgcolor: '#e17832', '&:hover': { bgcolor: '#c85b20' } }}>
            <Box component="span" sx={{ flexGrow: 1, textAlign: 'left' }}>{totalItems} {totalItems === 1 ? 'item' : 'items'} in your cart</Box>
            View cart
          </Button>
        </Box>
      )}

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
