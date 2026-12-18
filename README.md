# Task Manager

A simple full-stack Task Manager web application built with the **MERN stack** (MongoDB, Express.js, React.js, Node.js). Users can create, edit, delete, filter, search, and track tasks with live statistics.

## Features

- Create tasks with title (3–100 characters, required), optional description (max 500 characters), priority (`Low`, `Medium`, `High`), status (`Pending`, `Completed`), and optional due date.
- Edit existing tasks and toggle completion status (`Pending` ↔ `Completed`).
- Delete tasks with a confirmation dialog.
- Filter tasks by **status** and **priority**, and search by **title** (case-insensitive).
- View real-time statistics cards: **Total**, **Completed**, **Pending**, and **Overdue** (`Pending` tasks with a `dueDate` before today).
- Server-side input validation and centralized JSON error handling.

## Tech Stack

- **Frontend:** React 18, Vite, Axios, plain responsive CSS
- **Backend:** Node.js, Express.js, Mongoose, `express-validator`, `cors`, `dotenv`
- **Database:** MongoDB
- **Testing:** Jest, Supertest, `mongodb-memory-server`

## Architecture & Folder Structure

```text
task-manager/
├── client/                     # React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── FilterBar.jsx   # Search input and status/priority filters
│   │   │   ├── StatsCards.jsx  # Total, completed, pending, overdue cards
│   │   │   ├── TaskForm.jsx    # Add & edit task form with validation
│   │   │   ├── TaskItem.jsx    # Single task card with actions
│   │   │   └── TaskList.jsx    # Task list, loading, and empty states
│   │   ├── pages/
│   │   │   └── HomePage.jsx    # Main page managing state and API calls
│   │   ├── services/
│   │   │   └── api.js          # Axios HTTP client for backend endpoints
│   │   ├── App.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js          # Vite dev proxy to Express (port 5000)
├── server/                     # Node.js + Express backend
│   ├── config/
│   │   └── db.js               # Mongoose connection helper
│   ├── controllers/
│   │   └── taskController.js   # CRUD + MongoDB aggregation stats logic
│   ├── middleware/
│   │   ├── errorMiddleware.js  # Centralized 400 / 404 / 500 JSON errors
│   │   └── validateTask.js     # express-validator rules
│   ├── models/
│   │   └── Task.js             # Mongoose Task schema with timestamps
│   ├── routes/
│   │   └── taskRoutes.js       # /api/tasks routes
│   ├── tests/
│   │   └── task.test.js        # Jest + Supertest integration tests
│   ├── .env.example
│   ├── app.js                  # Express app setup
│   ├── package.json
│   └── server.js               # Entry point (DB connect + listen)
├── .gitignore
└── README.md
```

## Setup and Installation

### Prerequisites

- Node.js (v18+ recommended) and npm
- MongoDB (local MongoDB instance or a MongoDB Atlas connection string)

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd task-manager
```

### 2. Configure and install the server

```powershell
cd server
npm install
Copy-Item .env.example .env
```

Edit `server/.env` and set your MongoDB connection string:

```env
MONGO_URI=mongodb://localhost:27017/task-manager
PORT=5000
```

### 3. Install the client

```powershell
cd ..\client
npm install
```

## Running the Application

### Run the Backend Server

From `server/`:

```powershell
# Production mode
npm start

# Development mode (with nodemon auto-reload)
npm run dev
```

The server runs on `http://localhost:5000`.

### Run the Frontend Client

From `client/`:

```powershell
npm run dev
```

The Vite dev server runs on `http://localhost:5173` and proxies `/api` and `/health` requests to `http://localhost:5000`.

### Run Backend Tests

Tests use `mongodb-memory-server`, so no external MongoDB instance is required. From `server/`:

```powershell
npm test
```

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/health` | Health check (`{ "status": "ok" }`) |
| `GET` | `/api/tasks?status=&priority=&search=` | List tasks with optional status, priority, and title search filters |
| `POST` | `/api/tasks` | Create a new task |
| `PUT` | `/api/tasks/:id` | Update an existing task by ID |
| `DELETE` | `/api/tasks/:id` | Delete a task by ID |
| `GET` | `/api/tasks/stats` | Get aggregated counts (`total`, `completed`, `pending`, `overdue`) |

## Known Limitations

- **No authentication or user accounts:** All tasks are stored in a single shared collection without login or per-user isolation.
- **No pagination:** `GET /api/tasks` returns all matching tasks at once.

## Screenshots

### Task Manager Dashboard

![Task Manager Dashboard](screenshots/dashboard.png)

## AI Development Experience

Document 3–5 development activities where you used the **Code0 VS Code Extension** (`frigga.code0`):

1. **Activity 1 — `<Task / Feature / Bug>`**
   - **How Code0 helped:** `<Explain how you used Code0>`
   - **What I independently verified:** `<Tests, browser checks, or code review performed>`
   - **Final outcome:** `<Result>`

2. **Activity 2 — `<Task / Feature / Bug>`**
   - **How Code0 helped:** `<Explain how you used Code0>`
   - **What I independently verified:** `<Tests, browser checks, or code review performed>`
   - **Final outcome:** `<Result>`

3. **Activity 3 — `<Task / Feature / Bug>`**
   - **How Code0 helped:** `<Explain how you used Code0>`
   - **What I independently verified:** `<Tests, browser checks, or code review performed>`
   - **Final outcome:** `<Result>`
