require('dotenv').config();
const pool = require('./db');
const bcrypt = require('bcryptjs');

async function seed() {
  try {
    console.log('Clearing database...');
    await pool.query('DELETE FROM grades');
    await pool.query('DELETE FROM enrollments');
    await pool.query('DELETE FROM courses');
    await pool.query('DELETE FROM students');
    await pool.query('DELETE FROM users');

    console.log('Inserting Admin User...');
    const hashedPassword = await bcrypt.hash('admin123', 10);
    const adminRes = await pool.query(
      'INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING id',
      ['System Admin', 'admin@kcau.ac.ke', hashedPassword, 'admin']
    );

    console.log('Inserting sample courses...');
    await pool.query(`
      INSERT INTO courses (code, name, description, credits, instructor, capacity, semester) VALUES
      ('COMP101', 'Introduction to Programming', 'Basic concepts of programming using Python.', 3, 'Dr. Alan Turing', 50, 'Jan-Apr 2026'),
      ('COMP102', 'Web Development', 'HTML, CSS, JavaScript basics.', 3, 'Prof. Tim Berners-Lee', 40, 'Jan-Apr 2026'),
      ('MATH101', 'Calculus I', 'Limits, derivatives, integrals.', 4, 'Dr. Isaac Newton', 60, 'Jan-Apr 2026')
    `);

    console.log('Database seeded successfully. Admin Email: admin@kcau.ac.ke | Password: admin123');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seed();
