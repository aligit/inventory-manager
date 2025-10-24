import { useState, useEffect } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Button,
  Badge,
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Divider,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import Link from 'next/link';

export default function Layout({ children, pageTitle = 'Inventory Management System' }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeAlerts, setActiveAlerts] = useState(0);

  useEffect(() => {
    const fetchCount = async () => {
      try {
        const res = await fetch('/api/alerts');
        if (res.ok) {
          const alerts = await res.json();
          setActiveAlerts(alerts.filter(a => a.status !== 'resolved').length);
        }
      } catch (e) {
        console.error('Alert count fetch failed');
      }
    };
    fetchCount();
  }, []);

  const toggleDrawer = (open) => () => setMobileOpen(open);

  const drawerContent = (
    <Box sx={{ width: 250 }} role="presentation" onClick={toggleDrawer(false)}>
      <List>
        {[{ text: 'Dashboard', href: '/' }, { text: 'Products', href: '/products' }, { text: 'Warehouses', href: '/warehouses' }, { text: 'Stock Levels', href: '/stock' }, { text: 'Transfers', href: '/transfers' }, { text: 'Alerts', href: '/alerts' }].map((item) => (
          <ListItem key={item.text} disablePadding>
            <ListItemButton component={Link} href={item.href}>
              <ListItemText primary={item.text} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
      <Divider />
    </Box>
  );

  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar position="static">
        <Toolbar>
          <IconButton
            size="large"
            edge="start"
            color="inherit"
            aria-label="menu"
            sx={{ mr: 2 }}
            onClick={toggleDrawer(true)}
          >
            <Badge badgeContent={activeAlerts > 0 ? activeAlerts : 0} color="warning" overlap="circular">
              <MenuIcon />
            </Badge>
          </IconButton>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            {pageTitle}
          </Typography>
          { }
          <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 1 }}>
            <Button color="inherit" component={Link} href="/">Dashboard</Button>
            <Button color="inherit" component={Link} href="/products">Products</Button>
            <Button color="inherit" component={Link} href="/warehouses">Warehouses</Button>
            <Button color="inherit" component={Link} href="/stock">Stock Levels</Button>
            <Button color="inherit" component={Link} href="/transfers">Transfers</Button>
            <Button color="inherit" component={Link} href="/alerts">Alerts</Button>
          </Box>
        </Toolbar>
      </AppBar>
      { }
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={toggleDrawer(false)}
        ModalProps={{ keepMounted: true }}
        sx={{ display: { xs: 'block', md: 'none' } }}
      >
        {drawerContent}
      </Drawer>
      {children}
    </Box>
  );
}
