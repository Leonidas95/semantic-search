# 🔍 Semantic Search Engine

## 🏗️ Architecture & Flow

1.  **Ingest**: The `api` service fetches items from RSS feeds.
2.  **Process**: Content is sanitized, normalized, and chunked.
3.  **Embed**: Each chunk is converted into a vector (embedding) using a local BERT-based model.
4.  **Index**: Vectors and metadata are stored in **ChromaDB**.
5.  **Search**: Queries from the `web` frontend are embedded and compared against the index using cosine similarity.

### Project Structure

- `apps/api`: NestJS backend handling the NLP pipeline and search logic.
- `apps/web`: Vite + React + Tailwind CSS v4 frontend.
- `packages/ui`: Shared UI component library based on Shadcn UI.
- `packages/typescript-config`: Centralized TS rules.

---

## 🏁 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- [Docker](https://www.docker.com/) (for ChromaDB)

### 1. Installation

```sh
npm install
```

### 2. Database Setup

Initialize the SQLite metadata database and run migrations:

```sh
npm run migrate:up -w apps/api
```

### 3. Start Vector Store

Launch ChromaDB using Docker:

```sh
docker run -p 8000:8000 chromadb/chroma
```

### 4. Import Data

Import articles from configured RSS feeds to populate your search index:

```sh
npm run import -w apps/api
```

### 5. Running the Apps

Start the entire stack in development mode:

```sh
npx turbo dev
```

The web interface will be available at `http://localhost:5173`.
