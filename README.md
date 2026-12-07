# Study Planner

A full-stack study planning application for creating and tracking study tasks, monitoring time spent, organizing work with modules and categories, and unlocking achievements.

## Features

- Create, edit, delete, and filter study tasks
- Track planned and actual study time
- View tasks in list and calendar layouts
- Organize tasks by module and category
- Register, sign in, and maintain an authenticated session
- Earn achievements for study activity and task completion

## Tech Stack

- Frontend: React, Vite, React Router
- Backend: Node.js, Express
- Database: NeDB
- Authentication: JSON Web Tokens and HTTP cookies

## Project Structure

```text
server/                       Express API and NeDB databases
  db/                         Database configuration and seed data
  middleware/                 Authentication middleware
  models/                     Data access and business logic
  routes/                     API route handlers
study-planner-frontend/       React application
  src/components/             Reusable UI components
  src/pages/                  Application pages
  src/context/                Authentication state
  src/services/               API client
```

## Prerequisites

- Node.js and npm
- A local terminal for each application process

## Local Setup

### 1. Navigate to server

From the repository root:

```bash
cd server
```

### 2. Start the server

In the `server` directory:

```bash
npm install
npm start
```

The server runs at `http://localhost:3000`.

### 3. Start the frontend

Open another terminal at the repository root:

```bash
cd study-planner-frontend
npm install
npm run dev
```

The frontend is available at `http://localhost:5173`. Vite proxies `/api` requests to `http://localhost:3000`.


## Database and Generated Files

The server stores application data in `server/db/tasks.db` and `server/db/users.db`. NeDB creates and updates these files as the application runs.

A test user is provided to browse the application. Sign in using testuser@gcu.ac.uk and password123 to access existing test data.
