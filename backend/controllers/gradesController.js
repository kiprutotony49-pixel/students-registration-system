const db = require('../db');

const calculateGPA = (score) => {
  if (score >= 70) return { letter: 'A', points: 4.0 };
  if (score >= 60) return { letter: 'B+', points: 3.5 };
  if (score >= 50) return { letter: 'B', points: 3.0 };
  if (score >= 40) return { letter: 'C+', points: 2.5 };
  if (score >= 30) return { letter: 'C', points: 2.0 };
  if (score >= 20) return { letter: 'D', points: 1.0 };
  return { letter: 'F', points: 0.0 };
};

const createGrade = async (req, res) => {
  const { enrollment_id, score, letter_grade, gpa_points, remarks } = req.body;
  try {
    const enroll = await db.query('SELECT status FROM enrollments WHERE enrollment_id = $1', [enrollment_id]);
    if (enroll.rows.length === 0) return res.status(404).json({ message: 'Enrollment not found' });
    if (!['enrolled', 'completed'].includes(enroll.rows[0].status)) {
      return res.status(400).json({ message: 'Can only grade enrolled or completed students' });
    }

    const valObj = calculateGPA(score);
    const finalLetter = letter_grade || valObj.letter;
    const finalGPA = gpa_points !== undefined ? gpa_points : valObj.points;

    const result = await db.query(
      `INSERT INTO grades (enrollment_id, score, letter_grade, gpa_points, remarks) 
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [enrollment_id, score, finalLetter, finalGPA, remarks]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

const getAllGrades = async (req, res) => {
  const { student_id, course_id, semester } = req.query;
  try {
    let query = `
      SELECT g.*, e.semester, c.code, c.name as course_name, s.reg_number, u.name as student_name
      FROM grades g
      JOIN enrollments e ON g.enrollment_id = e.enrollment_id
      JOIN courses c ON e.course_id = c.course_id
      JOIN students s ON e.student_id = s.student_id
      JOIN users u ON s.user_id = u.id
      WHERE 1=1
    `;
    const values = [];
    let count = 1;

    if (student_id) { query += ` AND e.student_id = $${count}`; values.push(student_id); count++; }
    if (course_id) { query += ` AND e.course_id = $${count}`; values.push(course_id); count++; }
    if (semester) { query += ` AND e.semester = $${count}`; values.push(semester); count++; }

    query += ' ORDER BY g.recorded_at DESC';

    const result = await db.query(query, values);
    res.json(result.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

const getMyGrades = async (req, res) => {
  try {
    const student = await db.query('SELECT student_id FROM students WHERE user_id = $1', [req.user.id]);
    if (student.rows.length === 0) return res.status(404).json({ message: 'Student profile not found' });

    const result = await db.query(
      `SELECT g.*, e.semester, c.code as course_code, c.name as course_name, c.credits
       FROM grades g
       JOIN enrollments e ON g.enrollment_id = e.enrollment_id
       JOIN courses c ON e.course_id = c.course_id
       WHERE e.student_id = $1 ORDER BY e.semester DESC`,
       [student.rows[0].student_id]
    );

    let totalPoints = 0;
    let totalCredits = 0;

    const gradesList = result.rows.map(g => {
      totalPoints += (parseFloat(g.gpa_points) * g.credits);
      totalCredits += g.credits;
      return g;
    });

    const overallGPA = totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : 0;

    res.json({ grades: gradesList, overallGPA, totalCredits });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

const getGradeById = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT g.*, e.semester, c.code, c.name as course_name, s.reg_number, u.name as student_name
       FROM grades g
       JOIN enrollments e ON g.enrollment_id = e.enrollment_id
       JOIN courses c ON e.course_id = c.course_id
       JOIN students s ON e.student_id = s.student_id
       JOIN users u ON s.user_id = u.id
       WHERE g.grade_id = $1`,
      [req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'Grade not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

const updateGrade = async (req, res) => {
  const { score, letter_grade, gpa_points, remarks } = req.body;
  try {
    const valObj = score !== undefined ? calculateGPA(score) : null;
    const finalLetter = letter_grade !== undefined ? letter_grade : (valObj ? valObj.letter : null);
    const finalGPA = gpa_points !== undefined ? gpa_points : (valObj ? valObj.points : null);

    const result = await db.query(
      `UPDATE grades 
       SET score = COALESCE($1, score), 
           letter_grade = COALESCE($2, letter_grade), 
           gpa_points = COALESCE($3, gpa_points), 
           remarks = COALESCE($4, remarks)
       WHERE grade_id = $5 RETURNING *`,
      [score, finalLetter, finalGPA, remarks, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'Grade not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

const deleteGrade = async (req, res) => {
  try {
    const result = await db.query('DELETE FROM grades WHERE grade_id = $1 RETURNING *', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ message: 'Grade not found' });
    res.json({ message: 'Grade deleted' });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

module.exports = {
  createGrade,
  getAllGrades,
  getMyGrades,
  getGradeById,
  updateGrade,
  deleteGrade
};
