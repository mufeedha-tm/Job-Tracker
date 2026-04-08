# AI-Assisted Job Application Tracker

A full-stack MERN-style job tracker built for the internship assignment. The app combines JWT auth, a draggable Kanban board, AI-assisted job description parsing, and tailored resume suggestions in a modern React + Tailwind interface.

## Highlights

- JWT authentication with persistent sessions
- MongoDB-backed application tracking
- Drag-and-drop Kanban flow across five job stages
- AI-powered job description parsing
- Role-specific resume bullet suggestions with one-click copy
- Search, filters, stats, reminders, and CSV export as stretch features
- TypeScript across frontend and backend

## Tech Stack

- Frontend: React, TypeScript, Vite, Tailwind CSS, TanStack Query, React Router
- Backend: Node.js, Express, TypeScript, Mongoose, JWT, bcrypt
- AI: OpenAI-compatible SDK with structured JSON responses (Groq or OpenAI)

## Project Structure

```text
.
|- client
|  |- src
|- server
|  |- src
|- .env.example
```

## Environment Variables

Copy `.env.example` to `.env` at the project root and fill in the values:

```bash
CLIENT_URL=http://localhost:5173
VITE_API_URL=http://localhost:5000/api
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/job-tracker
JWT_SECRET=replace-with-a-long-random-string
AI_PROVIDER=groq
GROQ_API_KEY=your-groq-api-key
AI_MODEL=llama-3.1-8b-instant
```

Groq is a good no-cost starting option because this project already uses an OpenAI-compatible client. If you prefer OpenAI instead, set `AI_PROVIDER=openai` and provide `OPENAI_API_KEY`.

## Run Locally

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start MongoDB locally or point `MONGODB_URI` to a running instance.

3. Run the frontend and backend together:

   ```bash
   npm run dev
   ```

4. Open `http://localhost:5173`.

## Build

```bash
npm run build
```

## Key Decisions

- The AI logic lives in a dedicated service layer on the backend, not route handlers.
- The frontend uses TanStack Query for server-state management and cache updates.
- Native drag-and-drop keeps the board lightweight without extra DnD dependencies.
- Search, filtering, overdue follow-up reminders, stats, and CSV export are included as stretch features while preserving the assignment's core flow.

## Notes

- Resume suggestions are regenerated from the supplied job description and extracted role context.
- The app includes empty, loading, and error states throughout the experience.
- Actual deployment is optional and not included in this scaffold.
