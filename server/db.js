
const Database = require('better-sqlite3');

const db = new Database('resolveiq.db');

// Create tickets table if it doesn't exist
db.exec(`
  CREATE TABLE IF NOT EXISTS tickets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT DEFAULT 'Uncategorized',
    priority TEXT DEFAULT 'Medium',
    sentiment TEXT DEFAULT 'Neutral',
    status TEXT DEFAULT 'Open',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Add missing columns safely
const columns = db.prepare(
  'PRAGMA table_info(tickets)'
).all();

if (!columns.some(column => column.name === 'summary')) {
  db.exec('ALTER TABLE tickets ADD COLUMN summary TEXT');
}

if (!columns.some(column => column.name === 'embedding')) {
  db.exec('ALTER TABLE tickets ADD COLUMN embedding TEXT');
}

console.log('Database connected and ready!');

module.exports = db;
