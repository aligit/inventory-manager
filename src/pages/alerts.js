import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import {
  Container,
  Typography,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Button,
  Snackbar,
  Alert,
  Skeleton,
  AppBar,
  Toolbar,
  IconButton,
  Badge
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import Link from 'next/link';

export default function Alerts() {
  const router = useRouter();
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [snack, setSnack] = useState({ open: false, message: '', severity: 'info' });

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    try {
      const res = await fetch('/api/alerts');
      if (!res.ok) throw new Error('API error');
      const data = await res.json();
      setAlerts(data);
    } catch (e) {
      setSnack({ open: true, message: 'Failed to load alerts', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (id, action) => {
    try {
      const res = await fetch('/api/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, action })
      });
      if (!res.ok) {
        const { error } = await res.json();
        throw new Error(error || 'Action failed');
      }
      const updatedAlert = await res.json();
      setSnack({
        open: true,
        message: action === 'reorder' ? `Reordered ${updatedAlert.recommendedQty} units & resolved` : 'Alert acknowledged',
        severity: 'success'
      });
      fetchAlerts();
    } catch (e) {
      setSnack({ open: true, message: e.message, severity: 'error' });
    }
  };

  const handleCloseSnack = () => setSnack(s => ({ ...s, open: false }));

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Skeleton variant="rectangular" height={60} sx={{ mb: 2 }} />
        <Skeleton variant="rectangular" height={400} />
      </Container>
    );
  }

  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar position="static">
        <Toolbar>
          <IconButton size="large" edge="start" color="inherit" aria-label="menu" sx={{ mr: 2 }}>
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Low Stock Alerts ({alerts.length})
          </Typography>
          <Button color="inherit" component={Link} href="/">
            Dashboard
          </Button>
          <Button color="inherit" component={Link} href="/transfers">
            Transfers
          </Button>
          <Button color="inherit" component={Link} href="/products">
            Products
          </Button>
          <Button color="inherit" component={Link} href="/warehouses">
            Warehouses
          </Button>
        </Toolbar>
      </AppBar>
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Low Stock Alerts
        </Typography>
        <Box sx={{ mb: 2 }}>
          <Typography variant="body1" color="text.secondary">
            Manage critical and low stock items. Take action to prevent stockouts.
          </Typography>
        </Box>
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>SKU</TableCell>
                <TableCell>Product Name</TableCell>
                <TableCell>Category</TableCell>
                <TableCell>Recommended Qty</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Created</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {alerts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                    <Typography color="text.secondary">No active low stock alerts. All good!</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                alerts.map((alert) => (
                  <TableRow key={alert.id}>
                    <TableCell>{alert.sku}</TableCell>
                    <TableCell>{alert.productName}</TableCell>
                    <TableCell>
                      <Chip
                        label={alert.category}
                        color={
                          alert.category === 'critical'
                            ? 'error'
                            : alert.category === 'low'
                              ? 'warning'
                              : 'default'
                        }
                        size="small"
                      />
                    </TableCell>
                    <TableCell>{alert.recommendedQty}</TableCell>
                    <TableCell>
                      <Chip
                        label={alert.status}
                        color={
                          alert.status === 'new'
                            ? 'warning'
                            : alert.status === 'acknowledged'
                              ? 'info'
                              : 'success'
                        }
                        size="small"
                      />
                    </TableCell>
                    <TableCell>{new Date(alert.createdAt).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <Button
                        size="small"
                        onClick={() => handleAction(alert.id, 'acknowledge')}
                        disabled={alert.status !== 'new'}
                        sx={{ mr: 1 }}
                      >
                        Acknowledge
                      </Button>
                      <Button
                        size="small"
                        variant="contained"
                        color="primary"
                        onClick={() => handleAction(alert.id, 'reorder')}
                        disabled={alert.status === 'resolved'}
                      >
                        Reorder
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <Snackbar open={snack.open} autoHideDuration={4000} onClose={handleCloseSnack}>
          <Alert onClose={handleCloseSnack} severity={snack.severity} sx={{ width: '100%' }}>
            {snack.message}
          </Alert>
        </Snackbar>
      </Container>
    </Box>
  );
}
