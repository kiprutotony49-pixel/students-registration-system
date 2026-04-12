const db = require('./backend/db');

async function fixSchema() {
  try {
    // 1. Add missing 'status' column to 'students'
    console.log("Adding status to students...");
    await db.query(`ALTER TABLE students ADD COLUMN status VARCHAR(20) DEFAULT 'pending'`);
  } catch(e) { console.log("Status column might already exist: ", e.message); }

  try {
    // 2. Add 'enrolled' to enrollment_status ENUM
    console.log("Adding 'enrolled' to enum...");
    await db.query(`ALTER TYPE enrollment_status ADD VALUE 'enrolled'`);
  } catch(e) { console.log("Enum value might already exist: ", e.message); }

  try {
    // 3. Rename graded_at to recorded_at in grades table to match backend queries
    console.log("Renaming graded_at to recorded_at...");
    await db.query(`ALTER TABLE grades RENAME COLUMN graded_at TO recorded_at`);
  } catch(e) { console.log("Rename might have failed (already recorded_at?): ", e.message); }

  console.log("Schema fixes applied.");
  process.exit(0);
}

fixSchema();
