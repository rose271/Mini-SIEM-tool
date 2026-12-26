//to automatically create tables in siem database if not exists
const pool = require('./database');

async function init() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS alerts (
      id INT AUTO_INCREMENT PRIMARY KEY,
      a_time DATETIME NOT NULL,
      a_src VARCHAR(45) NOT NULL,
      a_dst VARCHAR(45) NULL,
      a_title VARCHAR(100) NOT NULL,
      a_severity VARCHAR(20) NOT NULL,
      a_details JSON NULL,
      UNIQUE KEY uq_alert (a_time, a_src, a_title)
    )
  `);
  console.log('alerts table ready');
  process.exit(0);
}

init().catch((err) => {
  console.error(err);
  process.exit(1);
});