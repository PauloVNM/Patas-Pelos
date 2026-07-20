document.addEventListener('DOMContentLoaded', () => {
  const petsList = document.getElementById('pets-list');
  const petForm = document.getElementById('pet-form');
  const appointmentForm = document.getElementById('appointment-form');
  
  const petError = document.getElementById('pet-error');
  const appointmentError = document.getElementById('appointment-error');
  const appointmentSuccess = document.getElementById('appointment-success');
  const appointmentPetSelect = document.getElementById('appointment-pet');

  document.getElementById('logout-btn').addEventListener('click', () => {
    Storage.clear();
    window.location.href = '/login.html';
  });

  async function loadPets() {
    try {
      const pets = await apiCall('/pets', { method: 'GET' });
      renderPets(pets);
      populatePetSelect(pets);
    } catch (error) {
      console.error('Failed to load pets:', error);
    }
  }

  function renderPets(pets) {
    if (pets.length === 0) {
      petsList.innerHTML = '<p>You have no pets registered yet.</p>';
      return;
    }

    petsList.innerHTML = pets.map(pet => `
      <div class="pet-card">
        <h4>${pet.name}</h4>
        <p>${pet.species} - ${pet.breed} (${pet.age} years old)</p>
      </div>
    `).join('');
  }

  function populatePetSelect(pets) {
    appointmentPetSelect.innerHTML = pets.length 
      ? pets.map(pet => `<option value="${pet.id}">${pet.name}</option>`).join('')
      : '<option value="" disabled selected>No pets available</option>';
  }

  function showMessage(element, message, isError = true) {
    element.textContent = message;
    element.style.display = 'block';
    if (!isError) {
      setTimeout(() => { element.style.display = 'none'; }, 5000);
    }
  }

  function hideMessage(element) {
    element.style.display = 'none';
  }

  // Handle Pet Form Submission
  petForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideMessage(petError);
    
    const submitBtn = petForm.querySelector('button');
    submitBtn.classList.add('is-loading');

    const petData = {
      name: document.getElementById('pet-name').value,
      species: document.getElementById('pet-species').value,
      breed: document.getElementById('pet-breed').value,
      age: parseInt(document.getElementById('pet-age').value, 10)
    };

    try {
      await apiCall('/pets', {
        method: 'POST',
        body: JSON.stringify(petData)
      });
      
      petForm.reset();
      await loadPets();
    } catch (error) {
      showMessage(petError, error.message);
    } finally {
      submitBtn.classList.remove('is-loading');
    }
  });

  // Handle Appointment Form Submission
  appointmentForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideMessage(appointmentError);
    hideMessage(appointmentSuccess);

    const submitBtn = appointmentForm.querySelector('button');
    submitBtn.classList.add('is-loading');

    const appointmentData = {
      petId: appointmentPetSelect.value,
      serviceId: document.getElementById('appointment-service').value,
      professionalId: document.getElementById('appointment-professional').value,
      date: document.getElementById('appointment-date').value,
      timeSlot: document.getElementById('appointment-time').value
    };

    try {
      await apiCall('/appointments', {
        method: 'POST',
        body: JSON.stringify(appointmentData)
      });
      
      appointmentForm.reset();
      showMessage(appointmentSuccess, 'Appointment booked successfully!', false);
    } catch (error) {
      showMessage(appointmentError, error.message);
    } finally {
      submitBtn.classList.remove('is-loading');
    }
  });

  // Initialize Dashboard
  loadPets();
});