const db = require('../db');

const createStudent = async (req, res) => {
  const { user_id, reg_number, date_of_birth, gender, phone, address, program, year_of_study } = req.body;
  try {
    const targetUserId = user_id || req.user.id;
    const checkUser = await db.query('SELECT * FROM students WHERE user_id = $1', [targetUserId]);
    if (checkUser.rows.length > 0) {
      return res.status(400).json({ message: 'Student profile already exists for this user' });
    }

    const result = await db.query(
      `INSERT INTO students (user_id, reg_number, date_of_birth, gender, phone, address, program, year_of_study) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) 
       RETURNING *`,
      [targetUserId, reg_number, date_of_birth, gender, phone, address, program, year_of_study]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    if (err.code === '23505') {
       return res.status(400).json({ message: 'Registration number or user profile already exists' });
    }
    res.status(500).json({ message: 'Server Error' });
  }
};

const getAllStudents = async (req, res) => {
  const { status, program, year } = req.query;
  try {
    let query = `
      SELECT s.*, u.name as full_name, u.email 
      FROM students s 
      JOIN users u ON s.user_id = u.id 
      WHERE 1=1
    `;
    const values = [];
    let count = 1;

    if (status) {
      query += ` AND s.status = $${count}`;
      values.push(status);
      count++;
    }
    if (program) {
      query += ` AND s.program ILIKE $${count}`;
      values.push(`%${program}%`);
      count++;
    }
    if (year) {
      query += ` AND s.year_of_study = $${count}`;
      values.push(year);
      count++;
    }

    query += ' ORDER BY s.created_at DESC';

    const result = await db.query(query, values);
    res.json(result.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

const getMyProfile = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT s.*, u.name as full_name, u.email 
       FROM students s 
       JOIN users u ON s.user_id = u.id 
       WHERE s.user_id = $1`,
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

const getStudentById = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT s.*, u.name as full_name, u.email 
       FROM students s 
       JOIN users u ON s.user_id = u.id 
       WHERE s.student_id = $1`,
      [req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Student profile not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

const updateMyProfile = async (req, res) => {
  const { date_of_birth, gender, phone, address, name, email } = req.body;
  try {
    await db.query('BEGIN');
    
    // Update student fields
    await db.query(
      `UPDATE students 
       SET date_of_birth = COALESCE($1, date_of_birth), 
           gender = COALESCE($2, gender), 
           phone = COALESCE($3, phone), 
           address = COALESCE($4, address)
       WHERE user_id = $5`,
      [date_of_birth, gender, phone, address, req.user.id]
    );
    
    // Update user fields if provided
    if (name || email) {
       await db.query(
         `UPDATE users SET name = COALESCE($1, name), email = COALESCE($2, email) WHERE id = $3`,
         [name, email, req.user.id]
       );
    }
    
    await db.query('COMMIT');

    const updated = await db.query(
      `SELECT s.*, u.name as full_name, u.email 
       FROM students s 
       JOIN users u ON s.user_id = u.id 
       WHERE s.user_id = $1`,
      [req.user.id]
    );
       
    res.json(updated.rows[0]);
  } catch (err) {
    await db.query('ROLLBACK');
    console.error(err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

const updateStudentById = async (req, res) => {
  const { date_of_birth, gender, phone, address, program, year_of_study } = req.body;
  try {
    const result = await db.query(
      `UPDATE students 
       SET date_of_birth = COALESCE($1, date_of_birth), 
           gender = COALESCE($2, gender), 
           phone = COALESCE($3, phone), 
           address = COALESCE($4, address),
           program = COALESCE($5, program),
           year_of_study = COALESCE($6, year_of_study)
       WHERE student_id = $7 
       RETURNING *`,
      [date_of_birth, gender, phone, address, program, year_of_study, req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Student profile not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

const updateStudentStatus = async (req, res) => {
  const { status } = req.body;
  try {
    const result = await db.query(
      'UPDATE students SET status = $1 WHERE student_id = $2 RETURNING *',
      [status, req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Student profile not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

const deleteStudent = async (req, res) => {
  try {
    await db.query('DELETE FROM students WHERE student_id = $1', [req.params.id]);
    res.json({ message: 'Student deleted' });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

module.exports = {
  createStudent,
  getAllStudents,
  getMyProfile,
  getStudentById,
  updateMyProfile,
  updateStudentById,
  updateStudentStatus,
  deleteStudent
};
