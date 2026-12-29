
const express = require('express');
const cors = require('cors');
const db = require('./db');
const generateEmbedding = require('./embedding');
const cosineSimilarity = require('./similarity');
const clusterTickets = require('./clustering');

const app = express();

app.use(cors());
app.use(express.json());

// Health check
app.get('/', (req, res) => {
  res.send('ResolveIQ API is running!');
});

// Get all tickets
app.get('/api/tickets', (req, res) => {
  try {
    const tickets = db.prepare(
      'SELECT * FROM tickets ORDER BY created_at DESC'
    ).all();

    res.json(tickets);
  } catch (error) {
    console.error('Error fetching tickets:', error);

    res.status(500).json({
      error: 'Failed to fetch tickets'
    });
  }
});

// Create a new ticket with automatic embedding generation
app.post('/api/tickets', async (req, res) => {
  try {
    const { title, description, category, priority } = req.body;

    if (!title || !description) {
      return res.status(400).json({
        error: 'Title and description are required'
      });
    }

    const ticketText = `${title}. ${description}`;
    const embedding = await generateEmbedding(ticketText);

    const result = db.prepare(`
      INSERT INTO tickets
      (title, description, category, priority, embedding)
      VALUES (?, ?, ?, ?, ?)
    `).run(
      title,
      description,
      category || 'Uncategorized',
      priority || 'Medium',
      JSON.stringify(embedding)
    );

    const newTicket = db.prepare(
      'SELECT * FROM tickets WHERE id = ?'
    ).get(result.lastInsertRowid);

    res.status(201).json(newTicket);

  } catch (error) {
    console.error('Error creating ticket:', error);

    res.status(500).json({
      error: 'Failed to create ticket',
      details: error.message
    });
  }
});

// Update ticket status
app.patch('/api/tickets/:id/status', (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      'Open',
      'In Progress',
      'Resolved'
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        error: 'Invalid status'
      });
    }

    const result = db.prepare(`
      UPDATE tickets
      SET status = ?
      WHERE id = ?
    `).run(status, req.params.id);

    if (result.changes === 0) {
      return res.status(404).json({
        error: 'Ticket not found'
      });
    }

    const updatedTicket = db.prepare(
      'SELECT * FROM tickets WHERE id = ?'
    ).get(req.params.id);

    res.json(updatedTicket);

  } catch (error) {
    console.error('Error updating ticket:', error);

    res.status(500).json({
      error: 'Failed to update ticket'
    });
  }
});

// Delete a ticket
app.delete('/api/tickets/:id', (req, res) => {
  try {
    const result = db.prepare(
      'DELETE FROM tickets WHERE id = ?'
    ).run(req.params.id);

    if (result.changes === 0) {
      return res.status(404).json({
        error: 'Ticket not found'
      });
    }

    res.json({
      message: 'Ticket deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting ticket:', error);

    res.status(500).json({
      error: 'Failed to delete ticket'
    });
  }
});

// AI-powered ticket analysis using Ollama
app.post('/api/tickets/:id/analyze', async (req, res) => {
  try {
    const ticket = db.prepare(
      'SELECT * FROM tickets WHERE id = ?'
    ).get(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        error: 'Ticket not found'
      });
    }

    const prompt = `
Analyze this customer support ticket.

Title: ${ticket.title}
Description: ${ticket.description}

Choose exactly ONE category from:
Billing, Authentication, Technical, Account, Other.

Choose exactly ONE sentiment from:
Positive, Neutral, Negative.

Choose exactly ONE priority from:
Low, Medium, High.

Write a concise one-sentence summary.

Return ONLY valid JSON in this exact structure:
{
  "category": "One category only",
  "sentiment": "One sentiment only",
  "priority": "One priority only",
  "summary": "One sentence"
}

Do not return the list of available options.
`;

    const response = await fetch(
      'http://localhost:11434/api/generate',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'llama3.2:3b',
          prompt,
          format: 'json',
          stream: false
        })
      }
    );

    if (!response.ok) {
      throw new Error('Ollama request failed');
    }

    const result = await response.json();
    const analysis = JSON.parse(result.response);

    const allowedCategories = [
      'Billing',
      'Authentication',
      'Technical',
      'Account',
      'Other'
    ];

    const allowedSentiments = [
      'Positive',
      'Neutral',
      'Negative'
    ];

    const allowedPriorities = [
      'Low',
      'Medium',
      'High'
    ];

    const normalizeValue = (value, allowed, fallback) => {
      const cleaned = String(value || '')
        .trim()
        .toLowerCase();

      return allowed.find(
        option => option.toLowerCase() === cleaned
      ) || fallback;
    };

    const category = normalizeValue(
      analysis.category,
      allowedCategories,
      'Other'
    );

    const sentiment = normalizeValue(
      analysis.sentiment,
      allowedSentiments,
      'Neutral'
    );

    const priority = normalizeValue(
      analysis.priority,
      allowedPriorities,
      'Medium'
    );

    const summary = String(
      analysis.summary || ''
    ).trim();

    db.prepare(`
      UPDATE tickets
      SET category = ?,
          sentiment = ?,
          priority = ?,
          summary = ?
      WHERE id = ?
    `).run(
      category,
      sentiment,
      priority,
      summary,
      ticket.id
    );

    const updatedTicket = db.prepare(
      'SELECT * FROM tickets WHERE id = ?'
    ).get(ticket.id);

    res.json(updatedTicket);

  } catch (error) {
    console.error('AI analysis error:', error);

    res.status(500).json({
      error: 'Ticket analysis failed',
      details: error.message
    });
  }
});

