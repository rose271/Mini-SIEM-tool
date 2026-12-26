const express = require('express');
const cors = require('cors');
const path = require('path');
const pool = require('./database');

const app = express();
app.use(cors());
app.use(express.json());

// Serve ../public so alert.html, script.js, and style.css share the same origin
app.use(express.static(path.join(__dirname, '../public')));

app.get('/api/alerts', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        id,
        a_time,
        a_src,
        a_dst,
        a_title,
        a_severity,
        a_details
      FROM alerts
      ORDER BY a_time DESC, id DESC
    `);
    res.json(rows);
  } catch (err) {
    console.error('GET /api/alerts error:', err);
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}/alert.html`);
});