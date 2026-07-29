const { Pool } = require('pg');

const pool = process.env.DATABASE_URL
  ? new Pool({ connectionString: process.env.DATABASE_URL })
  : null;

async function init() {
  if (!pool) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS downloads (
      id SERIAL PRIMARY KEY,
      tiktok_url TEXT NOT NULL,
      video_title TEXT,
      author TEXT,
      format TEXT NOT NULL, -- 'hd' | 'sd' | 'mp3'
      ip_address TEXT,
      created_at TIMESTAMPTZ DEFAULT now()
    );
  `);
}

async function logDownload({ tiktokUrl, videoTitle, author, format, ip }) {
  if (!pool) return;
  await pool.query(
    `INSERT INTO downloads (tiktok_url, video_title, author, format, ip_address)
     VALUES ($1, $2, $3, $4, $5)`,
    [tiktokUrl, videoTitle, author, format, ip]
  );
}

async function getStats() {
  if (!pool) return { totalDownloads: 0, topVideos: [] };

  const totalResult = await pool.query('SELECT COUNT(*)::int AS total FROM downloads');
  const topResult = await pool.query(`
    SELECT video_title, author, COUNT(*)::int AS count
    FROM downloads
    GROUP BY video_title, author
    ORDER BY count DESC
    LIMIT 10
  `);

  return {
    totalDownloads: totalResult.rows[0]?.total || 0,
    topVideos: topResult.rows,
  };
}

module.exports = { pool, init, logDownload, getStats };
