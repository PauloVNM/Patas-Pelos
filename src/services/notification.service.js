async function sendWhatsApp(clientPhone, message) {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const url = `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`;

  const params = new URLSearchParams();
  params.append('To', `whatsapp:+55${clientPhone}`);
  params.append('From', process.env.TWILIO_WHATSAPP_NUMBER);
  params.append('Body', message);

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${Buffer.from(`${sid}:${token}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: params
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Twilio Error: ${errorText}`);
  }
}

async function sendEmail(clientName, clientEmail, dynamicSubject, dynamicMessage, appointmentDetails) {
  const payload = {
    service_id: process.env.EMAILJS_SERVICE_ID,
    template_id: process.env.EMAILJS_TEMPLATE_ID,
    user_id: process.env.EMAILJS_PUBLIC_KEY,
    accessToken: process.env.EMAILJS_PRIVATE_KEY,
    template_params: {
      client_name: clientName,
      client_email: clientEmail,
      email_subject: dynamicSubject,
      dynamic_message: dynamicMessage,
      appointment_date: appointmentDetails.date,
      appointment_time: appointmentDetails.time_slot,
      appointment_price: appointmentDetails.total_price 
    }
  };

  const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`EmailJS Error: ${errorText}`);
  }
}

function dispatchNotifications(client, appointmentDetails) {
  let subject = '';
  let messageBody = '';

  switch (appointmentDetails.status) {
    case 'PENDING':
      subject = 'Solicitação de Agendamento Recebida';
      messageBody = 'Recebemos a sua solicitação de agendamento. Ela está atualmente PENDENTE de avaliação pela nossa recepção. Ficamos muito felizes em cuidar do seu pet!';
      break;
      
    case 'CONFIRMED':
      subject = 'Agendamento Confirmado!';
      messageBody = 'Ótima notícia! Seu agendamento foi CONFIRMADO pela nossa equipe. Estamos aguardando você e seu pet no horário marcado!';
      break;
      
    case 'CANCELLED':
      subject = 'Agendamento Cancelado';
      messageBody = 'Informamos que o seu agendamento abaixo foi CANCELADO. Caso tenha sido um imprevisto, acesse o painel e solicite um novo horário.';
      break;
      
    default:
      return; 
  }

  const fullWhatsAppMessage = `Olá ${client.name}, ${messageBody} Data: ${appointmentDetails.date} às ${appointmentDetails.time_slot}.`;
  
  sendWhatsApp(client.phone, fullWhatsAppMessage)
    .catch(err => console.error('Failed to send WhatsApp:', err.message));

  sendEmail(client.name, client.email, subject, messageBody, appointmentDetails)
    .catch(err => console.error('Failed to send Email:', err.message));
}

module.exports = {
  sendWhatsApp,
  sendEmail,
  dispatchNotifications
};