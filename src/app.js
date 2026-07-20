const express = require('express');
const path = require('path'); // <-- Importar path
const { errorHandler } = require('./middlewares/error.middleware');

const authRoutes = require('./routes/auth.routes');
const petRoutes = require('./routes/pet.routes');
const appointmentRoutes = require('./routes/appointment.routes');

const app = express();

// 1. Global Middlewares
app.use(express.json());

// 2. Servir arquivos estáticos do Front-end (Adicionado aqui)
app.use(express.static(path.join(__dirname, '../public')));

// 3. Health Check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Patas & Pelos API is running' });
});

// 4. API Routes
app.use('/api/auth', authRoutes);
app.use('/api/pets', petRoutes);
app.use('/api/appointments', appointmentRoutes);

// 5. Error Handler (MUST be the last middleware)
app.use(errorHandler);

// 6. Module Export
module.exports = app;