require('dotenv').config();
const mysql = require('mysql2/promise');

async function run() {
  const host = process.env.DB_HOST || 'localhost';
  const user = process.env.DB_USER || 'root';
  const password = process.env.DB_PASSWORD || '';
  const preferredPort = Number(process.env.DB_PORT || 3306);
  const ports = [preferredPort];
  if (preferredPort !== 3306) ports.push(3306);

  let connection;
  let activePort;

  for (const port of ports) {
    try {
      connection = await mysql.createConnection({ host, user, password, port, multipleStatements: true, timezone: 'Z' });
      activePort = port;
      console.log(`✅ Connected to MySQL server on port ${port}.`);
      break;
    } catch (e) {
      console.log(`⚠️ Could not connect on port ${port}: ${e.code || e.message}`);
    }
  }

  if (!connection) {
    throw new Error(`Unable to connect to MySQL on ports ${ports.join(', ')}`);
  }

  try {
    const dbName = process.env.DB_NAME || 'inventory_db';
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    console.log(`✅ Database ${dbName} ensured.`);

    await connection.query(`USE \`${dbName}\``);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT PRIMARY KEY AUTO_INCREMENT,
        username VARCHAR(50) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;

      CREATE TABLE IF NOT EXISTS products (
        product_id INT PRIMARY KEY AUTO_INCREMENT,
        product_name VARCHAR(100) NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        quantity INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);
    console.log('✅ Tables users and products ensured.');

    // Insert admin if missing
    const [adminRows] = await connection.query('SELECT * FROM users WHERE username = ?', ['admin']);
    if (adminRows.length === 0) {
      await connection.query('INSERT INTO users (username, password) VALUES (?, ?)', ['admin', 'rskyamini']);
      console.log('✅ Admin user created: admin / rskyamini');
    } else {
      console.log('🔐 Admin user already exists, skipping creation.');
    }

    // Insert sample products if table empty
    const [productRows] = await connection.query('SELECT COUNT(*) AS count FROM products');
    if (productRows[0].count === 0) {
      await connection.query(
        'INSERT INTO products (product_name, price, quantity) VALUES (?, ?, ?), (?, ?, ?), (?, ?, ?)',
        ['Laptop', 999.99, 10, 'USB Cable', 9.99, 50, 'Monitor', 299.99, 5]
      );
      console.log('✅ Sample products seeded.');
    } else {
      console.log('📦 Products table already has data, skipping seed data.');
    }

    await connection.end();
    console.log('🎉 Database setup completed successfully.');
  } catch (err) {
    console.error('❌ Database setup failed:', err.message || err);
    console.error(err.stack || 'no stack');
    if (connection) await connection.end().catch(() => {});
    process.exit(1);
  }
}

run();