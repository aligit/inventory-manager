import fs from 'fs';
import path from 'path';

export default function handler(req, res) {
  const alertsPath = path.join(process.cwd(), 'data', 'alerts.json');
  let alerts = JSON.parse(fs.readFileSync(alertsPath, 'utf8') || '[]');

  if (req.method === 'GET') {
    const productsPath = path.join(process.cwd(), 'data', 'products.json');
    const stockPath = path.join(process.cwd(), 'data', 'stock.json');
    const products = JSON.parse(fs.readFileSync(productsPath, 'utf8') || '[]');
    const stock = JSON.parse(fs.readFileSync(stockPath, 'utf8') || '[]');

    products.forEach(product => {
      const productStock = stock.filter(s => s.productId === product.id);
      const totalQty = productStock.reduce((sum, s) => sum + s.quantity, 0);
      const rp = product.reorderPoint || 0;
      let category = 'adequate';
      if (totalQty < 0.2 * rp) category = 'critical';
      else if (totalQty < rp) category = 'low';
      else if (totalQty > 1.5 * rp) category = 'overstocked';
      const recQty = Math.max(0, rp - totalQty);

      const existingAlertIndex = alerts.findIndex(a => a.productId === product.id);
      if (recQty > 0 && (existingAlertIndex === -1 || alerts[existingAlertIndex].status === 'resolved')) {
        const newAlert = {
          id: alerts.length ? Math.max(...alerts.map(a => a.id)) + 1 : 1,
          productId: product.id,
          status: 'new',
          category,
          recommendedQty: recQty,
          createdAt: new Date().toISOString()
        };
        alerts.push(newAlert);
      } else if (existingAlertIndex !== -1) {
        alerts[existingAlertIndex].category = category;
        alerts[existingAlertIndex].recommendedQty = recQty;
        if (totalQty >= rp) alerts[existingAlertIndex].status = 'resolved';
      }
    });

    fs.writeFileSync(alertsPath, JSON.stringify(alerts, null, 2));

    const uniqueAlerts = [];
    const seenProductIds = new Set();
    for (let i = alerts.length - 1; i >= 0; i--) {
      const a = alerts[i];
      if (!seenProductIds.has(a.productId)) {
        uniqueAlerts.push(a);
        seenProductIds.add(a.productId);
      }
    }
    alerts = uniqueAlerts.reverse();
    fs.writeFileSync(alertsPath, JSON.stringify(alerts, null, 2));

    const enriched = alerts
      .map(a => {
        const product = products.find(p => p.id === a.productId);
        return { ...a, productName: product?.name || 'Unknown', sku: product?.sku || '' };
      })
      .filter(a => a.category === 'critical' || a.category === 'low');

    res.status(200).json(enriched);
  } else if (req.method === 'POST') {
    const { id, action } = req.body;
    const alertIndex = alerts.findIndex(a => a.id === parseInt(id));
    if (alertIndex === -1) return res.status(404).json({ error: 'Alert not found' });

    if (action === 'acknowledge') {
      alerts[alertIndex].status = 'acknowledged';
      alerts[alertIndex].acknowledgedAt = new Date().toISOString();
    } else if (action === 'reorder') {
      const stockPath = path.join(process.cwd(), 'data', 'stock.json');
      let stock = JSON.parse(fs.readFileSync(stockPath, 'utf8') || '[]');
      const productId = alerts[alertIndex].productId;
      const warehouseId = 1;
      const qty = alerts[alertIndex].recommendedQty;
      const existingStock = stock.find(s => s.productId === productId && s.warehouseId === warehouseId);
      if (existingStock) {
        existingStock.quantity += qty;
      } else {
        stock.push({
          id: stock.length ? Math.max(...stock.map(s => s.id)) + 1 : 1,
          productId,
          warehouseId,
          quantity: qty
        });
      }
      fs.writeFileSync(stockPath, JSON.stringify(stock, null, 2));

      alerts[alertIndex].status = 'resolved';
    }

    fs.writeFileSync(alertsPath, JSON.stringify(alerts, null, 2));
    res.status(200).json(alerts[alertIndex]);
  } else {
    res.status(405).json({ message: 'Method Not Allowed' });
  }
}
