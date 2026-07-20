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
      tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No appointments found for today.</td></tr>';
      return;
    }

    tbody.innerHTML = appointments.map(app => {
      const badgeClass = app.status.toLowerCase();
      const isTerminal = app.status === 'COMPLETED' || app.status === 'CANCELLED';
      
      let actionHtml = '';
      if (!isTerminal) {
        actionHtml = `
          <div class="action-btns">
            ${app.status === 'PENDING' ? `<button class="btn-confirm" onclick="updateStatus('${app.id}', 'CONFIRMED')">Confirm</button>` : ''}
            <button class="btn-complete" onclick="updateStatus('${app.id}', 'COMPLETED')">Complete</button>
            <button class="btn-cancel" onclick="updateStatus('${app.id}', 'CANCELLED')">Cancel</button>
            <button class="btn-missed" onclick="updateStatus('${app.id}', 'MISSED_UNPAID')">Missed</button>
          </div>
        `;
      }

      return `
        <tr>
          <td><strong>${app.time_slot}</strong></td>
          <td><small>${app.pet_id.split('-')[0]}</small></td>
          <td><small>${app.professional_id.split('-')[0]}</small></td>
          <td>$${app.total_price}</td>
          <td><span class="badge ${badgeClass}">${app.status}</span></td>
          <td>${actionHtml}</td>
        </tr>
      `;
    }).join('');
  }

  window.updateStatus = async function(id, newStatus) {
    if (!confirm(`Are you sure you want to change the status to ${newStatus}?`)) {
      return;
    }

    try {
      await apiCall('/appointments/' + id + '/status', {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus })
      });
      loadTodayAppointments();
    } catch (error) {
      alert('Failed to update status: ' + error.message);
    }
  };

  // Initialize
  loadTodayAppointments();
});