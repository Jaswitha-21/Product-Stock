# Inventory Management System - React + Node.js

A modern inventory management system with React frontend and Node.js/Express backend.

## Project Structure

```
inventory-system/
├── server.js                 # Main Express server
├── package.json              # Backend dependencies
├── config/
│   └── dbConfig.js          # Database configuration
├── routes/
│   ├── auth.js              # Authentication routes
│   └── products.js          # Product routes
├── client/                  # React frontend (Vite)
│   ├── package.json         # Frontend dependencies
│   ├── vite.config.js       # Vite configuration
│   ├── index.html           # HTML entry point
│   └── src/
│       ├── main.jsx         # React entry point
│       ├── App.jsx          # Main app component
│       ├── App.css          # Global styles
│       ├── context/
│       │   └── AuthContext.jsx    # Auth context provider
│       ├── components/
│       │   ├── Navbar.jsx         # Navigation bar
│       │   └── ProtectedRoute.jsx # Protected route wrapper
│       └── pages/
│           ├── Login.jsx          # Login page
│           ├── Dashboard.jsx      # Dashboard page
│           ├── Products.jsx       # Products list page
│           └── AddProduct.jsx     # Add product page
└── README.md
```

## Prerequisites

- Node.js (v18 or higher)
- MySQL (running on localhost:3307)
- Database: `inventory_db`

## Setup Instructions

### 1. Backend Setup

```bash
# Install dependencies
npm install

# Start the server
npm start

# Or for development with auto-reload
npm run dev
```

### 2. Frontend Setup

```bash
cd client

# Install dependencies
npm install

# Development server (runs on port 5173)
npm run dev

# Build for production
npm build
```

### 3. Production Build

To build the React app and serve it from the main server:

```bash
cd client
npm run build
cd ..
npm start
```

The app will be available at `http://localhost:3000`

## Environment Setup

### Database Tables

**Users Table:**
```sql
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) UNIQUE,
  password VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Products Table:**
```sql
CREATE TABLE products (
  product_id INT PRIMARY KEY AUTO_INCREMENT,
  product_name VARCHAR(100),
  price DECIMAL(10, 2),
  quantity INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Sample Data

```sql
INSERT INTO users (username, password) VALUES ('admin', 'rskyamini');
INSERT INTO products (product_name, price, quantity) VALUES 
  ('Laptop', 999.99, 10),
  ('USB Cable', 9.99, 50),
  ('Monitor', 299.99, 5);
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login user
- `GET /api/auth/logout` - Logout user  
- `GET /api/auth/session` - Get current session

### Products
- `GET /api/products/fetch?search=keyword` - Fetch products (with optional search)
- `GET /api/products/:id` - Get product by ID
- `POST /api/products/add` - Add new product
- `PUT /api/products/update/:id` - Update product
- `DELETE /api/products/delete/:id` - Delete product
- `GET /api/products/stats/dashboard` - Get dashboard statistics

## Development

### Backend Development

The backend runs on port 3000. To start development server:

```bash
npm run dev
```

### Frontend Development

The frontend runs on port 5173 during development. It proxies API requests to `http://localhost:3000`.

Terminal 1:
```bash
npm start   # Backend on 3000
```

Terminal 2:
```bash
cd client
npm run dev # Frontend on 5173
```

## Features

- ✅ User authentication
- ✅ Product CRUD operations
- ✅ Search functionality
- ✅ Dashboard with statistics
- ✅ Low stock alerts
- ✅ Responsive design
- ✅ Session management
- ✅ Protected routes

## Technology Stack

**Frontend:**
- React 18
- React Router v6
- Vite
- CSS-in-JS

**Backend:**
- Express.js
- Node.js
- MySQL2
- Express Session

## Notes

- The React frontend is built into the `dist/` folder
- The main server serves both the API and static React files
- Authentication is session-based using Express Session
- The frontend automatically handles redirects to login for unauthorized access

