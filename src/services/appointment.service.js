const appointmentRepository = require('../repositories/appointment.repository');
const notificationService = require('./notification.service');
const userRepository = require('../repositories/user.repository');

async function createAppointment(clientId, payload) {
  const { petId, serviceId, professionalId, date, timeSlot } = payload;

  const hasDebt = await appointmentRepository.checkClientDebt(clientId);
  if (hasDebt) {
    throw new Error('CLIENT_HAS_DEBT');
  }

  const isAvailable = await appointmentRepository.checkAvailability(professionalId, date, timeSlot);
  if (!isAvailable) {
    throw new Error('PROFESSIONAL_UNAVAILABLE');
  }

  const basePrice = await appointmentRepository.getServicePrice(serviceId);
  if (!basePrice) {
    throw new Error('SERVICE_NOT_FOUND');
  }

  const newAppointment = await appointmentRepository.create({
    clientId,
    petId,
    serviceId,
    professionalId,
    date,
    timeSlot,
    totalPrice: basePrice
  });

  const user = await userRepository.findById(clientId); 
  
  notificationService.dispatchNotifications(user, newAppointment);

  return newAppointment;
}

async function changeStatus(id, status) {
  const updatedAppointment = await appointmentRepository.updateStatus(id, status);
  
  if (!updatedAppointment) {
    throw new Error('APPOINTMENT_NOT_FOUND');
  }

  // Regra de Negócio: Notificamos o cliente se o status for PENDING, CONFIRMED ou CANCELLED.
  // Evitamos disparar no MISSED_UNPAID para poupar a cota da API.
  const notifyStatuses = ['PENDING', 'CONFIRMED', 'CANCELLED'];
  
  if (notifyStatuses.includes(status)) {
    // Busca os dados do cliente dono do agendamento (o banco retorna client_id em snake_case)
    const user = await userRepository.findById(updatedAppointment.client_id);
    if (user) {
      notificationService.dispatchNotifications(user, updatedAppointment);
    }
  }

  return updatedAppointment;
}

module.exports = {
  createAppointment,
  changeStatus
};