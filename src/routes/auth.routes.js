const express = require('express');
const authController = require('../controllers/auth.controller');
const { validateSchema } = require('../middlewares/validator.middleware');

const router = express.Router();

// Aplicação do middleware injetando os arrays de dependência
router.post(
  '/register', 
  validateSchema(['name', 'email', 'password', 'phone']), 
  authController.register
);

router.post(
  '/login', 
  validateSchema(['email', 'password']), 
  authController.login
);

module.exports = router;