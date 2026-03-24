require('dotenv').config();
const express = require('express');
const session = require('express-session');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const mysql = require('mysql2/promise');

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize database
async function initializeDatabase() {
  let connection;
  try {
    console.log('🔄 Connecting to MySQL server...');
    // Connect without database
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      port: Number(process.env.DB_PORT) || 3306
    });
    console.log('✅ Connected to MySQL server.');

    const dbName = process.env.DB_NAME || 'inventory_db';
    console.log(`🔄 Creating database ${dbName}...`);
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    console.log(`✅ Database ${dbName} ensured.`);

    console.log(`🔄 Switching to database ${dbName}...`);
    await connection.query(`USE \`${dbName}\``);

    console.log('🔄 Creating tables...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT PRIMARY KEY AUTO_INCREMENT,
        username VARCHAR(50) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS products (
        product_id INT PRIMARY KEY AUTO_INCREMENT,
        product_name VARCHAR(100) NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        quantity INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB
    `);

    console.log('✅ Tables users and products ensured.');

    // Check if admin exists
    console.log('🔄 Checking admin user...');
    const [adminRows] = await connection.query('SELECT * FROM users WHERE username = ?', ['admin']);
    if (adminRows.length === 0) {
      await connection.query('INSERT INTO users (username, password) VALUES (?, ?)', ['admin', 'rskyamini']);
      console.log('✅ Admin user created.');
    } else {
      console.log('🔐 Admin user already exists.');
    }

    // Check if products exist
    console.log('🔄 Checking sample products...');
    const [productRows] = await connection.query('SELECT COUNT(*) AS count FROM products');
    if (productRows[0].count === 0) {
      await connection.query(
        'INSERT INTO products (product_name, price, quantity) VALUES (?, ?, ?), (?, ?, ?), (?, ?, ?)',
        ['Laptop', 999.99, 10, 'USB Cable', 9.99, 50, 'Monitor', 299.99, 5]
      );
      console.log('✅ Sample products seeded.');
    } else {
      console.log('📦 Products table already has data.');
    }

    await connection.end();
    console.log('🎉 Database initialization completed.');
  } catch (err) {
    console.error('❌ Database initialization failed:', err.message);
    console.error('Full error:', err);
    if (connection) await connection.end().catch(() => {});
    process.exit(1);
  }
}

// MySQL pool (with database)
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'inventory_db',
  port: Number(process.env.DB_PORT) || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Middleware
app.use(cors());
app.options('*', cors()); // Allow all OPTIONS requests
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key',
  resave: false,
  saveUninitialized: true,
  cookie: { maxAge: 3600000, secure: false }
}));

// Serve static HTML/CSS/JS from root
app.use(express.static(path.join(__dirname)));

// Root route - serve login page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'login.html'));
});

// Auth routes
app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.json({ success: false, message: 'Username and password required' });
  }

  try {
    const [rows] = await pool.query('SELECT * FROM users WHERE username = ? AND password = ?', [username, password]);

    if (rows.length === 0) {
      return res.json({ success: false, message: 'Invalid credentials' });
    }

    req.session.user = { id: rows[0].id, username: rows[0].username };
    return res.json({ success: true, message: 'Login successful' });
  } catch (err) {
    console.error('Login error:', err);
    const clientMessage = err && err.code === 'ECONNREFUSED'
      ? 'Database connection refused. Verify MySQL is running and .env settings.'
      : 'Server error';
    return res.status(500).json({ success: false, message: clientMessage });
  }
});

app.get('/api/auth/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) {
      console.error('Session destroy error:', err);
      return res.json({ success: false, message: 'Logout failed' });
    }
    res.clearCookie('connect.sid');
    return res.json({ success: true, message: 'Logged out' });
  });
});

app.get('/api/auth/session', (req, res) => {
  if (req.session && req.session.user) {
    return res.json({ success: true, user: req.session.user.username });
  }
  return res.json({ success: false, message: 'Not authenticated' });
});

// Products routes
app.get('/api/products/fetch', async (req, res) => {
  const search = req.query.search ? `%${req.query.search}%` : '%%';

  try {
    const [rows] = await pool.query(
      'SELECT product_id, product_name, price, quantity FROM products WHERE product_name LIKE ? ORDER BY created_at DESC',
      [search]
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    console.error('Fetch products error:', err);
    return res.status(500).json({ success: false, message: 'Server error fetching products' });
  }
});

app.post('/api/products/add', async (req, res) => {
  const { product_name, price, quantity } = req.body;
  console.log('Add product request:', { product_name, price, quantity });
  if (!product_name || !price || !quantity) {
    return res.json({ success: false, message: 'All fields are required' });
  }

  // Validate and convert data types
  const parsedPrice = parseFloat(price);
  const parsedQuantity = parseInt(quantity);
  if (isNaN(parsedPrice) || parsedPrice < 0) {
    return res.json({ success: false, message: 'Invalid price' });
  }
  if (isNaN(parsedQuantity) || parsedQuantity < 0) {
    return res.json({ success: false, message: 'Invalid quantity' });
  }

  try {
    const [result] = await pool.query('INSERT INTO products (product_name, price, quantity) VALUES (?, ?, ?)', [product_name, parsedPrice, parsedQuantity]);
    console.log('Product added successfully:', result);
    return res.json({ success: true, message: 'Product added' });
  } catch (err) {
    console.error('Add product error:', err);
    return res.status(500).json({ success: false, message: 'Server error adding product' });
  }
});

app.put('/api/products/update/:id', async (req, res) => {
  const { id } = req.params;
  const { product_name, price, quantity } = req.body;

  if (!product_name || !price || !quantity) {
    return res.json({ success: false, message: 'All fields are required' });
  }

  try {
    const [result] = await pool.query(
      'UPDATE products SET product_name = ?, price = ?, quantity = ? WHERE product_id = ?',
      [product_name, price, quantity, id]
    );

    if (result.affectedRows === 0) {
      return res.json({ success: false, message: 'Product not found' });
    }

    return res.json({ success: true, message: 'Product updated' });
  } catch (err) {
    console.error('Update product error:', err);
    return res.status(500).json({ success: false, message: 'Server error updating product' });
  }
});

app.delete('/api/products/delete/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await pool.query('DELETE FROM products WHERE product_id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.json({ success: false, message: 'Product not found' });
    }

    return res.json({ success: true, message: 'Product deleted' });
  } catch (err) {
    console.error('Delete product error:', err);
    return res.status(500).json({ success: false, message: 'Server error deleting product' });
  }
});

app.get('/api/products/stats/dashboard', async (req, res) => {
  try {
    const [[{ total }]] = await pool.query('SELECT COUNT(*) AS total FROM products');
    const [[{ lowStock }]] = await pool.query('SELECT COUNT(*) AS lowStock FROM products WHERE quantity <= 5');

    return res.json({ success: true, total, lowStock });
  } catch (err) {
    console.error('Dashboard stats error:', err);
    return res.status(500).json({ success: false, message: 'Server error fetching stats' });
  }
});

app.get('/api/health', (req, res) => {
  res.json({ message: 'Server is running' });
});

// Initialize database and start server
initializeDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}).catch(err => {
  console.error('Failed to initialize database:', err);
  process.exit(1);
});
