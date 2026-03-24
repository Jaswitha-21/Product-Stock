const pool = require('./config/dbConfig');

async function setupAdmin() {
  try {
    const connection = await pool.getConnection();
    
    // Update admin password
    await connection.query(
      'UPDATE users SET password = ? WHERE username = ?',
      ['rskyamini', 'admin']
    );
    
    console.log('✅ Admin password updated successfully!');
    console.log('Username: admin');
    console.log('Password: rskyamini');
    
    connection.release();
    pool.end();
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

setupAdmin();
