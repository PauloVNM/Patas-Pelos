const appointmentService = require('../services/appointment.service');
const appointmentRepository = require('../repositories/appointment.repository');

async function book(req, res) {
  try {
    const clientId = req.user.id;
    const appointment = await appointmentService.createAppointment(clientId, req.body);
    res.status(201).json(appointment);
  } catch (error) {
    if (error.message === 'CLIENT_HAS_DEBT') {
      return res.status(422).json({ 
        status: 'error', 
        message: 'Agendamento bloqueado. Constam pendências financeiras por falta não justificada em atendimentos anteriores.' 
      });
    }
    if (error.message === 'PROFESSIONAL_UNAVAILABLE') {
      return res.status(422).json({ 
        status: 'error', 
        message: 'O profissional selecionado não possui disponibilidade neste horário.' 
      });
    }
    if (error.message === 'SERVICE_NOT_FOUND') {
      return res.status(400).json({ 
        status: 'error', 
        message: 'O serviço solicitado não existe ou não está disponível.' 
      });
    }
    console.error('Book appointment error:', error);
    res.status(500).json({ 
      status: 'error', 
      message: 'Erro interno do servidor.' 
    });
  }
}

async function listToday(req, res) {
  try {
    const appointments = await appointmentRepository.findToday();
    res.status(200).json(appointments);
  } catch (error) {
    console.error('List today appointments error:', error);
    res.status(500).json({ 
      status: 'error', 
      message: 'Erro interno do servidor.' 
    });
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
      return res.status(404).json({ 
        status: 'error', 
        message: 'Agendamento não encontrado.' 
      });
    }
    console.error('Update status error:', error);
    res.status(500).json({ 
      status: 'error', 
      message: 'Erro interno do servidor.' 
    });
  }
}

module.exports = {
  book,
  listToday,
  updateStatus
};