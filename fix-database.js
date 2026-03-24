const pool = require('./config/dbConfig');

async function fixDatabase() {
  try {
    const connection = await pool.getConnection();
    
    console.log('Checking products table structure...');
    
    // Check if table exists and has correct structure
    try {
      const [columns] = await connection.query(
        "SHOW COLUMNS FROM products"
      );
      console.log('Current columns:', columns);
    } catch (e) {
      console.log('Products table might not exist');
    }
    
    // Drop and recreate the products table with correct structure
    console.log('\nRecreating products table...');
    await connection.query('DROP TABLE IF EXISTS products');
    
    await connection.query(`
      CREATE TABLE products (
        product_id INT PRIMARY KEY AUTO_INCREMENT,
        product_name VARCHAR(100) NOT NULL,
        price DECIMAL(10, 2) NOT NULL,
        quantity INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    // Insert sample data
    await connection.query(
      "INSERT INTO products (product_name, price, quantity) VALUES (?, ?, ?)",
      ['Laptop', 999.99, 10]
    );
    
    await connection.query(
      "INSERT INTO products (product_name, price, quantity) VALUES (?, ?, ?)",
      ['USB Cable', 9.99, 50]
    );
    
    await connection.query(
      "INSERT INTO products (product_name, price, quantity) VALUES (?, ?, ?)",
      ['Monitor', 299.99, 5]
    );
    
    console.log('✅ Products table created successfully!');
    console.log('✅ Sample data inserted!');
    
    connection.release();
    pool.end();
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

fixDatabase();
