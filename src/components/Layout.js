import { useState, useEffect } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Button,
  Badge,
  Box
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import Link from 'next/link';

export default function Layout({ children, pageTitle = 'Inventory Management System' }) {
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
          >
            <Badge badgeContent={activeAlerts > 0 ? activeAlerts : 0} color="warning" overlap="circular">
              <MenuIcon />
            </Badge>
          </IconButton>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            {pageTitle}
          </Typography>
          <Button color="inherit" component={Link} href="/products">
            Products
          </Button>
          <Button color="inherit" component={Link} href="/warehouses">
            Warehouses
          </Button>
          <Button color="inherit" component={Link} href="/stock">
            Stock Levels
          </Button>
          <Button color="inherit" component={Link} href="/transfers">
            Transfers
          </Button>
          <Button color="inherit" component={Link} href="/alerts">
            Alerts
          </Button>
        </Toolbar>
      </AppBar>
      {children}
    </Box>
  );
}
