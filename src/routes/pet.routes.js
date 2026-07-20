const express = require('express');
const petController = require('../controllers/pet.controller');
const { authenticateToken } = require('../middlewares/auth.middleware');

const router = express.Router();

router.use(authenticateToken);

router.post('/', petController.create);
router.get('/', petController.list);

module.exports = router;