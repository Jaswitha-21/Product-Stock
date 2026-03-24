const pool = require('./config/dbConfig');

async function migrate() {
  try {
    const connection = await pool.getConnection();

    console.log('Checking users table columns...');
    const [cols] = await connection.query("SHOW COLUMNS FROM users");
    const colNames = cols.map(c => c.Field);
    console.log('Columns:', colNames);

    if (!colNames.includes('role')) {
      console.log('Adding `role` column to users table...');
      await connection.query("ALTER TABLE users ADD COLUMN role VARCHAR(20) DEFAULT 'staff'");
    } else {
      console.log('`role` column already exists');
    }

    // Ensure admin user exists and has role=admin
    const [admin] = await connection.query("SELECT * FROM users WHERE username = 'admin'");
    if (admin.length === 0) {
      console.log('Creating admin user with default password...');
      await connection.query("INSERT INTO users (username, password, role) VALUES ('admin', 'rskyamini', 'admin')");
    } else {
      console.log('Updating admin role to admin...');
      await connection.query("UPDATE users SET role = 'admin' WHERE username = 'admin'");
    }

    connection.release();
    pool.end();
    console.log('Migration complete');
  } catch (err) {
    console.error('Migration error:', err.message);
    process.exit(1);
  }
}

migrate();
