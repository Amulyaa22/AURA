import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_FILE = path.join(__dirname, 'backend', 'data', 'users.json');

async function test() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      console.error('Database file does not exist. Run dbSetup.js first.');
      return;
    }
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const data = JSON.parse(raw);
    console.log('Connection successful:', data);
  } catch (err) {
    console.error('Unexpected error:', err);
  }
}

test();
