const path = require("path");
const express = require("express");
const cors = require("cors");
const pool = require("./database");

const app = express();
app.use(cors());
app.use(express.static(path.join(__dirname, "../public")));

app.get("/api/alerts", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM alerts ORDER BY id DESC");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(5000, () => console.log("http://localhost:5000/alert.html"));