require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const downloadRoutes = require('./routes/download');
const statsRoutes = require('./routes/stats');
const { init } = require('./services/db');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_ORIGIN || '*' }));
app.use(express.json({ limit: '10kb' }));

// Salud del servicio
app.get('/health', (req, res) => res.json({ ok: true }));

app.use('/api/download', downloadRoutes);
app.use('/api/stats', statsRoutes);

// Manejo genérico de errores
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ success: false, error: 'Error interno del servidor.' });
});

init()
  .then(() => {
    app.listen(PORT, () => console.log(`Snapclip API escuchando en el puerto ${PORT}`));
  })
  .catch((err) => {
    console.error('No se pudo inicializar la base de datos:', err.message);
    app.listen(PORT, () => console.log(`Snapclip API escuchando en el puerto ${PORT} (sin DB)`));
  });
