// Quick test script to verify MySQL connection
const mysql = require('mysql2/promise');

async function testConnection() {
  try {
    console.log('Testing MySQL connection...');
    
    const pool = mysql.createPool({
      host: 'localhost',
      user: 'root',
      password: 'Kimtaehyung@95', // Updated with your password
      database: 'inventory_db',
      port: 3306, // Updated to 3306
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    const connection = await pool.getConnection();
    console.log('✅ Connected to MySQL successfully!');
    
    // Test query
    const [users] = await connection.query('SELECT COUNT(*) as count FROM users');
    console.log(`✅ Users table has ${users[0].count} user(s)`);
    
    const [products] = await connection.query('SELECT COUNT(*) as count FROM products');
    console.log(`✅ Products table has ${products[0].count} product(s)`);
    
    connection.release();
    pool.end();
    
    console.log('\n✅ All checks passed! Your database is ready.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Connection failed!');
    console.error('Error:', error.message);
    console.error('\nPossible solutions:');
    console.error('1. Make sure MySQL is running');
    console.error('2. Check if the database "inventory_db" exists');
    console.error('3. Verify the port is 3306');
    console.error('4. Check your root password in test-db.js');
    process.exit(1);
  }
}

testConnection();
