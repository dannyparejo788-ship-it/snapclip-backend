const express = require('express');
const router = express.Router();
const { getStats } = require('../services/db');

// GET /api/stats — usado por el panel de administrador
router.get('/', async (req, res) => {
  try {
    const stats = await getStats();
    res.json({ success: true, data: stats });
  } catch (err) {
    console.error('Error al obtener estadísticas:', err.message);
    res.status(500).json({ success: false, error: 'No se pudieron obtener las estadísticas.' });
  }
});

module.exports = router;
