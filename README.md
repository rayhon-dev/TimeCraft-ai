# TimeCraft

AI-powered personal planning app.

## Requirements
- Node.js (v18 or higher)

## Local Setup

### 1. Backend Setup
1. Open a terminal and navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Install dependencies (if you haven't already from the main folder):
   ```bash
   npm install express cors jsonwebtoken sqlite3 bcryptjs dotenv prisma @prisma/client
   ```
3. Initialize the database:
   ```bash
   npx prisma db push
   ```
4. Start the backend development server:
   ```bash
   npm run dev
   ```

### 2. Frontend Setup
1. Open a new terminal and navigate to the project root (`TimeCraft`).
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to `http://localhost:5173` (or the URL provided by Vite).

## Tech Stack
- **Frontend**: React (Vite), Tailwind CSS, Framer Motion, Recharts
- **Backend**: Node.js, Express, SQLite (Prisma)
