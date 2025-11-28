// Pečke vzponi – osnovni API server
// Express + povezava na PostgreSQL na Renderju

const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

// Konfiguracija iz okolja (Render environment variables)
const PORT = process.env.PORT || 10000;
const DATABASE_URL = process.env.DATABASE_URL;
const CORS_ORIGIN = process.env.CORS_ORIGIN || '*';

if (!DATABASE_URL) {
  console.warn('OPOZORILO: DATABASE_URL ni nastavljen. Povezava na bazo ne bo delovala.');
}

// Pool za povezavo na PostgreSQL (Render zahteva SSL)
const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

const app = express();

app.use(express.json());

app.use(cors({
  origin: CORS_ORIGIN === '*' ? true : CORS_ORIGIN,
}));

// Osnovna pot – da vidimo, da server živi
app.get('/', (req, res) => {
  res.json({
    ok: true,
    service: 'Pečke vzponi API',
    version: '1.0.0'
  });
});

// Health check – preveri povezavo na bazo
app.get('/health', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW() AS now');
    res.json({
      ok: true,
      dbTime: result.rows[0].now
    });
  } catch (err) {
    console.error('Napaka pri /health:', err);
    res.status(500).json({
      ok: false,
      error: 'Napaka pri povezavi na bazo'
    });
  }
});

// TODO: tukaj bova kasneje dodala:
// - registracijo / login
// - endpoint za začetek vzpona
// - endpoint za zaključek
// - leaderboard itd.

app.listen(PORT, () => {
  console.log(`Pečke vzponi API posluša na portu ${PORT}`);
});
