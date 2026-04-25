// routes/authRoutes.js
import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { pool } from '../db.js';
import { getUserByUsername, createUser } from '../models/userModel.js';
import {
  createSession,
  getSession,
  refreshSession,
  deactivateSession,
  invalidateOldSessions
} from '../models/sessionModel.js';

const router = express.Router();
const SECRET = 'supersecret'; //  Use .env for production

//  Register
router.post('/register', async (req, res) => {
  try {
    const { username, password } = req.body;
    await createUser(username, password);
    res.json({ message: 'User registered successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Registration failed' });
  }
});

//  Login (auto device detect + invalidate old session)
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await getUserByUsername(username);
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });

    // Detect device, IP, and browser
    const browser_agent = req.headers['user-agent'] || 'Unknown';
    const ip_address = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    let device_info = 'Unknown Device';
    if (browser_agent.includes('Windows')) device_info = 'Windows Laptop';
    else if (browser_agent.includes('Mac')) device_info = 'MacBook';
    else if (browser_agent.includes('iPhone')) device_info = 'iPhone';
    else if (browser_agent.includes('Android')) device_info = 'Android Phone';

    // Invalidate old sessions
    await invalidateOldSessions(user.id);

    // Create new token
    const token = jwt.sign({ userId: user.id }, SECRET, { expiresIn: '1h' });

    // Create new session in DB
    const session = await createSession(user.id, token, device_info, ip_address, browser_agent);

    res.json({ message: 'Login successful', session });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Login failed' });
  }
});

//  Validate or auto-refresh session
router.post('/validate-session', async (req, res) => {
  try {
    const { token } = req.body;
    const session = await getSession(token);
    if (!session || !session.is_active)
      return res.status(401).json({ message: 'Invalid or inactive session' });

    const now = new Date();
    if (now > session.expires_at) {
      const newSession = await refreshSession(token);
      if (!newSession)
        return res.status(401).json({ message: 'Session expired. Please login again.' });
      return res.json({ message: 'Session refreshed', newSession });
    }

    res.json({ message: 'Session valid', session });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Session validation failed' });
  }
});



//  Logout
router.post('/logout', async (req, res) => {
  try {
    const { token } = req.body;
    await deactivateSession(token);
    res.json({ message: 'Logged out successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Logout failed' });
  }
});

export default router;
