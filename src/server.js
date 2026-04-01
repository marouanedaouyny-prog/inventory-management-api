const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Restrict CORS to specific origins in production
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001'], // Update with your frontend URL
  credentials: true,
  methods: ['GET', 'POST', 'PATCH'],
  allowedHeaders: ['Content-Type']
}));
app.use(express.json());

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ 
    error: 'Internal server error', 
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong' 
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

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
  try {
    const enrichedProducts = products.map(p => ({
      ...p,
      status: p.stock <= p.threshold ? "Low Stock" : "Healthy"
    }));
    res.json(enrichedProducts);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve products' });
  }
});

// Endpoint: Update stock and log movement
app.patch('/api/products/:id/stock', (req, res) => {
  try {
    const { id } = req.params;
    const { quantity, type, reason } = req.body; // type: 'IN' or 'OUT'

    // Validate input
    if (quantity === undefined || typeof quantity !== 'number' || quantity <= 0) {
      return res.status(400).json({ error: 'Valid quantity is required' });
    }
    
    if (!type || !['IN', 'OUT'].includes(type)) {
      return res.status(400).json({ error: 'Type must be either IN or OUT' });
    }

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
      reason: reason || 'Stock adjustment'
    };
    movements.push(movement);

    res.json({
      message: "Stock updated successfully",
      currentStock: product.stock,
      movement,
      notification: product.stock <= product.threshold ? "ALERT: Low stock threshold reached!" : null
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update stock' });
  }
});

// Endpoint: Get movement logs
app.get('/api/movements', (req, res) => {
  try {
    res.json(movements);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve movements' });
  }
});

const PORT = 5004;
app.listen(PORT, () => console.log(`Inventory API running on port ${PORT}`));