// Semantic duplicate ticket detection
app.get('/api/tickets/:id/duplicates', (req, res) => {
  try {
    const ticket = db.prepare(
      'SELECT * FROM tickets WHERE id = ?'
    ).get(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        error: 'Ticket not found'
      });
    }

    if (!ticket.embedding) {
      return res.status(400).json({
        error: 'Ticket embedding not found'
      });
    }

    const targetEmbedding = JSON.parse(ticket.embedding);

    const otherTickets = db.prepare(`
      SELECT id, title, description, category, priority,
             sentiment, status, embedding
      FROM tickets
      WHERE id != ?
        AND embedding IS NOT NULL
    `).all(ticket.id);

    const duplicates = otherTickets.map(other => {
      const otherEmbedding = JSON.parse(other.embedding);

      return {
        id: other.id,
        title: other.title,
        description: other.description,
        category: other.category,
        priority: other.priority,
        sentiment: other.sentiment,
        status: other.status,
        similarity: cosineSimilarity(
          targetEmbedding,
          otherEmbedding
        )
      };
    });

    duplicates.sort(
      (a, b) => b.similarity - a.similarity
    );

    const results = duplicates
      .filter(ticket => ticket.similarity >= 0.70)
      .map(ticket => ({
        ...ticket,
        similarity: Number(ticket.similarity.toFixed(4))
      }));

    res.json({
      ticketId: ticket.id,
      matchesFound: results.length,
      duplicates: results
    });

  } catch (error) {
    console.error('Duplicate detection error:', error);

    res.status(500).json({
      error: 'Failed to detect duplicate tickets',
      details: error.message
    });
  }
});

// Day 5: Automatic issue clustering
app.get('/api/clusters', (req, res) => {
  try {
    const tickets = db.prepare(`
      SELECT id, title, description, category,
             priority, sentiment, status, embedding
      FROM tickets
      WHERE embedding IS NOT NULL
      ORDER BY id ASC
    `).all();

    const clusters = clusterTickets(tickets, 0.70);

    const formattedClusters = clusters.map(
      (cluster, index) => ({
        clusterId: index + 1,
        name: `Issue Cluster ${index + 1}`,
        ticketCount: cluster.length,

        tickets: cluster.map(ticket => ({
          id: ticket.id,
          title: ticket.title,
          description: ticket.description,
          category: ticket.category,
          priority: ticket.priority,
          sentiment: ticket.sentiment,
          status: ticket.status
        }))
      })
    );

    const clusteredTicketCount = formattedClusters.reduce(
      (total, cluster) => total + cluster.ticketCount,
      0
    );

    res.json({
      totalTicketsAnalyzed: tickets.length,
      totalClusters: formattedClusters.length,
      unclusteredTickets:
        tickets.length - clusteredTicketCount,
      clusters: formattedClusters
    });

  } catch (error) {
    console.error('Clustering error:', error);

    res.status(500).json({
      error: 'Failed to generate ticket clusters',
      details: error.message
    });
  }
});

// Day 6: Dashboard analytics
app.get('/api/analytics', (req, res) => {
  try {
    // Total tickets
    const totalTickets = db.prepare(`
      SELECT COUNT(*) AS total
      FROM tickets
    `).get();

    // Tickets grouped by category
    const categoryStats = db.prepare(`
      SELECT category, COUNT(*) AS count
      FROM tickets
      GROUP BY category
      ORDER BY count DESC
    `).all();

    // Tickets grouped by priority
    const priorityStats = db.prepare(`
      SELECT priority, COUNT(*) AS count
      FROM tickets
      GROUP BY priority
      ORDER BY count DESC
    `).all();

    // Tickets grouped by status
    const statusStats = db.prepare(`
      SELECT status, COUNT(*) AS count
      FROM tickets
      GROUP BY status
      ORDER BY count DESC
    `).all();

    // Tickets grouped by creation date
    const dailyStats = db.prepare(`
      SELECT
        date(created_at) AS day,
        COUNT(*) AS tickets
      FROM tickets
      GROUP BY date(created_at)
      ORDER BY day DESC
      LIMIT 7
    `).all().reverse();

    res.json({
      totalTickets: totalTickets.total,
      categoryStats,
      priorityStats,
      statusStats,
      dailyStats
    });

  } catch (error) {
    console.error('Analytics error:', error);

    res.status(500).json({
      error: 'Failed to fetch dashboard analytics',
      details: error.message
    });
  }
});

// Start server
const PORT = 5001;

app.listen(PORT, () => {
  console.log(
    `ResolveIQ API running at http://localhost:${PORT}`
  );
});
