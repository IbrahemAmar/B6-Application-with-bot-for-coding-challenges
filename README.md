# CodeBot Arena
A full-stack coding challenges platform with topic-based progression and peer discussion.

Live: https://b6-application-with-bot-for-coding.vercel.app/

## Project Overview
CodeBot Arena is a coding practice platform where users solve AI-generated challenges, track progress, and improve over time. Challenges are organized by topic, and difficulty levels are tracked per topic. Users gain XP per topic and difficulty level, and can optionally start peer-to-peer discussion sessions for feedback and collaboration.

Key ideas:
- Solve coding challenges generated for specific topics.
- Track progress with topic-based difficulty levels and XP.
- Switch topics and continue at the saved level and XP for that topic.
- Optional WebRTC P2P discussion and live chat for peer review.

## Tech Stack
- Frontend: React, Vite, Tailwind CSS
- Backend: Node.js, Express
- Database: MongoDB (Mongoose)
- Real-time: WebRTC (P2P data channels), WebSocket signaling (`ws`)
- AI Integration: Gemini API, called through the OpenAI SDK (backend)

## Prerequisites
- Node.js (recommended v18+)
- npm (or yarn/pnpm if you prefer)
- MongoDB running locally or a hosted MongoDB instance
- Environment variables for backend services (see below)

## Installation and Running the Project
1) Clone the repository
2) Install backend dependencies
3) Configure environment variables
4) Start the backend
5) Install frontend dependencies
6) Start the frontend

### Backend
```
cd backend
npm install
```

Create a `.env` file in `backend/`:
```
MONGO_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_gemini_api_key
JWT_SECRET=a_long_random_string
PORT=5000
```

Run the backend:
```
npm start
```

### Frontend
```
cd coding-bot-app
npm install
npm run dev
```

Open the app in your browser:
```
http://localhost:5173
```

## Environment Variables
Backend (`backend/.env`):
- `MONGO_URI`: MongoDB connection string
- `GEMINI_API_KEY`: Gemini API key for challenge generation and evaluation. The [free tier](https://aistudio.google.com/apikey) is enough. Google may use free-tier content to improve its products.
- `JWT_SECRET`: Signs login tokens; at least 32 random characters. Generate one with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`. Changing it signs everyone out.
- `PORT`: Optional; defaults to 5000 if not set

Frontend:
- No required environment variables for local development

## Project Structure
```
/backend
  server.js         Express API and WebSocket signaling server
  /models           Mongoose models (User, SolvedChallenge)

/coding-bot-app
  /src
    App.jsx         App shell and routing
    /components     UI components (Navbar, ChallengeGenerator, P2P modals)
    /pages          Pages (Landing, Auth, History, Settings)
```

## XP and Topic System (High Level)
- XP and difficulty are tracked per topic, not globally.
- Each topic stores:
  - Current difficulty level (Beginner, Intermediate, Advanced)
  - XP per difficulty level
- Switching topics restores the saved difficulty and XP for that topic.
- Progress is persisted in MongoDB and synchronized on login and topic change.

## How to Use the App
1) Open the app and sign up or sign in.
2) Choose a topic and start an assessment.
3) Solve challenges to gain XP in the current topic and difficulty.
4) Switch topics to continue from the saved level and XP for that topic.
5) Optionally start a P2P discussion session to chat about solutions.

## Notes for Developers
- Backend API runs on port 5000 by default; the frontend expects it at `http://localhost:5000`.
- WebRTC signaling is provided by the backend and is used only for session setup; data flows over P2P channels.
- XP and difficulty logic are topic-scoped; avoid introducing global difficulty or XP to keep consistency.

## Login Tokens
Signing up or in returns a signed token that lasts 7 days (`backend/auth.js`). The frontend sends it with each request (`src/api.js`), and the server takes the user from the token, never from an email in the request.

## Passwords
Passwords are stored as bcrypt hashes, never as plain text (`backend/passwords.js`). A database from before this change needs a one-time conversion, run from `backend/` after deploying:
```
npm run hash-passwords -- --dry-run
npm run hash-passwords
```
The first command only counts plain-text accounts; the second converts them.

Run the backend tests with `npm test`.

## Docker (One-Command Setup)

### Prerequisites
- **Docker Desktop** running with **Docker Compose** (`docker compose version`)
- A free **Gemini API key** (`GEMINI_API_KEY`) from [Google AI Studio](https://aistudio.google.com/apikey)

### Environment Setup
Copy `.env.example` to `.env` at the repo root (or export `GEMINI_API_KEY` in your shell session before starting):
```bash
cp .env.example .env
```
*(In PowerShell: `Copy-Item .env.example .env`)*

Set your real `GEMINI_API_KEY`, set `JWT_SECRET` to a long random string (`.env.example` shows how to generate one), and keep `MONGO_URI=mongodb://db:27017/codebot_arena`. Never commit `.env` or `backend/env`.

### One-Command Startup
```bash
docker compose up --build -d
```

### Ports and Persistence
- `frontend`: `8080:80` (`http://localhost:8080`)
- `backend`: `5000:5000` (`http://localhost:5000`)
- `db`: `27017:27017` (MongoDB 7)
- **Persistence:** Named volume `mongo_data` (`/data/db`) preserves database data across restarts and `docker compose down`.

### Cleanup
```bash
docker compose down
```
To wipe database data as well (removes `mongo_data`):
```bash
docker compose down -v
```
