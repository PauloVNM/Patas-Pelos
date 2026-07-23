const db = require('../config/database');

async function checkClientDebt(clientId) {
  const query = `
    SELECT 1 FROM appointments 
    WHERE client_id = $1 AND status = 'MISSED_UNPAID' 
    LIMIT 1
  `;
  const { rows } = await db.query(query, [clientId]);
  return rows.length > 0;
}

async function checkAvailability(professionalId, date, timeSlot) {
  const query = `
    SELECT 1 FROM appointments 
    WHERE professional_id = $1 AND date = $2 AND time_slot = $3 AND status != 'CANCELLED'
    LIMIT 1
  `;
  const { rows } = await db.query(query, [professionalId, date, timeSlot]);
  return rows.length === 0;
}

async function getServicePrice(serviceId) {
  const query = 'SELECT base_price FROM services WHERE id = $1';
  const { rows } = await db.query(query, [serviceId]);
  return rows[0] ? rows[0].base_price : null;
}

async function create({ clientId, petId, serviceId, professionalId, date, timeSlot, totalPrice }) {
  const query = `
    INSERT INTO appointments (client_id, pet_id, service_id, professional_id, date, time_slot, total_price, status)
    VALUES ($1, $2, $3, $4, $5, $6, $7, 'PENDING')
    RETURNING *
  `;
  const values = [clientId, petId, serviceId, professionalId, date, timeSlot, totalPrice];
  const { rows } = await db.query(query, values);
  return rows[0];
}

// ATUALIZADO: Agora busca os nomes reais através de JOINs
async function findToday() {
  const query = `
    SELECT 
      a.id,
      a.date,
      a.time_slot,
      a.total_price,
      a.status,
      u.name AS client_name,
      p.name AS pet_name,
      s.name AS service_name,
      pr.name AS professional_name
    FROM appointments a
    JOIN users u ON a.client_id = u.id
    JOIN pets p ON a.pet_id = p.id
    JOIN services s ON a.service_id = s.id
    JOIN professionals pr ON a.professional_id = pr.id
    WHERE a.date = CURRENT_DATE 
    ORDER BY a.time_slot ASC
  `;
  const { rows } = await db.query(query);
  return rows;
}

async function updateStatus(id, status) {
  const query = `
    UPDATE appointments 
    SET status = $1 
    WHERE id = $2 
    RETURNING *
  `;
  const { rows } = await db.query(query, [status, id]);
  return rows[0];
}

module.exports = {
  checkClientDebt,
  checkAvailability,
  getServicePrice,
  create,
  findToday,
  updateStatus
};