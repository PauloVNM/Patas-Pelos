document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  const errorMessage = document.getElementById('error-message');

  function displayError(message) {
    if (errorMessage) {
      errorMessage.textContent = message;
      errorMessage.style.display = 'block';
    }
  }

  function clearError() {
    if (errorMessage) {
      errorMessage.textContent = '';
      errorMessage.style.display = 'none';
    }
  }

  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearError();
      
      const submitBtn = loginForm.querySelector('button');
      submitBtn.classList.add('is-loading');

      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;

      try {
        const response = await apiCall('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password })
        });

        Storage.setToken(response.token);
        Storage.setUser(response.user);

        if (response.user.role === 'ADMIN') {
          window.location.href = '/admin/dashboard.html';
        } else {
          window.location.href = '/dashboard.html';
        }
      } catch (error) {
        displayError(error.message);
      } finally {
        submitBtn.classList.remove('is-loading');
      }
    });
  }

  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearError();
      
      const submitBtn = registerForm.querySelector('button');
      submitBtn.classList.add('is-loading');

      const name = document.getElementById('name').value;
      const email = document.getElementById('email').value;
      const phone = document.getElementById('phone').value;
      const password = document.getElementById('password').value;

      try {
        await apiCall('/auth/register', {
          method: 'POST',
          body: JSON.stringify({ name, email, phone, password })
        });

        window.location.href = '/login.html';
      } catch (error) {
        displayError(error.message);
      } finally {
        submitBtn.classList.remove('is-loading');
      }
    });
  }
});