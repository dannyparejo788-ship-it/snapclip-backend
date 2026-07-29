const { body, validationResult } = require('express-validator');

// Acepta enlaces de tiktok.com y los links cortos vm.tiktok.com / vt.tiktok.com
const TIKTOK_URL_REGEX = /^https?:\/\/(www\.|vm\.|vt\.|m\.)?tiktok\.com\/.+/i;

const validateTikTokUrlRules = [
  body('url')
    .trim()
    .notEmpty().withMessage('El enlace es obligatorio.')
    .isURL().withMessage('Debe ser una URL válida.')
    .matches(TIKTOK_URL_REGEX).withMessage('El enlace debe pertenecer a tiktok.com.'),
];

function handleValidationErrors(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: errors.array()[0].msg,
    });
  }
  next();
}

module.exports = { validateTikTokUrlRules, handleValidationErrors, TIKTOK_URL_REGEX };
