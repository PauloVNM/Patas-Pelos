const appointmentService = require('../services/appointment.service');
const appointmentRepository = require('../repositories/appointment.repository');

async function book(req, res) {
  try {
    const clientId = req.user.id;
    const appointment = await appointmentService.createAppointment(clientId, req.body);
    res.status(201).json(appointment);
  } catch (error) {
    if (error.message === 'CLIENT_HAS_DEBT') {
      return res.status(422).json({ error: 'Unprocessable Entity. Client has unpaid missed appointments.' });
    }
    if (error.message === 'PROFESSIONAL_UNAVAILABLE') {
      return res.status(422).json({ error: 'Unprocessable Entity. Professional is not available at this time slot.' });
    }
    if (error.message === 'SERVICE_NOT_FOUND') {
      return res.status(400).json({ error: 'Bad Request. Service does not exist.' });
    }
    console.error('Book appointment error:', error);
    res.status(500).json({ error: 'Internal server error.' });
  }
}

async function listToday(req, res) {
  try {
    const appointments = await appointmentRepository.findToday();
    res.status(200).json(appointments);
  } catch (error) {
    console.error('List today appointments error:', error);
    res.status(500).json({ error: 'Internal server error.' });
  }
}

async function updateStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const appointment = await appointmentService.changeStatus(id, status);
    res.status(200).json(appointment);
  } catch (error) {
    if (error.message === 'APPOINTMENT_NOT_FOUND') {
      return res.status(404).json({ error: 'Appointment not found.' });
    }
    console.error('Update status error:', error);
    res.status(500).json({ error: 'Internal server error.' });
  }
}

module.exports = {
  book,
  listToday,
  updateStatus
};