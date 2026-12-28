
const cosineSimilarity = require('./similarity');

function clusterTickets(tickets, threshold = 0.70) {
  const n = tickets.length;

  // Track which tickets have been visited
  const visited = new Array(n).fill(false);

  const clusters = [];

  // Build similarity connections between tickets
  const adjacencyList = Array.from(
    { length: n },
    () => []
  );

  for (let i = 0; i < n; i++) {
    if (!tickets[i].embedding) continue;

    const embeddingA = JSON.parse(tickets[i].embedding);

    for (let j = i + 1; j < n; j++) {
      if (!tickets[j].embedding) continue;

      const embeddingB = JSON.parse(tickets[j].embedding);

      const similarity = cosineSimilarity(
        embeddingA,
        embeddingB
      );

      if (similarity >= threshold) {
        adjacencyList[i].push(j);
        adjacencyList[j].push(i);
      }
    }
  }

  // Find connected groups using DFS
  function dfs(index, cluster) {
    visited[index] = true;
    cluster.push(tickets[index]);

    for (const neighbor of adjacencyList[index]) {
      if (!visited[neighbor]) {
        dfs(neighbor, cluster);
      }
    }
  }

  // Generate clusters
  for (let i = 0; i < n; i++) {
    if (!visited[i] && adjacencyList[i].length > 0) {
      const cluster = [];

      dfs(i, cluster);

      if (cluster.length >= 2) {
        clusters.push(cluster);
      }
    } else {
      visited[i] = true;
    }
  }

  return clusters;
}

module.exports = clusterTickets;
