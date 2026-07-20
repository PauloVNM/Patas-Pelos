const authService = require('../services/auth.service');

async function register(req, res) {
  try {
    const { name, email, password, phone, role } = req.body;
    const user = await authService.register({ name, email, password, phone, role });
    
    res.status(201).json(user);
  } catch (error) {
    if (error.message === 'EMAIL_EXISTS') {
      return res.status(400).json({ error: 'Email is already registered.' });
    }
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error.' });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    
    res.status(200).json(result);
  } catch (error) {
    if (error.message === 'INVALID_CREDENTIALS') {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error.' });
  }
}

module.exports = {
  register,
  login
};