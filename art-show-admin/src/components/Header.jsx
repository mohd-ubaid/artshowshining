// src/components/Header.jsx
import React, { useState } from 'react';
import {
  AppBar,
  Avatar,
  Box,
  Button,
  Container,
  Divider,
  IconButton,
  Menu,
  MenuItem,
  Stack,
  Toolbar,
  Tooltip,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import { Link as RouterLink, useNavigate, useLocation } from 'react-router-dom';
import { useUser } from '../auth/UserContext.jsx';

// Set your 3D gallery URL here
const GALLERY_URL = 'http://localhost:5173/three.html';
const normalizeUrl = (u) => (/^https?:\/\//i.test(u) ? u : `https://${u}`);

// Mark the 3D item with type: "dialog"
// Replace navItems in Header.jsx
const navItems = [
  { label: 'Home', to: '/' },
  { label: '3D Gallery', type: 'dialog' }, // stays a dialog
  { label: 'Material', to: '/material' }, // was "Contact" → now "Material"
  { label: 'CRM', to: '/crm' }, // ← new menu item
  { label: 'Exhibitions', to: '/exhibitions' }, // ← new menu item
  { label: 'Admin', to: '/admin' }, // was "Contact" → now "Material"
];

export default function Header({ title = 'My App' }) {
  const { user, signOut } = useUser();
  const navigate = useNavigate();
  const location = useLocation();
  const isLoginPage = location.pathname.startsWith('/login');

  // mobile menu
  const [anchorNav, setAnchorNav] = useState(null);
  const openNav = (e) => setAnchorNav(e.currentTarget);
  const closeNav = () => setAnchorNav(null);

  // user menu
  const [anchorUser, setAnchorUser] = useState(null);
  const openUser = (e) => setAnchorUser(e.currentTarget);
  const closeUser = () => setAnchorUser(null);

  // 3D Gallery dialog
  const [open3D, setOpen3D] = useState(false);
  const handleOpen3D = () => {
    setOpen3D(true);
    closeNav();
  };
  const handleClose3D = () => setOpen3D(false);

  const handleSignOut = () => {
    closeUser();
    signOut();
    navigate('/login');
  };

  return (
    <>
      <AppBar position="fixed" elevation={0}>
        <Container maxWidth="lg">
          <Toolbar disableGutters>
            {/* Mobile menu icon — hidden on /login */}
            {!isLoginPage && (
              <Box sx={{ display: { xs: 'flex', md: 'none' }, mr: 1 }}>
                <IconButton
                  size="large"
                  color="inherit"
                  aria-label="open navigation"
                  onClick={openNav}
                >
                  <MenuIcon />
                </IconButton>
                <Menu
                  anchorEl={anchorNav}
                  open={Boolean(anchorNav)}
                  onClose={closeNav}
                  keepMounted
                  transformOrigin={{ horizontal: 'left', vertical: 'top' }}
                  anchorOrigin={{ horizontal: 'left', vertical: 'bottom' }}
                >
                  {navItems.map((item) =>
                    item.type === 'dialog' ? (
                      <MenuItem key="3d" onClick={handleOpen3D}>
                        {item.label}
                      </MenuItem>
                    ) : (
                      <MenuItem
                        key={item.to}
                        component={RouterLink}
                        to={item.to}
                        onClick={closeNav}
                      >
                        {item.label}
                      </MenuItem>
                    )
                  )}
                </Menu>
              </Box>
            )}

            {/* Brand / Title */}
            <Typography
              variant="h6"
              noWrap
              component={RouterLink}
              to="/"
              sx={{
                color: 'inherit',
                textDecoration: 'none',
                fontWeight: 700,
                letterSpacing: '.2px',
                mr: 3,
                flexGrow: { xs: 1, md: 0 },
              }}
            >
              {title}
            </Typography>

            {/* Desktop nav — hidden on /login */}
            {!isLoginPage && (
              <Stack
                direction="row"
                spacing={1}
                sx={{ display: { xs: 'none', md: 'flex' }, flexGrow: 1 }}
              >
                {navItems.map((item) =>
                  item.type === 'dialog' ? (
                    <Button key="3d" color="inherit" onClick={handleOpen3D}>
                      {item.label}
                    </Button>
                  ) : (
                    <Button
                      key={item.to}
                      color="inherit"
                      component={RouterLink}
                      to={item.to}
                    >
                      {item.label}
                    </Button>
                  )
                )}
              </Stack>
            )}

            {/* Right side auth — hidden on /login */}
            {!isLoginPage &&
              (!user ? (
                <Button
                  color="inherit"
                  component={RouterLink}
                  to="/login"
                  sx={{ ml: 2 }}
                >
                  Login
                </Button>
              ) : (
                <>
                  <Tooltip title={user.email || 'Account'}>
                    <IconButton onClick={openUser} sx={{ ml: 1 }}>
                      <Avatar src={user.picture} alt={user.name}>
                        {user?.name?.[0] || 'U'}
                      </Avatar>
                    </IconButton>
                  </Tooltip>
                  <Menu
                    anchorEl={anchorUser}
                    open={Boolean(anchorUser)}
                    onClose={closeUser}
                    transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                    anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                  >
                    <MenuItem disabled>
                      <Stack>
                        <Typography variant="subtitle2">{user.name}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {user.email}
                        </Typography>
                      </Stack>
                    </MenuItem>
                    <Divider />
                    <MenuItem
                      component={RouterLink}
                      to="/profile"
                      onClick={closeUser}
                    >
                      Profile
                    </MenuItem>
                    <MenuItem onClick={handleSignOut}>Sign out</MenuItem>
                  </Menu>
                </>
              ))}
          </Toolbar>
        </Container>
      </AppBar>

      {/* 3D Gallery Dialog with iframe */}
      <Dialog
        open={open3D}
        onClose={handleClose3D}
        fullWidth
        maxWidth="lg"
        PaperProps={{ sx: { height: { xs: '80vh', md: '85vh' } } }}
      >
        <DialogTitle
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          3D Gallery
          <IconButton onClick={handleClose3D} aria-label="Close 3D Gallery">
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers sx={{ p: 0 }}>
          <Box sx={{ position: 'relative', width: '100%', height: '100%' }}>
            <iframe
              title="3D Gallery"
              src={normalizeUrl(GALLERY_URL)}
              style={{
                border: 0,
                width: '100%',
                height: '100%',
                display: 'block',
                background: '#000',
              }}
              sandbox="allow-scripts allow-same-origin allow-forms allow-modals allow-popups"
              allow="fullscreen; xr-spatial-tracking; accelerometer; gyroscope; magnetometer"
            />
          </Box>
        </DialogContent>
      </Dialog>
    </>
  );
}
