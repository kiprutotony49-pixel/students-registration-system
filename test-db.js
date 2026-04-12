const db = require('./backend/db');

async function inspectSchema() {
  try {
    const tables = ['students', 'enrollments', 'grades', 'courses'];
    for (const table of tables) {
      const res = await db.query(`
        SELECT column_name, data_type 
        FROM information_schema.columns 
        WHERE table_name = $1
      `, [table]);
      console.log(`\n--- ${table.toUpperCase()} ---`);
      res.rows.forEach(r => console.log(`${r.column_name}: ${r.data_type}`));
    }
    
    // Also check enum values if any
    const enums = await db.query(`
      SELECT t.typname, e.enumlabel 
      FROM pg_type t 
      JOIN pg_enum e ON t.oid = e.enumtypid
    `);
    console.log(`\n--- ENUMS ---`);
    enums.rows.forEach(r => console.log(`${r.typname}: ${r.enumlabel}`));
    
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

inspectSchema();
