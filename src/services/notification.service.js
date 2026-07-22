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

async function sendEmail(clientName, clientEmail, details) {
  const payload = {
    service_id: process.env.EMAILJS_SERVICE_ID,
    template_id: process.env.EMAILJS_TEMPLATE_ID,
    user_id: process.env.EMAILJS_PUBLIC_KEY,
    accessToken: process.env.EMAILJS_PRIVATE_KEY,
    template_params: {
      client_name: clientName,
      client_email: clientEmail,
      appointment_details: details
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
  const message = `Hello ${client.name}, your appointment is confirmed for ${appointmentDetails.date} at ${appointmentDetails.time_slot}.`;

  // Disparo assíncrono (fire-and-forget) sem travar a thread principal
  sendWhatsApp(client.phone, message)
    .catch(err => console.error('Failed to send WhatsApp:', err.message));

  sendEmail(client.name, client.email, appointmentDetails)
    .catch(err => console.error('Failed to send Email:', err.message));
}

module.exports = {
  sendWhatsApp,
  sendEmail,
  dispatchNotifications
};