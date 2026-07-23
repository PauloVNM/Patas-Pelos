document.addEventListener('DOMContentLoaded', () => {
  const tbody = document.getElementById('appointments-tbody');

  document.getElementById('logout-btn').addEventListener('click', () => {
    Storage.clear();
    window.location.href = '../login.html';
  });

  async function loadTodayAppointments() {
    try {
      const appointments = await apiCall('/appointments/today', { method: 'GET' });
      renderAppointments(appointments);
    } catch (error) {
      alert('Failed to load appointments: ' + error.message);
    }
  }

  function renderAppointments(appointments) {
    if (appointments.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">Não há agendamentos encontrados para hoje.</td></tr>';
      return;
    }

    tbody.innerHTML = appointments.map(app => {
      const badgeClass = app.status.toLowerCase();
      const isTerminal = app.status === 'COMPLETED' || app.status === 'CANCELLED';
      
      let actionHtml = '';
      if (!isTerminal) {
        actionHtml = `
          <div class="action-btns">
            ${app.status === 'PENDING' ? `<button class="btn-confirm" onclick="updateStatus('${app.id}', 'CONFIRMED')">Confirmar</button>` : ''}
            <button class="btn-complete" onclick="updateStatus('${app.id}', 'COMPLETED')">Finalizar</button>
            <button class="btn-cancel" onclick="updateStatus('${app.id}', 'CANCELLED')">Cancelar</button>
            <button class="btn-missed" onclick="updateStatus('${app.id}', 'MISSED_UNPAID')">Falta</button>
          </div>
        `;
      }

      // ATUALIZADO: Agora usa as propriedades com os nomes vindas do JOIN
      return `
        <tr>
          <td><strong>${app.time_slot}</strong></td>
          <td>
            <strong>${app.pet_name}</strong><br>
            <small style="color: #666;">Tutor: ${app.client_name}</small>
          </td>
          <td>
            ${app.professional_name}<br>
            <small style="color: #666;">${app.service_name}</small>
          </td>
          <td>R$ ${app.total_price}</td>
          <td><span class="badge ${badgeClass}">${app.status}</span></td>
          <td>${actionHtml}</td>
        </tr>
      `;
    }).join('');
  }

  window.updateStatus = async function(id, newStatus) {
    if (!confirm(`Tem certeza que deseja mudar o status para ${newStatus}?`)) {
      return;
    }

    try {
      await apiCall('/appointments/' + id + '/status', {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus })
      });
      loadTodayAppointments();
    } catch (error) {
      alert('Falha ao atualizar o status: ' + error.message);
    }
  };

  // Initialize
  loadTodayAppointments();
});