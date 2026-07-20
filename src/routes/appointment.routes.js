const express = require('express');
const appointmentController = require('../controllers/appointment.controller');
const { authenticateToken, requireRole } = require('../middlewares/auth.middleware');

const router = express.Router();

router.use(authenticateToken);

router.post('/', appointmentController.book);
router.get('/today', requireRole(['ADMIN']), appointmentController.listToday);
router.patch('/:id/status', requireRole(['ADMIN']), appointmentController.updateStatus);

module.exports = router;