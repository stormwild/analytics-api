# Analytics API

A Fastify-based REST API for tracking and analyzing student performance data.

## Features

- **Analytics Endpoint**: Aggregates student scores by teacher and subject.
- **Data Validation**: Uses Zod for strict query parameter validation.
- **Database**: SQLite with Drizzle ORM for type-safe database interactions.
- **Developer Experience**: ESLint, Prettier, and EditorConfig for code quality.

## Getting Started

### Prerequisites

- Node.js (v20 or later recommended)
- npm

### Installation

1. Install dependencies:

    ```bash
    npm install
    ```

2. Initialize the database:

    ```bash
    npm run db:push
    ```

3. Seed the database with sample data:

    ```bash
    npm run db:seed
    ```

### Running the Server

Start the development server:

```bash
npm run dev
```

The server will start at `http://localhost:3000`.

## API Documentation

### `GET /analytics`

Retrieves aggregated class performance data grouped by teacher and subject.

**Query Parameters:**

| Parameter   | Type     | Description                                      |
| :---------- | :------- | :----------------------------------------------- |
| `startDate` | `string` | Optional. Filter by start date (YYYY-MM-DD).     |
| `endDate`   | `string` | Optional. Filter by end date (YYYY-MM-DD).       |
| `subject`   | `string` | Optional. Filter by subject (e.g., "Math").      |

**Example Requests:**

1. **Get all analytics:**

    ```bash
    curl -s "http://localhost:3000/analytics"
    ```

2. **Filter by Subject:**

    ```bash
    curl -s "http://localhost:3000/analytics?subject=Math"
    ```

3. **Filter by Date Range:**

    ```bash
    curl -s "http://localhost:3000/analytics?startDate=2024-01-01&endDate=2024-01-31"
    ```

**Sample Response:**

```json
{
  "data": [
    {
      "teacherName": "Mr. Smith",
      "subject": "Math",
      "averageScore": 80,
      "totalSubmissions": 2
    },
    {
      "teacherName": "Mrs. Davis",
      "subject": "History",
      "averageScore": 92,
      "totalSubmissions": 1
    }
  ]
}
```

## Deployment

### Deploying to Netlify (via Netlify Functions)

To deploy this Fastify app to Netlify, you would typically wrap the Fastify instance in a serverless function handler.

1. **Install `serverless-http`:**

    ```bash
    npm install serverless-http
    ```

2. **Create a Netlify Function entry point (e.g., `netlify/functions/api.ts`):**

    ```typescript
    import serverless from 'serverless-http';
    import { app } from '../../src/app'; // Import your Fastify app factory
    import Fastify from 'fastify';

    const fastify = Fastify();
    fastify.register(app);

    export const handler = serverless(fastify);
    ```

3. **Configure `netlify.toml`:**

    ```toml
    [build]
      command = "npm run build"
      functions = "netlify/functions"

    [[redirects]]
      from = "/*"
      to = "/.netlify/functions/api/:splat"
      status = 200
    ```

### Deploying to Render / Railway / Fly.io (Container/Node)

Since this API uses SQLite (a file-based DB), deploying to a standard ephemeral container service (like Heroku or standard Render instances) will result in **data loss** on every restart.

**Recommended Approach for SQLite in Production:**

- Use **Fly.io** with a persistent volume attached to the app.
- Use **Render** with a persistent disk.
- Or switch the Drizzle configuration to use **PostgreSQL** (e.g., Neon, Supabase) for a stateless application tier.

**Steps for Docker-based deployment:**

1. **Create a `Dockerfile`:**

    ```dockerfile
    FROM node:20-alpine
    WORKDIR /app
    COPY package*.json ./
    RUN npm install
    COPY . .
    RUN npm run build
    EXPOSE 3000
    CMD ["npm", "run", "start"]
    ```

2. **Build and Deploy** using your platform's CLI or Git integration.
