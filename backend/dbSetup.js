import pg from 'pg';
import bcrypt from 'bcryptjs';

const { Pool } = pg;

const pool = new Pool({
  user: 'postgres',
  host: 'db.qvruymusfoflxqkztvis.supabase.co',
  database: 'postgres',
  password: '3877@AMULYA',
  port: 5432,
  ssl: { rejectUnauthorized: false }
});

async function setupDatabase() {
  console.log('Connecting to database to setup tables...');
  
  try {
    // Create users table if not exists
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        full_name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        skill_data JSONB DEFAULT '{}',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    console.log('✅ Users table successfully created or already exists.');

    // Seed demo user if it doesn't exist
    const { rows } = await pool.query('SELECT id FROM users WHERE email = $1', ['demo']);
    if (rows.length === 0) {
      console.log('Seeding demo user...');
      const hashedPassword = await bcrypt.hash('skillgap2024', 10);
      await pool.query(
        'INSERT INTO users (full_name, email, password_hash, skill_data) VALUES ($1, $2, $3, $4)',
        ['Demo User', 'demo', hashedPassword, JSON.stringify({})]
      );
      console.log('✅ Demo user successfully seeded.');
    } else {
      console.log('ℹ️ Demo user already exists.');
    }
  } catch (err) {
    console.error('❌ Error setting up database:', err);
  } finally {
    pool.end();
  }
}

setupDatabase();

