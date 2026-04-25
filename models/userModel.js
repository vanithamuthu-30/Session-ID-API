// models/userModel.js
import { pool } from '../db.js';
import bcrypt from 'bcrypt';

//  Create new user
export async function createUser(username, password) {
  const hashedPassword = await bcrypt.hash(password, 10);
  const result = await pool.query(
    `INSERT INTO users (username, password_hash)
     VALUES ($1, $2)
     RETURNING id, username, NOW() as created_at`,
    [username, hashedPassword]
  );
  return result.rows[0];
}

export async function getUserByUsername(username) {
  const result = await pool.query(`SELECT * FROM users WHERE username = $1`, [username]);
  return result.rows[0];
}
