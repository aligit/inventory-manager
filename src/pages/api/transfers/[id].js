import fs from 'fs';
import path from 'path';

export default function handler(req, res) {
  const { id } = req.query;
  const filePath = path.join(process.cwd(), 'data', 'transfers.json');
  let transfers = JSON.parse(fs.readFileSync(filePath, 'utf8') || '[]');
  const transferIndex = transfers.findIndex(t => t.id === parseInt(id));
  if (transferIndex === -1) return res.status(404).json({ error: 'Transfer not found' });

  if (req.method === 'GET') {
    const productsPath = path.join(process.cwd(), 'data', 'products.json');
    const warehousesPath = path.join(process.cwd(), 'data', 'warehouses.json');
    const products = JSON.parse(fs.readFileSync(productsPath, 'utf8') || '[]');
    const warehouses = JSON.parse(fs.readFileSync(warehousesPath, 'utf8') || '[]');
    const enriched = {
      ...transfers[transferIndex],
      productName: products.find(p => p.id === transfers[transferIndex].productId)?.name || 'Unknown',
      fromName: warehouses.find(w => w.id === transfers[transferIndex].fromWarehouseId)?.name || 'Unknown',
      toName: warehouses.find(w => w.id === transfers[transferIndex].toWarehouseId)?.name || 'Unknown'
    };
    res.status(200).json(enriched);
  } else if (req.method === 'DELETE') {
    transfers.splice(transferIndex, 1);
    fs.writeFileSync(filePath, JSON.stringify(transfers, null, 2));
    res.status(204).end();
  } else if (req.method === 'PUT') {
    transfers[transferIndex] = { ...transfers[transferIndex], ...req.body };
    fs.writeFileSync(filePath, JSON.stringify(transfers, null, 2));
    res.status(200).json(transfers[transferIndex]);
  } else {
    res.status(405).json({ message: 'Method Not Allowed' });
  }
}
