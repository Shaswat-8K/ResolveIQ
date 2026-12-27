
const db = require('./db');
const generateEmbedding = require('./embedding');

async function generateMissingEmbeddings() {
  try {
    const tickets = db.prepare(`
      SELECT id, title, description
      FROM tickets
      WHERE embedding IS NULL
    `).all();

    console.log(`Found ${tickets.length} tickets without embeddings.`);

    for (const ticket of tickets) {
      console.log(`Generating embedding for ticket #${ticket.id}`);

      const text = `${ticket.title}. ${ticket.description}`;

      const embedding = await generateEmbedding(text);

      db.prepare(`
        UPDATE tickets
        SET embedding = ?
        WHERE id = ?
      `).run(JSON.stringify(embedding), ticket.id);

      console.log(`Ticket #${ticket.id} updated successfully.`);
    }

    console.log('All missing embeddings generated!');

  } catch (error) {
    console.error('Error generating embeddings:', error);
  } finally {
    db.close();
  }
}

generateMissingEmbeddings();
