import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  AppBar,
  Toolbar,
  Button,
  TextField,
  MenuItem,
  Skeleton,
  Alert,
  Snackbar,
  Chip,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import InventoryIcon from '@mui/icons-material/Inventory';

export default function Transfers() {
  const [transfers, setTransfers] = useState([]);
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [form, setForm] = useState({
    productId: '',
    fromWarehouseId: '',
    toWarehouseId: '',
    quantity: '',
    notes: '',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedTransferId, setSelectedTransferId] = useState(null);
  const [snack, setSnack] = useState({ open: false, message: '', severity: 'info' });

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      const [transfersData, productsData, warehousesData] = await Promise.all([
        fetch('/api/transfers').then(res => res.json()),
        fetch('/api/products').then(res => res.json()),
        fetch('/api/warehouses').then(res => res.json()),
      ]);
      setTransfers(transfersData);
      setProducts(productsData);
      setWarehouses(warehousesData);
    } catch (err) {
      setError('Failed to load data. Please refresh.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/transfers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          productId: parseInt(form.productId),
          fromWarehouseId: parseInt(form.fromWarehouseId),
          toWarehouseId: parseInt(form.toWarehouseId),
          quantity: parseInt(form.quantity),
        }),
      });
      if (res.ok) {
        const newTransfer = await res.json();
        setSnack({ open: true, message: 'Transfer completed successfully!', severity: 'success' });
        setForm({ productId: '', fromWarehouseId: '', toWarehouseId: '', quantity: '', notes: '' });
        fetchAll(); // Refresh table and stock (via enriched)
      } else {
        const { error } = await res.json();
        setSnack({ open: true, message: error, severity: 'error' });
      }
    } catch (err) {
      setSnack({ open: true, message: 'Network error. Try again.', severity: 'error' });
      console.error(err);
    }
  };

  const handleDelete = async () => {
    try {
      const res = await fetch(`/api/transfers/${selectedTransferId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setTransfers(transfers.filter(t => t.id !== selectedTransferId));
        setSnack({ open: true, message: 'Transfer deleted.', severity: 'success' });
        handleCloseDialog();
      }
    } catch (err) {
      setSnack({ open: true, message: 'Delete failed.', severity: 'error' });
      console.error(err);
    }
  };

  const handleOpenDialog = (id) => {
    setSelectedTransferId(id);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedTransferId(null);
  };

  const handleCloseSnack = () => {
    setSnack({ ...snack, open: false });
  };

  if (loading) {
    return (
      <>
        <AppBar position="static">
          <Toolbar>
            <InventoryIcon sx={{ mr: 2 }} />
            <Typography variant="h6" sx={{ flexGrow: 1 }}>Inventory Management System</Typography>
            <Button color="inherit" component={Link} href="/">Dashboard</Button>
            <Button color="inherit" component={Link} href="/products">Products</Button>
            <Button color="inherit" component={Link} href="/warehouses">Warehouses</Button>
            <Button color="inherit" component={Link} href="/stock">Stock Levels</Button>
            <Button color="inherit" component={Link} href="/transfers">Transfers</Button>
          </Toolbar>
        </AppBar>
        <Container sx={{ mt: 4, mb: 4 }}>
          <Skeleton variant="text" sx={{ fontSize: '2rem', mb: 2, width: '60%' }} />
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Skeleton variant="rectangular" height={300} />
            </Grid>
            <Grid item xs={12} md={6}>
              <Skeleton variant="rectangular" height={300} />
            </Grid>
          </Grid>
        </Container>
      </>
    );
  }

  if (error) {
    return (
      <>
        <AppBar position="static">
          <Toolbar>
            <InventoryIcon sx={{ mr: 2 }} />
            <Typography variant="h6" sx={{ flexGrow: 1 }}>Inventory Management System</Typography>
            <Button color="inherit" component={Link} href="/">Dashboard</Button>
            <Button color="inherit" component={Link} href="/products">Products</Button>
            <Button color="inherit" component={Link} href="/warehouses">Warehouses</Button>
            <Button color="inherit" component={Link} href="/stock">Stock Levels</Button>
            <Button color="inherit" component={Link} href="/transfers">Transfers</Button>
          </Toolbar>
        </AppBar>
        <Container sx={{ mt: 4, mb: 4 }}>
          <Alert severity="error" sx={{ maxWidth: 600 }}>
            {error}
          </Alert>
        </Container>
      </>
    );
  }

  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <InventoryIcon sx={{ mr: 2 }} />
          <Typography variant="h6" sx={{ flexGrow: 1 }}>Inventory Management System</Typography>
          <Button color="inherit" component={Link} href="/">Dashboard</Button>
          <Button color="inherit" component={Link} href="/products">Products</Button>
          <Button color="inherit" component={Link} href="/warehouses">Warehouses</Button>
          <Button color="inherit" component={Link} href="/stock">Stock Levels</Button>
          <Button color="inherit" component={Link} href="/transfers">Transfers</Button>
        </Toolbar>
      </AppBar>

      <Container sx={{ mt: 4, mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          Stock Transfers
        </Typography>

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Initiate New Transfer
                </Typography>
                <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
                  <TextField
                    select
                    label="Product"
                    name="productId"
                    value={form.productId}
                    onChange={handleChange}
                    fullWidth
                    margin="normal"
                    required
                  >
                    {products.map((product) => (
                      <MenuItem key={product.id} value={product.id}>
                        {product.name} ({product.sku})
                      </MenuItem>
                    ))}
                  </TextField>
                  <TextField
                    select
                    label="From Warehouse"
                    name="fromWarehouseId"
                    value={form.fromWarehouseId}
                    onChange={handleChange}
                    fullWidth
                    margin="normal"
                    required
                  >
                    {warehouses.map((warehouse) => (
                      <MenuItem key={warehouse.id} value={warehouse.id}>
                        {warehouse.name} ({warehouse.code})
                      </MenuItem>
                    ))}
                  </TextField>
                  <TextField
                    select
                    label="To Warehouse"
                    name="toWarehouseId"
                    value={form.toWarehouseId}
                    onChange={handleChange}
                    fullWidth
                    margin="normal"
                    required
                  >
                    {warehouses.map((warehouse) => (
                      <MenuItem key={warehouse.id} value={warehouse.id}>
                        {warehouse.name} ({warehouse.code})
                      </MenuItem>
                    ))}
                  </TextField>
                  <TextField
                    label="Quantity"
                    name="quantity"
                    type="number"
                    inputProps={{ min: 1 }}
                    value={form.quantity}
                    onChange={handleChange}
                    fullWidth
                    margin="normal"
                    required
                  />
                  <TextField
                    label="Notes (Optional)"
                    name="notes"
                    value={form.notes}
                    onChange={handleChange}
                    fullWidth
                    margin="normal"
                    multiline
                    rows={2}
                  />
                  <Button
                    type="submit"
                    fullWidth
                    variant="contained"
                    color="primary"
                    sx={{ mt: 2 }}
                  >
                    Transfer Stock
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Transfer History
                </Typography>
                <TableContainer component={Paper} sx={{ maxHeight: 400 }}>
                  <Table stickyHeader>
                    <TableHead>
                      <TableRow>
                        <TableCell><strong>Product</strong></TableCell>
                        <TableCell><strong>From → To</strong></TableCell>
                        <TableCell align="right"><strong>Quantity</strong></TableCell>
                        <TableCell><strong>Status</strong></TableCell>
                        <TableCell><strong>Date</strong></TableCell>
                        <TableCell><strong>Actions</strong></TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {transfers.map((transfer) => (
                        <TableRow key={transfer.id}>
                          <TableCell>{transfer.productName}</TableCell>
                          <TableCell>{`${transfer.fromName} → ${transfer.toName}`}</TableCell>
                          <TableCell align="right">{transfer.quantity}</TableCell>
                          <TableCell>
                            <Chip
                              label={transfer.status}
                              color={
                                transfer.status === 'completed' ? 'success' :
                                  transfer.status === 'pending' ? 'warning' : 'error'
                              }
                              size="small"
                            />
                          </TableCell>
                          <TableCell>{new Date(transfer.createdAt).toLocaleDateString()}</TableCell>
                          <TableCell>
                            <IconButton
                              color="error"
                              onClick={() => handleOpenDialog(transfer.id)}
                              size="small"
                            >
                              <DeleteIcon />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                      {transfers.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={6} align="center">
                            No transfers yet.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <Dialog open={openDialog} onClose={handleCloseDialog}>
          <DialogTitle>Delete Transfer</DialogTitle>
          <DialogContent>
            <DialogContentText>
              Are you sure you want to delete this transfer record? This action cannot be undone.
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button onClick={handleDelete} color="error" autoFocus>
              Delete
            </Button>
          </DialogActions>
        </Dialog>

        <Snackbar open={snack.open} autoHideDuration={6000} onClose={handleCloseSnack}>
          <Alert onClose={handleCloseSnack} severity={snack.severity} sx={{ width: '100%' }}>
            {snack.message}
          </Alert>
        </Snackbar>
      </Container>
    </>
  );
}
