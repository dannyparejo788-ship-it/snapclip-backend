const express = require('express');
const router = express.Router();

const { validateTikTokUrlRules, handleValidationErrors } = require('../middleware/validateTikTokUrl');
const { downloadLimiter } = require('../middleware/rateLimiter');
const { fetchVideoData } = require('../services/videoProvider');
const { logDownload } = require('../services/db');

// POST /api/download  { url: "https://www.tiktok.com/@user/video/123" }
router.post(
  '/',
  downloadLimiter,
  validateTikTokUrlRules,
  handleValidationErrors,
  async (req, res) => {
    const { url } = req.body;

    try {
      const video = await fetchVideoData(url);

      res.json({
        success: true,
        data: {
          title: video.title,
          author: video.author,
          durationSeconds: video.durationSeconds,
          thumbnailUrl: video.thumbnailUrl,
          downloads: {
            hd: video.downloadUrls.hd,
            sd: video.downloadUrls.sd,
            mp3: video.downloadUrls.mp3,
          },
        },
      });
    } catch (err) {
      console.error('Error al obtener el video:', err.message);
      res.status(502).json({
        success: false,
        error: 'No se pudo procesar el video. Verifica el enlace o inténtalo más tarde.',
      });
    }
  }
);

// POST /api/download/log  — registra qué formato descargó el usuario (para el dashboard)
router.post('/log', express.json(), async (req, res) => {
  const { tiktokUrl, videoTitle, author, format } = req.body || {};
  if (!tiktokUrl || !format) {
    return res.status(400).json({ success: false, error: 'Faltan datos para registrar la descarga.' });
  }
  try {
    await logDownload({ tiktokUrl, videoTitle, author, format, ip: req.ip });
    res.json({ success: true });
  } catch (err) {
    console.error('Error al registrar descarga:', err.message);
    res.status(500).json({ success: false, error: 'No se pudo registrar la descarga.' });
  }
});

module.exports = router;
