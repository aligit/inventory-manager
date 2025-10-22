import fs from 'fs';
import path from 'path';

export default function handler(req, res) {
  const filePath = path.join(process.cwd(), 'data', 'transfers.json');
  let transfers = JSON.parse(fs.readFileSync(filePath, 'utf8') || '[]');

  if (req.method === 'GET') {
    const productsPath = path.join(process.cwd(), 'data', 'products.json');
    const warehousesPath = path.join(process.cwd(), 'data', 'warehouses.json');
    const products = JSON.parse(fs.readFileSync(productsPath, 'utf8') || '[]');
    const warehouses = JSON.parse(fs.readFileSync(warehousesPath, 'utf8') || '[]');
    const enriched = transfers.map(t => ({
      ...t,
      productName: products.find(p => p.id === t.productId)?.name || 'Unknown',
      fromName: warehouses.find(w => w.id === t.fromWarehouseId)?.name || 'Unknown',
      toName: warehouses.find(w => w.id === t.toWarehouseId)?.name || 'Unknown'
    }));
    res.status(200).json(enriched);
  } else if (req.method === 'POST') {
    const { productId, fromWarehouseId, toWarehouseId, quantity, notes } = req.body;
    if (!productId || !fromWarehouseId || !toWarehouseId || !quantity || quantity <= 0) {
      return res.status(400).json({ error: 'Missing/invalid fields. Quantity must be >0.' });
    }
    if (fromWarehouseId === toWarehouseId) {
      return res.status(400).json({ error: 'Cannot transfer to same warehouse.' });
    }
    const stockPath = path.join(process.cwd(), 'data', 'stock.json');
    let stock = JSON.parse(fs.readFileSync(stockPath, 'utf8') || '[]');
    const fromStock = stock.find(s => s.productId === productId && s.warehouseId === fromWarehouseId);
    if (!fromStock || fromStock.quantity < quantity) {
      return res.status(400).json({ error: `Insufficient stock in from warehouse. Available: ${fromStock?.quantity || 0}` });
    }
    const newTransfer = {
      id: transfers.length ? Math.max(...transfers.map(t => t.id)) + 1 : 1,
      productId: parseInt(productId),
      fromWarehouseId: parseInt(fromWarehouseId),
      toWarehouseId: parseInt(toWarehouseId),
      quantity: parseInt(quantity),
      status: 'pending',
      createdAt: new Date().toISOString(),
      notes
    };
    transfers.push(newTransfer);
    fs.writeFileSync(filePath, JSON.stringify(transfers, null, 2));
    try {
      fromStock.quantity -= quantity;
      fs.writeFileSync(stockPath, JSON.stringify(stock, null, 2));
      const toStock = stock.find(s => s.productId === productId && s.warehouseId === toWarehouseId);
      if (toStock) {
        toStock.quantity += quantity;
      } else {
        stock.push({
          id: stock.length ? Math.max(...stock.map(s => s.id)) + 1 : 1,
          productId: parseInt(productId),
          warehouseId: parseInt(toWarehouseId),
          quantity
        });
      }
      fs.writeFileSync(stockPath, JSON.stringify(stock, null, 2));
      newTransfer.status = 'completed';
      const index = transfers.findIndex(t => t.id === newTransfer.id);
      transfers[index] = newTransfer;
      fs.writeFileSync(filePath, JSON.stringify(transfers, null, 2));
      res.status(201).json(newTransfer);
    } catch (err) {
      newTransfer.status = 'failed';
      const index = transfers.findIndex(t => t.id === newTransfer.id);
      transfers[index] = newTransfer;
      fs.writeFileSync(filePath, JSON.stringify(transfers, null, 2));
      res.status(500).json({ error: 'Transfer failed. Stock unchanged.' });
    }
  } else {
    res.status(405).json({ message: 'Method Not Allowed' });
  }
}
