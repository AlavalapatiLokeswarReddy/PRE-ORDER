import React, { useState } from 'react';
import {
  AppBar, Badge, Box, Button, Chip, Container, Divider, IconButton,
  Menu, MenuItem, Toolbar, Typography,
} from '@mui/material';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import RestaurantMenuRoundedIcon from '@mui/icons-material/RestaurantMenuRounded';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import ListAltRoundedIcon from '@mui/icons-material/ListAltRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import LoginRoundedIcon from '@mui/icons-material/LoginRounded';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export const Navbar: React.FC = () => {
  const {
    studentUser, isStudentAuthenticated, staffUser, isStaffAuthenticated,
    logoutStudent, logoutStaff,
  } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const closeMenu = () => setMenuAnchor(null);
  const isStaffRoute = ['/kitchen', '/staff', '/admin'].some((route) => location.pathname.startsWith(route));
  const isAdmin = staffUser?.roles?.some((role) => role === 'ROLE_ADMIN' || role === 'ADMIN') ?? false;
  const logout = (staff: boolean) => {
    closeMenu();
    if (staff) { logoutStaff(); navigate('/staff/login'); }
    else { logoutStudent(); navigate('/student/auth'); }
  };

  const navLinkSx = {
    color: '#554a43', textTransform: 'none', fontWeight: 700, px: 1.5,
    borderRadius: 2.5, minHeight: 42,
    '&:hover': { color: '#78350f', bgcolor: '#f8eee4' },
  };

  return (
    <AppBar position="sticky" elevation={0} sx={{ bgcolor: 'rgba(255,252,248,.94)', color: '#28221e', borderBottom: '1px solid #eee4d8', backdropFilter: 'blur(16px)' }}>
      <Container maxWidth="xl">
        <Toolbar disableGutters sx={{ minHeight: { xs: 66, md: 76 }, gap: { xs: 1, md: 2 } }}>
          <Box component={RouterLink} to={isStaffRoute ? '/kitchen' : '/'} sx={{ display: 'inline-flex', alignItems: 'center', gap: 1.2, mr: { xs: 'auto', md: 3 }, color: 'inherit', textDecoration: 'none' }}>
            <Box sx={{ width: 42, height: 42, display: 'grid', placeItems: 'center', borderRadius: '15px', color: '#fff7ee', background: 'linear-gradient(145deg,#97421c,#642b0d)', boxShadow: '0 6px 14px rgba(120,53,15,.18)' }}>
              <RestaurantMenuRoundedIcon />
            </Box>
            <Box>
              <Typography sx={{ fontFamily: 'Manrope,sans-serif', fontSize: '1.1rem', fontWeight: 900, letterSpacing: '-.045em', lineHeight: 1.15 }}>Eat &amp; Go</Typography>
              <Typography sx={{ fontSize: '.65rem', color: '#887b70', fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase' }}>Fresh, on your time</Typography>
            </Box>
          </Box>

          <Box sx={{ flexGrow: 1, display: { xs: 'none', md: 'flex' }, gap: .5, alignItems: 'center' }}>
            {!isStaffRoute && <>
              <Button component={RouterLink} to="/" sx={{ ...navLinkSx, ...(location.pathname === '/' ? { color: '#78350f', bgcolor: '#f8eee4' } : {}) }}>Restaurants</Button>
              {isStudentAuthenticated && <Button component={RouterLink} to="/orders" startIcon={<ListAltRoundedIcon />} sx={navLinkSx}>My orders</Button>}
            </>}
          </Box>

          <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 1 }}>
            {!isStaffRoute && <>
              {(isStudentAuthenticated || totalItems > 0) && <IconButton aria-label={`Open cart, ${totalItems} items`} onClick={() => navigate('/cart')} sx={{ width: 42, height: 42, color: '#78350f', bgcolor: '#f8eee4', '&:hover': { bgcolor: '#f1dfcd' } }}><Badge badgeContent={totalItems} color="secondary"><ShoppingBagOutlinedIcon /></Badge></IconButton>}
              {isStudentAuthenticated && studentUser ? <>
                <Chip size="small" icon={<PersonOutlineRoundedIcon />} label={studentUser.username} sx={{ bgcolor: '#f7efe7', color: '#5a3927', fontWeight: 700, '& .MuiChip-icon': { color: '#97502a' } }} />
                <Button onClick={() => logout(false)} startIcon={<LogoutRoundedIcon />} sx={navLinkSx}>Sign out</Button>
              </> : <>
                <Button component={RouterLink} to="/choose-role" startIcon={<LoginRoundedIcon />} sx={navLinkSx}>Sign in</Button>
                <Button component={RouterLink} to="/student/auth?mode=signup" variant="contained" sx={{ ml: .5, px: 2.2, minHeight: 44, borderRadius: 2.5, bgcolor: '#8a3f19', boxShadow: '0 7px 16px rgba(120,53,15,.15)', '&:hover': { bgcolor: '#642b0d' } }}>Create account</Button>
              </>}
            </>}
            {isStaffRoute && <>
              {isStaffAuthenticated && staffUser ? <>
                <Chip size="small" label={`${isAdmin ? 'Admin' : 'Kitchen'} · ${staffUser.username}`} sx={{ bgcolor: '#f7efe7', color: '#5a3927', fontWeight: 700 }} />
                <Button onClick={() => logout(true)} startIcon={<LogoutRoundedIcon />} sx={navLinkSx}>Sign out</Button>
              </> : <Button component={RouterLink} to="/staff/login" startIcon={<LoginRoundedIcon />} sx={navLinkSx}>Staff sign in</Button>}
            </>}
          </Box>

          <IconButton aria-label="Open navigation menu" aria-controls={menuAnchor ? 'eat-go-mobile-menu' : undefined} aria-expanded={Boolean(menuAnchor)} onClick={(event) => setMenuAnchor(event.currentTarget)} sx={{ display: { xs: 'inline-flex', md: 'none' }, color: '#78350f', bgcolor: '#f8eee4', borderRadius: 2.5, '&:hover': { bgcolor: '#f1dfcd' } }}><MenuRoundedIcon /></IconButton>
          <Menu id="eat-go-mobile-menu" anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={closeMenu} slotProps={{ paper: { sx: { mt: 1.3, minWidth: 230, p: .7, border: '1px solid #eee4d8', borderRadius: 3, boxShadow: '0 18px 48px rgba(55,38,25,.16)' } } }}>
            {!isStaffRoute ? <>
              <MenuItem component={RouterLink} to="/" onClick={closeMenu}>Restaurants</MenuItem>
              {isStudentAuthenticated && <MenuItem component={RouterLink} to="/orders" onClick={closeMenu}>My orders</MenuItem>}
              {(isStudentAuthenticated || totalItems > 0) && <MenuItem onClick={() => { closeMenu(); navigate('/cart'); }}>Cart · {totalItems} items</MenuItem>}
              <Divider sx={{ my: .5 }} />
              {isStudentAuthenticated ? <MenuItem onClick={() => logout(false)}>Sign out</MenuItem> : <>
                <MenuItem component={RouterLink} to="/choose-role" onClick={closeMenu}>Sign in</MenuItem>
                <MenuItem component={RouterLink} to="/student/auth?mode=signup" onClick={closeMenu}>Create account</MenuItem>
              </>}
            </> : <>
              {isStaffAuthenticated ? <MenuItem onClick={() => logout(true)}>Sign out</MenuItem> : <MenuItem component={RouterLink} to="/staff/login" onClick={closeMenu}>Staff sign in</MenuItem>}
            </>}
          </Menu>
        </Toolbar>
      </Container>
    </AppBar>
  );
};
