import pkg from 'pg';
const { Pool } = pkg;

export const pool = new Pool({
  user: 'postgres',         
  host: 'localhost',
  database: 'Session_db',   
  password: '1234',
  port: 5432,
});

pool.connect()
  .then(() => console.log('✅ Connected to PostgreSQL'))
  .catch(err => console.error('❌ DB connection error', err));
