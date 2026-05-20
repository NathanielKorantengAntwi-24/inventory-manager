import React from 'react';
import { 
  Drawer, List, ListItem, ListItemButton, 
  ListItemIcon, ListItemText, IconButton, Divider, Box, alpha, 
  Avatar, Stack, Typography // FIXED: Typography included
} from '@mui/material';
import { 
  DashboardRounded as DashIcon, 
  Inventory2Rounded as StockIcon, 
  ChevronLeft as ChevronLeftIcon, 
  Menu as MenuIcon,
  PersonAddRounded as RegisterIcon,
  LogoutRounded as LogoutIcon 
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext'; 

const drawerWidth = 260;
const collapsedWidth = 80;

const Sidebar = ({ open, setOpen }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  const menuItems = [
    { text: 'Dashboard', icon: <DashIcon />, path: '/' },
    { text: 'Inventory', icon: <StockIcon />, path: '/inventory' },
    { text: 'Create Admin', icon: <RegisterIcon />, path: '/register' }, 
  ];

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  return (
    <Drawer
      variant="permanent"
      open={open}
      sx={{
        width: open ? drawerWidth : collapsedWidth,
        flexShrink: 0,
        whiteSpace: 'nowrap',
        boxSizing: 'border-box',
        transition: (theme) => theme.transitions.create('width', {
          easing: theme.transitions.easing.sharp,
          duration: theme.transitions.duration.standard,
        }),
        '& .MuiDrawer-paper': {
          width: open ? drawerWidth : collapsedWidth,
          backgroundColor: '#1A237E', 
          color: '#fff',
          overflowX: 'hidden',
          borderRight: 'none',
          boxShadow: '4px 0 10px rgba(0,0,0,0.05)',
          display: 'flex',
          flexDirection: 'column', 
          transition: (theme) => theme.transitions.create('width', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.standard,
          }),
        },
      }}
    >
      <Box sx={{ 
        p: 2, 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: open ? 'flex-start' : 'center',
        minHeight: 140 
      }}>
        <IconButton onClick={() => setOpen(!open)} sx={{ color: '#fff', alignSelf: 'flex-end', mb: 1 }}>
          {open ? <ChevronLeftIcon /> : <MenuIcon />}
        </IconButton>

        <Stack direction={open ? 'row' : 'column'} spacing={2} alignItems="center" sx={{ px: 1 }}>
          <Avatar 
            sx={{ 
              bgcolor: '#00C853', 
              width: open ? 40 : 32, 
              height: open ? 40 : 32,
              fontSize: '1rem',
              fontWeight: 'bold'
            }}
          >
            {user?.email?.charAt(0).toUpperCase()}
          </Avatar>
          
          {open && (
            <Box sx={{ overflow: 'hidden' }}>
              <Typography variant="caption" sx={{ color: alpha('#fff', 0.6), fontWeight: 700, textTransform: 'uppercase' }}>
                Admin
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 600, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 150 }}>
                {user?.email}
              </Typography>
            </Box>
          )}
        </Stack>
      </Box>

      <Divider sx={{ bgcolor: 'rgba(255,255,255,0.1)' }} />

      <List sx={{ px: 1.5, mt: 1, flexGrow: 1 }}>
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <ListItem key={item.text} disablePadding sx={{ display: 'block', mb: 1 }}>
              <ListItemButton
                onClick={() => navigate(item.path)}
                sx={{
                  minHeight: 52,
                  justifyContent: open ? 'initial' : 'center',
                  px: 2.5,
                  borderRadius: '12px',
                  backgroundColor: isActive ? alpha('#fff', 0.12) : 'transparent',
                }}
              >
                <ListItemIcon sx={{ minWidth: 0, mr: open ? 2 : 'auto', justifyContent: 'center', color: isActive ? '#00C853' : alpha('#fff', 0.7) }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText primary={item.text} sx={{ opacity: open ? 1 : 0 }} />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      <Box sx={{ p: 1.5, mb: 1 }}>
        <Divider sx={{ bgcolor: 'rgba(255,255,255,0.1)', mb: 1 }} />
        <ListItemButton onClick={handleLogout} sx={{ minHeight: 52, borderRadius: '12px', color: '#FF5252' }}>
          <ListItemIcon sx={{ minWidth: 0, mr: open ? 2 : 'auto', color: '#FF5252' }}>
            <LogoutIcon />
          </ListItemIcon>
          <ListItemText primary="Logout" sx={{ opacity: open ? 1 : 0 }} />
        </ListItemButton>
      </Box>
    </Drawer>
  );
};

export default Sidebar;