const db = require('../db');

const createCourse = async (req, res) => {
  const { code, name, description, credits, instructor, capacity, semester } = req.body;
  try {
    const result = await db.query(
      `INSERT INTO courses (code, name, description, credits, instructor, capacity, semester) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [code, name, description, credits, instructor, capacity || 50, semester]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server Error or Duplicate Code' });
  }
};

const getAllCourses = async (req, res) => {
  const { semester, instructor } = req.query;
  try {
    let query = `
      SELECT c.*, 
        (SELECT COUNT(*) FROM enrollments e WHERE e.course_id = c.course_id AND e.status IN ('enrolled', 'completed')) as current_enrollment 
      FROM courses c 
      WHERE 1=1
    `;
    const values = [];
    let count = 1;

    if (semester) {
      query += ` AND c.semester = $${count}`;
      values.push(semester);
      count++;
    }
    if (instructor) {
      query += ` AND c.instructor ILIKE $${count}`;
      values.push(`%${instructor}%`);
      count++;
    }

    query += ' ORDER BY c.created_at DESC';

    const result = await db.query(query, values);
    res.json(result.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

const getCourseById = async (req, res) => {
  try {
    const courseResult = await db.query(
      `SELECT c.*, 
        (SELECT COUNT(*) FROM enrollments e WHERE e.course_id = c.course_id AND e.status IN ('enrolled', 'completed')) as current_enrollment 
       FROM courses c WHERE c.course_id = $1`,
      [req.params.id]
    );

    if (courseResult.rows.length === 0) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const course = courseResult.rows[0];

    const studentsResult = await db.query(
      `SELECT s.reg_number, u.name as full_name, e.enrollment_id, e.status, e.enrolled_at 
       FROM enrollments e 
       JOIN students s ON e.student_id = s.student_id 
       JOIN users u ON s.user_id = u.id 
       WHERE e.course_id = $1 ORDER BY e.enrolled_at DESC`,
      [req.params.id]
    );

    course.enrolled_students = studentsResult.rows;

    res.json(course);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

const updateCourse = async (req, res) => {
  const { code, name, description, credits, instructor, capacity, semester } = req.body;
  try {
    const result = await db.query(
      `UPDATE courses 
       SET code = COALESCE($1, code), 
           name = COALESCE($2, name), 
           description = COALESCE($3, description), 
           credits = COALESCE($4, credits), 
           instructor = COALESCE($5, instructor), 
           capacity = COALESCE($6, capacity), 
           semester = COALESCE($7, semester)
       WHERE course_id = $8 RETURNING *`,
      [code, name, description, credits, instructor, capacity, semester, req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Course not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

const deleteCourse = async (req, res) => {
  try {
    const result = await db.query('DELETE FROM courses WHERE course_id = $1 RETURNING course_id', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Course not found' });
    }
    res.json({ message: 'Course deleted' });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

module.exports = {
  createCourse,
  getAllCourses,
  getCourseById,
  updateCourse,
  deleteCourse
};
