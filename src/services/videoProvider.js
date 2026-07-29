// Node 18+ ya incluye "fetch" de forma nativa, no hace falta node-fetch.

/**
 * Cliente para el proveedor externo con licencia contratado en RapidAPI
 * ("API de Descarga de Vídeos de TikTok"). No contiene lógica de scraping:
 * solo llama a ese servicio externo con las credenciales que tú configuraste.
 *
 * Configura en tu .env:
 *   VIDEO_PROVIDER_HOST     → ej: tiktok-video-downloader-api.p.rapidapi.com
 *   VIDEO_PROVIDER_API_KEY  → tu x-rapidapi-key
 *   VIDEO_PROVIDER_PATH     → la ruta del endpoint "Descargar sin marca de agua"
 *                             (revisa en RapidAPI cuál es exactamente, ej: /video/download)
 */

const HOST = process.env.VIDEO_PROVIDER_HOST;
const API_KEY = process.env.VIDEO_PROVIDER_API_KEY;
const PATH = process.env.VIDEO_PROVIDER_PATH || '/media';

async function fetchVideoData(tiktokUrl) {
  if (!HOST || !API_KEY) {
    throw new Error(
      'Proveedor de video no configurado. Define VIDEO_PROVIDER_HOST y VIDEO_PROVIDER_API_KEY en tu .env.'
    );
  }

  const endpoint = `https://${HOST}${PATH}?videoUrl=${encodeURIComponent(tiktokUrl)}`;

  const response = await fetch(endpoint, {
    method: 'GET',
    headers: {
      'x-rapidapi-key': API_KEY,
      'x-rapidapi-host': HOST,
    },
  });

  if (!response.ok) {
    throw new Error(`El proveedor externo respondió con error (${response.status}).`);
  }

  const raw = await response.json();
  return mapResponse(raw);
}

// Mapeo real, basado en la respuesta de "Descargar sin marca de agua"
// de la API de Descarga de Vídeos de TikTok (RapidAPI).
// Esta API NO separa HD/SD/MP3: solo entrega un único downloadUrl
// (el video completo sin marca de agua) y no incluye duración.
function mapResponse(raw) {
  return {
    title: raw.description || raw.title || 'Video de TikTok',
    author:
      raw.author?.nickname ||
      raw.author?.username ||
      raw.username ||
      'Desconocido',
    durationSeconds: null, // esta API no lo entrega
    thumbnailUrl: raw.cover || raw.thumbnail || null,
    downloadUrls: {
      hd: raw.downloadUrl || null,
      sd: raw.downloadUrl || null,
      mp3: null, // esta API no ofrece extracción de audio
    },
  };
}

module.exports = { fetchVideoData };

