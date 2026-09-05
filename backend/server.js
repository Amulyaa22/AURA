import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import os from 'os';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function getDbPaths() {
  let dataDir = path.join(__dirname, 'data');
  let dbFile = path.join(dataDir, 'users.json');

  try {
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    fs.accessSync(dataDir, fs.constants.W_OK);
  } catch (e) {
    dataDir = os.tmpdir();
    dbFile = path.join(dataDir, 'aura_users.json');
  }
  return { dataDir, dbFile };
}

// Ensure data directory and users.json exist
function initDb() {
  const { dataDir, dbFile } = getDbPaths();
  if (!fs.existsSync(dataDir)) {
    try {
      fs.mkdirSync(dataDir, { recursive: true });
    } catch (e) {
      // Fallback
    }
  }

  if (!fs.existsSync(dbFile)) {
    const demoPasswordHash = bcrypt.hashSync('skillgap2024', 10);
    const initialUsers = [
      {
        id: 'usr_demo',
        full_name: 'Demo User',
        email: 'demo',
        password_hash: demoPasswordHash,
        skill_data: {},
        created_at: new Date().toISOString()
      }
    ];
    try {
      fs.writeFileSync(dbFile, JSON.stringify(initialUsers, null, 2), 'utf-8');
      console.log('✅ Local user database initialized with demo account.');
    } catch (e) {
      console.error('Error writing DB file:', e);
    }
  } else {
    // Ensure demo user exists in DB
    try {
      const users = JSON.parse(fs.readFileSync(dbFile, 'utf-8'));
      const hasDemo = users.some(u => u.email === 'demo');
      if (!hasDemo) {
        const demoPasswordHash = bcrypt.hashSync('skillgap2024', 10);
        users.push({
          id: 'usr_demo',
          full_name: 'Demo User',
          email: 'demo',
          password_hash: demoPasswordHash,
          skill_data: {},
          created_at: new Date().toISOString()
        });
        fs.writeFileSync(dbFile, JSON.stringify(users, null, 2), 'utf-8');
        console.log('✅ Demo user seeded into local database.');
      }
    } catch (err) {
      console.error('Error verifying database:', err);
    }
  }
}

function readUsers() {
  initDb();
  const { dbFile } = getDbPaths();
  try {
    const raw = fs.readFileSync(dbFile, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to read users database:', err);
    return [];
  }
}

function writeUsers(users) {
  const { dbFile } = getDbPaths();
  try {
    fs.writeFileSync(dbFile, JSON.stringify(users, null, 2), 'utf-8');
    return true;
  } catch (err) {
    console.error('Failed to write users database:', err);
    return false;
  }
}

initDb();

const app = express();

app.use(cors());
app.use(express.json());

// POST /api/auth/register
app.post('/api/auth/register', async (req, res) => {
  const { fullName, email, password } = req.body;
  if (!fullName || !email || !password) {
    return res.status(400).json({ error: 'All fields are required.' });
  }

  try {
    const users = readUsers();
    const existing = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (existing) {
      return res.status(400).json({ error: 'User already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = {
      id: `usr_${Date.now()}`,
      full_name: fullName,
      email: email,
      password_hash: hashedPassword,
      skill_data: {},
      created_at: new Date().toISOString()
    };

    users.push(newUser);
    writeUsers(users);

    res.json({
      user: {
        id: newUser.id,
        full_name: newUser.full_name,
        email: newUser.email,
        skill_data: newUser.skill_data
      }
    });
  } catch (error) {
    console.error('Registration Error:', error);
    res.status(500).json({ error: error.message || 'Database error during registration.' });
  }
});

// POST /api/auth/login
app.post('/api/auth/login', async (req, res) => {
  const { identifier, password } = req.body;
  if (!identifier || !password) {
    return res.status(400).json({ error: 'Email and password required.' });
  }

  try {
    const users = readUsers();
    const cleanId = identifier.trim().toLowerCase();
    const user = users.find(u => u.email.toLowerCase() === cleanId);

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials. User not found.' });
    }

    const match = await bcrypt.compare(password, user.password_hash);

    if (!match) {
      return res.status(401).json({ error: 'Invalid password.' });
    }

    res.json({
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        skill_data: user.skill_data
      }
    });
  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ error: error.message || 'Database error during login.' });
  }
});

// POST /api/users/backup
app.post('/api/users/backup', async (req, res) => {
  const { email, skill_data } = req.body;
  if (!email || !skill_data) {
    return res.status(400).json({ error: 'Missing sync data.' });
  }

  try {
    const users = readUsers();
    const userIndex = users.findIndex(u => u.email.toLowerCase() === email.toLowerCase());

    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found.' });
    }

    users[userIndex].skill_data = skill_data;
    writeUsers(users);

    res.json({
      success: true,
      user: {
        id: users[userIndex].id,
        skill_data: users[userIndex].skill_data
      }
    });
  } catch (error) {
    console.error('Backup Sync Error:', error);
    res.status(500).json({ error: error.message || 'Database error during backup sync.' });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🚀 Backend API running on http://localhost:${PORT}`);
});

export default app;
