// pages/index.js
import { useState, useEffect, useMemo } from 'react';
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
  AppBar,
  Toolbar,
  Button,
  TablePagination,
  TextField,
  MenuItem,
  Skeleton,
  Alert,
} from '@mui/material';
import InventoryIcon from '@mui/icons-material/Inventory';
import WarehouseIcon from '@mui/icons-material/Warehouse';
import CategoryIcon from '@mui/icons-material/Category';
import WarningIcon from '@mui/icons-material/Warning';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  LineChart,
  Line,
} from 'recharts';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [stock, setStock] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterCategory, setFilterCategory] = useState('All');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productsData, warehousesData, stockData] = await Promise.all([
          fetch('/api/products').then(res => res.json()),
          fetch('/api/warehouses').then(res => res.json()),
          fetch('/api/stock').then(res => res.json()),
        ]);
        setProducts(productsData);
        setWarehouses(warehousesData);
        setStock(stockData);
      } catch (err) {
        setError('Failed to load data. Please refresh.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Memoized calcs (like signals – efficient)
  const totalValue = useMemo(() =>
    stock.reduce((sum, item) => {
      const product = products.find(p => p.id === item.productId);
      return sum + (product ? product.unitCost * item.quantity : 0);
    }, 0),
    [stock, products]
  );

  const inventoryOverview = useMemo(() =>
    products
      .map(product => {
        const productStock = stock.filter(s => s.productId === product.id);
        const totalQuantity = productStock.reduce((sum, s) => sum + s.quantity, 0);
        return { ...product, totalQuantity, isLowStock: totalQuantity < product.reorderPoint };
      })
      .filter(item => filterCategory === 'All' || item.category === filterCategory),
    [products, stock, filterCategory]
  );

  const lowStockCount = useMemo(() =>
    products.filter(product => {
      const totalQty = stock.filter(s => s.productId === product.id).reduce((sum, s) => sum + s.quantity, 0);
      return totalQty < product.reorderPoint;
    }).length,
    [products, stock]
  );

  // Chart data
  const warehouseStockData = useMemo(() =>
    warehouses.map(warehouse => ({
      name: warehouse.name,
      stock: stock.filter(s => s.warehouseId === warehouse.id).reduce((sum, s) => sum + s.quantity, 0),
    })),
    [warehouses, stock]
  );

  const trendData = useMemo(() => {
    const base = totalValue;
    return [
      { month: 'Jan', value: base * 0.85 },
      { month: 'Feb', value: base * 0.92 },
      { month: 'Mar', value: base * 0.78 },
      { month: 'Apr', value: base * 1.05 },
      { month: 'May', value: base * 0.98 },
    ].map(point => ({ ...point, value: Math.round(point.value) }));
  }, [totalValue]);
  const categories = useMemo(() => ['All', ...new Set(products.map(p => p.category))], [products]);

  const handleChangePage = (event, newPage) => setPage(newPage);
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };
  const handleFilterChange = (e) => setFilterCategory(e.target.value);

  if (loading) {
    return (
      <>
        <AppBar position="static">
          <Toolbar>
            <InventoryIcon sx={{ mr: 2 }} />
            <Typography variant="h6" sx={{ flexGrow: 1 }}>Inventory Management System</Typography>
            {/* Nav buttons... */}
            <Button color="inherit" component={Link} href="/products">Products</Button>
            <Button color="inherit" component={Link} href="/warehouses">Warehouses</Button>
            <Button color="inherit" component={Link} href="/stock">Stock Levels</Button>
            <Button color="inherit" component={Link} href="/transfers">Transfers</Button>
          </Toolbar>
        </AppBar>
        <Container sx={{ mt: 4, mb: 4 }}>
          <Skeleton variant="text" sx={{ fontSize: '2rem', mb: 2, width: '60%' }} />
          <Grid container spacing={3} sx={{ mb: 4 }}>
            {[...Array(3)].map((_, i) => (
              <Grid item xs={12} sm={4} key={i}>
                <Skeleton variant="rectangular" height={120} />
              </Grid>
            ))}
          </Grid>
          <Skeleton variant="text" sx={{ fontSize: '1.5rem', mb: 2 }} />
          <Skeleton variant="rectangular" height={200} />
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
            <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
              Inventory Management System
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
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Inventory Management System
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
        </Toolbar>
      </AppBar>

      <Container sx={{ mt: 4, mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Dashboard
        </Typography>

        { }
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <CategoryIcon sx={{ mr: 1, color: 'primary.main' }} />
                  <Typography variant="h6">Total Products</Typography>
                </Box>
                <Typography variant="h3">{products.length}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <WarehouseIcon sx={{ mr: 1, color: 'primary.main' }} />
                  <Typography variant="h6">Warehouses</Typography>
                </Box>
                <Typography variant="h3">{warehouses.length}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <WarningIcon sx={{ mr: 1, color: 'warning.main' }} />
                  <Typography variant="h6">Low Stock Items</Typography>
                </Box>
                <Typography variant="h3" color="warning.main">{lowStockCount}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <InventoryIcon sx={{ mr: 1, color: 'primary.main' }} />
                  <Typography variant="h6">Total Inventory Value</Typography>
                </Box>
                <Typography variant="h3">${totalValue.toFixed(2)}</Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        { }
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Stock by Warehouse</Typography>
                <Box sx={{ height: 300 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={warehouseStockData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="stock" fill="#4CAF50" />
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Inventory Value Trend (Mock)</Typography>
                <Box sx={{ height: 300 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trendData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="value" stroke="#2E7D32" />
                    </LineChart>
                  </ResponsiveContainer>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        { }
        <Box sx={{ mb: 2 }}>
          <TextField
            select
            label="Filter by Category"
            value={filterCategory}
            onChange={handleFilterChange}
            sx={{ mr: 2 }}
            size="small"
          >
            {categories.map(cat => <MenuItem key={cat} value={cat}>{cat}</MenuItem>)}
          </TextField>
        </Box>
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell><strong>SKU</strong></TableCell>
                <TableCell><strong>Product Name</strong></TableCell>
                <TableCell><strong>Category</strong></TableCell>
                <TableCell align="right"><strong>Total Stock</strong></TableCell>
                <TableCell align="right"><strong>Reorder Point</strong></TableCell>
                <TableCell><strong>Status</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {inventoryOverview
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((item) => (
                  <TableRow
                    key={item.id}
                    sx={{
                      backgroundColor: item.isLowStock ? '#fff3e0' : 'inherit'
                    }}
                  >
                    <TableCell>{item.sku}</TableCell>
                    <TableCell>{item.name}</TableCell>
                    <TableCell>{item.category}</TableCell>
                    <TableCell align="right">{item.totalQuantity}</TableCell>
                    <TableCell align="right">{item.reorderPoint}</TableCell>
                    <TableCell>
                      {item.isLowStock ? (
                        <Typography color="warning.main" fontWeight="bold">
                          Low Stock
                        </Typography>
                      ) : (
                        <Typography color="success.main">
                          In Stock
                        </Typography>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={inventoryOverview.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />
        </TableContainer>
      </Container>
    </>
  );
}
