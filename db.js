const mysql = require('mysql2');

// Database setup
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'arul@123',
  database: 'arul'
});

db.connect((err) => {
  if (err) throw err;
  console.log('Connected to MySQL');
});

// Create tables
db.query(`CREATE TABLE IF NOT EXISTS scenarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) UNIQUE,
  data JSON
)`);

db.query(`CREATE TABLE IF NOT EXISTS reports (
  id INT AUTO_INCREMENT PRIMARY KEY,
  data JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)`);

// DB Queries
const insertScenario = (name, dataStr) => {
  return new Promise((resolve, reject) => {
    db.query('INSERT INTO scenarios (name, data) VALUES (?, ?)', [name, dataStr], (err, result) => {
      if (err) reject(err);
      else resolve(result);
    });
  });
};

const getScenarios = () => {
  return new Promise((resolve, reject) => {
    db.query('SELECT id, name FROM scenarios', (err, results) => {
      if (err) reject(err);
      else resolve(results);
    });
  });
};

const getScenarioById = (id) => {
  return new Promise((resolve, reject) => {
    db.query('SELECT * FROM scenarios WHERE id = ?', [id], (err, results) => {
      if (err) reject(err);
      else resolve(results);
    });
  });
};

const deleteScenario = (id) => {
  return new Promise((resolve, reject) => {
    db.query('DELETE FROM scenarios WHERE id = ?', [id], (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
};

const insertReport = (dataStr) => {
  return new Promise((resolve, reject) => {
    db.query('INSERT INTO reports (data) VALUES (?)', [dataStr], (err, result) => {
      if (err) reject(err);
      else resolve(result);
    });
  });
};

module.exports = {
  db,
  insertScenario,
  getScenarios,
  getScenarioById,
  deleteScenario,
  insertReport
};
