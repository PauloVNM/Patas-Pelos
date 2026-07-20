const db = require('../config/database');

async function findByEmail(email) {
  const query = 'SELECT * FROM users WHERE email = $1';
  const { rows } = await db.query(query, [email]);
  return rows[0];
}

async function findById(id) {
  const query = 'SELECT id, name, email, phone, role FROM users WHERE id = $1';
  const { rows } = await db.query(query, [id]);
  return rows[0];
}

async function create({ name, email, passwordHash, phone, role }) {
  const query = `
    INSERT INTO users (name, email, password_hash, phone, role)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING id, name, email, role
  `;
  const values = [name, email, passwordHash, phone, role || 'CLIENT'];
  const { rows } = await db.query(query, values);
  return rows[0];
}

module.exports = {
  findByEmail,
  findById,
  create
};