const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userRepository = require('../repositories/user.repository');

async function register(userData) {
  const existingUser = await userRepository.findByEmail(userData.email);
  if (existingUser) {
    throw new Error('EMAIL_EXISTS');
  }

  const saltRounds = 10;
  const passwordHash = await bcrypt.hash(userData.password, saltRounds);

  const newUser = await userRepository.create({
    ...userData,
    passwordHash
  });

  return newUser;
}

async function login(email, password) {
  const user = await userRepository.findByEmail(email);
  if (!user) {
    throw new Error('INVALID_CREDENTIALS');
  }

  const isPasswordValid = await bcrypt.compare(password, user.password_hash);
  if (!isPasswordValid) {
    throw new Error('INVALID_CREDENTIALS');
  }

  const token = jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  );

  return {
    token,
    user: { 
      id: user.id, 
      role: user.role 
    }
  };
}

module.exports = {
  register,
  login
};