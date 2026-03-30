const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// Mock Database (In a real project, this would be PostgreSQL/MongoDB)
let products = [
  { id: "P-001", name: "Modern Desk Lamp", sku: "DL-101", stock: 45, threshold: 10, category: "Office" },
  { id: "P-002", name: "Ergonomic Chair", sku: "EC-202", stock: 8, threshold: 15, category: "Furniture" },
  { id: "P-003", name: "Mechanical Keyboard", sku: "MK-303", stock: 120, threshold: 20, category: "Electronics" },
];

let movements = [
  { id: "M-1", productId: "P-001", type: "IN", quantity: 50, date: "2024-03-01", reason: "Restock" },
  { id: "M-2", productId: "P-001", type: "OUT", quantity: 5, date: "2024-03-05", reason: "Order #1234" },
];

// Endpoint: List all products with stock status
app.get('/api/products', (req, res) => {
  const enrichedProducts = products.map(p => ({
    ...p,
    status: p.stock <= p.threshold ? "Low Stock" : "Healthy"
  }));
  res.json(enrichedProducts);
});

// Endpoint: Update stock and log movement
app.patch('/api/products/:id/stock', (req, res) => {
  const { id } = req.params;
  const { quantity, type, reason } = req.body; // type: 'IN' or 'OUT'

  const product = products.find(p => p.id === id);
  if (!product) return res.status(404).json({ error: "Product not found" });

  if (type === 'IN') {
    product.stock += quantity;
  } else if (type === 'OUT') {
    if (product.stock < quantity) return res.status(400).json({ error: "Insufficient stock" });
    product.stock -= quantity;
  }

  const movement = {
    id: `M-${movements.length + 1}`,
    productId: id,
    type,
    quantity,
    date: new Date().toISOString().split('T')[0],
    reason
  };
  movements.push(movement);

  res.json({ 
    message: "Stock updated successfully", 
    currentStock: product.stock, 
    movement,
    notification: product.stock <= product.threshold ? "ALERT: Low stock threshold reached!" : null
  });
});

// Endpoint: Get movement logs
app.get('/api/movements', (req, res) => {
  res.json(movements);
});

const PORT = 5004;
app.listen(PORT, () => console.log(`Inventory API running on port ${PORT}`));
