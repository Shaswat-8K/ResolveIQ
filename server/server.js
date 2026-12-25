
const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();

app.use(cors());
app.use(express.json());

// 1. Health check
app.get('/', (req, res) => {
  res.json({ message: 'ResolveIQ API is running!' });
});

// 2. Get all tickets
app.get('/api/tickets', (req, res) => {
  const tickets = db.prepare(
    'SELECT * FROM tickets ORDER BY created_at DESC'
  ).all();

  res.json(tickets);
});

// 3. Create a ticket
app.post('/api/tickets', (req, res) => {
  const { title, description, category, priority } = req.body;

  if (!title || !description) {
    return res.status(400).json({
      error: 'Title and description are required'
    });
  }

  const result = db.prepare(`
    INSERT INTO tickets (title, description, category, priority)
    VALUES (?, ?, ?, ?)
  `).run(
    title,
    description,
    category || 'Uncategorized',
    priority || 'Medium'
  );

  const ticket = db.prepare(
    'SELECT * FROM tickets WHERE id = ?'
  ).get(result.lastInsertRowid);

  res.status(201).json(ticket);
});

// 4. Update ticket status
app.patch('/api/tickets/:id/status', (req, res) => {
  const { status } = req.body;
  const allowedStatuses = ['Open', 'In Progress', 'Resolved'];

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  const result = db.prepare(
    'UPDATE tickets SET status = ? WHERE id = ?'
  ).run(status, req.params.id);

  if (result.changes === 0) {
    return res.status(404).json({ error: 'Ticket not found' });
  }

  res.json({ message: 'Ticket status updated' });
});

// 5. Delete ticket
app.delete('/api/tickets/:id', (req, res) => {
  const result = db.prepare(
    'DELETE FROM tickets WHERE id = ?'
  ).run(req.params.id);

  if (result.changes === 0) {
    return res.status(404).json({ error: 'Ticket not found' });
  }

  res.json({ message: 'Ticket deleted' });
});

const PORT = 5001;

app.listen(PORT, () => {
  console.log(`ResolveIQ API running at http://localhost:${PORT}`);
});
