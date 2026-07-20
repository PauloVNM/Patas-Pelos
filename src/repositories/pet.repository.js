const db = require('../config/database');

async function countByOwnerId(ownerId) {
  const query = 'SELECT COUNT(*) FROM pets WHERE owner_id = $1';
  const { rows } = await db.query(query, [ownerId]);
  return parseInt(rows[0].count, 10);
}

async function create({ name, species, breed, age, ownerId }) {
  const query = `
    INSERT INTO pets (name, species, breed, age, owner_id)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING id, name, species, breed, age, owner_id
  `;
  const { rows } = await db.query(query, [name, species, breed, age, ownerId]);
  return rows[0];
}

async function findByOwnerId(ownerId) {
  const query = 'SELECT * FROM pets WHERE owner_id = $1';
  const { rows } = await db.query(query, [ownerId]);
  return rows;
}

module.exports = {
  countByOwnerId,
  create,
  findByOwnerId
};