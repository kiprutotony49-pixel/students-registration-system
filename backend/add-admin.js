const db = require('./db');
const bcrypt = require('bcryptjs');

async function addAdmin() {
  const password = 'admin123';
  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(password, salt);
  
  try {
    await db.query(`
      INSERT INTO users (name, email, password_hash, role) 
      VALUES ('Dummy Admin', 'admin', $1, 'admin')
      ON CONFLICT (email) DO UPDATE 
      SET password_hash = EXCLUDED.password_hash, role = 'admin'
    `, [hash]);
    console.log('Dummy admin added successfully');
  } catch (err) {
    console.error(err);
  } finally {
    process.exit(0);
  }
}

addAdmin();
