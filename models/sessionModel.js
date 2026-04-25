// models/sessionModel.js
import { pool } from '../db.js';

//  Create new session
export const createSession = async (userId, token, device_info, ip_address, browser_agent) => {
  const result = await pool.query(
    `INSERT INTO sessions (user_id, token, device_info, ip_address, browser_agent, is_active, created_at, expires_at)
     VALUES ($1, $2, $3, $4, $5, true, NOW(), NOW() + INTERVAL '2 minutes')
     RETURNING *`,
    [userId, token, device_info, ip_address, browser_agent]
  );
  return result.rows[0];
};

//  Invalidate all old sessions for this user (before new login)
export const invalidateOldSessions = async (userId) => {
  await pool.query('UPDATE sessions SET is_active = FALSE WHERE user_id = $1', [userId]);
};

//  Get session by token
export const getSession = async (token) => {
  const result = await pool.query(
    'SELECT * FROM sessions WHERE token = $1',
    [token]
  );
  return result.rows[0];
};

//  Deactivate session by token (logout)
export const deactivateSession = async (token) => {
  await pool.query('UPDATE sessions SET is_active = FALSE WHERE token = $1', [token]);
};

//  Refresh expired session (auto-refresh)

export const refreshSession = async (token) => {
  const result = await pool.query(
    `UPDATE sessions
     SET token = gen_random_uuid()::text,
         expires_at = NOW() + INTERVAL '2 minutes',
         updated_at = NOW()
     WHERE token = $1
     RETURNING *`,
    [token]
  );
  return result.rows[0];
};

