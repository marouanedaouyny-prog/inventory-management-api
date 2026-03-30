# Inventory Management API

A professional-grade REST API designed to handle complex inventory tracking, stock movements, and warehouse management.

## Features
- **Product Management:** Full CRUD operations for products with SKU and threshold tracking.
- **Stock Movements:** Automated logging of "IN" and "OUT" movements with reasons and timestamps.
- **Low Stock Alerts:** Automatic notifications when product stock falls below the predefined threshold.
- **Movement History:** Comprehensive logs for all inventory adjustments.

## Setup

### API (Node.js)
1. Go to `root`
2. Run `npm install`
3. Run `npm start` (Runs on port 5004)

## API Endpoints
- `GET /api/products`: List all products with stock status and thresholds.
- `PATCH /api/products/:id/stock`: Update stock levels and automatically log the movement.
- `GET /api/movements`: Retrieve the complete history of stock movements.

## Tech Stack
- **Backend:** Node.js, Express
- **Data Integration:** Mock database integration for high-performance API demonstration.
