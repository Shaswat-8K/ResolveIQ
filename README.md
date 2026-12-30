# ResolveIQ

**AI-Powered Customer Support Intelligence Platform**

ResolveIQ is an AI-powered support ticket intelligence platform designed to help teams analyze customer issues, identify recurring problems, and gain actionable insights from support tickets.

Instead of simply storing tickets, ResolveIQ uses local AI models and semantic embeddings to understand ticket content, detect similar complaints, and group related issues.

## Features

### 1. Ticket Management
- Create and manage customer support tickets.
- Track ticket status: Open, In Progress, and Resolved.
- Store ticket information in SQLite.

### 2. AI-Powered Ticket Analysis
- Automatically classify ticket categories.
- Detect customer sentiment.
- Assign ticket priority.
- Generate concise ticket summaries.
- Powered by Ollama and Llama 3.2 3B.

### 3. Semantic Duplicate Detection
- Generate semantic embeddings using `nomic-embed-text`.
- Calculate cosine similarity between ticket embeddings.
- Identify potentially duplicate or related tickets using a similarity threshold.

### 4. Intelligent Issue Clustering
- Represent tickets as nodes in a graph.
- Connect tickets whose semantic similarity exceeds a configurable threshold.
- Use Depth-First Search (DFS) to identify connected components.
- Group related customer complaints into issue clusters.

### 5. Analytics Dashboard
- Total ticket statistics.
- Ticket trends over time.
- Category-wise ticket distribution.
- Priority-wise ticket distribution.
- Ticket status overview.
- Issue cluster statistics.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite |
| Styling | Tailwind CSS |
| Charts | Recharts |
| Icons | Lucide React |
| Backend | Node.js, Express.js |
| Database | SQLite, better-sqlite3 |
| AI Analysis | Ollama, Llama 3.2 3B |
| Embeddings | nomic-embed-text |
| Algorithms | Cosine Similarity, Graphs, DFS |

## Project Structure

```text
ResolveIQ/
├── client/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   └── Sidebar.jsx
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── Dashboard.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   └── package.json
│
├── server/
│   ├── server.js
│   ├── db.js
│   ├── embedding.js
│   ├── similarity.js
│   ├── clustering.js
│   ├── generateEmbeddings.js
│   └── package.json
│
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

Install the following:

- Node.js and npm
- Git
- Ollama

### 1. Clone the repository

```bash
git clone https://github.com/Shaswat-8K/ResolveIQ.git
cd ResolveIQ
```

### 2. Install frontend dependencies

```bash
cd client
npm install
```

### 3. Install backend dependencies

Open another terminal:

```bash
cd ResolveIQ/server
npm install
```

### 4. Set up Ollama

Install Ollama from https://ollama.com/

Pull the required models:

```bash
ollama pull llama3.2:3b
ollama pull nomic-embed-text
```

Ensure the Ollama service is running before using AI analysis and embedding functionality.

### 5. Start the backend

```bash
cd server
npm run dev
```

Backend runs at:

`http://localhost:5001`

### 6. Start the frontend

Open another terminal:

```bash
cd client
npm run dev
```

Frontend runs at:

`http://localhost:5173`

Open the frontend URL in your browser.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Backend health check |
| GET | `/api/tickets` | Retrieve all tickets |
| POST | `/api/tickets` | Create a ticket |
| PATCH | `/api/tickets/:id/status` | Update ticket status |
| DELETE | `/api/tickets/:id` | Delete a ticket |
| POST | `/api/tickets/:id/analyze` | Analyze a ticket using AI |
| GET | `/api/tickets/:id/duplicates` | Find semantically similar tickets |
| GET | `/api/clusters` | Generate issue clusters |
| GET | `/api/analytics` | Retrieve dashboard analytics |

## How Issue Clustering Works

ResolveIQ uses a graph-based connected-components approach.

1. Each ticket is represented by its semantic embedding.
2. Cosine similarity is calculated between ticket embeddings.
3. An edge is created between two tickets when their similarity exceeds the configured threshold (default: 0.70).
4. DFS traverses the graph to identify connected components.
5. Each connected component containing at least two tickets becomes an issue cluster.

This allows ResolveIQ to identify groups of related customer complaints, even when their wording differs.

## Current Limitations

- AI analysis and embedding generation require a locally running Ollama service.
- The default clustering threshold is configurable in the backend implementation.
- The current application uses SQLite for persistence.
- Production deployment requires a suitable hosted AI inference strategy or an accessible model-serving environment.

## Future Improvements

- Advanced issue trend detection.
- Improved cluster naming and summarization.
- Authentication and role-based access control.
- Automated ticket resolution recommendations.
- Production deployment and scalable database support.
- Automated backend and frontend testing.

## Author

**Shaswat Nain**

GitHub: https://github.com/Shaswat-8K

---

*ResolveIQ — Turning customer support tickets into actionable intelligence.*