import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'users.json');

async function setupDatabase() {
  console.log('Connecting to database to setup tables...');

  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    let users = [];
    if (fs.existsSync(DB_FILE)) {
      try {
        users = JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
      } catch (err) {
        users = [];
      }
    }

    console.log('✅ Users storage initialized successfully.');

    const demoIndex = users.findIndex(u => u.email === 'demo');
    const demoPasswordHash = await bcrypt.hash('skillgap2024', 10);

    if (demoIndex === -1) {
      console.log('Seeding demo user...');
      users.push({
        id: 'usr_demo',
        full_name: 'Demo User',
        email: 'demo',
        password_hash: demoPasswordHash,
        skill_data: {},
        created_at: new Date().toISOString()
      });
      console.log('✅ Demo user successfully seeded.');
    } else {
      console.log('ℹ️ Demo user already exists.');
    }

    fs.writeFileSync(DB_FILE, JSON.stringify(users, null, 2), 'utf-8');
  } catch (err) {
    console.error('❌ Error setting up database:', err);
  }
}

setupDatabase();
