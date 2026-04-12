const db = require('../db');

const createEnrollment = async (req, res) => {
  let { course_id, semester } = req.body;
  let student_id = req.user.role === 'admin' ? req.body.student_id : null;
  
  try {
    if (req.user.role === 'student') {
      const studentResult = await db.query('SELECT student_id, status FROM students WHERE user_id = $1', [req.user.id]);
      if (studentResult.rows.length === 0 || studentResult.rows[0].status !== 'approved') {
        return res.status(403).json({ message: 'You must be an approved student to enroll' });
      }
      student_id = studentResult.rows[0].student_id;
    }

    const countResult = await db.query(
      `SELECT COUNT(*) FROM enrollments WHERE course_id = $1 AND status = 'enrolled'`, 
      [course_id]
    );
    const enrolCount = parseInt(countResult.rows[0].count);

    const courseResult = await db.query('SELECT capacity FROM courses WHERE course_id = $1', [course_id]);
    if (courseResult.rows.length === 0) {
      return res.status(404).json({ message: 'Course not found' });
    }

    if (enrolCount >= courseResult.rows[0].capacity) {
      return res.status(400).json({ message: 'Course is full' });
    }

    const result = await db.query(
      `INSERT INTO enrollments (student_id, course_id, semester, status) 
       VALUES ($1, $2, $3, 'pending') RETURNING *`,
      [student_id, course_id, semester]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    if (err.code === '23505') { 
      return res.status(400).json({ message: 'Already applied for this course in this semester' });
    }
    res.status(500).json({ message: 'Server Error' });
  }
};

const getAllEnrollments = async (req, res) => {
  const { status, semester, course_id } = req.query;
  try {
    let query = `
      SELECT e.*, c.code AS course_code, c.name AS course_name, c.credits, 
             s.reg_number, u.name AS student_name 
      FROM enrollments e
      JOIN courses c ON e.course_id = c.course_id
      JOIN students s ON e.student_id = s.student_id
      JOIN users u ON s.user_id = u.id
      WHERE 1=1
    `;
    const values = [];
    let count = 1;

    if (status) { query += ` AND e.status = $${count}`; values.push(status); count++; }
    if (semester) { query += ` AND e.semester = $${count}`; values.push(semester); count++; }
    if (course_id) { query += ` AND e.course_id = $${count}`; values.push(course_id); count++; }

    query += ' ORDER BY e.enrolled_at DESC';

    const result = await db.query(query, values);
    res.json(result.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

const getMyEnrollments = async (req, res) => {
  try {
    const student = await db.query('SELECT student_id FROM students WHERE user_id = $1', [req.user.id]);
    if (student.rows.length === 0) return res.status(404).json({ message: 'Student profile not found' });

    const result = await db.query(
      `SELECT e.*, c.code AS course_code, c.name as course_name, c.credits, c.instructor 
       FROM enrollments e 
       JOIN courses c ON e.course_id = c.course_id 
       WHERE e.student_id = $1 ORDER BY e.semester DESC, e.enrolled_at DESC`,
      [student.rows[0].student_id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

const getEnrollmentById = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT e.*, c.code AS course_code, c.name as course_name, s.reg_number, u.name as student_name 
       FROM enrollments e
       JOIN courses c ON e.course_id = c.course_id
       JOIN students s ON e.student_id = s.student_id
       JOIN users u ON s.user_id = u.id
       WHERE e.enrollment_id = $1`,
      [req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'Enrollment not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

const updateEnrollmentStatus = async (req, res) => {
  const { status } = req.body;
  try {
    if (req.user.role === 'student' && status === 'dropped') {
      const stud = await db.query('SELECT student_id FROM students WHERE user_id = $1', [req.user.id]);
      if (stud.rows.length > 0) {
         const enroll = await db.query('SELECT student_id, status FROM enrollments WHERE enrollment_id = $1', [req.params.id]);
         if (enroll.rows.length > 0 && enroll.rows[0].student_id === stud.rows[0].student_id && enroll.rows[0].status === 'enrolled') {
            await db.query(`UPDATE enrollments SET status = 'dropped' WHERE enrollment_id = $1`, [req.params.id]);
            return res.json({ message: 'Course dropped successfully' });
         } else {
            return res.status(400).json({ message: 'Cannot drop this course' });
         }
      }
      return res.status(403).json({ message: 'Forbidden' });
    }

    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const result = await db.query(
      'UPDATE enrollments SET status = $1 WHERE enrollment_id = $2 RETURNING *',
      [status, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'Enrollment not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

const deleteEnrollment = async (req, res) => {
  try {
    const result = await db.query('DELETE FROM enrollments WHERE enrollment_id = $1 RETURNING *', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ message: 'Enrollment not found' });
    res.json({ message: 'Enrollment deleted' });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

module.exports = {
  createEnrollment,
  getAllEnrollments,
  getMyEnrollments,
  getEnrollmentById,
  updateEnrollmentStatus,
  deleteEnrollment
};
